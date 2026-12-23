// Ten free hours, split between paid work and study. Study hour h solves 22 - 2h practice problems (20, 18, ... 2),
// times 1.5 with a study group and 0.5 when tired. Pay is $15 an hour, or $20 or $10.
import { axes, text, wrap, dot, plate, fill, dollars, count } from './draw.js';
const pay = (w) => 15 + 5 * w, rate = (k) => 1 + 0.5 * k, HOURS = 10;
const solved = (h, k = 0) => rate(k) * h * (21 - h);
const next = (h, k = 0) => solved(h + 1, k) - solved(h, k);

export default {
  start: { v: 4, w: 0, k: 0 },
  slider: { label: 'Set your hours of study', min: 0, max: HOURS, step: 1, format: (h) => count(h, 'hour') },
  stripKey: ['Each block is one of your 10 hours.', 'Books: study. Coins: work'],
  chart({ v: h, w, k }, W) {
    const A = axes(W, { xmax: 180, ymax: 200, xs: [30, 60, 90, 120, 150, 180], ys: [50, 100, 150, 200], yf: (v) => `$${v}`, xname: 'Practice problems solved', yname: 'Pay' }), { x, y, line } = A;
    const curve = (c, a, b) => line(c, ...fill(HOURS + 1, (i) => [solved(i, b), pay(a) * (HOURS - i)]));
    let g = A.g;
    if (w || k) g += curve('green old', 0, 0);
    g += curve('green', w, k);
    const X = solved(h, k), Y = pay(w) * (HOURS - h);
    if (h < HOURS) { // the next hour: down by the pay given up, across by the problems gained
      const X2 = solved(h + 1, k), Y2 = Y - pay(w);
      g += line('step', [X, Y], [X, Y2]) + line('step', [X, Y2], [X2, Y2]) + dot('old', x(X2), y(Y2), 5);
    }
    return wrap(W, A.H, g + dot('', x(X), y(Y), 6.5) + text('name', x(X) + 12, y(Y) - 10, 'You are here', x(X) + 105 > W ? 'end' : 'start'));
  },
  strip: ({ v: h }, W) => plate(W, HOURS, [fill(HOURS, (i) => ({ shape: i < h ? 'book' : 'coin', c: '' }))]),
  describe({ v: h, w, k }) {
    const now = `With ${count(h, 'hour')} of study and ${count(HOURS - h, 'hour')} of work, you solve ${count(solved(h, k), 'problem')} and earn ${dollars(pay(w) * (HOURS - h))}.`;
    if (h === HOURS) return { kind: 'info', title: 'Every hour goes to study', text: `${now} The whole day of study cost you ${dollars(pay(w) * HOURS)} in pay.` };
    return { kind: 'info', title: `The next hour of study costs ${dollars(pay(w))}`, text: `${now} One more hour of study solves ${count(next(h, k), 'more problem')} and gives up ${dollars(pay(w))} in pay. That lost pay is its opportunity cost.` };
  },
  compare({ v: h, w, k }) {
    const out = [];
    if (w) out.push(`An hour of study now costs ${dollars(pay(w))} in pay instead of ${dollars(pay(0))}.`);
    if (k && h < HOURS) out.push(`The next hour solves ${count(next(h, k), 'problem')} instead of ${next(h)}.`);
    return out.join(' ');
  },
  table: { head: ['Hours of study', 'Problems solved', 'Pay'], rows: [0, 2, 4, 6, 8, 10].map((h) => [h, solved(h), dollars(pay(0) * (HOURS - h))]), note: 'Early hours of study solve the most problems. Each one costs the same $15 in pay.' },
};
