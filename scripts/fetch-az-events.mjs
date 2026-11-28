// Pull Arizona econ events from host calendars into src/data/az-events.auto.json.
//
// Run by .github/workflows/az-events.yml every morning (and by hand: `node scripts/fetch-az-events.mjs`).
// The file is only rewritten when the events themselves change, so a quiet day makes no commit
// and no redeploy. If a source can't be fetched or parsed, its previous events are kept and the
// script exits with code 1, so GitHub emails the repo owner that a source needs fixing.
//
// No dependencies: Node 20+ (built-in fetch).
import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/data/az-events.auto.json', import.meta.url);
const KEEP_PAST_DAYS = 7; // drop events older than this

// ---------- helpers ----------
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const pad = (n) => String(n).padStart(2, '0');
const decode = (s) =>
  s.replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/\s+/g, ' ').trim();
const todayAZ = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Phoenix' }).format(new Date());

/** "Dec. 8, 2026" / "Sept. 30, 2026" / "June 2, 2023" → "2026-12-08" */
function parseDate(text) {
  const m = /([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),\s*(\d{4})/.exec(text);
  if (!m || !MONTHS[m[1].toLowerCase()]) return null;
  return `${m[3]}-${pad(MONTHS[m[1].toLowerCase()])}-${pad(+m[2])}`;
}

/** "3:30 – 5 p.m." / "Noon – 1:30 p.m." / "12-1:15pm" / "8 – 9:30 a.m." → { start, end } in 24 h. "All Day" → {} */
function parseTimes(text) {
  const t = text.toLowerCase().replace(/noon/g, '12:00 pm').replace(/\./g, '').replace(/–|—/g, '-');
  const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*-\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)/.exec(t);
  if (!m) return {};
  const endH = to24(+m[4], m[6]);
  // Start without am/pm takes the end's, unless that would put it after the end (11 - 1 pm).
  let startH = to24(+m[1], m[3] || m[6]);
  if (!m[3] && startH > endH) startH -= 12;
  return { start: `${pad(startH)}:${m[2] || '00'}`, end: `${pad(endH)}:${m[5] || '00'}` };
}
const to24 = (h, ap) => (ap === 'pm' ? (h % 12) + 12 : h % 12);

async function get(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'EconCats calendar (econcats.com; student org site)' },
    signal: AbortSignal.timeout(30_000),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// ---------- sources ----------

/** Eller (UA) event-category RSS feed. The event date, time and room sit inside each item's HTML description. */
function ellerFeed({ id, name, feed, page, type, org }) {
  return {
    id, name, url: page,
    async fetch() {
      const xml = await get(feed);
      const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
      if (!/<rss/i.test(xml)) throw new Error('not an RSS feed any more');
      return items.flatMap((it) => {
        const title = decode(/<title>([\s\S]*?)<\/title>/.exec(it)?.[1] ?? '').replace(/^Register for /, '');
        const link = decode(/<link>([\s\S]*?)<\/link>/.exec(it)?.[1] ?? '');
        const html = decode2(/<description>([\s\S]*?)<\/description>/.exec(it)?.[1] ?? '');
        const when = decode(/field--name-field-az-event-date[\s\S]*?field__item">([\s\S]*?)<\/div>/.exec(html)?.[1] ?? '');
        const where = decode(/field--name-field-az-location[\s\S]*?<span>([\s\S]*?)<\/span>/.exec(html)?.[1] ?? '');
        const date = parseDate(when);
        if (!title || !date) return [];
        const isConf = /conference/i.test(title);
        return [{
          id: `${id}:${link.split('/').pop()}`,
          title, org, source: id,
          date, ...parseTimes(when), allDay: /all day/i.test(when) || undefined,
          city: 'Tucson', venue: where || 'Location on the event page',
          type: isConf ? 'Conference' : type,
          cost: type === 'Research seminar' || isConf ? 'Free' : '',
          students: type === 'Research seminar' || isConf,
          url: link,
        }];
      });
    },
  };
}
// The RSS description is HTML escaped once inside XML.
const decode2 = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

/** ASU economics seminar table: one <tr> per talk, cells labelled with data-th. */
const asuSeminars = {
  id: 'asu-seminars', name: 'ASU Economics seminars', url: 'https://wpcarey.asu.edu/economics-degrees/seminars',
  async fetch() {
    const html = await get(this.url);
    const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => m[1]).filter((r) => /data-th="Date"/.test(r));
    if (!rows.length) throw new Error('no seminar rows found (page layout changed?)');
    const cell = (r, th) =>
      [...r.matchAll(/<td[^>]*data-th="([^"]*)"[^>]*>([\s\S]*?)<\/td>/g)].find((c) => c[1].startsWith(th))?.[2] ?? '';
    const strip = (s) => decode(s.replace(/<span class="mobile-label">[\s\S]*?<\/span>/g, '').replace(/^\s*Paper Title:\s*/i, ''));
    return rows.flatMap((r) => {
      const date = parseDate(strip(cell(r, 'Date')));
      const nameCell = cell(r, 'Name');
      const speaker = decode(/<strong>([\s\S]*?)<\/strong>/.exec(nameCell)?.[1] ?? '');
      const inst = strip(nameCell.replace(/<strong>[\s\S]*?<\/strong>/, ''));
      const paper = strip(cell(r, 'Paper Title'));
      const tl = strip(cell(r, 'Time')); // "12-1:15pm CRTVC 416"
      const room = tl.replace(/^[\d:\s-]+(am|pm)\s*/i, '').trim();
      if (!date || !speaker) return [];
      const workshop = strip(cell(r, 'Type')) === 'W';
      return [{
        id: `asu-seminars:${date}:${speaker.toLowerCase().replace(/[^a-z]+/g, '-')}`,
        title: `${workshop ? 'Economics workshop' : 'Economics seminar'}: ${speaker}`,
        org: 'ASU Department of Economics', source: 'asu-seminars',
        date, ...parseTimes(tl),
        city: 'Phoenix–Tempe', venue: room ? `${room}, ASU Tempe` : 'ASU Tempe',
        type: 'Research seminar', cost: 'Free', students: true,
        url: this.url,
        note: [inst && `Visiting from ${inst}.`, paper && !/^tbd$/i.test(paper) && `Paper: ${paper}.`].filter(Boolean).join(' '),
      }];
    });
  },
};

const SOURCES = [
  ellerFeed({ id: 'eller-seminars', name: 'UA Economics seminars', type: 'Research seminar', org: 'UA Department of Economics, Eller College',
    feed: 'https://eller.arizona.edu/taxonomy/term/67/feed', page: 'https://eller.arizona.edu/event-categories/economics-seminars' }),
  ellerFeed({ id: 'eller-outlook', name: 'Eller Economic Outlook events', type: 'Forecast & outlook', org: 'Eller Economic and Business Research Center',
    feed: 'https://eller.arizona.edu/taxonomy/term/66/feed', page: 'https://eller.arizona.edu/event-categories/economic-outlook' }),
  asuSeminars,
];

// ---------- run ----------
const prev = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{"events":[],"sources":[]}'));
const cutoff = new Date(Date.now() - KEEP_PAST_DAYS * 864e5).toISOString().slice(0, 10);
const events = [];
const sources = [];
let failed = 0;

for (const s of SOURCES) {
  const before = prev.sources?.find((p) => p.id === s.id);
  try {
    const got = (await s.fetch()).filter((e) => e.date >= cutoff);
    events.push(...got);
    sources.push({ id: s.id, name: s.name, url: s.url, ok: true, count: got.length, lastSuccess: todayAZ() });
    console.log(`✓ ${s.name}: ${got.length} event(s)`);
  } catch (err) {
    failed++;
    const kept = (prev.events ?? []).filter((e) => e.source === s.id && e.date >= cutoff);
    events.push(...kept);
    sources.push({ id: s.id, name: s.name, url: s.url, ok: false, count: kept.length, lastSuccess: before?.lastSuccess ?? null, error: String(err.message ?? err) });
    console.error(`✗ ${s.name}: ${err.message ?? err} (kept ${kept.length} earlier event(s))`);
  }
}

// Drop duplicates (same id), sort by date.
const seen = new Set();
const clean = events
  .filter((e) => !seen.has(e.id) && seen.add(e.id))
  .map((e) => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined && v !== '')))
  .sort((a, b) => a.date.localeCompare(b.date) || (a.start ?? '').localeCompare(b.start ?? ''));

// Only rewrite when events or a source's health changed, so quiet days make no commit.
const sig = (d) => JSON.stringify({ e: d.events, s: (d.sources ?? []).map(({ id, ok, error }) => ({ id, ok, error })) });
const next = { updated: todayAZ(), events: clean, sources };
if (sig(next) !== sig(prev)) {
  await writeFile(OUT, JSON.stringify(next, null, 2) + '\n');
  console.log(`Wrote ${clean.length} event(s) to src/data/az-events.auto.json`);
} else {
  console.log('No changes.');
}
if (failed) {
  console.error(`${failed} source(s) failed. Fix the parser in scripts/fetch-az-events.mjs or remove the source.`);
  process.exit(1);
}
