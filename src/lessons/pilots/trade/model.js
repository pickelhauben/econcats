// One shared working day, made up for this lesson. Two goods, two people, steady output every hour.
//   Ana makes 4 loaves or 2 pots of soup in an hour. Ben makes 1 of either. Each works 8 hours. They need 8 pots.
// Every number in the scene, the graph, the table and the words comes from here.
export const HOURS = 8, NEED = 8, ANA = { loaves: 4, pots: 2 }, BEN = { loaves: 1, pots: 1 };
/** Bread given up for one pot of soup. */
export const cost = (who) => who.loaves / who.pots;
export const most = { ana: { loaves: HOURS * ANA.loaves, pots: HOURS * ANA.pots }, ben: { loaves: HOURS * BEN.loaves, pots: HOURS * BEN.pots } };
/** What gets made when Ana spends a hours on soup, Ben spends b, and the rest goes to bread. */
export const day = (a, b) => ({ ana: { loaves: (HOURS - a) * ANA.loaves, pots: a * ANA.pots }, ben: { loaves: (HOURS - b) * BEN.loaves, pots: b * BEN.pots } });
export const total = (d) => ({ loaves: d.ana.loaves + d.ben.loaves, pots: d.ana.pots + d.ben.pots });
/** Hours of soup for each when Ben cooks k of the pots needed and Ana cooks the rest. */
export const split = (k, need = NEED) => ({ a: (need - k) / ANA.pots, b: k / BEN.pots });
/** The least bread given up for this much soup: whoever gives up less cooks first. */
export const best = (pots) => split(Math.min(most.ben.pots, pots), pots);
export const frontier = (pots) => { const { a, b } = best(pots); return total(day(a, b)).loaves; };
/** The even split of the soup, which is what each compares a trade with. */
export const even = () => { const { a, b } = split(NEED / 2); return day(a, b); };
export const TRADED = NEED / 2; // pots Ben hands over
/** Ana only bakes, Ben only cooks, then Ben swaps TRADED pots for bread at this price (loaves a pot). */
export const swap = (price, done = 1) => { const d = day(0, HOURS), L = price * TRADED * done, P = TRADED * done; return { ana: { loaves: d.ana.loaves - L, pots: P }, ben: { loaves: d.ben.loaves + L, pots: d.ben.pots - P } }; };
export const gain = (price) => ({ ana: swap(price).ana.loaves - even().ana.loaves, ben: swap(price).ben.loaves - even().ben.loaves });
/** The new problem: windows and lawns in a day. */
export const DEE = { windows: 6, lawns: 4 }, ELI = { windows: 2, lawns: 1 };
export const n1 = (x) => String(Math.round(x * 100) / 100);
/** Names that the words can use, as {name args}. */
export const sums = {
  loaves: (a, b) => n1(total(day(a, b)).loaves), pots: (a, b) => n1(total(day(a, b)).pots), ana: (x) => n1(day(x, 0).ana.loaves), ben: (x) => n1(day(0, x).ben.loaves),
  costA: () => n1(cost(ANA)), costB: () => n1(cost(BEN)), front: (p) => n1(frontier(p)), evenly: () => n1(total(even()).loaves), more: () => n1(frontier(NEED) - total(even()).loaves),
  anaKeeps: (p) => n1(swap(p).ana.loaves), benGets: (p) => n1(swap(p).ben.loaves), paid: (p) => n1(p * TRADED), anaEven: () => n1(even().ana.loaves), benEven: () => n1(even().ben.loaves), gainA: (p) => n1(gain(p).ana), gainB: (p) => n1(gain(p).ben),
  dee: () => n1(DEE.windows / DEE.lawns), eli: () => n1(ELI.windows / ELI.lawns),
};
