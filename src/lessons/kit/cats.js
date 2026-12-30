// The three EconCats, drawn like everything else on the page. Shapes, colours and faces come from the approved 3D cats (v0.4.1), simplified.
// addCat(B, data) puts one in a lesson's build(); poseCat(put, data.key, matrix, how) places it and sets its face.
import { move, mul, turnX, turnY } from './ink.js';
import { hex } from './shapes.js';
const turnZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const NONE = move(0, -9, 0, 0), cats = {}, rad = Math.PI / 180, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const about = (p, m) => mul(mul(move(...p), m), move(-p[0], -p[1], -p[2])), turn = ([x = 0, y = 0, z = 0]) => mul(mul(turnY(y * rad), turnX(x * rad)), turnZ(z * rad));
/** Reads one packed soft body: points, normals, colours, folds and triangles. */
export const unpack = (b64) => { const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer, f = (T, o, n, k) => Array.from(new T(raw, o, n), (v) => v / k); return (p, size) => ({ p: f(Int16Array, p.p, p.nv * 3, size), n: f(Int8Array, p.n, p.nv * 3, 127), c: f(Uint8Array, p.c, p.nv * 3, 255), o: f(Uint8Array, p.o, p.nv, 255), tris: new Uint16Array(raw, p.i, p.nt * 3) }); };

export function addCat(B, D) {
  const K = D.key, raw = Uint8Array.from(atob(D.b64), (c) => c.charCodeAt(0)).buffer, by = {}, id = {};
  const part = (n) => (id[n] = B.next(`${K}.${n}`));
  for (const n of ['arm', 'body', 'tail1', 'tail2', 'tail3', 'head', 'irisL', 'irisR', 'prop']) part(n);
  const arr = (p) => { const like = p.like ? by[p.like] : null, f = (T, o, n, k) => Array.from(new T(raw, o, n), (v) => v / k); return { p: f(Int16Array, p.p, p.nv * 3, 65536), n: f(Int8Array, p.n, p.nv * 3, 127), c: like?.c ?? f(Uint8Array, p.c, p.nv * 3, 255), tris: like?.tris ?? new Uint16Array(raw, p.i, p.nt * 3), o: like?.o ?? (p.o === undefined ? null : f(Uint8Array, p.o, p.nv, 255)), w: p.w === undefined ? null : f(Uint8Array, p.w, p.nv * 2, 255) }; };
  const chain = (t, a) => (a > 0.02 ? [id.arm, 1 - a] : [id.body + Math.floor(t), t % 1]);
  for (const p of D.parts) {
    const g = (by[p.name] = arr(p)), [name, state] = p.name.split(':'), place = name === 'tail' ? 'body' : name; let k = state && !['glasses', 'charm'].includes(state) ? part(p.name) : id[place];
    const mid = [0, 1, 2].map((a) => g.p.reduce((s, v, i) => (i % 3 === a ? s + v : s), 0) / p.nv);
    const uv = (i) => { const [x, y, z] = [g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2]]; return [x - z * 0.22, y + z * 0.5]; }; // strokes bend round the form
    B.flesh({ ...g, uv, ink: state === 'charm' ? 0.6 : state === 'glasses' ? 0.5 : 1.15, follow: (i) => (g.w ? chain(g.w[i * 2] * 3 * 0.999, g.w[i * 2 + 1]) : [k, 0]), mid });
  }
  // eyes: white, colour, pupil and two lights, as rings on the ball
  D.eyes.forEach((e) => {
    const g = unit(e.gaze), u = unit(cross([0, 1, 0], g)), v = cross(g, u), dir = (d, a, th) => { const q = unit(cross(Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], d)), w = cross(d, q); return [0, 1, 2].map((i) => d[i] * Math.cos(th) + (q[i] * Math.cos(a) + w[i] * Math.sin(a)) * Math.sin(th)); };
    const cap = (k, d, t0, t1, R, col, mask = -0.3, n = 26) => { const steps = Math.max(1, Math.ceil((t1 - t0) / 0.3)), ring = (h) => { const q0 = t0 + (t1 - t0) * h; return Array.from({ length: n + 1 }, (_, i) => { const q = dir(d, (i / n) * Math.PI * 2, q0), a = col[0](q), z = col[1](q); return B.vertexIn(k, e.c.map((x, j) => x + q[j] * e.r * R), q, [q[0] * e.r, q[1] * e.r], a.map((x, j) => x + (z[j] - x) * h), 0, mask); }); };
      for (let s = 0, a = ring(0); s < steps; s++) { const b = ring((s + 1) / steps); for (let i = 0; i < n; i++) B.tri(a[i], b[i], b[i + 1], a[i], b[i + 1], a[i + 1]); a = b; } };
    const flat = (c) => () => c, out = hex(e.outer), inn = hex(e.inner), glow = (c) => (q) => c.map((x) => clamp(x * (1.02 - 0.32 * clamp(q[1] * 1.4 + 0.1)))), white = [0.95, 0.925, 0.87], iris = id[`iris${e.side}`];
    cap(id.head, [0, 0, 1], 0, 2.1, 1, [(q) => white.map((x, i) => x * (1 - [0.5, 0.5, 0.42][i] * clamp(q[1] * 1.5 - 0.12))), (q) => white.map((x, i) => x * (1 - [0.5, 0.5, 0.42][i] * clamp(q[1] * 1.5 - 0.12)))]);
    cap(iris, g, 0, e.pupil * 1.02, 1.032, [flat([0.1, 0.11, 0.12]), flat([0.1, 0.11, 0.12])], -1); cap(iris, unit([g[0] + 0.05, g[1], g[2]]), 0, e.pupil * 0.8, 1.008, [flat([0.1, 0.11, 0.12]), flat([0.1, 0.11, 0.12])], -1, 17); cap(iris, g, e.pupil * 0.96, 0.93, 1.02, [glow(inn), glow(inn.map((x, i) => x * 0.55 + out[i] * 0.45))]); cap(iris, g, 0.93, 1.1, 1.019, [glow(out), glow(out.map((x) => x * 0.45))]);
    for (const [x, y, r] of [[-0.35, 0.5, 0.19], [0.32, -0.42, 0.09]]) cap(id.head, unit(g.map((q, i) => q + u[i] * x + v[i] * y)), 0, r, 1.04, [flat([1, 0.99, 0.96]), flat([1, 0.99, 0.96])], -0.3, 12);
  });
  const PEN = { rim: 1.35, lid: 1.9, hole: 1, mouth: 1.1, whisker: 0.42, toe: 0.7 };
  for (const m of D.marks) {
    const k = m.part === 'head' || m.part === 'body' ? id[m.part] : (id[m.part] ?? part(m.part));
    if (m.kind === 'hole') { const mid = [0, 1, 2].map((a) => m.p.reduce((s, q) => s + q[a], 0) / m.p.length), v = (q) => B.vertexIn(k, q, [0, 0, 1], [q[0], q[1]], hex('#7A2E2C'), 0, 0), c = v(mid), ring = m.p.map(v); for (let i = 1; i < ring.length; i++) B.tri(c, ring[i - 1], ring[i]); }
    B.drawn(m.p, { w: PEN[m.kind], follow: [k, 0], ends: m.kind === 'rim' || m.kind === 'hole' ? [1, 1] : m.kind === 'whisker' ? [1, 0.1] : [0.3, 0.3], press: m.kind === 'whisker' ? 0.75 : 1 });
  }
  for (const [where, face, ax, ay, az, bx, by_, bz, nx, ny, nz, t, a] of D.ticks) B.drawn([[ax, ay, az], [bx, by_, bz]], { n: [nx, ny, nz], kind: face ? 3 : 2, w: where === 'knit' ? 0.62 : 0.6, press: where === 'knit' ? 0.8 : face ? 0.62 : 0.95, follow: where === 'head' ? [id.head, 0] : where === 'knit' ? [id.body, 0] : chain(Math.min(2.99, t), a) });
  cats[K] = { D, id };
}
/** m says where the cat stands; the cat is about .33 tall. look: [x, y] from -1 to 1. eyes: open, blink, happy or wink. mouth: open, smile or sad. */
export function poseCat(put, K, m, { head = [], look = [0, 0], eyes = 'open', mouth = 'open', tail = 0, arm = 0, breath = 0, ink = 1, show = 1 } = {}) {
  const { D, id } = cats[K], o = { ink, show }, set = (n, x) => put(id[n], m ? mul(m, x) : NONE, o), one = move(0, 0, 0), rise = move(0, 0, 0, 1 + breath * 0.004, 1 + breath * 0.012, 1 + breath * 0.004);
  set('body', rise); set('prop', one); set('arm', mul(rise, about(D.elbow, turn([arm]))));
  let t = rise; D.tail.forEach((p, i) => { t = mul(t, about(p, (K === 'B' ? turnY : turnZ)(tail * (0.6 + i * 0.35) * rad * (K === 'B' ? (i === 2 ? 1.6 : 0) : 1)))); set(`tail${i + 1}`, t); });
  const h = mul(move(0, breath * 0.0022, 0), about(D.neck, turn(head))); set('head', h);
  for (const e of D.eyes) { set(`iris${e.side}`, mul(h, about(e.c, mul(turnY(look[0] * 0.36), turnX(-look[1] * 0.3))))); const want = eyes === 'wink' ? (e.side === 'L' ? 'blink' : 'open') : eyes; for (const s of ['open', 'blink', 'happy']) put(id[`eye${e.side}:${s}`], m && s === want ? mul(m, h) : NONE, o); }
  for (const s of ['open', 'smile', 'sad']) for (const n of ['mouth', 'smile']) if (id[`${n}:${s}`]) put(id[`${n}:${s}`], m && s === mouth ? mul(m, h) : NONE, o);
}
