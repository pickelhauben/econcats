// One made-up town, one week at a time. Money is in thousands of dollars a week.
//   Planned spending = private spending that doesn't depend on income + public spending + a third of income
//   Prices are fixed, each job makes $1,000 a week, and the labor force doesn't change.
// Every number in the scene, the graph, the table and the words comes from here.
export const FULL = 300, LABOR = 320, PER_JOB = 1, SHARE = 1 / 3, BASE = 200, DROP = 20;
export const TIMES = 1 / (1 - SHARE); // an invented teaching number, not an estimate
/** What people plan to buy at this income. cut: how much of the drop has happened, 0 to 1. */
export const spending = (Y, cut = 0, G = 0) => BASE - DROP * cut + G + SHARE * Y;
/** Output lost after n rounds of cutting back. Rounds are steps in the argument, not weeks. */
export const lost = (n) => (DROP * (1 - Math.pow(SHARE, n))) / (1 - SHARE);
/** Where output settles, never above what the town can make. */
export const settles = (cut = 0, G = 0) => Math.min(FULL, (BASE - DROP * cut + G) * TIMES);
/** Output on the way: n rounds after the drop, plus what public spending has added back. */
export const output = (n, G = 0) => Math.min(FULL, FULL - lost(n) + G * TIMES);
/** Spending that the town has no room to meet. */
export const over = (cut, G) => Math.max(0, spending(FULL, cut, G) - FULL);
export const jobs = (Y) => Y / PER_JOB, idle = (Y) => LABOR - jobs(Y), rate = (Y) => (100 * idle(Y)) / LABOR;
export const usd = (x) => '$' + Math.round(x * 1000).toLocaleString('en-US');
export const pct = (x) => x.toFixed(1) + '%';
/** The new problem: another town that spends half of each extra dollar at home. */
export const OTHER = { share: 1 / 2, drop: 10 };
export const otherFall = () => OTHER.drop / (1 - OTHER.share);
/** Names that the words can use, as {name args}. */
export const sums = {
  full: () => usd(FULL), base: () => usd(BASE), base2: () => usd(BASE - DROP), drop: () => usd(DROP), again: (Y) => usd(SHARE * Y), plan: (Y, c, G) => usd(spending(Y, c, G)), out: (n, G) => usd(output(n, G)), end: (c, G) => usd(settles(c, G)), gap: () => usd(FULL - settles(1, 0)),
  round: (n) => usd(DROP * Math.pow(SHARE, n - 1)), jobs: (c, G) => String(Math.round(jobs(settles(c, G)))), jobless: (c, G) => String(Math.round(idle(settles(c, G)))), cutjobs: () => String(Math.round(FULL - settles(1, 0))), rate: (c, G) => pct(rate(settles(c, G))),
  force: () => String(LABOR), times: () => TIMES.toFixed(1), over: (G) => usd(over(1, G)), pub: (G) => usd(G), adds: (G) => usd(G * TIMES), other: () => usd(otherFall()), otherDrop: () => usd(OTHER.drop),
};
