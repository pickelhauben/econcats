// A tiny town with 40 adults. Each job makes goods worth $1,000 a week at last year's prices. Last year 27 of the
// 30 people who wanted work had jobs. Prices can rise 10% or fall 5%; two people can start or stop looking for work.
import { axes, text, wrap, plate, fill, dollars, count, n } from './draw.js';
const ADULTS = 40, LAST = 27;
const looking = (l) => 30 + 2 * l, price = (p) => ({ '-1': 0.95, 0: 1, 1: 1.1 })[p];
const today = (v, p) => Math.round(v * 1000 * price(p)), real = (v) => v * 1000;
const pct = (x) => `${n(Math.abs(x))}%`, idle = (v, l) => (100 * (looking(l) - v)) / looking(l), growth = (a, b) => 100 * (a / b - 1);
const way = (g) => (n(g) === 0 ? 'the same as last year' : `${g > 0 ? 'up' : 'down'} ${pct(g)}`);

export default {
  start: { v: 25, p: 0, l: 0 },
  slider: { label: 'People with jobs this year', min: 20, max: 28, step: 1, format: String },
  stripKey: ['One figure per adult. White: has a job. Outline: not looking', 'Copper: looking for work'],
  chart({ v, p }, W) {
    const A = axes(W, { xmax: 3, ymax: 35, ys: [5, 10, 15, 20, 25, 30, 35], yf: (k) => `$${k}k`, xname: 'Real: at last year’s prices', yname: 'Goods made each week' }), { x, y } = A;
    const bw = (x(1) - x(0)) * 0.56;
    const bar = (i, q, c, name) => `<rect class="bar ${c}" x="${x(i + 0.5) - bw / 2}" y="${y(q / 1000)}" width="${bw}" height="${n(y(0) - y(q / 1000))}"/>` + text('name', x(i + 0.5), y(q / 1000) - 8, `$${n(q / 1000)}k`, 'middle') + text('tick', x(i + 0.5), A.H - A.B + 19, name, 'middle');
    return wrap(W, A.H, A.g + bar(0, real(LAST), 'past', 'Last year') + bar(1, today(v, p), 'two', 'This year') + bar(2, real(v), '', 'Real'));
  },
  strip({ v, l }, W) {
    const all = fill(ADULTS, (i) => ({ shape: 'person', c: i < v ? '' : i < looking(l) ? 'left' : 'gone' }));
    return plate(W, 20, [all.slice(0, 20), all.slice(20)]);
  },
  describe({ v, p, l }) {
    const g = growth(v, LAST);
    return { kind: 'info', title: `Real GDP is ${way(g)}`, text: `The town makes goods worth ${dollars(today(v, p))} a week. At last year’s prices that is ${dollars(real(v))}. ${v} of the ${looking(l)} people who want work have jobs, so unemployment is ${pct(idle(v, l))}.` };
  },
  compare({ v, p, l }) {
    const out = [];
    if (p) out.push(`Prices ${p > 0 ? 'rose 10%' : 'fell 5%'}. In today’s prices GDP is ${way(growth(today(v, p), real(LAST)))}, but real GDP is ${way(growth(v, LAST))}.`);
    if (l) out.push(`Unemployment is ${pct(idle(v, l))} instead of ${pct(idle(v, 0))}, though no one ${l > 0 ? 'lost' : 'gained'} a job.`);
    return out.join(' ');
  },
  table: { head: ['People with jobs', 'Real GDP a week', 'Unemployment'], rows: [20, 22, 24, 26, 27, 28].map((v) => [v, dollars(real(v)), pct(idle(v, 0))]), note: 'Last year 27 people had jobs, and 30 wanted work.' },
};
