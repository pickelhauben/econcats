import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from './model.js';
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);
test('planned spending is 200 + Y/3, then 180 + Y/3', () => { for (const Y of [0, 150, 270, 300]) { near(D.spending(Y), 200 + Y / 3); near(D.spending(Y, 1), 180 + Y / 3); } });
test('settles at 300, then 270', () => { near(D.settles(), 300); near(D.settles(1), 270); near(D.spending(270, 1), 270); });
test('jobs and unemployment', () => { assert.equal(D.pct(D.rate(300)), '6.3%'); assert.equal(D.pct(D.rate(270)), '15.6%'); assert.equal(D.pct(D.rate(285)), '10.9%'); near(D.jobs(270), 270); });
test('rounds 20.0, 26.7, 28.9, 29.6 towards 30, each following from the income before', () => {
  assert.deepEqual([1, 2, 3, 4].map((n) => D.lost(n).toFixed(1)), ['20.0', '26.7', '28.9', '29.6']); near(D.lost(40), 30);
  let Y = 300; for (let n = 1; n < 12; n++) { Y = D.spending(Y, 1); near(D.output(n), Y); }
});
test('multiplier 1.5', () => near(D.TIMES, 1.5));
test('public spending: 10 gives 285, 20 gives 300, more leaves 300', () => { near(D.settles(1, 10), 285); near(D.settles(1, 20), 300); near(D.settles(1, 30), 300); near(D.output(60, 10), 285); near(D.over(1, 30), 10); near(D.over(1, 20), 0); });
test('gap 30 along the axis, line shifts by 20', () => { near(300 - D.settles(1), 30); near(D.spending(300) - D.spending(300, 1), 20); });
test('the other town loses 20', () => near(D.otherFall(), 20));
