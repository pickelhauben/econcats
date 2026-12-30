// Shapes every lesson can stand on the book: boxes, turned shapes, people and houses, collected into one mesh.
// Copied from the coffee v0.4 models. Lengths: the page is 1 wide. x right, y up, z towards the reader.
import { look, move, mul, turnX } from './ink.js';
export const PAGE = { w: 1, d: 0.64 };
export const PAPER = [0.965, 0.945, 0.9], WOOD = [0.9, 0.8, 0.64], hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((x) => x / l); };
const apply = (m, p, w = 1) => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r] * w);


/** Starts a mesh with the open book on its table already in it. Call done() to close it. */
export function builder() {
  const surf = [], si = [], line = [], li = [], soft = []; let part = 0, names = {}, T = null, seed = 1, pen = 1;
  const next = (name) => { names[name] = ++part; return part; };
  const at = (m, f) => { const was = T; T = was ? mul(was, m) : m; f(); T = was; };
  const vertex = (p, n, uv, c, kind, mask) => { if (T) { p = apply(T, p); n = unit(apply(T, n, 0)); } surf.push(...p, ...n, ...uv, ...c, kind, mask, part); return surf.length / 14 - 1; };
  const stroke = (a, b, n0, n1, type, w = 1) => {
    if (T) { a = apply(T, a); b = apply(T, b); n0 = unit(apply(T, n0, 0)); n1 = unit(apply(T, n1, 0)); }
    const k = line.length / 18; seed = (seed * 16807) % 2147483647; const s = (seed % 1000) / 1000;
    for (const [e, side] of [[0, -1], [0, 1], [1, -1], [1, 1]]) line.push(...a, ...b, ...n0, ...n1, e, side, s, type, part, w * pen);
    li.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  };
  /** A closed shape from flat faces. Sharp corners are always inked, soft ones only where they form the outline. */
  const solid = (faces, { c = PAPER, mask = 0, kind = 0, soft = 0.8, ink = 1, normals, only = '' } = {}) => {
    const edges = new Map(), key = (p) => p.map((x) => Math.round(x * 20000)).join();
    for (const f of faces) {
      const pts = f.p ?? f, col = f.c ?? c, m = f.mask ?? mask, n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const u = Math.abs(n[1]) > 0.8 ? [1, 0, 0] : unit(cross([0, 1, 0], n)), v = Math.abs(n[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0];
      if (only !== 'lines') { const ids = pts.map((p) => vertex(p, normals ? normals(p, n) : n, [p[0] * u[0] + p[1] * u[1] + p[2] * u[2], p[0] * v[0] + p[1] * v[1] + p[2] * v[2]], col, kind, m)); for (let i = 2; i < ids.length; i++) si.push(ids[0], ids[i - 1], ids[i]); }
      if (ink) pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], a = key(p), b = key(q); if (a === b) return; const k = a < b ? a + b : b + a, e = edges.get(k); if (e) e.n1 = n; else edges.set(k, { p, q, n0: n }); });
    }
    for (const { p, q, n0, n1 } of edges.values()) { const dot = n1 ? n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2] : -1; stroke(p, q, n0, n1 ?? n0.map((x) => -x), n1 ? (dot > soft ? 1 : 0) : 0, ink); }
  };
  const box = (x0, y0, z0, x1, y1, z1, o) => {
    const a = [x0, y0, z1], b = [x1, y0, z1], c = [x1, y1, z1], d = [x0, y1, z1], e = [x0, y0, z0], f = [x1, y0, z0], g = [x1, y1, z0], h = [x0, y1, z0];
    solid([[a, b, c, d], [b, f, g, c], [f, e, h, g], [e, a, d, h], [d, c, g, h], [e, f, b, a]], o);
  };
  /** A turned shape: profile is [radius, height] from bottom to top. */
  const lathe = (profile, o = {}) => {
    const N = o.n ?? 10, faces = [], P = (r, y, i) => { const a = (i / N) * Math.PI * 2; return [r * Math.sin(a), y, r * Math.cos(a)]; };
    for (let k = 1; k < profile.length; k++) for (let i = 0; i < N; i++) {
      const [r0, y0] = profile[k - 1], [r1, y1] = profile[k];
      if (r0 && r1) faces.push([P(r0, y0, i), P(r0, y0, i + 1), P(r1, y1, i + 1), P(r1, y1, i)]); else if (r0) faces.push([P(r0, y0, i), P(r0, y0, i + 1), [0, y1, 0]]); else faces.push([[0, y0, 0], P(r1, y1, i + 1), P(r1, y1, i)]);
    }
    solid(faces, { soft: 0.6, normals: (p, n) => (Math.abs(n[1]) > 0.98 ? n : unit(p[0] || p[2] ? [p[0], n[1] * Math.hypot(p[0], p[2]), p[2]] : n)), ...o });
  };
  const ball = (x, y, z, r, o = {}) => at(move(x, y, z), () => lathe(Array.from({ length: (o.rings ?? 6) + 1 }, (_, i) => { const k = o.rings ?? 6, a = (i / k - 0.5) * Math.PI; return [i % k ? r * Math.cos(a) : 0, r * Math.sin(a) * (o.tall ?? 1)]; }), { soft: 0.2, ...o }));
  const rod = (a, b, r, o = {}) => { const d = sub(b, a), v = look([0, 0, 0], d.map((x) => -x), Math.abs(d[1]) > 0.95 * len(d) ? [0, 0, 1] : [0, 1, 0]), m = new Float32Array([v[0], v[4], v[8], 0, v[2], v[6], v[10], 0, -v[1], -v[5], -v[9], 0, ...a, 1]); // y axis along the rod, from a to b (the coffee copy runs the other way)
    at(m, () => lathe([[0, 0], [r, 0], [r, len(d)], [0, len(d)]], { n: 7, soft: 0.5, ...o })); };

  // ---- Book and table (part 0 never moves) ----
  const H = 4; solid([[[-H, -0.128, H], [H, -0.128, H], [H, -0.128, -H * 2], [-H, -0.128, -H * 2]]], { kind: 2, ink: 0 });
  const D = PAGE.d, green = hex('#2A5A4B'), rise = (x) => 0.012 * Math.sin(Math.min(1, x / 0.6) * Math.PI) - 0.062 * Math.exp(-((x / 0.05) ** 1.25));
  for (const s of [-1, 1]) {
    const xs = [0, 0.006, 0.014, 0.024, 0.038, 0.056, 0.08, 0.12, 0.18, 0.28, 0.42, 0.6, 0.8, 1];
    for (let i = 1; i < xs.length; i++) {
      const a = xs[i - 1] * s, b = xs[i] * s, ya = rise(xs[i - 1]), yb = rise(xs[i]), n = unit([-(yb - ya) * s, xs[i] - xs[i - 1], 0]);
      const q = [[a, ya, D], [b, yb, D], [b, yb, -D], [a, ya, -D]].map((p) => vertex(p, n, [p[0], p[2]], PAPER, 1, 0)); si.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      for (const z of [D, -D]) { const e = [[a, ya, z], [b, yb, z], [b, -0.1, z], [a, -0.1, z]].map((p) => vertex(p, [0, 0, Math.sign(z)], [p[0], p[1]], PAPER, 4, 0)); si.push(e[0], e[1], e[2], e[0], e[2], e[3]); }
    }
    const e = [[s, rise(1), D], [s, rise(1), -D], [s * 1.012, -0.1, -D - 0.004], [s * 1.012, -0.1, D + 0.004]].map((p) => vertex(p, [s, 0.2, 0], [p[2], p[1]], PAPER, 4, 0)); si.push(e[0], e[1], e[2], e[0], e[2], e[3]);
    box(Math.min(0, s * 1.04), -0.124, -D - 0.035, Math.max(0, s * 1.04), -0.1, D + 0.035, { c: green, kind: 5, ink: 0 });
  }
  box(-0.014, -0.1, D - 0.02, 0.016, -0.07, D + 0.05, { c: hex('#B4602B'), ink: 0 }); box(-0.012, -0.127, D + 0.03, 0.018, -0.121, D + 0.2, { c: hex('#B4602B'), ink: 0 }); // ribbon

  const house = (i, x, w, h, roof) => {
    next(`house${i}`); const c = [[0.955, 0.925, 0.865], [0.93, 0.9, 0.835], [0.95, 0.91, 0.85]][i % 3]; at(move(x, 0, 0), () => {
      box(-w / 2, 0, -0.03, w / 2, h, 0.03, { c });
      if (roof) solid([[[-w / 2 - 0.012, h, 0.036], [w / 2 + 0.012, h, 0.036], [0, h + roof, 0.036]], [[w / 2 + 0.012, h, -0.036], [-w / 2 - 0.012, h, -0.036], [0, h + roof, -0.036]], [[w / 2 + 0.012, h, 0.036], [w / 2 + 0.012, h, -0.036], [0, h + roof, -0.036], [0, h + roof, 0.036]], [[-w / 2 - 0.012, h, -0.036], [-w / 2 - 0.012, h, 0.036], [0, h + roof, 0.036], [0, h + roof, -0.036]]], { c: hex('#D9B08C') });
      else { box(-w / 2 - 0.01, h, -0.036, w / 2 + 0.01, h + 0.014, 0.038, { c: hex('#D9B08C') }); box(w * 0.2, h + 0.014, -0.02, w * 0.36, h + 0.06, 0.01, { c }); }
      const cols = w > 0.19 ? 3 : 2, rows = Math.floor((h - 0.1) / 0.085);
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const X = (k - (cols - 1) / 2) * (w / cols) * 0.92, Y = 0.125 + r * 0.085, lit = (i * 7 + r * 3 + k * 5) % 6 === 0; box(X - 0.017, Y, 0.03, X + 0.017, Y + 0.05, 0.033, { c: hex('#CFDAD0'), kind: lit ? 7 : 0, ink: 0.8 }); stroke([X, Y, 0.0332], [X, Y + 0.05, 0.0332], [0, 0, 1], [0, 0, 1], 0, 0.6); stroke([X - 0.017, Y + 0.028, 0.0332], [X + 0.017, Y + 0.028, 0.0332], [0, 0, 1], [0, 0, 1], 0, 0.6); }
      box(-0.02, 0, 0.03, 0.02, 0.075, 0.033, { c: hex('#8E6B4A'), ink: 0.8 });
    });
  };
  const SKIN = ['#E9BE97', '#8A5A3C', '#C98F66', '#F0CBA8', '#6E452E'], COAT = ['#C9603A', '#4F7F6F', '#D9A441', '#7D8FA3', '#B98A6A', '#E2D6BE'], HAIR = ['#2B2420', '#5B3A24', '#8C5A2B', '#1F2326', '#B9B2A4'];
  /** Eyes, brows, nose, mouth and a little colour in the cheeks, laid on the round of a head. */
  const face = (y, z, R, skin, { brow, smile = 1, gap = 0.0053, tall = 1.08 }) => {
    const s = R / 0.0145, dark = hex('#1C2422'), on = (a, b, e) => [a * s, y + b * s, z + Math.sqrt(Math.max(0, R * R - (a * s) ** 2 - ((b * s) / tall) ** 2)) + e * s], tone = (k, m) => skin.map((v, i) => v * (1 - k) + m[i] * k), o = { mask: -1, ink: 0 };
    const spot = (a, b, w, h, c, e, mask = -1) => solid(Array.from({ length: 14 }, (_, i) => { const q = (j) => on(a + w * Math.cos((j / 14) * 2 * Math.PI), b + h * Math.sin((j / 14) * 2 * Math.PI), e); return [on(a, b, e), q(i), q(i + 1)]; }), { c, ...o, mask });
    const curve = (f, w, c, e, k = 7) => { const P = (i, d) => { const [a, b] = f(i / k), t = w * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, Math.max(0, i / k)))); return on(a, b + d * t, e); }; solid(Array.from({ length: k }, (_, i) => [P(i, -1), P(i + 1, -1), P(i + 1, 1), P(i, 1)]), { c, ...o }); };
    for (const q of [-1, 1]) {
      spot(q * 0.0082, -0.0036, 0.0022, 0.0014, tone(0.3, [0.82, 0.32, 0.22]), 0.00025, 0);
      spot(q * gap, 0.0006, 0.00125, 0.0019, dark, 0.0004); spot(q * gap + 0.0004, 0.0013, 0.0004, 0.0005, [1, 0.99, 0.95], 0.0006, 0);
      curve((t) => [q * (gap - 0.0021 + 0.0042 * t), 0.0041 + 0.0009 * Math.sin(Math.PI * (0.15 + 0.75 * t))], 0.00032, brow, 0.0004);
    }
    curve((t) => [-0.0011 + 0.0022 * t, -0.0022 - 0.0007 * Math.sin(Math.PI * t)], 0.00026, tone(0.55, [0.3, 0.12, 0.08]), 0.0004, 5);
    curve((t) => [-0.0036 + 0.0072 * t, -0.0058 - 0.0016 * smile * Math.sin(Math.PI * t)], 0.00034, tone(0.85, [0.28, 0.1, 0.08]), 0.0004, 9);
  };
  const person = (i) => {
    const skin = hex(SKIN[(i * 3) % 5]), coat = hex(COAT[(i * 5 + 1) % 6]), hair = hex(HAIR[(i * 2) % 5]), k = i % 6, tall = [0, 0.006, -0.005, 0.009, -0.002][i % 5], n = 0.066 + tall, h = n + 0.0165;
    lathe([[0, 0], [0.0125, 0], [0.013, 0.011], [0.0115, 0.013]], { c: hex('#2E3B3B'), n: 8 }); // boots
    lathe([[0.0195, 0.012], [0.0165, 0.036], [0.0155, 0.05], [0.0125, n - 0.006], [0.006, n]], { c: coat, mask: 0.0, n: 10 });
    stroke([0, 0.014, 0.0197], [0, n - 0.008, 0.0138], [0, 0, 1], [0, 0, 1], 0, 0.7); // coat front
    ball(0, h, 0, 0.0145, { c: skin, n: 20, rings: 10, tall: 1.06 });
    if (k !== 3) face(h, 0, 0.0145, skin, { brow: k === 4 ? hex('#2B2420') : hair, smile: 0.5, tall: 1.06 });
    if (k === 4) { at(mul(move(0, h + 0.0006, -0.0012), turnX(-0.5)), () => lathe([[0.0172, -0.004], [0.0166, 0.005], [0.012, 0.0125], [0, 0.0168]], { c: hex('#7FA391'), n: 12, soft: 0.3 })); lathe([[0.0168, n - 0.012], [0.0165, n - 0.002], [0.0125, n + 0.007]], { c: hex('#7FA391') }); } // headscarf
    else at(mul(move(0, h + 0.0008, -0.0012), turnX(k === 2 ? -0.12 : -0.62)), () => lathe([[0.0155, k === 2 ? 0.003 : -0.002], [0.0155, 0.004], [0.0145, 0.0086], [0.0115, 0.0131], [0.006, 0.016], [0, 0.017]], { c: k === 2 ? hex('#B4602B') : hair, n: 18, soft: 0.3 }));
    if (k === 2) at(move(0, h + 0.004, 0.0165), () => box(-0.0095, 0, -0.004, 0.0095, 0.0016, 0.006, { c: hex('#B4602B') })); // cap peak
    if (k === 1) ball(0, h + 0.0195, -0.004, 0.0062, { c: hair, n: 8 }); // bun
    if (k === 3) lathe([[0.0162, n - 0.004], [0.0168, h - 0.004], [0.0158, h + 0.004]].map(([r, y]) => [r, y]), { c: hair, n: 9, only: '' , normals: undefined }), at(move(0, h - 0.001, 0.0072), () => ball(0, 0, 0, 0.0112, { c: skin, n: 10 })), face(h - 0.001, 0.0072, 0.0112, skin, { brow: hair, smile: 0.5, tall: 1 }); // long hair
    rod([-0.013, n - 0.012, 0.002], [-0.0185, 0.034, 0.006], 0.0038, { c: coat }); rod([0.012, n - 0.012, 0.004], [0.0165, n - 0.021, 0.0185], 0.0038, { c: coat });
    at(move(0.0165, n - 0.024, 0.0225), () => lathe([[0, 0], [0.0052, 0], [0.007, 0.0155]], { c: [0.99, 0.98, 0.955], n: 9 }));
    return n;
  };

  /** One of the lesson's main people: a coffee-square figure with more to look at. Same proportions, same height. */
  const hero = ({ skin, coat, hair, legs, apron, style, hold = 0 }) => {
    const n = 0.066, h = n + 0.0175; skin = hex(skin); coat = hex(coat); hair = hex(hair);
    for (const s of [-1, 1]) { at(move(s * 0.0072, 0, 0), () => { lathe([[0, 0], [0.0062, 0], [0.0064, 0.007], [0.0052, 0.0095]], { c: hex('#3A2E28'), n: 8 }); lathe([[0.0054, 0.009], [0.006, 0.034]], { c: hex(legs), n: 8 }); }); }
    lathe([[0.0178, 0.024], [0.0162, 0.036], [0.0146, 0.05], [0.0128, n - 0.007], [0.0055, n]], { c: coat, n: 12 });
    const wrapAt = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)], strip = (rows, a0, k, o) => { const f = []; for (let i = 0; i < k; i++) { const a = a0 + (i * -2 * a0) / k, b = a0 + ((i + 1) * -2 * a0) / k; for (let j = 1; j < rows.length; j++) f.push([wrapAt(rows[j - 1][0], rows[j - 1][1], a), wrapAt(rows[j - 1][0], rows[j - 1][1], b), wrapAt(rows[j][0], rows[j][1], b), wrapAt(rows[j][0], rows[j][1], a)]); } solid(f, { soft: 0.6, ...o }); };
    strip([[0.0196, 0.017], [0.0184, 0.03], [0.0172, 0.041]], -1.05, 6, { c: hex(apron) }); strip([[0.0168, 0.041], [0.0152, 0.053]], -0.62, 3, { c: hex(apron) }); strip([[0.0174, 0.04], [0.0172, 0.0425]], -3.1, 12, { c: hex(apron), ink: 0.7 });
    stroke([-0.006, 0.031, 0.0186], [0.006, 0.031, 0.0186], [0, 0, 1], [0, 0, 1], 0, 0.7);
    lathe([[0.0048, n - 0.003], [0.0046, n + 0.006]], { c: skin, n: 8, ink: 0.6 });
    ball(0, h, 0, 0.0145, { c: skin, n: 22, rings: 12, tall: 1.08 }); for (const s of [-1, 1]) ball(s * 0.0143, h - 0.001, 0, 0.003, { c: skin, n: 7, ink: 0.7 });
    face(h, 0, 0.0145, skin, { brow: hair });
    if (style === 'bun') { at(mul(move(0, h + 0.0008, -0.0012), turnX(-0.62)), () => lathe([[0.0158, -0.003], [0.0157, 0.003], [0.0146, 0.0085], [0.0116, 0.013], [0.0062, 0.016], [0, 0.017]], { c: hair, n: 20, soft: 0.3 })); ball(0, h + 0.0195, -0.004, 0.0068, { c: hair, n: 9 }); lathe([[0.0155, h + 0.0062], [0.0149, h + 0.0092]], { c: hex('#C9603A'), n: 14, ink: 0.7 }); }
    else { at(mul(move(0, h + 0.0006, -0.0014), turnX(-0.55)), () => lathe([[0.0157, -0.002], [0.0156, 0.003], [0.0145, 0.0083], [0.0115, 0.0128], [0, 0.0155]], { c: hair, n: 20, soft: 0.3 })); at(mul(move(0, h + 0.0048, -0.0012), turnX(-0.12)), () => lathe([[0.0158, 0], [0.0166, 0.0045], [0.0112, 0.0092], [0, 0.0102]], { c: hex('#7D8FA3'), n: 12, soft: 0.3 })); at(move(0, h + 0.0052, 0.0165), () => box(-0.009, 0, -0.004, 0.009, 0.0015, 0.006, { c: hex('#7D8FA3') })); }
    for (const s of [-1, 1]) { const a = [s * 0.0128, n - 0.0085, 0.001], up = s > 0 && hold, e = [s * 0.0205, up ? 0.046 : 0.042, 0.005], w = up ? [s * 0.0185, 0.0505, 0.0185] : [s * 0.0165, 0.034, 0.0165]; rod(a, e, 0.0041, { c: coat }); ball(...e, 0.0042, { c: coat, n: 8, ink: 0.5 }); rod(e, w, 0.0036, { c: coat }); ball(...w, 0.004, { c: skin, n: 8 }); }
  };
  /** A soft body: smooth points that can follow two parts. follow(i) gives [part, share of the next part]. Its outline is found while drawing. */
  const flesh = ({ p, n, c, o, tris, uv, follow = () => [part, 0], ink = 1 }) => {
    const at3 = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]], base = surf.length / 14, N = p.length / 3;
    for (let i = 0; i < N; i++) { const [k, w] = follow(i); surf.push(...at3(p, i), ...at3(n, i), ...uv(i), ...at3(c, i), -1 - (o ? o[i] : 0), w, k); } // o: how deep in a fold the point lies
    for (let i = 0; i < tris.length; i += 3) { const T3 = [tris[i], tris[i + 1], tris[i + 2]]; si.push(...T3.map((k) => k + base)); if (ink) { const f = T3.map(follow); soft.push(...T3.flatMap((k, j) => [...at3(p, k), f[j][0]]), ...T3.flatMap((k, j) => [...at3(n, k), f[j][1]]), ink, 0); } }
  };
  const vertexIn = (k, p, n, uv, c, kind, mask) => { surf.push(...p, ...n, ...uv, ...c, kind, mask, k); return surf.length / 14 - 1; }, tri = (...i) => si.push(...i);
  /** A pencil line through points, pressed lightly at both ends. kind 1 is always there, 2 is fur at the edge, 3 fur on the coat. */
  const drawn = (pts, { n = [0, 0, 1], w = 1, kind = 1, follow = [part, 0], ends = [0.25, 0.25], press = 1 } = {}) => {
    const at = pts.length - 1, push = (k) => { const q = k / at, e = Math.min(1, q / 0.22), f = Math.min(1, (1 - q) / 0.22); return press * Math.min(ends[0] + (1 - ends[0]) * e, ends[1] + (1 - ends[1]) * f); };
    for (let k = 0; k < at; k++) soft.push(...pts[k], follow[0], ...pts[k + 1], follow[0], 0, 0, 0, 0, ...n, follow[1], ...n, follow[1], at === 1 ? press : push(k), at === 1 ? press * 0.2 : push(k + 1), 0, 0, w, kind);
  };
  const index = (a) => new Uint32Array(a);
  const done = () => ({ surf: new Float32Array(surf), surfIndex: index(si), line: new Float32Array(line), lineIndex: index(li), soft: new Float32Array(soft), names, count: part + 1 });
  return { next, at, vertex, stroke, solid, box, lathe, ball, rod, house, person, hero, flesh, drawn, vertexIn, tri, done, thin: (w, f) => { const was = pen; pen = w; f(); pen = was; } };
}
