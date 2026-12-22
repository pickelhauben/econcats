// The same tiny town in a slump. In normal times it spends and makes $27,000 a week, with 27 jobs. Families cut $3,000
// of spending ($4,000 or $2,000), and lower or higher interest rates add or remove $1,000. People spend half of each
// extra dollar they earn, so every $1 of change moves total spending by $2. The slider is extra public spending.
import { axes, text, wrap, dot, plate, fill, dollars, count } from './draw.js';
const FULL = 27, TIMES = 2, K = 1000;
const need = ({ c, r }) => 3 + c - r; // public spending that fills the gap, in thousands
const spend = (st) => FULL + TIMES * (st.v - need(st));
const jobs = (st) => Math.min(FULL, spend(st));

export default {
  start: { v: 0, c: 0, r: 0 },
  slider: { label: 'Extra public spending a week', min: 0, max: 6, step: 1, format: (v) => dollars(v * K) },
  settle: { label: 'Fill the gap', goal: need },
  stripKey: ['One figure per job in normal times.', 'Copper: job lost in the slump'],
  chart(st, W) {
    const { v, c, r } = st, k = (q) => `$${q}k`;
    const A = axes(W, { xmax: 6.3, ymin: 15, ymax: 40, xs: [1, 2, 3, 4, 5, 6], ys: [15, 20, 25, 30, 35, 40], xf: k, yf: k, xname: 'Extra public spending', yname: 'Total spending a week' }), { x, y, line, L, R } = A;
    const s = (o, q) => spend({ ...o, v: q }), all = (cls, o) => line(cls, [0, s(o, 0)], [6, s(o, 6)]);
    let g = A.g + `<path class="ink" d="M${L} ${y(FULL)}H${W - R}"/>`;
    if (c || r) g += all('green old', { c: 0, r: 0 });
    g += all('green', st);
    const Y = spend(st);
    if (Y !== FULL) g += line('step', [v, Y], [v, FULL]) + dot('old', x(need(st)), y(FULL), 5);
    return wrap(W, A.H, g + dot('', x(v), y(Y), 6.5) + text('name', W - R, y(FULL) + 18, 'Full output', 'end') + text('name green-name', x(0.9) + 14, y(s(st, 0.9)) + 14, 'Total spending'));
  },
  strip(st, W) { const all = fill(FULL, (i) => ({ shape: 'person', c: i < jobs(st) ? '' : 'left' })); return plate(W, 14, [all.slice(0, 14), all.slice(14)]); },
  describe(st) {
    const Y = spend(st), gap = FULL - Y, now = `The town spends ${dollars(Y * K)} a week and can make ${dollars(FULL * K)}.`;
    if (gap > 0) return { kind: 'off', title: `${dollars(gap * K)} short`, text: `${now} Shops sell less than they could, so ${count(gap, 'job')} ${gap === 1 ? 'is' : 'are'} gone. People who lose pay spend less too, which deepens the slump.` };
    if (gap < 0) return { kind: 'off', title: `${dollars(-gap * K)} too much`, text: `${now} Everyone with a usual job is already working. The extra spending can’t bring more goods, so it mostly pushes prices up.` };
    return { kind: 'good', title: 'The gap is filled', text: `${now} All 27 jobs are back. Prices have no extra push up or down.` };
  },
  compare(st) {
    if ((!st.c && !st.r) || st.v !== need(st)) return '';
    return st.v === 3 ? 'Compared with the start: filling the gap still takes $3,000. Here, the two changes cancel out.' : `Compared with the start: filling the gap takes ${dollars(st.v * K)} of public spending instead of $3,000.`;
  },
  table: { head: ['Extra public spending', 'Total spending', 'Jobs'], rows: [0, 1, 2, 3, 4].map((v) => { const st = { v, c: 0, r: 0 }; return [dollars(v * K), dollars(spend(st) * K), jobs(st)]; }), note: 'Each extra $1,000 of public spending adds $2,000 in total. Past $27,000, the town has no more to sell.' },
};
