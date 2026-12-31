// Ana and Ben's kitchen: the shapes, where they stand, and the graph they fold into. Every number comes from model.js.
import story from './story.json';
import { HOURS, NEED, most, day, total, split, best, frontier, even, swap, gain, n1, DEE, ELI } from './model.js';
import { NONE, clamp, ease, mix } from '../../kit/stage.js';
import { move, mul, turnX, turnY } from '../../kit/ink.js';
import { WOOD, PAPER, hex } from '../../kit/shapes.js';
import { plane as draw, alone } from '../../kit/graph.js';
import { addCat, poseCat } from '../../kit/cats.js';
import { addPerson, posePerson } from '../../kit/people.js';
import ana from '../../kit/people/ana.js';
import ben from '../../kit/people/ben.js';
import catA from '../../kit/cats/cat-A-small.js';
import catB from '../../kit/cats/cat-B-small.js';
import catC from '../../kit/cats/cat-C-small.js';

// One loaf is U tall and one pot takes PW of the table, standing or folded. These two lengths carry the numbers.
const U = 0.0165, PW = 0.0345, XR = 0.125, XL = -0.87, LOAVES = most.ana.loaves + most.ben.loaves, POTS = most.ana.pots + most.ben.pots, TOP = 40 * U + 0.045, STACK = 0.031;
const COPPER = [0.8, 0.4, 0.14], GREEN = [0.24, 0.47, 0.38], DAWN = [1, 0.9, 0.68, 0.75], FIRE = [1, 0.62, 0.24, 1];

const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
function build(B) {
  const { next, at, box, lathe, ball, solid, stroke, house, rod, thin, sheet, edge, fall } = B;
  [[-0.86, 0.17, 0.2, 0.09], [-0.66, 0.2, 0.3, 0], [-0.44, 0.21, 0.24, 0.1], [-0.22, 0.17, 0.33, 0], [0.22, 0.2, 0.27, 0.1], [0.43, 0.18, 0.35, 0], [0.64, 0.21, 0.22, 0.09], [0.85, 0.17, 0.29, 0]].forEach((h, i) => house(i, ...h));
  // the shared kitchen, in two walls that fold away
  const PLASTER = [0.93, 0.875, 0.77], SAGE = hex('#B4C2AC'), BRICK = hex('#C98F66'), wall = (name, x0, x1) => {
    next(name); const out = x0 < 0 ? x0 : x1, s = x0 < 0 ? -1 : 1, w = x1 - x0;
    sheet((u, v) => [x0 + w * u, 0.108 + 0.292 * v, 0], 40, 14, { c: PLASTER, deep: (u, v) => 0.06 + 0.7 * fall(0.292 * (1 - v) - 0.012, 0.022) + 0.45 * fall(Math.abs(out - x0 - w * u), 0.05) + 0.22 * fall(0.292 * v, 0.02) + 0.16 * u });
    box(x0, 0, -0.012, x1, 0.4, -0.0005, { c: PLASTER, ink: 0.7 });
    // panelled boards below, a rail with a lip, and a beam on brackets above
    sheet((u, v) => [x0 + w * u, 0.1 * v, 0.006], 40, 6, { c: SAGE, deep: (u, v) => 0.08 + 0.6 * fall(0.1 * (1 - v), 0.016) + 0.4 * fall(0.1 * v, 0.018) + 0.4 * fall(Math.abs(out - x0 - w * u), 0.05) }); for (let k = 1, n = Math.round(w / 0.052); k < n; k++) { const x = x0 + (w * k) / n; stroke([x, 0.012, 0.0063], [x, 0.098, 0.0063], [0, 0, 1], [0, 0, 1], 0, 0.5); }
    box(x0, 0, 0, x1, 0.012, 0.012, { c: hex('#9DAF98'), ink: 0.7 }); box(x0, 0.1, 0, x1, 0.109, 0.016, { c: WOOD, ink: 0.8 }); box(x0 - 0.012 * (s < 0), 0.392, -0.02, x1 + 0.012 * (s > 0), 0.418, 0.03, { c: hex('#C39A6B') }); for (let k = 0; k < 4; k++) stroke([x0 + w * (0.05 + k * 0.24), 0.402 + (k % 2) * 0.006, 0.0304], [x0 + w * (0.2 + k * 0.24), 0.404 + (k % 2) * 0.005, 0.0304], [0, 0, 1], [0, 0, 1], 0, 0.45);
    for (const u of [0.24, 0.62]) { const x = x0 + w * u; solid([[[x - 0.007, 0.392, 0.026], [x - 0.007, 0.352, 0], [x + 0.007, 0.352, 0], [x + 0.007, 0.392, 0.026]], [[x + 0.007, 0.392, 0.026], [x + 0.007, 0.352, 0], [x + 0.007, 0.392, 0]], [[x - 0.007, 0.392, 0], [x - 0.007, 0.352, 0], [x - 0.007, 0.392, 0.026]]], { c: hex('#EBCB9C') }); }
    // the outer end turns toward the reader, cut away in a slope like a stage set
    const X = [out, out + s * 0.013], cut = [[0, 0], [0.13, 0], [0.13, 0.125], [0.105, 0.20], [0.055, 0.30], [0.03, 0.392], [0, 0.392]], face = (x, r) => { const f = cut.map(([z, y]) => [x, y, z]); return r ? f.reverse() : f; }; solid([face(X[0], s < 0), face(X[1], s > 0)], { c: PLASTER }); solid(cut.map((q, i) => { const n = cut[(i + 1) % cut.length], f = [[X[0], q[1], q[0]], [X[1], q[1], q[0]], [X[1], n[1], n[0]], [X[0], n[1], n[0]]]; return s < 0 ? f : f.reverse(); }), { c: [0.96, 0.92, 0.83], ink: 0.8 });
    // plaster worn down to the brick
    for (const [u, y] of s < 0 ? [[0.07, 0.31], [0.72, 0.18]] : [[0.13, 0.17], [0.40, 0.17]]) for (let q = 0; q < 3; q++) for (let m = 0; m < 3 - (q % 2); m++) { const x = x0 + w * u + (q % 2) * 0.008 + m * 0.016, y0 = y + q * 0.0082; edge([[x, y0, 0.0005], [x + 0.0148, y0, 0.0005], [x + 0.0148, y0 + 0.007, 0.0005], [x, y0 + 0.007, 0.0005]], 0.42); }
  };
  const windowAt = (x, y, w, h) => { // set into the wall: a deep frame, panes, a sill with a jug, and two short curtains
    for (const [a, b, c, d] of [[-w / 2 - 0.013, -0.009, -w / 2, h + 0.013], [w / 2, -0.009, w / 2 + 0.013, h + 0.013], [-w / 2, h, w / 2, h + 0.013]]) box(x + a, y + b, 0, x + c, y + d, 0.017, { c: hex('#C9A47A') });
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) box(x - w / 2 + (i * w) / 2, y + (j * h) / 2, 0.0005, x - w / 2 + ((i + 1) * w) / 2, y + ((j + 1) * h) / 2, 0.002, { c: PAPER, kind: 7, ink: 0 }); box(x - 0.003, y, 0.002, x + 0.003, y + h, 0.009, { c: hex('#D8BC95'), ink: 0.7 }); box(x - w / 2, y + h / 2 - 0.003, 0.002, x + w / 2, y + h / 2 + 0.003, 0.009, { c: hex('#D8BC95'), ink: 0.7 });
    box(x - w / 2 - 0.022, y - 0.02, 0, x + w / 2 + 0.022, y - 0.009, 0.036, { c: hex('#C9A47A') }); rod([x - w / 2 - 0.024, y + h + 0.006, 0.022], [x + w / 2 + 0.024, y + h + 0.006, 0.022], 0.0024, { c: hex('#6B5440') });
    for (const s of [-1, 1]) { const n = 12, W = w * 0.27, C = hex('#D9826A'); sheet((u, v) => { const q = s < 0 ? u : 1 - u, drop = h * (0.98 - 0.0 * q), squeeze = 1 - 0.38 * Math.sin(Math.PI * Math.min(1, (1 - v) * 1.15)) ** 2; return [x + s * (w / 2 + 0.012) - s * (s < 0 ? u : 1 - u) * W * squeeze, y + h + 0.005 - (1 - v) * drop, 0.0235 + 0.0036 * Math.sin(u * n * 1.9)]; }, 22, 10, { c: C, n: (u) => unit([-0.62 * Math.cos(u * n * 1.9), 0.05, 1]), deep: (u, v) => 0.35 * (0.5 - 0.5 * Math.sin(u * n * 1.9)) + 0.3 * fall((1 - v) * h, 0.012) }); }
  };
  const shelf = (x0, x1, y, things) => { box(x0, y, 0, x1, y + 0.007, 0.042, { c: hex('#C39A6B') }); for (const x of [x0 + 0.022, x1 - 0.022]) solid([[[x - 0.004, y, 0.034], [x - 0.004, y - 0.03, 0], [x + 0.004, y - 0.03, 0], [x + 0.004, y, 0.034]], [[x + 0.004, y, 0.034], [x + 0.004, y - 0.03, 0], [x + 0.004, y, 0]], [[x - 0.004, y, 0], [x - 0.004, y - 0.03, 0], [x - 0.004, y, 0.034]]], { c: hex('#E0BC8B'), ink: 0.8 }); things.forEach(([x, r, h, c, k]) => at(move(x, y + 0.007, 0.021), () => { lathe(k ? [[0, 0], [r * 0.7, 0], [r * 0.95, h * 0.22], [r, h * 0.42], [r * 0.82, h * 0.66], [r * 0.6, h * 0.8], [r * 0.75, h]] : [[0, 0], [r * 0.95, 0], [r, h * 0.08], [r, h * 0.72], [r * 0.9, h * 0.8], [r * 0.7, h * 0.86], [r * 0.78, h * 0.88], [r * 0.78, h], [0, h * 1.02]], { c: hex(c), n: 18, ink: 0.8 }); })); };
  const pan = (x, y, r) => { stroke([x, y + r + 0.03, 0.016], [x, y + r, 0.016], [0, 0, 1], [0, 0, 1], 2); at(mul(move(x, y, 0.006), turnX(Math.PI / 2)), () => { lathe([[0, 0], [r * 0.86, 0], [r, 0.004], [r * 1.05, 0.015], [r * 0.95, 0.015], [r * 0.86, 0.006], [0, 0.004]], { c: hex('#C27A45'), n: 22, ink: 0.9 }); }); box(x - 0.0022, y + r * 0.98, 0.013, x + 0.0022, y + r + 0.02, 0.0165, { c: hex('#8E5A36'), ink: 0.6 }); };
  wall('wallA', -0.96, -0.03); windowAt(-0.62, 0.2, 0.15, 0.13); shelf(-0.47, -0.27, 0.27, [[-0.445, 0.013, 0.036, '#C9603A'], [-0.41, 0.015, 0.045, '#E2D6BE'], [-0.375, 0.012, 0.03, '#4F7F6F'], [-0.335, 0.017, 0.028, '#D9A441', 1], [-0.295, 0.012, 0.04, '#B98A6A']]);
  // the bread oven: a brick body with rounded shoulders, a stone mouth, a mantel and a hood that narrows into the chimney
  next('oven');
  { const X0 = -0.245, X1 = -0.055, Z1 = 0.098, M = -0.15, r = 0.03, prof = []; for (let k = 0; k <= 6; k++) { const a = Math.PI - (k / 6) * (Math.PI / 2); prof.push([X0 + r + r * Math.cos(a), Z1 - r + r * Math.sin(a)]); } for (let k = 1; k <= 8; k++) prof.push([X0 + r + ((X1 - X0 - 2 * r) * k) / 8, Z1]); for (let k = 1; k <= 6; k++) { const a = Math.PI / 2 - (k / 6) * (Math.PI / 2); prof.push([X1 - r + r * Math.cos(a), Z1 - r + r * Math.sin(a)]); } prof.unshift([X0, 0]); prof.push([X1, 0]);
    const N = prof.length - 1, nor = (u) => { const k = Math.min(N - 1, Math.max(0, Math.round(u * N) - (u > 0.5 ? 1 : 0))), [a, b] = [prof[k], prof[k + 1]]; return unit([-(b[1] - a[1]), 0, b[0] - a[0]]); };
    sheet((u, v) => { const [x, z] = prof[Math.round(u * N)]; return [x, 0.19 * v, z]; }, N, 12, { c: BRICK, n: nor, deep: (u, v) => { const [x] = prof[Math.round(u * N)], y = 0.19 * v, d = Math.max(0, Math.hypot(Math.max(0, Math.abs(x - M) - 0.045), Math.max(0, 0.06 - y, y - 0.12)) - 0.02); return Math.max(0.75 * fall(0.19 - y, 0.018), 0.55 * fall(y, 0.02), 0.45 * fall(d, 0.014)); } });
    for (let q = 0; q < 12; q++) for (let k = 1; k < N; k++) { const y = 0.006 + q * 0.0155, [x, z] = prof[k], [x2, z2] = prof[k + 1], n = nor((k + 0.5) / N), o = 0.0007, inside = Math.abs((x + x2) / 2 - M) < 0.066 && y > 0.035 && y < 0.165; if (inside) continue; if ((q * 7 + k * 3) % 5) stroke([x + n[0] * o, y, z + n[2] * o], [x2 + n[0] * o, y, z2 + n[2] * o], n, n, 0, 0.42); if ((k + q) % 2 && q < 11) stroke([x + n[0] * o, y, z + n[2] * o], [x + n[0] * o, y + 0.0155, z + n[2] * o], n, n, 0, 0.42); }
    const arch = (R, h, y0) => { const p = [[M - R, y0], [M + R, y0]]; for (let k = 0; k <= 10; k++) { const a = (k / 10) * Math.PI; p.push([M + R * Math.cos(a), h + R * 0.86 * Math.sin(a)]); } return p; }, inner = arch(0.046, 0.102, 0.058), outer = arch(0.062, 0.102, 0.05);
    solid([inner.map(([x, y]) => [x, y, 0.0988])], { c: PAPER, kind: 7, ink: 1.1 }); const stone = []; for (let k = 2; k < 12; k++) stone.push([[outer[k][0], outer[k][1], 0.108], [outer[k + 1][0], outer[k + 1][1], 0.108], [inner[k + 1][0], inner[k + 1][1], 0.108], [inner[k][0], inner[k][1], 0.108]]); for (const g of stone) solid([g, ...[[0, 1], [2, 3]].map(([i, j]) => [g[j], g[i], [g[i][0], g[i][1], 0.098], [g[j][0], g[j][1], 0.098]])], { c: hex('#D9C7A6'), ink: 0.75 });
    for (const s of [-1, 1]) box(M + (s < 0 ? -0.062 : 0.046), 0.058, 0.098, M + (s < 0 ? -0.046 : 0.062), 0.102, 0.108, { c: hex('#D9C7A6'), ink: 0.75 }); box(M - 0.072, 0.046, 0.09, M + 0.072, 0.058, 0.124, { c: hex('#CDBA98') });
    box(X0 - 0.014, 0.19, 0, X1 + 0.014, 0.206, 0.112, { c: hex('#B98D60') });
    const a = [[-0.236, 0.206, 0.092], [-0.064, 0.206, 0.092], [-0.118, 0.32, 0.062], [-0.182, 0.32, 0.062]], bk = a.map(([x, y]) => [x, y, 0]); const quad = (p, q, r_, t, c, deep) => sheet((u, v) => [0, 1, 2].map((k) => (p[k] * (1 - u) + q[k] * u) * (1 - v) + (t[k] * (1 - u) + r_[k] * u) * v), 6, 8, { c, deep });
    quad(a[0], a[1], a[2], a[3], hex('#E3CFAE'), (u, v) => 0.5 * fall(v * 0.11, 0.02) + 0.35 * u * u + 0.3 * fall((1 - v) * 0.11, 0.012)); quad(bk[0], a[0], a[3], bk[3], hex('#E3CFAE')); quad(a[1], bk[1], bk[2], a[2], hex('#D8C19C'), () => 0.3); for (const i of [0, 1]) stroke(a[i], a[i ? 2 : 3], [0, 0, 1], [i ? 1 : -1, 0, 0], 0); box(-0.189, 0.318, 0, -0.111, 0.33, 0.068, { c: hex('#B98D60'), ink: 0.8 }); box(-0.182, 0.33, 0, -0.118, 0.45, 0.06, { c: BRICK }); box(-0.19, 0.45, -0.004, -0.11, 0.461, 0.067, { c: hex('#B9AE9B') });
    for (let q = 0; q < 7; q++) for (let k = 0; k < 4; k++) { const x = -0.182 + k * 0.016 + (q % 2) * 0.008, y = 0.334 + q * 0.0155; if ((q * 5 + k * 3) % 4) stroke([x, y, 0.0606], [Math.min(-0.118, x + 0.016), y, 0.0606], [0, 0, 1], [0, 0, 1], 0, 0.42); if (x > -0.18 && (q + k) % 3) stroke([x, y, 0.0606], [x, y + 0.0155, 0.0606], [0, 0, 1], [0, 0, 1], 0, 0.42); } }
  wall('wallB', 0.03, 0.96); windowAt(0.68, 0.2, 0.15, 0.13); rod([0.27, 0.335, 0.018], [0.53, 0.335, 0.018], 0.0036, { c: hex('#5B4A3A') }); for (const x of [0.275, 0.525]) box(x - 0.004, 0.328, 0, x + 0.004, 0.342, 0.016, { c: hex('#5B4A3A'), ink: 0.7 }); [[0.3, 0.022], [0.355, 0.027], [0.415, 0.02], [0.465, 0.024], [0.51, 0.017]].forEach(([x, r]) => pan(x, 0.3 - r, r)); shelf(0.8, 0.94, 0.27, [[0.825, 0.012, 0.042, '#4F7F6F'], [0.86, 0.016, 0.026, '#E2D6BE', 1], [0.905, 0.014, 0.036, '#C9603A']]);
  // the stove: feet, a warm window in the door, a rail, a pipe and the big pot
  { const G1 = hex('#66736D'), G2 = hex('#87928B'); for (const x of [0.797, 0.922]) box(x, 0, 0.066, x + 0.011, 0.014, 0.08, { c: G2, ink: 0.7 }); sheet((u, v) => [0.79 + 0.15 * u, 0.012 + 0.108 * v, 0.088], 10, 8, { c: G1, deep: (u, v) => 0.6 * fall(0.108 * (1 - v), 0.014) + 0.4 * fall(0.108 * v, 0.016) + 0.2 * u }); box(0.79, 0.012, 0.004, 0.94, 0.12, 0.0875, { c: G1 }); box(0.778, 0.12, 0, 0.952, 0.131, 0.1, { c: G2 }); box(0.808, 0.03, 0.088, 0.922, 0.09, 0.094, { c: hex('#7A867F') }); box(0.826, 0.05, 0.094, 0.904, 0.072, 0.0955, { c: PAPER, kind: 7, ink: 0.7 }); rod([0.812, 0.101, 0.102], [0.918, 0.101, 0.102], 0.0026, { c: hex('#D9C7A6') }); for (const x of [0.815, 0.915]) box(x - 0.002, 0.099, 0.088, x + 0.002, 0.103, 0.102, { c: hex('#D9C7A6'), ink: 0.6 }); ball(0.915, 0.06, 0.097, 0.0034, { c: hex('#D9A441'), n: 8, rings: 4, ink: 0.6 });
    at(move(0.865, 0.131, 0.05), () => { lathe([[0, 0], [0.029, 0], [0.034, 0.005], [0.0355, 0.02], [0.0345, 0.045], [0.0375, 0.047], [0.036, 0.051], [0.024, 0.058], [0.01, 0.062], [0, 0.0625]], { c: hex('#7FA391'), n: 22 }); ball(0, 0.066, 0, 0.0048, { c: hex('#5B4A3A'), n: 10, rings: 5 }); for (const s of [-1, 1]) box(s * 0.039 - 0.005, 0.034, -0.006, s * 0.039 + 0.005, 0.039, 0.006, { c: hex('#5B7F70'), ink: 0.8 }); }); }

  addPerson(B, ana); addPerson(B, ben);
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
  const feet = new Float32Array(20);
  // the three cats: they watch the pots, and are pleased when a swap or a split leaves everyone better off
  { const g = gain(t.price), glad = t.swap > 0.5 && g.ana > 0 && g.ben > 0 ? 1 : 0, sour = t.swap > 0.5 && (g.ana < 0 || g.ben < 0) ? 1 : 0, s = 0.55 * up, look = S('look', t.join > 0.5 ? 1 : t.b / 8, 4), nod = S('glad', glad, 6), wag = S('wag', glad ? 1 : sour ? -0.7 : 0, 3);
    // Ana and Ben: they look at what the other one is doing, and it shows on their faces how the swap treats them
    [['ana', -0.25, mix(-0.55, 0.36, J), g.ana, 0.10], ['ben', -0.075, mix(0.29, 0.72, J), g.ben, -0.16]].forEach(([n, sx, x, gains, face], i) => {
      const X = mix(sx, x, open), z = mix(-0.4, -0.46, open), happy = t.swap > 0.5 && gains > 0, sad = t.swap > 0.5 && gains < 0, look_ = S(`${n}look`, happy || sad ? 1 : 0, 4), way = i ? -1 : 1;
      feet.set([X + 0.012, z + 0.03, 0.085, up < 0.12 ? 0 : 0.7 * up], 12 + i * 4);
      posePerson(put, n, up < 0.02 ? null : mul(mul(move(X, 0.001 + 0.012 * Math.sin(Math.min(1, Math.abs(X) / 0.6) * Math.PI), z), turnY(face)), move(0, 0, 0, 0.275, 0.275 * up, 0.275)), { eyes: happy ? 'happy' : 'open', mouth: happy ? 'glad' : sad ? 'sad' : 'smile', head: [sad ? 6 : happy ? -4 * look_ : 0, way * mix(6, 14, look_), way * (happy ? -4 : 2)] });
    });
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
  street: { at: [-0.12, 0.092, -0.42], pitch: 9, wide: 1.36, tall: 0.62 }, read: { at: [0, 0.215, 0], pitch: 40, wide: 2.16, tall: 1.36 }, shared: { at: [0.02, 0.215, 0], pitch: 38, wide: 2.12, tall: 1.36 }, graph: { at: [0, 0, 0], pitch: 66, wide: 2.16, tall: 1.27 },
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
