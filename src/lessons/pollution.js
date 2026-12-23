// A paper market with smoke. The q-th ton is worth 100 - q + 20 × demand shift to buyers. Making a ton costs $40.
// Its smoke costs neighbors $20, or $30 or $10. A tax per ton is added to the maker's cost.
import { axes, text, wrap, dot, plate, fill, dollars, count } from './draw.js';
const COST = 40, harm = (h) => 20 + 10 * h, top = (d) => 100 + 20 * d;
const made = (t, d) => Math.max(0, top(d) - COST - t), best = (h, d) => made(harm(h), d);

export default {
  start: { v: 0, h: 0, d: 0 },
  slider: { label: 'Set a tax on each ton', min: 0, max: 50, step: 5, format: dollars },
  settle: { label: 'Match the tax to the harm', goal: ({ h }) => harm(h) },
  stripKey: ['Each roll is 5 tons of paper.', 'Copper: costs more than it is worth'],
  chart({ v: t, h, d }, W) {
    const A = axes(W, { xmax: 120, ymax: 120, xs: [20, 40, 60, 80, 100, 120], ys: [20, 40, 60, 80, 100, 120], yf: (v) => `$${v}`, xname: 'Tons per day', yname: 'Dollars per ton' }), { x, y, line, L, R } = A;
    const q = made(t, d), b = best(h, d), full = COST + harm(h), worth = (c, k) => line(c, [0, top(k)], [top(k), 0]);
    let g = A.g;
    if (q > b) g += `<path class="waste" d="M${x(b)} ${y(full)}H${x(q)}V${y(top(d) - q)}Z"/>`; // cost to everyone above worth to buyers
    if (d) g += worth('green old', 0);
    g += worth('green', d) + `<path class="ink" d="M${L} ${y(COST)}H${W - R}"/><path class="copper" d="M${L} ${y(full)}H${W - R}"/>`;
    if (t) g += `<path class="level" d="M${L} ${y(COST + t)}H${W - R}"/>`;
    return wrap(W, A.H, g + (q === b ? '' : dot('old', x(b), y(full), 5)) + dot('', x(q), y(top(d) - q), 6.5) +
      text('name copper-name', W - R, y(full) - 8, 'With smoke', 'end') + text('name', W - R, y(COST) + 18, 'Maker’s cost', 'end') + text('name green-name', x(6) + 12, y(top(d) - 6) - 6, 'Worth to buyers'));
  },
  strip({ v: t, h, d }, W) { const q = made(t, d) / 5, b = best(h, d) / 5; return plate(W, 16, [fill(q, (i) => ({ shape: 'roll', c: i >= b ? 'left' : '' }))]); },
  describe({ v: t, h, d }) {
    const q = made(t, d), b = best(h, d), now = `The factory makes ${count(q, 'ton')} a day. The smoke costs neighbors ${dollars(q * harm(h))}.`;
    if (q > b) return { kind: 'off', title: `${q - b} tons too many`, text: `${now} ${t ? `The tax covers only ${dollars(t)} of the ${dollars(harm(h))} harm per ton` : 'Nobody bills the factory for that'}, so it makes tons that are worth less to buyers than they cost everyone.` };
    if (q < b) return { kind: 'off', title: `${b - q} tons too few`, text: `${now} The tax is higher than the ${dollars(harm(h))} harm per ton, so some paper that is worth its full cost never gets made.` };
    return { kind: 'good', title: 'The tax matches the harm', text: `${now} Every ton made is worth at least its full cost, smoke included. Some smoke remains.` };
  },
  compare({ v: t, h, d }) {
    if ((!h && !d) || t !== harm(h)) return '';
    return `Compared with the start: the matching tax ${h ? `moves from ${dollars(harm(0))} to ${dollars(harm(h))}` : `stays at ${dollars(harm(0))}`}, and the amount made at that tax goes from ${best(0, 0)} to ${best(h, d)} tons.`.replace(/goes from (\d+) to \1 tons/, 'stays at $1 tons');
  },
  table: { head: ['Tax per ton', 'Tons made', 'Smoke cost to neighbors'], rows: [0, 10, 20, 30, 40].map((t) => [dollars(t), made(t, 0), dollars(made(t, 0) * harm(0))]), note: 'Each ton causes $20 of harm. A $20 tax brings output to 40 tons.' },
};
