// Supply and demand for one made-up coffee market.
//   Buyers want  120 - 20 × price + 30 × demand shift   (never below 0)
//   Sellers offer 30 × price - 30 + 30 × supply shift   (never below 0)
// A shift is -1, 0 or 1. Every combination balances at a multiple of $0.10.
import { axes, text, wrap, dot, square, arrow, plate, fill, money } from './draw.js';
const wanted = (p, d = 0) => Math.max(0, Math.round(120 - 20 * p + 30 * d));
const offered = (p, s = 0) => Math.max(0, Math.round(30 * p - 30 + 30 * s));
const balance = (d = 0, s = 0) => { const p = Math.round((150 + 30 * d - 30 * s) / 5) / 10; return { p, q: wanted(p, d) }; };
const QMAX = 150, PMAX = 6;

function chart({ v: p, d, s }, W, { mini = false, note = '' } = {}) {
  const A = axes(W, { xmax: QMAX, ymax: PMAX, xs: [30, 60, 90, 120, 150], ys: mini ? [] : [1, 2, 3, 4, 5, 6], yf: (v) => `$${v}`, xname: mini ? 'Q' : 'Cups per hour', yname: mini ? 'P' : 'Price of a cup', mini });
  const { x, y, line, L, R } = A;
  const dem = (k, c) => { const top = Math.min(PMAX, 6 + 1.5 * k), q0 = 120 + 30 * k; return line(c, [q0 - 20 * top, top], [q0, 0]); };
  const sup = (k, c) => { const q0 = 30 * k - 30, lo = Math.max(0, -q0 / 30), hi = Math.min(PMAX, (QMAX - q0) / 30); return line(c, [q0 + 30 * lo, lo], [q0 + 30 * hi, hi]); };
  let g = A.g;
  if (d) g += dem(0, 'copper old');
  if (s) g += sup(0, 'green old');
  g += dem(d, 'copper');
  if (mini) { // demand only: one line with two points, or a line that shifts
    const [a, b] = [4, 2];
    g += note === 'along' ? dot('old', x(wanted(a)), y(a), 5) + dot('', x(wanted(b)), y(b), 5.5) + arrow(x(wanted(a)) + 12, y(a) - 4, x(wanted(b)) + 6, y(b) - 13) : arrow(x(82), y(2.05), x(106), y(2.05));
    return wrap(W, A.H, g);
  }
  g += sup(s, 'green');
  const start = balance(), w = wanted(p, d), o = offered(p, s), sq = offered(4.75, s);
  if (d || s) g += dot('old', x(start.q), y(start.p), 5);
  let dp = 0.75;
  while (x(wanted(dp, d)) > W - R - 66) dp += 0.05; // climb the line until the name fits beside it
  g += text('name copper-name', x(wanted(dp, d)) + 8, y(dp) - 8, 'Demand') + text('name green-name', x(sq) - 10, y(4.75) - 6, 'Supply', 'end');
  g += `<path class="level" d="M${L} ${y(p)}H${W - R}"/>`;
  if (w !== o) g += line('gap', [Math.min(w, o), p], [Math.max(w, o), p]);
  return wrap(W, A.H, g + (w === o ? dot('', x(w), y(p), 6.5) : dot('copper-dot', x(w), y(p), 5.5) + square('green-dot', x(o), y(p))));
}

export default {
  start: { v: 2, d: 0, s: 0 },
  slider: { label: 'Set the price of a cup', min: 1, max: 5, step: 0.1, format: money },
  settle: { label: 'Let the price adjust', goal: ({ d, s }) => balance(d, s).p },
  stripKey: ['Buyers above, cups below. Each figure is about 10.', 'Copper: left without a match'],
  chart,
  strip({ v: p, d, s }, W) {
    const a = Math.min(15, Math.round(wanted(p, d) / 10)), b = Math.min(15, Math.round(offered(p, s) / 10));
    return plate(W, 15, [fill(a, (i) => ({ shape: 'person', c: i >= b ? 'left' : '' })), fill(b, (i) => ({ shape: 'cup', c: i >= a ? 'left' : '' }))]);
  },
  describe({ v: p, d, s }) {
    const w = wanted(p, d), o = offered(p, s), gap = w - o, now = `At ${money(p)}, buyers want ${w} cups and sellers offer ${o}.`;
    if (!gap) return { kind: 'good', title: 'In balance', text: `${now} Everyone who wants a cup at this price gets one, so nothing pushes the price up or down.` };
    if (gap > 0) return { kind: 'off', title: `Shortage of ${gap} cups`, text: `${now} Some buyers leave without coffee. Sellers can charge more and still sell every cup, so the price tends to rise.` };
    return { kind: 'off', title: `Surplus of ${-gap} cups`, text: `${now} Cups go unsold. Sellers cut the price to clear them, so the price tends to fall.` };
  },
  compare({ v, d, s }) {
    const a = balance(), b = balance(d, s);
    if ((!d && !s) || v !== b.p) return '';
    const say = (x, y, f) => (y === x ? `stays at ${f(x)}` : `${y > x ? 'rises' : 'falls'} from ${f(x)} to ${f(y)}`);
    return `Compared with the start: the price ${say(a.p, b.p, money)}, and the amount sold ${say(a.q, b.q, (q) => `${q} cups`)}.${d && s ? ' The two shifts are the same size here. With other sizes, one of these could go another way.' : ''}`;
  },
  table: { head: ['Price', 'Cups buyers want', 'Cups sellers offer'], rows: [1, 2, 3, 4, 5].map((p) => [money(p), wanted(p), offered(p)]), note: `The market balances at ${money(balance().p)}, with ${balance().q} cups sold each hour.` },
  pictures: [chart({ v: 3, d: 0, s: 0 }, 320, { mini: true, note: 'along' }), chart({ v: 3, d: 1, s: 0 }, 320, { mini: true, note: 'shift' })],
};
