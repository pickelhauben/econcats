// Copy ESA's events from the "ESA Website – Events" Google Sheet into src/data/events.json.
//
// Run by .github/workflows/az-events.yml every morning (and by hand: `node scripts/fetch-sheet-events.mjs`).
// The site already reads the sheet at build time (src/lib/sheet.ts). This script exists so that
// a sheet-only edit still reaches the live site: when the events change, the workflow commits
// events.json to main and Vercel redeploys. A quiet day makes no commit. events.json also stays
// the backup the site falls back to if the sheet can't be read.
//
// Source: the `events` URL in src/data/sources.json (a published CSV link).
// For testing, pass a local CSV file instead: `node scripts/fetch-sheet-events.mjs path/to/events.csv`.
//
// No dependencies: Node 20+ (built-in fetch).
import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/data/events.json', import.meta.url);
const SOURCES = new URL('../src/data/sources.json', import.meta.url);

// Columns the site uses, in the order events.json keeps them. Any other column (like `notes`) stays in the sheet only.
const COLUMNS = ['date', 'time', 'title', 'type', 'pillar', 'location', 'summary', 'recap', 'photos', 'photo_alts', 'draft'];
const TYPES = ['General meeting', 'Speaker', 'Workshop', 'Exam review', 'Social', 'ODE', 'WEC', 'Service', 'Collaboration'];
const PILLARS = ['Connect', 'Grow', 'Access'];

/** Same CSV rules as src/lib/sheet.ts: quotes, commas and line breaks in quotes, "" escapes, CRLF, BOM. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') { cell += '"'; i++; } else inQuotes = false;
      } else cell += ch;
      continue;
    }
    if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length > 0) { row.push(cell); rows.push(row); }
  return rows;
}

async function readSource(arg) {
  if (arg) return readFile(arg, 'utf8');
  const { events: url } = JSON.parse(await readFile(SOURCES, 'utf8'));
  if (!url || !url.trim()) return null;
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000), redirect: 'follow' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  if (/^\s*<(!doctype|html)/i.test(text)) throw new Error('got a web page instead of CSV (is the events tab still published as CSV?)');
  return text;
}

function toEvents(rows) {
  const headers = (rows[0] ?? []).map((h) => h.trim());
  const missing = ['date', 'title'].filter((c) => !headers.includes(c));
  if (missing.length) throw new Error(`the sheet has no ${missing.join(' or ')} column in row 1`);

  const problems = [];
  const events = rows.slice(1)
    .filter((r) => r.some((c) => c.trim() !== ''))
    .map((r, i) => {
      const cell = (name) => (r[headers.indexOf(name)] ?? '').trim();
      const e = {};
      for (const col of COLUMNS) {
        if (!headers.includes(col)) continue;
        const v = cell(col);
        if (col === 'photos') e.photos = v ? v.split(',').map((x) => x.trim()).filter(Boolean) : [];
        else if (col === 'draft') { if (/^true$/i.test(v)) e.draft = true; }
        else e[col] = v;
      }
      const line = i + 2;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) problems.push(`row ${line}: date "${e.date}" is not YYYY-MM-DD`);
      if (e.type && !TYPES.includes(e.type)) problems.push(`row ${line}: unknown type "${e.type}"`);
      if (e.pillar && !PILLARS.includes(e.pillar)) problems.push(`row ${line}: unknown pillar "${e.pillar}"`);
      return e;
    });

  // A sheet that suddenly has no events is far more likely a mistake than a real change.
  if (events.length === 0) throw new Error('the sheet has no event rows');
  for (const p of problems) console.warn(`[events] ${p}`);
  return events.sort((a, b) => a.date.localeCompare(b.date));
}

try {
  const text = await readSource(process.argv[2]);
  if (text === null) {
    console.log('[events] No events URL in src/data/sources.json yet; nothing to do.');
    process.exit(0);
  }
  const events = toEvents(parseCsv(text));
  const next = JSON.stringify(events, null, 2) + '\n';
  const prev = await readFile(OUT, 'utf8').catch(() => '');
  if (prev === next) console.log(`[events] No changes (${events.length} events).`);
  else {
    await writeFile(OUT, next);
    console.log(`[events] Updated src/data/events.json (${events.length} events).`);
  }
} catch (err) {
  console.error(`[events] Could not read the events sheet: ${err instanceof Error ? err.message : err}. Kept the current events.json.`);
  process.exit(1);
}
