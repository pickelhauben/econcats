// The town at dusk: the shapes, where they stand, and the graph they fold into. Every number comes from model.js.
import story from './story.json';
import { FULL, DROP, BASE, SHARE, spending, output, lost, settles, over, idle, rate, jobs, usd, pct, OTHER, otherFall } from './model.js';
import { NONE, clamp, ease, mix } from '../../kit/stage.js';
import { move, mul, turnX, turnY } from '../../kit/ink.js';
import { WOOD, PAPER, hex } from '../../kit/shapes.js';
import { addPerson, posePerson } from '../../kit/people.js';
import may from '../../kit/people/may.js'; import ida from '../../kit/people/ida.js'; import joe from '../../kit/people/joe.js'; import lin from '../../kit/people/lin.js'; import sam from '../../kit/people/sam.js';
import { plane as draw, alone } from '../../kit/graph.js';

// $10,000 a week is U wide along the hall and U tall in the stack, so the rope really does lie at 45 degrees.
const U = 0.0205, XR = 0.125, STACK = 0.031, TOP = 33 * U + 0.045, SETTLED = 6;
const COPPER = [0.85, 0.44, 0.16], GREEN = [0.24, 0.5, 0.4], LAMP = [1, 0.8, 0.42], PLAIN = [0.86, 0.74, 0.56];
/** Output at this point in the story. The last step of the rounds goes all the way to where they are heading. */
export const made = (t) => { const n = t.n; return n > SETTLED - 1 ? Math.min(FULL, mix(FULL - lost(SETTLED - 1), settles(1), clamp(n - SETTLED + 1)) + settles(1, t.G) - settles(1)) : output(n, t.G); };
export const facts = (t) => { const Y = made(t), S = spending(Y, t.cut, t.G); return { Y, S, unsold: Math.max(0, Y - S), over: Math.max(0, S - Y), idle: idle(Y), rate: rate(Y) }; };

/** The people looking for work, in the order they arrive: each stands for ten. turn: which way they stand, toward the notice board; head: nod, turn, tilt. */
const SEEKERS = [may, ida, joe, lin, sam], STAND = [{ turn: 0.34, head: [9, 0, 0] }, { turn: 0.2, head: [0, 8, 4] }, { turn: -0.1, head: [3, -10, -3] }, { turn: 0.3, head: [-3, 12, 0] }, { turn: -0.28, head: [5, 6, 5] }];

function build(B) {
  const { next, at, box, lathe, ball, solid, stroke, house, rod, thin } = B;
  [[-0.88, 0.17, 0.22, 0.09], [-0.67, 0.2, 0.3, 0], [-0.45, 0.21, 0.24, 0.1], [-0.23, 0.17, 0.33, 0], [0.2, 0.2, 0.27, 0.1], [0.41, 0.18, 0.35, 0], [0.62, 0.21, 0.24, 0.09], [0.86, 0.17, 0.3, 0]].forEach((h, i) => house(i, ...h));
  // the hall: one bay for every $10,000 it can make in a week
  for (let i = 0; i < 30; i++) { next(`bay${i}`); thin(0.7, () => { const w = U / 2; box(-w, 0, -0.024, w, 0.094, 0.022, { c: i % 2 ? [0.9, 0.84, 0.74] : [0.93, 0.88, 0.79], ink: 0.6 }); const a = [[-0.0068, 0.012], [0.0068, 0.012], [0.0068, 0.056], [0.0045, 0.066], [0, 0.0705], [-0.0045, 0.066], [-0.0068, 0.056]]; solid([a.map(([x, y]) => [x, y, 0.0275])], { c: PAPER, kind: 7 }); stroke([0, 0.012, 0.028], [0, 0.07, 0.028], [0, 0, 1], [0, 0, 1], 0, 0.6); }); }
  next('roof'); solid([[[0, 0.094, 0.032], [30 * U, 0.094, 0.032], [30 * U, 0.128, 0], [0, 0.128, 0]], [[30 * U, 0.094, -0.032], [0, 0.094, -0.032], [0, 0.128, 0], [30 * U, 0.128, 0]], [[0, 0.094, -0.032], [0, 0.094, 0.032], [0, 0.128, 0]], [[30 * U, 0.094, 0.032], [30 * U, 0.094, -0.032], [30 * U, 0.128, 0]]], { c: hex('#B98A6A') }); for (let i = 1; i < 10; i++) stroke([i * 3 * U, 0.095, 0.0325], [i * 3 * U, 0.127, 0.001], [0, 0.7, 0.7], [0, 0.7, 0.7], 0, 0.5);
  // the clock tower stands where the hall ends
  next('tower'); { const w = 0.05, h = 33 * U - 0.07; box(0.001, 0, -0.026, w, h, 0.024, { c: [0.88, 0.81, 0.7] }); box(-0.0, h, -0.032, w + 0.006, h + 0.012, 0.03, { c: hex('#B98A6A') }); box(0.001, h + 0.012, -0.026, w, h + 0.07, 0.024, { c: [0.9, 0.84, 0.73] }); const A = [w / 2, h + 0.12, 0]; solid([[[-0.004, h + 0.07, 0.03], [w + 0.005, h + 0.07, 0.03], A], [[w + 0.005, h + 0.07, 0.03], [w + 0.005, h + 0.07, -0.032], A], [[w + 0.005, h + 0.07, -0.032], [-0.004, h + 0.07, -0.032], A], [[-0.004, h + 0.07, -0.032], [-0.004, h + 0.07, 0.03], A]], { c: hex('#5E7B77') });
    next('clock'); at(mul(move(w / 2, h + 0.041, 0.024), turnX(Math.PI / 2)), () => lathe([[0, 0], [0.02, 0], [0.02, 0.003], [0, 0.003]], { c: PAPER, kind: 7, n: 18 })); stroke([w / 2, h + 0.041, 0.028], [w / 2, h + 0.055, 0.028], [0, 0, 1], [0, 0, 1], 0, 1.1); stroke([w / 2, h + 0.041, 0.028], [w / 2 + 0.009, h + 0.036, 0.028], [0, 0, 1], [0, 0, 1], 0, 1.1);
    next('slits'); for (let i = 0; i < 4; i++) box(w / 2 - 0.006, 0.17 + i * 0.105, 0.024, w / 2 + 0.006, 0.2 + i * 0.105, 0.0255, { c: hex('#8FA0A0'), ink: 0.7 }); }
  // crates of planned spending
  const crate = (name) => { next(name); thin(0.62, () => { box(-0.026, 0, -0.022, 0.026, U * 0.97, 0.022, { c: [0.93, 0.85, 0.7], mask: 0.35, ink: 1 }); box(-0.0265, U * 0.34, -0.0225, 0.0265, U * 0.62, 0.0225, { c: [0.96, 0.92, 0.84], mask: 1, ink: 0.7 }); for (const s of [-1, 1]) box(s * 0.0195 - 0.0025, 0, 0.022, s * 0.0195 + 0.0025, U * 0.97, 0.0238, { c: WOOD, ink: 0.7 }); }); };
  for (let i = 0; i < 20; i++) crate(`base${i}`); for (let i = 0; i < 3; i++) crate(`pub${i}`); for (let i = 0; i < 10; i++) crate(`again${i}`);
  for (let i = 0; i < 3; i++) { next(`left${i}`); thin(0.66, () => { box(-U * 0.46, 0, -0.011, U * 0.46, 0.02, 0.011, { c: [0.9, 0.79, 0.62] }); stroke([-U * 0.46, 0.0005, 0.0112], [U * 0.46, 0.0195, 0.0112], [0, 0, 1], [0, 0, 1], 0, 0.7); stroke([-U * 0.46, 0.0195, 0.0112], [U * 0.46, 0.0005, 0.0112], [0, 0, 1], [0, 0, 1], 0, 0.7); }); }
  // the square: a notice board, lamps, trees, and the people looking for work
  next('square'); for (const x of [-0.06, 0.06]) box(x - 0.005, 0, -0.005, x + 0.005, 0.15, 0.005, { c: WOOD }); box(-0.078, 0.065, 0.005, 0.078, 0.14, 0.01, { c: hex('#8E6B4A') }); solid([[[-0.088, 0.146, 0.02], [0.088, 0.146, 0.02], [0.088, 0.168, 0], [-0.088, 0.168, 0]], [[0.088, 0.146, -0.02], [-0.088, 0.146, -0.02], [-0.088, 0.168, 0], [0.088, 0.168, 0]]], { c: hex('#B4602B') }); [[-0.055, 0.092, 0.03, 0.036], [-0.012, 0.083, 0.024, 0.046], [0.026, 0.096, 0.034, 0.03]].forEach(([x, y, w, h]) => { box(x, y, 0.01, x + w, y + h, 0.011, { c: PAPER, ink: 0.8 }); for (let k = 1; k < 4; k++) stroke([x + 0.005, y + (h * k) / 4, 0.0113], [x + w - 0.005, y + (h * k) / 4, 0.0113], [0, 0, 1], [0, 0, 1], 0, 0.5); });
  for (const x of [-0.17, 0.33]) { rod([x, 0, 0], [x, 0.2, 0], 0.0045, { c: hex('#3F4D4A') }); at(move(x, 0.2, 0), () => { lathe([[0, 0], [0.008, 0], [0.016, 0.03], [0, 0.03]], { c: PAPER, kind: 7, n: 8 }); lathe([[0.019, 0.03], [0.006, 0.042], [0, 0.046]], { c: hex('#3F4D4A'), n: 8 }); }); at(move(x, 0, 0), () => lathe([[0, 0], [0.014, 0], [0.01, 0.012], [0.0045, 0.02]], { c: hex('#3F4D4A'), n: 8, ink: 0 })); }
  next('trees'); for (const [x, s] of [[-0.93, 1], [-0.03, 0.8]]) { rod([x, 0, 0], [x, 0.09 * s, 0], 0.007, { c: hex('#7A5C42') }); at(move(x, 0.15 * s, 0), () => { ball(0, 0, 0, 0.055 * s, { c: hex('#8FA27A'), n: 11, tall: 1.15 }); ball(-0.028 * s, -0.022 * s, 0.022, 0.034 * s, { c: hex('#9CAF86'), n: 9 }); ball(0.03 * s, -0.012 * s, 0.016, 0.034 * s, { c: hex('#879A72'), n: 9 }); }); }
  for (const D of SEEKERS) addPerson(B, D);
  next('rope'); rod([0, 0, 0], [1, 0, 0], 0.0034, { c: hex('#8A7A62'), ink: 1 }); next('plank'); box(0, -0.0045, -0.011, 1, 0.0045, 0.011, { c: hex('#C4742F'), ink: 1.1 });
}
const line = (stand, x0, y0, x1, y1, z, k) => { const dx = (x1 - x0) * k, dy = (y1 - y0) * k, l = Math.hypot(dx, dy) || 1e-6; return mul(stand, new Float32Array([dx, dy, 0, 0, -dy / l, dx / l, 0, 0, 0, 0, 1, 0, x0, y0, z, 1])); };

function pose({ t, put, S, stand, card, L, up }) {
  const { Y, S: want, unsold } = facts(t), hide = t.bare > 0.5 ? 0 : 1, lit = mix(1, 0.6, L), town = card(ease(up)), dusk = mix(0.72, 0.3, L), tall = move(0, 0, 0, 1, Math.max(0.001, up), 1);
  for (let i = 0; i < 8; i++) put(`house${i}`, town, { ink: 0.8, tint: [...LAMP, 0.95] });
  const bays = hide ? stand : NONE;
  for (let i = 0; i < 30; i++) { const on = S(`b${i}`, clamp(Y / 10 - i), 9); put(`bay${i}`, hide ? mul(stand, move(XR + (i + 0.5) * U, 0, 0.03)) : NONE, { tint: [...LAMP, on], ink: lit * mix(0.62, 1, on), show: mix(1, 0.35, L) }); }
  put('roof', hide && up > 0.01 ? mul(bays, move(XR, 0, 0.03, 1, 1, up)) : NONE, { show: up, ink: up }); put('tower', hide ? mul(stand, move(XR + 30 * U, 0, 0.03)) : NONE, { tint: [...LAMP, 0.9 * (1 - L)], ink: mix(1, 0.25, L), show: mix(1, 0.2, L) });
  for (const k of ['clock', 'slits']) put(k, hide && up > 0.3 ? mul(stand, move(XR + 30 * U, 0, 0.03)) : NONE, { tint: [...LAMP, 0.9] });
  // the stack: what doesn't depend on income, then public spending, then the third that is spent again
  const part = (name, count, under, tint, n) => { for (let i = 0; i < n; i++) { const k = clamp(count - i) * hide; put(`${name}${i}`, k > 0.01 ? mul(stand, move(XR - STACK, (under + i) * U, 0.045, 1, k, 1)) : NONE, { tint: [...tint, 0.9], ink: lit, show: mix(1, 0.4, L) }); } };
  const A = S('A', (BASE - DROP * t.cut) / 10, 9), G = S('G', t.G / 10, 9), R = S('R', (SHARE * Y) / 10, 9), wait = S('wait', t.guess / 10, 9);
  part('base', A, 0, PLAIN, 20); part('again', R, A + G, COPPER, 10);
  for (let i = 0; i < 3; i++) { const k = clamp(G - i), q = clamp(wait - i), on = Math.max(k, q) * hide; put(`pub${i}`, on > 0.01 ? mul(stand, k >= q ? move(XR - STACK, (A + i) * U, 0.045, 1, on, 1) : move(XR - STACK - 0.075, i * U, 0.1, 1, on, 1)) : NONE, { tint: [...GREEN, 0.95], ink: lit, show: mix(1, 0.4, L) }); }
  const spare = S('spare', t.show > 0.5 ? unsold / 10 : 0, 9); for (let i = 0; i < 3; i++) { const k = clamp(spare - i) * up; put(`left${i}`, k > 0.02 && hide ? mul(stand, move(XR + (Y / 10 - i - 0.5) * U, 0, 0.085, 1, Math.max(0.05, k), 1)) : NONE, { ink: 1 }); }
  put('square', up > 0.02 ? mul(move(-0.43, 0, -0.44), tall) : NONE, { tint: [...LAMP, 1] }); put('trees', up > 0.02 ? mul(move(0, 0, -0.47), tall) : NONE, { ink: 0.8 });
  const feet = new Float32Array(20);
  SEEKERS.forEach((D, i) => { const k = S(`s${i}`, clamp(idle(Y) / 10 - i), 6) * up, x = -0.87 + i * 0.088, z = -0.335 + (i % 2) * 0.045, here = k > 0.02, w = STAND[i]; feet.set([x + 0.008, z + 0.018, 0.05, here ? 0.65 * k : 0], i * 4);
    posePerson(put, D.key, here ? mul(mul(move(x, 0.001 + 0.012 * Math.sin(Math.min(1, Math.abs(x) / 0.6) * Math.PI), z), turnY(w.turn)), move(0, 0, 0, 0.168 * k)) : null, { mouth: 'sad', head: w.head }); });
  const str = L > 0.985 ? 0 : ease(t.lines) * hide, z = 0.105, a = A + G; put('rope', str > 0.01 ? line(stand, XR, 0, XR + 33 * U, 33 * U, z, str) : NONE, { show: 1 - L, ink: mix(1, 0.2, L) }); put('plank', str > 0.01 ? line(stand, XR, a * U, XR + 33 * U, (a + 11) * U, z + 0.012, str) : NONE, { show: 1 - L, ink: mix(1, 0.2, L) });
  return { feet, dusk, glow: [XR, XR + (Y / 10) * U, -0.33, up * 1.15 * Math.min(1, Y / 100)], data: { Y: Math.round(Y * 100) / 100, S: Math.round(want * 100) / 100, stack: Math.round((A + G + R) * 1000) / 100, lit: Array.from({ length: 30 }, (_, i) => clamp(Y / 10 - i)).reduce((x, y) => x + y, 0) } };
}

const plane = (k) => draw({ k, top: TOP, x0: XR, ux: U, uy: U });
function marks(G, t, { wide }) {
  if (!t.show || t.bare > 0.5) return ''; const { Y } = facts(t); let g = '';
  if (t.cut > 0.5) g += G.path('thread', [[-3.1, 30], [4.6, 30]]) + (wide ? G.text('tick', 4.8, 30, 'spending before', 'start', 0, 5) : '');
  if (t.lines > 0.95) g += G.text('word', 14, 14, wide ? 'Rope: spending equals output' : 'Rope', 'start', 14, 12) + G.text('word', 3.2, 19.6, wide ? 'Plank: what people plan to buy' : 'Plank', 'start', 4, -16);
  return g;
}
function labels(t, { wide }) {
  if (!t.show || t.bare > 0.5) return []; const f = facts(t), out = [], lines = t.lines > 0.5;
  out.push({ id: 'want', c: 'copper', big: usd(f.S), small: 'planned spending', at: [XR - STACK + (wide ? 0 : 0.03), (Math.max(f.S / 10, t.cut > 0.5 ? 30.6 : 0)) * U + 0.05] });
  if (!lines || wide) out.push({ id: 'made', c: 'sign', big: usd(f.Y), small: 'output', extra: f.unsold > 0.5 ? `${usd(f.unsold)} unsold` : f.over > 0.5 ? `${usd(f.over)} ${wide ? 'more is wanted' : 'too much'}` : '', at: [XR + 22 * U, 0.19] });
  out.push({ id: 'idle', big: String(Math.round(f.idle)), small: 'looking for work', extra: `${pct(f.rate)} unemployment`, at: [wide ? -0.7 : -0.64, wide ? 0.36 : 0.42] });
  return out;
}
/** The graph the town folds into. Both axes start at zero and use the same scale. */
function graph(G, t, { told, wide = true } = {}) {
  if (t.bare > 0.5) return other(G, t.bare > 1.5 || told);
  const { Y, S } = facts(t), y = Y / 10, s = S / 10, near = G.near, a = (BASE - DROP * t.cut + t.G) / 10, T = near ? [24, 25, 26, 27, 28, 29, 30, 31] : [5, 10, 15, 20, 25, 30]; let g = '';
  for (const v of T) { g += G.path('grid', [[0, v], [33, v]]) + G.path('grid', [[v, 0], [v, 33]]); }
  if (!near) for (const v of wide ? T : [10, 20, 30]) g += G.text('tick', 0, v, `$${v * 10}k`, 'end', -0.0585 * G.k, 5) + G.text('tick', v, 0, `$${v * 10}k`, 'middle', 0, 19);
  g += G.rough('axis', [0, 34], [0, 0], 0.7) + G.rough('axis', [0, 0], [34, 0], 0.7) + G.text('axis-name', 0, 34, 'Planned spending a week', 'start', 10, 2) + G.text('axis-name', 34, 0, 'Output and income a week', 'end', 0, 39);
  g += G.path('full', [[30, 0], [30, 33.6]]) + G.path('full', [[30.14 , 0], [30.14, 33.6]]);
  g += G.rough('even', [0, 0], [33.4, 33.4]);
  if (t.cut > 0.05) g += G.path('copper old', [[0, 20], [33, 31]]); if (t.G > 1) g += G.path('copper old', [[0, 18], [33, 29]]);
  g += G.rough('copper', [0, a], [33, a + 11]);
  if (!near) g += G.text('name full-name', 30, 7, 'Potential', 'end', -10, 0) + G.text('name full-name', 30, 7, 'output', 'end', -10, 18) + G.text('word', 13, 13, 'Spending = output', 'start', 12, 12) + G.text('name copper-name', 3, a + 1, 'Planned spending', 'start', 0, t.cut > 0.5 ? 26 : -14);
  if (near) { // the camera has come closer: write the values beside the lines instead
    for (const v of wide ? [26, 27, 28, 29, 30] : [28, 30]) g += G.text('tick', v, 25.05, `$${v * 10}k`, 'middle', 0, 0); for (const v of wide ? [27, 28, 29, 30, 31] : [26, 27, 28, 29, 30, 31]) g += G.text('tick', 24.95, v, `$${v * 10}k`, 'end', 0, 5);
    g += G.text('axis-name', 31, 24.8, 'Output and income a week', 'end', 0, 14) + G.text('axis-name', 24.3, 31.5, wide ? 'Planned spending a week' : 'Planned spending', 'start', 0, 0);
    g += G.text('name full-name', 30.14, wide ? 26.9 : 26.65, 'Potential', 'start', 9, 0) + G.text('name full-name', 30.14, wide ? 26.9 : 26.65, 'output', 'start', 9, 18) + (t.gaps > 0.5 ? '' : G.text('word', wide ? 26 : 26.5, wide ? 26 : 26.5, wide ? 'Spending = output' : '45° line', 'start', 14, 10));
    const side = (v, w, dy, c = 'word') => G.text(c, 30.45, v, w, 'start', 0, dy); // on a phone there is only room beyond the limit
    if (!wide) g += t.G < 1 ? side(30.15, 'Before', -9) + side(28.15, 'After', 20, 'name copper-name') : side(a + 10.15, 'With help', -10, 'name copper-name') + side(28.15, 'Without', 20);
    else if (t.G < 1) g += G.text('word', 25.2, 28.4, 'Spending before', 'start', 0, -12) + G.text('name copper-name', 25.2, 26.4, 'Spending after', 'start', 0, -12);
    else g += G.text('name copper-name', 25.2, a + 8.4, 'With public spending', 'start', 0, -12) + G.text('word', 25.2, 26.4, 'Without it', 'start', 0, -10);
    if (t.gaps > 0.5) g += G.path('thread', [[27, 27], [27, 25.9]]) + G.span('span', 27, 26.1, 30, 26.1) + G.text('name', 28.5, 26.1, wide ? '$30,000 of output' : '$30,000', 'middle', 0, -10) + G.span('span', 28.8, 27.6, 28.8, 29.6) + G.text('name', 28.8, 28.1, '$20,000', 'end', -10, 4) + (wide ? G.text('name', 28.8, 28.1, 'of spending', 'end', -10, 22) : '');
    if (t.G > 21) g += G.span('span', 30.35, 30, 30.35, s) + G.text('name', 30.35, (30 + s) / 2, 'Pressure', 'start', wide ? 12 : 7, -3) + G.text('name', 30.35, (30 + s) / 2, 'on prices', 'start', wide ? 12 : 7, 15);
  }
  if (t.cut > 0.95 && t.G < 0.5 && t.n > 0.5) { let v = 30, p = [[30, 30]]; const N = Math.min(6, Math.floor(t.n)); for (let i = 0; i < N; i++) { const w = a + v / 3; p.push([v, w], [w, w]); v = w; } g += G.path('steps', p); if (near && wide) g += G.text('tick', 30, 29, 'round 1', 'end', -8, 4) + G.text('tick', 28, 27.72, 'round 2', 'start', 8, 6); }
  g += G.path('thread', [[0, s], [y, s], [y, 0]]) + G.dot('', y, s, 7.5);
  if (!near) g += G.text('word', y, s, `${usd(Y)}`, 'end', -14, -10);
  return g;
}
/** The new problem, on fresh axes. The lines appear once it is answered. */
function other(G, told) {
  let g = G.rough('axis', [0, 34], [0, 0], 0.7) + G.rough('axis', [0, 0], [34, 0], 0.7) + G.text('axis-name', 0, 34, 'Planned spending a week', 'start', 10, 2) + G.text('axis-name', 34, 0, 'Output and income a week', 'end', 0, 39) + G.rough('even', [0, 0], [33.4, 33.4]) + G.text('word', told ? 3.2 : 8, told ? 3.2 : 8, 'Spending = output', 'start', 14, 10);
  // a sketch of the other town: its size isn't given, so only the $10,000 and $20,000 are to scale with each other
  if (told) { const k = 4.5, p = [27, 27], q = [27 - otherFall() / 10 * k, 27 - otherFall() / 10 * k], up = (OTHER.drop / 10) * k, l = (x, c) => c + (x - p[0]) * OTHER.share; g += G.path('copper old', [[2, l(2, 27)], [33, l(33, 27)]]) + G.rough('copper', [2, l(2, 27) - up], [33, l(33, 27) - up]) + G.span('span', 27, 27, 27, 27 - up) + G.text('name', 27, 27 - up / 2, '$10,000 less', 'start', 10, 0) + G.text('name', 27, 27 - up / 2, 'spending', 'start', 10, 18) + G.path('thread', [p, [27, 6]]) + G.path('thread', [q, [q[0], 6]]) + G.span('span', q[0], 7, 27, 7) + G.text('name', (q[0] + 27) / 2, 7, '$20,000 less', 'middle', 0, -30) + G.text('name', (q[0] + 27) / 2, 7, 'output', 'middle', 0, -12) + G.dot('old', ...p, 6) + G.dot('', ...q, 7.5) + G.text('name copper-name', 3, l(3, 27) - up, 'Slope: one half', 'start', 0, 24); }
  return g;
}
function reading(t, { beat }) {
  if (t.bare > 0.5) return { strong: 'Another town', rest: ', with its own numbers' };
  if (beat.gate === 'mark') return { strong: usd(t.guess), rest: ' a week of public spending is your guess' };
  const f = facts(t); if (!t.show) return { strong: usd(f.Y), rest: ' of output a week' };
  const gap = f.unsold > 0.05 ? `${usd(f.unsold)} unsold` : f.over > 0.05 ? `${usd(f.over)} more is wanted than the town can make` : 'everything sells';
  if (beat.play === 'rounds') return { strong: `${usd(FULL - f.Y)} lost so far`, rest: `. Output is ${usd(f.Y)}, and people plan to buy ${usd(f.S)}.` };
  return { strong: `${usd(f.Y)} of output`, rest: `, ${Math.round(jobs(f.Y))} jobs, ${pct(f.rate)} unemployment. ${gap[0].toUpperCase() + gap.slice(1)}.` };
}

const VIEWS = {
  street: { at: [0.13, 0.27, -0.42], pitch: 9, wide: 1.72, tall: 0.94 }, read: { at: [0, 0.215, 0], pitch: 38, wide: 2.16, tall: 1.4 }, graph: { at: [0, 0, 0], pitch: 66, wide: 2.16, tall: 1.27 }, close: { at: [0.668, 0, -0.437], pitch: 84, wide: 0.36, tall: 0.196 },
  s_street: { at: [0.5, 0.33, -0.42], pitch: 8, wide: 0.9, tall: 0.86 }, s_hall: { at: [0.45, 0.33, -0.38], pitch: 14, wide: 1.02, tall: 0.92 }, s_stack: { at: [0.34, 0.33, -0.38], pitch: 14, wide: 0.96, tall: 0.92 }, s_read: { at: [-0.08, 0.33, -0.38], pitch: 15, wide: 1.9, tall: 0.95 }, s_lines: { at: [0.44, 0.35, -0.38], pitch: 12, wide: 1.0, tall: 0.92 }, s_graph: { at: [0.47, 0, -0.17], pitch: 78, wide: 1.06, tall: 0.95 }, s_close: { at: [0.7, 0, -0.43], pitch: 84, wide: 0.215, tall: 0.18 },
};
const guess = { min: 0, max: 30, step: 5, ends: ['$0', '$10k', '$20k', '$30k'], less: '$5,000 less', moreOf: '$5,000 more', format: (v) => `${usd(v)} a week` };
export default {
  // the two other places to look from. size: how much of the town a close-up shows
  looks: {
    eye: { at: [0, 0.13, -0.42], pitch: 4, wide: 2.2, tall: 1.34 },
    close: [
      { name: 'Looking for work', at: (t) => [-0.87 + (Math.round(facts(t).idle / 10) - 1) * 0.044, 0.1, -0.33], size: 0.32, turn: 10 }, { name: 'Notice board', at: () => [-0.43, 0.11, -0.44], size: 0.24, turn: -8 },
      { name: 'The crates', at: (t) => [XR - STACK, facts(t).S / 10 * U - 0.06, -0.35], size: 0.36, turn: 10 }, { name: 'The lit hall', at: (t) => [XR + (facts(t).Y / 10 - 3) * U, 0.11, -0.36], size: 0.26, turn: -10 }, { name: 'The clock tower', at: () => [XR + 30 * U + 0.028, 0.62, -0.36], size: 0.26, turn: -12 },
    ],
  },
  story, start: { cut: 0, n: 0, G: 0, guess: 0, lines: 0, gaps: 0, fold: 0, show: 0, bare: 0 }, steps: ['show', 'bare', 'gaps'], views: VIEWS, top: TOP, build, pose, plane, marks, labels, graph, reading,
  sliders: {
    rounds: { var: 'n', label: 'Rounds of cutting back', min: 0, max: SETTLED, step: 1, ends: ['0', '1', '2', '3', '4', '5', 'end'], less: 'One round back', moreOf: 'One round on', format: (v) => (v >= SETTLED ? 'After every round' : `After ${v} ${v === 1 ? 'round' : 'rounds'}`) },
    guess: { ...guess, var: 'guess', label: 'Your guess, a week', grip: (t) => ({ at: [XR - STACK - 0.075, (t.guess / 10) * U + 0.012, 0.16], per: U / 10, up: true }) },
    public: { ...guess, var: 'G', label: 'Public spending, a week', grip: (t) => ({ at: [XR - STACK, (BASE - DROP * t.cut + t.G) / 10 * U, 0.1], per: U / 10, up: true }) },
  },
  judge(g, said) { const Y = settles(1, g); return said ? ['said', `You guessed ${usd(g)} a week.`] : g === 20 ? ['hit', 'Your guess was right on it.'] : ['miss', g < 20 ? `You guessed ${usd(g)}. That would bring output to ${usd(Y)}.` : `You guessed ${usd(g)}. That is ${usd(over(1, g))} more than the town has room for.`]; },
  chart: (t, c) => { const G = plane(560); return alone(G, graph(G, t.bare > 0.5 ? { ...t, bare: 0 } : t, c), { left: 0, right: 560 }); },
};
export const still = () => { const G = plane(560); return alone(G, graph(G, { cut: 1, n: 6, G: 0, gaps: 0, bare: 0 }, {}), { left: 0, right: 560 }); };
