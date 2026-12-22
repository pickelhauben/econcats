// Two goods face the same price rise. Sales lost = elasticity × price rise, both as percents of the starting point.
// Gasoline: 0.2 this month, 0.6 after a year. One soda brand: 1.5, or 0.5 when every brand rises together.
import { axes, text, wrap, dot, square, plate, fill } from './draw.js';
const gas = (t) => (t ? 0.6 : 0.2), soda = (b) => (b ? 0.5 : 1.5);
const lost = (e, v) => Math.round(e * v), sold = (e, v) => 100 - lost(e, v);
const income = (e, v) => Math.round(((100 + v) * sold(e, v)) / 100) - 100;
const change = (r) => (r === 0 ? 'the same as before' : `${Math.abs(r)}% ${r > 0 ? 'more' : 'less'}`);

export default {
  start: { v: 20, t: 0, b: 0 },
  slider: { label: 'Raise both prices by', min: 0, max: 50, step: 5, format: (v) => `${v}%` },
  stripKey: ['Gasoline above, one soda brand below. Each figure is about 10% of sales.', 'Outline: lost sales'],
  chart({ v, t, b }, W) {
    const A = axes(W, { xmax: 125, ymin: 90, ymax: 150, xs: [0, 25, 50, 75, 100], ys: [100, 110, 120, 130, 140, 150], xf: (q) => `${q}%`, yf: (q) => `${q}%`, xname: 'Sales, percent of the start', yname: 'Price, percent of the start' }), { x, y, line, L, R } = A;
    const curve = (c, e) => line(c, [100, 100], [100 - 50 * e, 150]);
    let g = A.g + (t ? curve('green old', gas(0)) : '') + (b ? curve('copper old', soda(0)) : '') + curve('green', gas(t)) + curve('copper', soda(b));
    const gx = x(sold(gas(t), v)), sx = x(sold(soda(b), v)), Y = y(100 + v);
    g += `<path class="level" d="M${L} ${Y}H${W - R}"/>` + (v ? square('green-dot', gx, Y) + dot('copper-dot', sx, Y, 5.5) : dot('', x(100), Y, 6.5));
    // The flatter line is named on its left near the start, the steeper one on its right near the top.
    const left = (c, e, t) => text(c, x(100 - 13 * e) - 12, y(113) + 5, t, 'end'), right = (c, e, t) => text(c, x(100 - 44 * e) + 10, y(144) + 5, t);
    const [ga, so] = gas(t) > soda(b) ? [left, right] : [right, left];
    return wrap(W, A.H, g + ga('name green-name', gas(t), 'Gasoline') + so('name copper-name', soda(b), 'Soda brand'));
  },
  strip({ v, t, b }, W) {
    const row = (shape, e) => { const k = Math.round(sold(e, v) / 10); return fill(10, (i) => ({ shape, c: i >= k ? 'gone' : '' })); };
    return plate(W, 10, [row('fuel', gas(t)), row('can', soda(b))]);
  },
  describe({ v, t, b }) {
    if (!v) return { kind: 'info', title: 'Prices have not changed', text: 'Both goods sell as usual. Raise the price and compare what happens to sales and to the money sellers take in.' };
    const say = (name, e) => `${name} sales fall ${lost(e, v)}%, so sellers take in ${change(income(e, v))}.`;
    return { kind: 'info', title: `A ${v}% rise, two responses`, text: `${say('Gasoline', gas(t))} ${say('The soda brand’s', soda(b))}` };
  },
  compare({ v, t, b }) {
    if (!v) return '';
    return [t && `With a year to adjust, gasoline sales fall ${lost(gas(1), v)}% instead of ${lost(gas(0), v)}%.`, b && `When every brand costs more, this one loses ${lost(soda(1), v)}% of sales instead of ${lost(soda(0), v)}%.`].filter(Boolean).join(' ');
  },
  table: { head: ['Price rise', 'Gasoline sales lost', 'Soda brand sales lost'], rows: [0, 10, 20, 30, 40, 50].map((v) => [`${v}%`, `${lost(gas(0), v)}%`, `${lost(soda(0), v)}%`]), note: 'Divide sales lost by the price rise: 0.2 for gasoline and 1.5 for the soda brand. That ratio is the elasticity.' },
};
