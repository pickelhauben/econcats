// Ana and Ben's kitchen: the shapes, where they stand, and the graph they fold into. Every number comes from model.js.
import story from './story.json';
import { HOURS, NEED, most, day, total, split, best, frontier, even, swap, gain, n1, DEE, ELI } from './model.js';
import { NONE, clamp, ease, mix } from '../../kit/stage.js';
import { move, mul, turnX, turnY } from '../../kit/ink.js';
import { WOOD, PAPER, hex } from '../../kit/shapes.js';
import { plane as draw, alone } from '../../kit/graph.js';
import { addCat, poseCat } from '../../kit/cats.js';
import catA from '../../kit/cats/cat-A-small.js';
import catB from '../../kit/cats/cat-B-small.js';
import catC from '../../kit/cats/cat-C-small.js';

// One loaf is U tall and one pot takes PW of the table, standing or folded. These two lengths carry the numbers.
const U = 0.0165, PW = 0.0345, XR = 0.125, XL = -0.87, LOAVES = most.ana.loaves + most.ben.loaves, POTS = most.ana.pots + most.ben.pots, TOP = 40 * U + 0.045, STACK = 0.031;
const COPPER = [0.8, 0.4, 0.14], GREEN = [0.24, 0.47, 0.38], DAWN = [1, 0.9, 0.68, 0.75], FIRE = [1, 0.62, 0.24, 1];

function build(B) {
  const { next, at, box, lathe, ball, solid, stroke, house, hero, rod, thin } = B;
  [[-0.86, 0.17, 0.2, 0.09], [-0.66, 0.2, 0.3, 0], [-0.44, 0.21, 0.24, 0.1], [-0.22, 0.17, 0.33, 0], [0.22, 0.2, 0.27, 0.1], [0.43, 0.18, 0.35, 0], [0.64, 0.21, 0.22, 0.09], [0.85, 0.17, 0.29, 0]].forEach((h, i) => house(i, ...h));
  // the shared kitchen, in two walls that fold away
  const wall = (name, x0, x1) => { next(name); box(x0, 0, -0.012, x1, 0.4, 0, { c: [0.93, 0.885, 0.79] }); box(x0, 0, 0, x1, 0.1, 0.006, { c: hex('#B9C4B0') }); box(x0 - 0.004, 0.4, -0.018, x1 + 0.004, 0.414, 0.012, { c: WOOD }); box(x0, 0.1, 0, x1, 0.108, 0.011, { c: WOOD, ink: 0.7 }); };
  const windowAt = (x, y, w, h) => { box(x - w / 2 - 0.009, y - 0.009, 0, x + w / 2 + 0.009, y + h + 0.009, 0.007, { c: WOOD }); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) box(x - w / 2 + (i * w) / 2 + 0.003, y + (j * h) / 2 + 0.003, 0.007, x - w / 2 + ((i + 1) * w) / 2 - 0.003, y + ((j + 1) * h) / 2 - 0.003, 0.0085, { c: PAPER, kind: 7, ink: 0.7 }); box(x - w / 2 - 0.016, y - 0.02, 0, x + w / 2 + 0.016, y - 0.009, 0.022, { c: WOOD }); };
  const shelf = (x0, x1, y, things) => { box(x0, y, 0, x1, y + 0.006, 0.034, { c: WOOD }); things.forEach(([x, r, h, c, k]) => at(move(x, y + 0.006, 0.018), () => { lathe(k ? [[0, 0], [r * 0.8, 0], [r, h * 0.4], [r * 0.6, h * 0.8], [r * 0.75, h]] : [[0, 0], [r, 0], [r, h * 0.8], [r * 0.7, h * 0.86], [r * 0.7, h], [0, h]], { c: hex(c), n: 10, ink: 0.8 }); })); };
  const pan = (x, y, r) => { stroke([x, y + r + 0.03, 0.012], [x, y + r, 0.012], [0, 0, 1], [0, 0, 1], 2); at(mul(move(x, y, 0.008), turnX(Math.PI / 2)), () => lathe([[0, 0], [r, 0], [r * 1.05, 0.009], [r * 0.92, 0.009], [r * 0.88, 0.003], [0, 0.003]], { c: hex('#B5713F'), n: 14, ink: 0.9 })); };
  wall('wallA', -0.96, -0.03); windowAt(-0.62, 0.2, 0.15, 0.13); shelf(-0.47, -0.27, 0.27, [[-0.445, 0.013, 0.036, '#C9603A'], [-0.41, 0.015, 0.045, '#E2D6BE'], [-0.375, 0.012, 0.03, '#4F7F6F'], [-0.335, 0.017, 0.028, '#D9A441', 1], [-0.295, 0.012, 0.04, '#B98A6A']]);
  // the bread oven
  next('oven');
  box(-0.24, 0, 0.004, -0.06, 0.19, 0.09, { c: hex('#C98F66') }); box(-0.25, 0.19, 0, -0.05, 0.203, 0.098, { c: WOOD }); box(-0.185, 0.203, 0.01, -0.115, 0.43, 0.06, { c: hex('#C98F66') });
  for (let r = 0; r < 4; r++) stroke([-0.24, 0.035 + r * 0.04, 0.0905], [-0.06, 0.035 + r * 0.04, 0.0905], [0, 0, 1], [0, 0, 1], 0, 0.6);
  { const arch = [[-0.198, 0.06], [-0.102, 0.06], [-0.102, 0.105], [-0.112, 0.13], [-0.132, 0.145], [-0.168, 0.145], [-0.188, 0.13], [-0.198, 0.105]]; solid([arch.map(([x, y]) => [x, y, 0.0915])], { c: PAPER, kind: 7, ink: 1.2 }); }
  wall('wallB', 0.03, 0.96); windowAt(0.68, 0.2, 0.15, 0.13); rod([0.27, 0.335, 0.014], [0.53, 0.335, 0.014], 0.003, { c: hex('#5B4A3A') }); [[0.3, 0.022], [0.355, 0.027], [0.415, 0.02], [0.465, 0.024], [0.51, 0.017]].forEach(([x, r]) => pan(x, 0.3 - r, r)); shelf(0.8, 0.94, 0.27, [[0.825, 0.012, 0.042, '#4F7F6F'], [0.86, 0.016, 0.026, '#E2D6BE', 1], [0.905, 0.014, 0.036, '#C9603A']]);
  // the stove
  box(0.79, 0, 0.004, 0.94, 0.12, 0.085, { c: hex('#59645F') }); box(0.782, 0.12, 0, 0.948, 0.13, 0.092, { c: hex('#77817B') }); box(0.81, 0.03, 0.085, 0.92, 0.085, 0.088, { c: hex('#47514D') }); box(0.83, 0.052, 0.088, 0.9, 0.066, 0.0895, { c: PAPER, kind: 7, ink: 0.7 }); at(move(0.865, 0.13, 0.045), () => lathe([[0, 0], [0.03, 0], [0.034, 0.006], [0.034, 0.045], [0.036, 0.047], [0.012, 0.058], [0, 0.059]], { c: hex('#7FA391'), n: 14 }));

  next('ana'); thin(0.75, () => hero({ skin: '#C98F66', coat: '#C9603A', hair: '#2B2420', legs: '#4A4F58', apron: '#F2E8D2', style: 'bun', hold: 1 }));
  next('ben'); thin(0.75, () => hero({ skin: '#F0CBA8', coat: '#4F7F6F', hair: '#8C5A2B', legs: '#6A5645', apron: '#E9DFC8', style: 'cap', hold: 1 }));
  for (const s of ['A', 'B']) { next(`rack${s}`); box(-0.03, 0, -0.006, -0.022, (s === 'A' ? 33 : 10) * U, 0.004, { c: WOOD, ink: 0.8 }); box(0.022, 0, -0.006, 0.03, (s === 'A' ? 33 : 10) * U, 0.004, { c: WOOD, ink: 0.8 }); }
  // a tin loaf with a paper band in its baker's color
  const cut = [[-0.0205, 0], [0.0205, 0], [0.0225, 0.0062], [0.0195, 0.0126], [0.0105, 0.0157], [-0.0105, 0.0157], [-0.0195, 0.0126], [-0.0225, 0.0062]], prism = (x0, x1, s, o, ends) => { const P = (x, [z, y]) => [x, y * s, z * s], f = cut.map((p, i) => { const q = cut[(i + 1) % 8]; return [P(x0, q), P(x1, q), P(x1, p), P(x0, p)]; }); if (ends) f.push(cut.map((p) => P(x1, p)).reverse(), cut.map((p) => P(x0, p))); solid(f, { soft: 0.55, ...o }); };
  for (let i = 0; i < LOAVES; i++) { next(`loaf${i}`); thin(0.62, () => { prism(-0.026, 0.026, 1, { c: i % 3 ? hex('#D9A066') : hex('#CF9358') }, true); prism(-0.0085, 0.0085, 1.03, { c: [0.98, 0.95, 0.88], mask: 1, ink: 0.7 }); for (const x of [-0.018, 0.0155]) stroke([x - 0.002, 0.0158, 0.008], [x + 0.003, 0.0158, -0.006], [0, 1, 0], [0, 1, 0], 0, 0.7); }); }
  for (let i = 0; i < POTS; i++) { next(`pot${i}`); thin(0.66, () => { lathe([[0, 0], [0.0122, 0], [0.0145, 0.004], [0.0145, 0.0205]], { c: [0.93, 0.9, 0.83], mask: 1, n: 14 }); lathe([[0.0155, 0.0205], [0.0155, 0.023], [0.0065, 0.0285], [0, 0.0292]], { c: [0.95, 0.92, 0.86], n: 14 }); ball(0, 0.0315, 0, 0.0028, { c: hex('#5B4A3A'), n: 7 }); for (const s of [-1, 1]) box(s * 0.0155 - 0.0022, 0.014, -0.004, s * 0.0155 + 0.0022, 0.0172, 0.004, { c: hex('#5B4A3A') }); }); }
  next('strA'); rod([0, 0, 0], [1, 0, 0], 0.0042, { c: hex('#B4602B'), ink: 1.1 }); next('strB'); rod([0, 0, 0], [1, 0, 0], 0.0042, { c: hex('#375D52'), ink: 1.1 });
  for (const D of [catA, catB, catC]) addCat(B, D);
  next('bead'); ball(0, 0, 0, 0.0115, { c: hex('#1D302B'), n: 12 });
}

const line = (stand, x0, y0, x1, y1, z, k) => { const dx = (x1 - x0) * k, dy = (y1 - y0) * k, l = Math.hypot(dx, dy) || 1e-6; return mul(stand, new Float32Array([dx, dy, 0, 0, -dy / l, dx / l, 0, 0, 0, 0, 1, 0, x0, y0, z, 1])); };
/** Everything about the kitchen that the drawing and the words both need. */
function facts(t) {
  const d = t.swap > 0.5 ? swap(t.price) : day(t.a, t.b), T = total(d);
  return { d, T, joined: t.join > 0.5 };
}
/** Where each cat sits: in the street, beside two separate kitchens, and out of the way of the shared table. [x, z] */
const SEATS = { A: [[0.05, -0.33], [-0.3, -0.42], [-0.22, -0.42]], C: [[0.25, -0.3], [0.625, -0.42], [-0.5, -0.42]], B: [[0.45, -0.34], [0.84, -0.4], [-0.78, -0.42]] };
const seat = (k, open, J) => { const [a, b, c] = SEATS[k]; return [mix(a[0], mix(b[0], c[0], J), open), mix(a[1], mix(b[1], c[1], J), open)]; };
function pose({ t, put, S, stand, card, L, up }) {
  const open = S('open', t.open, 6), J = S('join', t.join, 9), lit = mix(1, 0.62, L), bare = t.bare > 0.5, hide = bare ? 0 : 1;
  const street = ease((1 - open) * up), room = ease(open * up);
  for (let i = 0; i < 8; i++) put(`house${i}`, card(street), { ink: 0.85, tint: [1, 0.86, 0.55, 0.9] });
  put('wallA', card(room), { ink: 0.85, tint: DAWN }); put('oven', card(room), { ink: 0.85, tint: FIRE }); put('wallB', card(room), { ink: 0.85, tint: DAWN });
  const who = (n, sx, x) => { const s = 2.75 * up; put(n, up < 0.02 ? NONE : mul(move(mix(sx, x, open), 0, mix(-0.4, -0.46, open)), move(0, 0, 0, 2.75, s, 2.75))); };
  who('ana', -0.33, mix(-0.55, 0.36, J)); who('ben', -0.12, mix(0.29, 0.72, J));
  const feet = new Float32Array(12);
  // the three cats: they watch the pots, and are pleased when a swap or a split leaves everyone better off
  { const g = gain(t.price), glad = t.swap > 0.5 && g.ana > 0 && g.ben > 0 ? 1 : 0, sour = t.swap > 0.5 && (g.ana < 0 || g.ben < 0) ? 1 : 0, s = 0.55 * up, look = S('look', t.join > 0.5 ? 1 : t.b / 8, 4), nod = S('glad', glad, 6), wag = S('wag', glad ? 1 : sour ? -0.7 : 0, 3);
    ['A', 'B', 'C'].forEach((k, i) => {
      const [x, z] = seat(k, open, J), gone = up < 0.12 || (bare && open > 0.5), side = Math.max(-1, Math.min(1, (XR + 0.14 - x) * 4)) * open; // side: which way the shared table is
      feet.set([x + 0.012, z + 0.03, 0.12, gone ? 0 : 0.8 * up], i * 4);
      poseCat(put, k, gone ? null : mul(mul(move(x, 0.001 + 0.012 * Math.sin(Math.min(1, Math.abs(x) / 0.6) * Math.PI), z), turnY(mix([0.42, -0.5, -0.18][i], side * 0.42, open))), move(0, 0, 0, s)), { eyes: glad ? 'happy' : 'open', mouth: glad ? 'smile' : sour ? 'sad' : 'open', tail: wag * 9, head: [-4 * nod + (sour ? 4 : 0), side * 9 + (look - 0.5) * 8, nod * 4], look: [side * 0.7 + (look - 0.5) * 0.5, sour ? -0.5 : 0] });
    });
  }
  const shown = open * hide, XA = mix(XL, XR, J), an = (HOURS - t.a) * 4, bn = HOURS - t.b, away = t.swap * t.price * 4, given = t.swap * 4;
  const rack = room * (1 - J * 0.999); put('rackA', rack > 0.02 ? mul(stand, move(XA - STACK, 0, 0.03, 1, rack, 1)) : NONE, { ink: 0.7 }); put('rackB', rack > 0.02 ? mul(stand, move(XR - STACK, 0, 0.03, 1, rack, 1)) : NONE, { ink: 0.7 });
  const thing = (name, on, x, y, tint, wide) => put(name, on > 0.02 ? mul(stand, move(x, y, 0.055, mix(0.5, 1, on) * wide, on, on)) : NONE, { tint: [...tint, 0.95], ink: lit, show: mix(1, 0.4, L) });
  for (let i = 0; i < LOAVES; i++) {
    const mine = i < 32, j = mine ? i : i - 32, on = S(`l${i}`, clamp((mine ? an : bn) - j) * shown, 12);
    const from = mine ? { x: XA - STACK, y: j } : { x: XR - STACK, y: j + an * J }, k = mine ? S(`lo${i}`, 31 - i + 0.5 < away ? 1 : 0, 5) : 0, e = ease(k), hop = Math.sin(Math.PI * k) * 0.1;
    thing(`loaf${i}`, on, mix(from.x, XR - STACK, e), mix(from.y, 31 - i, e) * U + hop, mine ? COPPER : GREEN, 1);
  }
  for (let i = 0; i < POTS; i++) {
    const mine = i < 16, j = mine ? i : i - 16, on = S(`p${i}`, clamp((mine ? t.a * 2 : t.b) - j) * shown, 12);
    const from = mine ? XA + (j + 0.5 + t.b * J) * PW : XR + (j + 0.5) * PW, k = mine ? 0 : S(`po${i}`, 7 - j + 0.5 < given ? 1 : 0, 5), e = ease(k), hop = Math.sin(Math.PI * k) * 0.14;
    thing(`pot${i}`, on, mix(from, XL + (7 - j + 0.5) * PW, e), hop, mine ? COPPER : GREEN, 1);
  }
  const str = ease(t.lines) * hide, z = 0.088, ax = mix(XL, XR + 8 * PW, J), by = 32 * U * J;
  put('strA', str > 0.01 ? line(stand, ax, 32 * U, ax + 16 * PW, 0, z, str) : NONE, { show: 1 - L }); put('strB', str > 0.01 ? line(stand, XR, by + 8 * U, XR + 8 * PW, by, z, str) : NONE, { show: 1 - L });
  const T = total(day(t.a, t.b)), bead = S('bead', t.join > 0.95 && t.show > 0.5 && !bare ? 1 : 0, 10); put('bead', bead > 0.02 ? mul(stand, move(XR + T.pots * PW, T.loaves * U, 0.09, bead)) : NONE, { show: 1 - L });
  return { feet, glow: [-0.2, -0.1, -0.44, room * 0.8], data: { ana: Math.round(an * 100) / 100, ben: Math.round(bn * 100) / 100, pots: Math.round(T.pots * 100) / 100, loaves: Math.round(T.loaves * 100) / 100, away: Math.round(away * 100) / 100 } };
}

const plane = (k) => draw({ k, top: TOP, x0: XR, ux: PW, uy: U });
const word = { a: 'Ana', b: 'Ben' }, some = (x, one) => `${n1(x)} ${one}${x === 1 ? '' : one === 'loaf' ? '' : 's'}`.replace(/loaf$/, x === 1 ? 'loaf' : 'loaves');
/** Drawn over the standing set: the marks to compare with. */
function marks(G, t, { wide }) {
  if (t.open < 0.5 || t.bare > 0.5) return ''; let g = ''; const X = (x) => (x - XR) / PW;
  if (t.join > 0.95 && t.show) { const T = total(day(t.a, t.b)); g += G.path('thread', [[0, T.loaves], [T.pots, T.loaves], [T.pots, 0]]); }
  if (t.swap > 0.5 && t.show) { const e = even(), z = X(XL); for (const [x, v, l] of [[z, e.ana.loaves, 2], [0, e.ben.loaves, 7.6]]) g += G.path('thread', [[x - 1.9, v], [x + (wide ? l : 1.2), v]]) + (!wide ? '' : G.text('tick', x + l + 0.3, v, `even split: ${v}`, 'start', 0, 5)); }
  if (t.lines > 0.95 && t.join < 0.05) g += G.text('word', X(XL) + 8.6, 17, 'Ana: 2 loaves a pot') + (wide ? G.text('word', 5.4, 4.6, 'Ben: 1 loaf a pot') : G.text('word', 5, 6.4, 'Ben: 1 loaf') + G.text('word', 5, 6.4, 'a pot', 'start', 0, 17));
  if (t.lines > 0.95 && t.join > 0.95) g += G.text('word', 4.6, 37.2, 'Ben’s string') + G.text('word', 16.6, 17, 'Ana’s string');
  return g;
}
function labels(t, { wide }) {
  if (t.open < 0.5 || !t.show || t.bare > 0.5) return []; const { d, T, joined } = facts(t), out = [];
  if (joined) return [{ id: 'loaves', big: n1(T.loaves), small: T.loaves === 1 ? 'loaf' : 'loaves', at: [XR - STACK, T.loaves * U + 0.05], ax: 0.5 }, { id: 'pots', big: n1(T.pots), small: T.pots === 1 ? 'pot' : 'pots', at: [XR + T.pots * PW + 0.055, 0.035] }];
  const g = gain(t.price), plus = (x) => (t.swap < 0.5 ? '' : !wide ? (x > 0 ? `+${n1(x)}` : x < 0 ? `−${n1(-x)}` : '+0') : x > 0 ? `${n1(x)} better off` : x < 0 ? `${n1(-x)} worse off` : 'no better off');
  for (const [k, x, c, who, v] of [['ana', XL, 'copper', 'Ana', g.ana], ['ben', XR, 'green', 'Ben', g.ben]]) {
    out.push({ id: `${k}L`, c, big: n1(d[k].loaves), small: d[k].loaves === 1 ? 'loaf' : 'loaves', extra: plus(v), at: [x - STACK + (t.swap > 0.5 ? 0.03 : 0), d[k].loaves * U + (t.swap > 0.5 ? 0.062 : 0.05)] });
    if (d[k].pots > 0 && (wide || t.swap < 0.5)) out.push({ id: `${k}P`, c, big: n1(d[k].pots), small: d[k].pots === 1 ? 'pot' : 'pots', at: [x + d[k].pots * PW + 0.055, 0.035] });
  }
  return out;
}
/** The graph the kitchen folds into. */
function graph(G, t, { told, beat }) {
  if (t.bare > 0.5) return garden(G, t.bare > 1.5 || told);
  let g = ''; for (const v of [10, 20, 30, 40]) g += G.path('grid', [[0, v], [24, v]]) + G.text('tick', 0, v, v, 'end', -0.0585 * G.k, 5); for (const v of [4, 8, 12, 16, 20, 24]) g += G.path('grid', [[v, 0], [v, 40]]) + G.text('tick', v, 0, v, 'middle', 0, 19);
  g += G.rough('axis', [0, 42], [0, 0], 0.7) + G.rough('axis', [0, 0], [24.4, 0], 0.7) + G.text('axis-name', 0, 42, 'Loaves of bread', 'start', 10, 2) + G.text('axis-name', 24, 0, 'Pots of soup', 'end', 0, 39);
  g += G.rough('green', [0, 40], [8, 32]) + G.rough('copper', [8, 32], [24, 0]) + G.square('green-dot', 0, 40, 5) + G.square('', 8, 32, 5) + G.dot('copper-dot', 24, 0, 5.5);
  if (!beat?.check || told) g += G.text('name green-name', 4, 36, 'Ben cooks: 1 loaf a pot', 'start', 12, -6) + G.text('name copper-name', 15, 18, 'Ana helps:', 'start', 12, -4) + G.text('name copper-name', 15, 18, '2 loaves a pot', 'start', 12, 15);
  const e = even(), T = total(day(t.a, t.b)), E = total(e); g += G.dot('old', E.pots, E.loaves, 6) + G.text('word', E.pots, E.loaves, 'Even split: 28', 'end', -12, 6);
  g += G.path('thread', [[0, T.loaves], [T.pots, T.loaves], [T.pots, 0]]) + G.dot('', T.pots, T.loaves, 7.5);
  if (Math.abs(T.pots - 8) < 0.05 && Math.abs(T.loaves - 32) < 0.05) g += G.span('span', 8, 28.9, 8, 31.1, 0);
  if (T.pots > 7.9 && T.pots < 22.5) g += T.pots < 9.5 ? G.text('word', T.pots, T.loaves, `${n1(T.pots)} pots, ${n1(T.loaves)} loaves`, 'start', 13, 2) : G.text('word', T.pots, T.loaves, `${n1(T.pots)} pots, ${n1(T.loaves)} loaves`, 'end', -12, 20);
  return g;
}
/** The new problem, on fresh axes. The two lines appear once it is answered. */
function garden(G0, told) {
  const G = draw({ k: G0.k, top: TOP, x0: XR, ux: PW * 4.6, uy: U * 5.6 }); let g = '';
  for (let v = 1; v <= 7; v++) g += G.path('grid', [[0, v], [5, v]]) + G.text('tick', 0, v, v, 'end', -9, 5); for (let v = 1; v <= 5; v++) g += G.path('grid', [[v, 0], [v, 7]]) + G.text('tick', v, 0, v, 'middle', 0, 19);
  g += G.rough('axis', [0, 7.3], [0, 0], 0.7) + G.rough('axis', [0, 0], [5.1, 0], 0.7) + G.text('axis-name', 0, 7.3, 'Windows washed in a day', 'start', 10, 0) + G.text('axis-name', 5, 0, 'Lawns mowed in a day', 'end', 0, 39);
  if (told) g += G.rough('copper', [0, DEE.windows], [DEE.lawns, 0]) + G.rough('green', [0, ELI.windows], [ELI.lawns, 0]) + G.text('name copper-name', 2, 3, 'Dee: 1.5 windows a lawn', 'start', 12, -4) + G.text('name green-name', 1, 0, 'Eli: 2 windows a lawn', 'start', 10, -12) + G.dot('copper-dot', 0, 6, 5.5) + G.dot('copper-dot', 4, 0, 5.5) + G.square('green-dot', 0, 2, 5) + G.square('green-dot', 1, 0, 5);
  return g;
}
function reading(t, { beat }) {
  if (t.bare > 0.5) return { strong: 'A new day, two new jobs', rest: '' };
  if (!t.show || beat.gate) return beat.ch === 'swap' ? { strong: 'Ana has 32 loaves. Ben has 8 pots.', rest: ' No swap yet.' } : { strong: '16 hours of work', rest: ': 8 for Ana and 8 for Ben' };
  const { d, T, joined } = facts(t);
  if (t.swap > 0.5) { const g = gain(t.price), v = (x) => (x > 0 ? `${n1(x)} more than the even split` : x < 0 ? `${n1(-x)} fewer than the even split` : 'the same as the even split'); return { strong: `${some(t.price, 'loaf')} a pot`, rest: `: Ana keeps ${n1(d.ana.loaves)} loaves, ${v(g.ana)}. Ben gets ${n1(d.ben.loaves)}, ${v(g.ben)}.` }; }
  if (joined) return { strong: `${some(T.pots, 'pot')} and ${some(T.loaves, 'loaf')}`, rest: ` together. Ana cooks ${n1(d.ana.pots)}, Ben cooks ${n1(d.ben.pots)}.` };
  return { strong: `Ana: ${some(d.ana.loaves, 'loaf')}, ${some(d.ana.pots, 'pot')}`, rest: `. Ben: ${some(d.ben.loaves, 'loaf')}, ${some(d.ben.pots, 'pot')}.` };
}

const VIEWS = {
  street: { at: [-0.12, 0.13, -0.42], pitch: 9, wide: 1.36, tall: 0.62 }, read: { at: [0, 0.215, 0], pitch: 40, wide: 2.16, tall: 1.36 }, shared: { at: [0.02, 0.215, 0], pitch: 38, wide: 2.12, tall: 1.36 }, graph: { at: [0, 0, 0], pitch: 66, wide: 2.16, tall: 1.27 },
  s_street: { at: [-0.19, 0.135, -0.42], pitch: 9, wide: 0.88, tall: 0.5 }, s_read: { at: [-0.18, 0.28, -0.38], pitch: 17, wide: 1.76, tall: 0.86 }, s_ana: { at: [-0.55, 0.28, -0.38], pitch: 16, wide: 0.98, tall: 0.8 }, s_ben: { at: [0.4, 0.16, -0.38], pitch: 16, wide: 0.86, tall: 0.55 }, s_shared: { at: [0.5, 0.33, -0.38], pitch: 14, wide: 1.06, tall: 0.88 }, s_graph: { at: [0.5, 0, -0.17], pitch: 78, wide: 1.08, tall: 0.95 },
};
const loaves = (v) => `${n1(v)} ${v === 1 ? 'loaf' : 'loaves'}`;
export default {
  // the two other places to look from. size: how much of the kitchen a close-up shows
  looks: {
    eye: { at: [0, 0.1, -0.42], pitch: 5, wide: 2.05, tall: 1.2 },
    close: [
      { name: 'Ana', at: (t) => [t.open > 0.5 ? mix(-0.55, 0.36, t.join) : -0.33, 0.17, -0.43], size: 0.3, turn: 9 }, { name: 'Ben', at: (t) => [t.open > 0.5 ? mix(0.29, 0.72, t.join) : -0.12, 0.17, -0.43], size: 0.3, turn: -9 },
      ...[['A', 'The curious cat'], ['B', 'The scholar cat'], ['C', 'The sly cat']].map(([k, name]) => ({ name, at: (t) => { const [x, z] = seat(k, t.open, t.join); return [x, 0.115, z]; }, size: 0.27, turn: 8 })),
      { name: 'The oven', when: (t) => t.open > 0.5, at: () => [-0.17, 0.13, -0.5], size: 0.26, turn: -8 }, { name: 'The bread', when: (t) => t.open > 0.5 && t.show, at: (t) => [mix(XL, XR, t.join) - STACK + 0.12, 0.3, -0.36], size: 0.46, turn: -8 },
    ],
  },
  story, start: { a: 0, b: 0, join: 0, lines: 0, swap: 0, price: 1.5, fold: 0, open: 0, show: 1, bare: 0 }, steps: ['show', 'bare'], views: VIEWS, top: TOP, build, pose, plane, marks, labels, graph, reading,
  sliders: {
    share: { label: 'Pots that Ben cooks, out of 8', min: 0, max: 8, step: 1, ends: ['Ana cooks all', 'Ben cooks all'], less: 'One pot fewer for Ben', moreOf: 'One more pot for Ben', format: (v) => `Ben cooks ${v} of 8 pots`, read: (t) => t.b, apply: (v) => split(v), grip: (t) => ({ at: [XR + NEED * PW, total(day(t.a, t.b)).loaves * U, 0.1], per: U, up: true }) },
    pots: { label: 'Pots of soup they want', min: 0, max: 24, step: 1, ends: ['0', '8', '16', '24'], less: 'One pot fewer', moreOf: 'One more pot', format: (v) => `${v} pots`, read: (t) => t.a * 2 + t.b, apply: (v) => best(v), grip: (t) => { const p = t.a * 2 + t.b; return { at: [XR + p * PW, frontier(p) * U], per: PW }; } },
    price: { var: 'price', label: 'Loaves for one pot', min: 0.5, max: 2.5, step: 0.25, ends: ['0.5', '1', '1.5', '2', '2.5'], less: 'A lower price for a pot', moreOf: 'A higher price for a pot', format: (v) => `${loaves(v)} a pot` },
  },
  chart: (t, c) => { const G = plane(560); return alone(G, graph(G, t.bare > 0.5 ? { ...t, bare: 0 } : t, c), { left: 0, right: 560 }); },
};
export const still = () => { const G = plane(560); return alone(G, graph(G, { a: 0, b: 8, bare: 0 }, {}), { left: 0, right: 560 }); };
