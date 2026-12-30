import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './model.js';
const eq = assert.deepEqual;
test('joint line: 40/0, 32/8, 0/24, straight between', () => {
  eq([0, 8, 24].map(T.frontier), [40, 32, 0]);
  for (let p = 0; p < 8; p++) eq(T.frontier(p) - T.frontier(p + 1), 1);
  for (let p = 8; p < 24; p++) eq(T.frontier(p) - T.frontier(p + 1), 2);
});
test('a pot costs Ana 2 loaves and Ben 1', () => eq([T.cost(T.ANA), T.cost(T.BEN)], [2, 1]));
test('Ben cooks 0, 4, 8 of the 8 pots: 24, 28, 32 loaves', () => {
  eq([0, 4, 8].map((k) => { const { a, b } = T.split(k), d = T.total(T.day(a, b)); eq(d.pots, 8); return d.loaves; }), [24, 28, 32]);
  eq(T.even(), { ana: { loaves: 24, pots: 4 }, ben: { loaves: 4, pots: 4 } });
});
test('no split of the hours beats the line', () => { for (let a = 0; a <= 8; a += 0.5) for (let b = 0; b <= 8; b += 0.5) { const d = T.total(T.day(a, b)); assert.ok(d.loaves <= T.frontier(d.pots) + 1e-9); } });
test('4 pots for 6 loaves: 26+4 and 6+4, two better each', () => { eq(T.swap(1.5), { ana: { loaves: 26, pots: 4 }, ben: { loaves: 6, pots: 4 } }); eq(T.gain(1.5), { ana: 2, ben: 2 }); });
test('both gain only between 1 and 2 loaves a pot, and the gains always add to 4', () => { for (let p = 0.5; p <= 2.5; p += 0.25) { const g = T.gain(p); eq(g.ana > 0 && g.ben > 0, p > 1 && p < 2); eq(g.ana + g.ben, 4); } });
test('a lawn costs Dee 1.5 windows and Eli 2', () => eq([T.sums.dee(), T.sums.eli()], ['1.5', '2']));
