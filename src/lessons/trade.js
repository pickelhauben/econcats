// Ana and Ben need 8 pots of soup and spend the rest of their 8-hour day baking bread.
// Ana bakes 4 loaves an hour and cooks 2 pots (4 with a bigger stove, 1 on a broken one). Ben cooks 1 pot an hour
// and bakes 1 loaf (3 with a mixer, 2 with practice). The slider is how many pots Ben cooks; Ana cooks the others.
import { axes, text, wrap, plate, fill, count } from './draw.js';
const POTS = 8, HOURS = 8, BAKE = 4;
const cook = (a) => ({ '-1': 1, 0: 2, 1: 4 })[a], bake = (b) => ({ '-1': 2, 0: 1, 1: 3 })[b];
const cost = (a) => BAKE / cook(a); // loaves Ana gives up for a pot; Ben gives up bake(b)
const ana = (v, a) => BAKE * HOURS - (POTS - v) * cost(a), ben = (v, b) => bake(b) * (HOURS - v);
const total = ({ v, a, b }) => ana(v, a) + ben(v, b);
const best = ({ v, a, b }) => (cost(a) > bake(b) ? POTS : cost(a) < bake(b) ? 0 : v);
const loaves = (q) => count(q, 'loaf', 'loaves');

export default {
  start: { v: 4, a: 0, b: 0 },
  slider: { label: 'Pots of soup Ben cooks', min: 0, max: POTS, step: 1, format: (v) => `${v} of ${POTS}` },
  settle: { label: 'Find the best split', goal: best },
  stripKey: ['The 8 pots they need. White: Ana cooks', 'Copper: Ben cooks'],
  chart({ v, a, b }, W) {
    const A = axes(W, { xmin: -0.6, xmax: POTS + 0.6, ymax: 60, xs: fill(POTS + 1, (i) => i), ys: [10, 20, 30, 40, 50, 60], xname: 'Pots Ben cooks', yname: 'Loaves in a day' }), { x, y } = A;
    const bw = (x(2) - x(1)) * 0.68;
    const bar = (i, from, h, c) => (h ? `<rect class="bar ${c}" x="${x(i) - bw / 2}" y="${y(from + h)}" width="${bw}" height="${y(from) - y(from + h)}"/>` : '');
    const bars = fill(POTS + 1, (i) => `<g class="${i === v ? '' : 'faint'}">${bar(i, 0, ana(i, a), '')}${bar(i, ana(i, a), ben(i, b), 'two')}</g>`).join('');
    return wrap(W, A.H, A.g + bars + text('name', x(v), y(total({ v, a, b })) - 7, total({ v, a, b }), 'middle') + text('name green-name', A.L + 8, y(55), 'Ana’s loaves') + text('name copper-name', W - A.R, y(55), 'Ben’s loaves', 'end'));
  },
  strip: ({ v }, W) => plate(W, POTS, [fill(POTS, (i) => ({ shape: 'pot', c: i < v ? 'left' : '' }))]),
  describe({ v, a, b }) {
    const st = { v, a, b }, A = cost(a), B = bake(b), more = total({ ...st, v: best(st) }) - total(st);
    const now = `Ana bakes ${loaves(ana(v, a))} and Ben bakes ${ben(v, b)}, so they have ${total(st)} in all.`;
    const costs = `A pot of soup costs Ana ${loaves(A)} of baking and costs Ben ${loaves(B)}.`;
    if (A === B) return { kind: 'good', title: 'Any split works', text: `${now} ${costs} The cost is the same, so switching jobs gains nothing.` };
    if (more) return { kind: 'off', title: `${loaves(more)} more within reach`, text: `${now} ${costs} Each pot that moves to ${A > B ? 'Ben' : 'Ana'} adds ${loaves(Math.abs(A - B))}.` };
    return { kind: 'good', title: 'The most bread they can bake', text: `${now} ${costs} The soup goes to ${A > B ? 'Ben' : 'Ana'}, who gives up less to make it.` };
  },
  compare(st) {
    if ((!st.a && !st.b) || st.v !== best(st)) return '';
    const A = cost(st.a), B = bake(st.b);
    const who = A === B ? 'it no longer matters who cooks' : A > B ? 'Ben should still cook' : 'Ana should now cook';
    return `Compared with the start: ${who}, and the most bread they can bake goes from 32 to ${loaves(total(st))}.`.replace('goes from 32 to 32 loaves', 'stays at 32 loaves');
  },
  table: { head: ['Pots Ben cooks', 'Ana’s loaves', 'Ben’s loaves', 'Total'], rows: [0, 2, 4, 6, 8].map((v) => [v, ana(v, 0), ben(v, 0), total({ v, a: 0, b: 0 })]), note: 'The soup is always 8 pots. The bread total rises as Ben takes over the cooking.' },
};
