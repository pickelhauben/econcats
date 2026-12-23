// A coffee shop adds workers one at a time. Worker i adds CUPS[i-1] cups an hour. A cup earns $3 after ingredients
// ($5 on a busy morning, $2 in a slow season). A worker costs $18 an hour, or $26 or $11.
import { axes, text, wrap, plate, fill, dollars, count } from './draw.js';
const CUPS = [24, 20, 16, 12, 8, 4, 2, 0], MAX = CUPS.length;
const earn = (c) => ({ '-1': 2, 0: 3, 1: 5 })[c], wage = (w) => ({ '-1': 11, 0: 18, 1: 26 })[w];
const cups = (m) => CUPS.slice(0, m).reduce((a, b) => a + b, 0);
const adds = (i, c) => CUPS[i - 1] * earn(c);
const best = ({ c, w }) => CUPS.filter((_, i) => adds(i + 1, c) >= wage(w)).length;
const clears = (m, c, w) => cups(m) * earn(c) - m * wage(w);
const nth = (i) => `${i}${['th', 'st', 'nd', 'rd'][i] ?? 'th'}`;

export default {
  start: { v: 2, c: 0, w: 0 },
  slider: { label: 'Set the number of workers', min: 0, max: MAX, step: 1, format: (m) => count(m, 'worker') },
  settle: { label: 'Find the best stop', goal: best },
  stripKey: ['Each person is one worker on shift.', 'Copper: costs more than they add'],
  chart({ v: m, c, w }, W) {
    const A = axes(W, { xmin: 0.4, xmax: MAX + 0.6, ymax: 120, xs: fill(MAX, (i) => i + 1), ys: [20, 40, 60, 80, 100, 120], yf: (v) => `$${v}`, xname: 'Worker added', yname: 'Dollars per hour' }), { x, y } = A;
    const bw = (x(2) - x(1)) * 0.62;
    const bars = fill(MAX, (i) => { const v = adds(i + 1, c), Y = y(v); return `<rect class="bar ${i >= m ? 'out' : v < wage(w) ? 'bad' : ''}" x="${x(i + 1) - bw / 2}" y="${v ? Y : Y - 1}" width="${bw}" height="${v ? y(0) - Y : 1}"/>`; }).join('');
    return wrap(W, A.H, A.g + bars + `<path class="copper" d="M${A.L} ${y(wage(w))}H${W - A.R}"/>` + text('name copper-name', W - A.R, y(wage(w)) - 9, `Wage ${dollars(wage(w))}`, 'end') + text('name green-name', W - A.R, y(108), 'Bars: what each worker adds', 'end'));
  },
  strip: ({ v: m, c, w }, W) => plate(W, MAX, [fill(m, (i) => ({ shape: 'person', c: adds(i + 1, c) < wage(w) ? 'left' : '' }))]),
  describe({ v: m, c, w }) {
    const b = best({ c, w }), now = `With ${count(m, 'worker')}, the shop sells ${cups(m)} cups and has ${dollars(clears(m, c, w))} an hour left after wages.`;
    if (m < b) { const a = adds(m + 1, c); return { kind: 'off', title: 'Add one more', text: `${now} A ${nth(m + 1)} worker would bring in ${dollars(a)} and cost ${dollars(wage(w))}. That leaves ${dollars(a - wage(w))} more.` }; }
    if (m > b) { const a = adds(m, c); return { kind: 'off', title: 'One too many', text: `${now} The ${nth(m)} worker brings in ${dollars(a)} and costs ${dollars(wage(w))}. Without them, ${dollars(wage(w) - a)} more is left.` }; }
    const a = m < MAX ? adds(m + 1, c) : 0;
    return { kind: 'good', title: `Stop at ${count(m, 'worker')}`, text: `${now} One more would bring in ${dollars(a)} and cost ${dollars(wage(w))}, so the shop stops here.` };
  },
  compare(st) {
    if ((!st.c && !st.w) || st.v !== best(st)) return '';
    const a = best({ c: 0, w: 0 }), b = best(st);
    return b === a ? `Compared with the start: the best stop is still ${count(a, 'worker')}. Here, the two changes cancel out.` : `Compared with the start: the best stop moves from ${a} to ${count(b, 'worker')}.`;
  },
  table: { head: ['Worker', 'Cups added', 'Money added'], rows: CUPS.map((q, i) => [nth(i + 1), q, dollars(q * 3)]), note: 'Each worker costs $18 an hour, so the shop stops at 5.' },
};
