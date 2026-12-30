// The lessons' main people as soft pencilled bodies, made like the cats (shapes come from ink/people/people.py).
// addPerson(B, data) puts one in a lesson's build(); posePerson(put, data.key, matrix, how) places it and sets its face. A person is 1 tall.
import { move, mul, turnX, turnY } from './ink.js';
import { about, turn, unpack } from './cats.js';
const NONE = move(0, -9, 0, 0), people = {}, DARK = [0.12, 0.12, 0.13];

export function addPerson(B, D) {
  const K = D.key, id = {}, read = unpack(D.b64); for (const n of ['body', 'head', 'open', 'happy', 'smile', 'sad', 'glad']) id[n] = B.next(`${K}.${n}`);
  for (const p of D.parts) { const g = read(p, 30000); B.flesh({ ...g, uv: (i) => [(g.p[i * 3] - g.p[i * 3 + 2] * 0.22) * 0.8, (g.p[i * 3 + 1] + g.p[i * 3 + 2] * 0.5) * 0.8], ink: 1, follow: () => [id[p.name], 0] }); }
  // two round dark eyes with a light in them, set into the face
  const bead = (c, r, col, mask) => { const N = 14, M = 5, ring = (j) => Array.from({ length: N + 1 }, (_, i) => { const a = (i / N) * 2 * Math.PI, t = (j / M) * 1.5, n = [Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)]; return B.vertexIn(id.open, n.map((x, k) => c[k] + x * r[k]), n, [n[0] * r[0], n[1] * r[1]], col, 0, mask); }); let a = ring(0); for (let j = 1; j <= M; j++) { const b = ring(j); for (let i = 0; i < N; i++) B.tri(a[i], b[i], b[i + 1], a[i], b[i + 1], a[i + 1]); a = b; } };
  for (const [x, y, z] of D.eyes) { bead([x, y, z - 0.003], [0.0145, 0.0195, 0.0085], DARK, -1); bead([x - 0.0045, y + 0.0075, z + 0.0035], [0.0045, 0.0055, 0.003], [1, 0.99, 0.96], -0.3); bead([x + 0.005, y - 0.008, z + 0.0035], [0.0022, 0.0026, 0.002], [0.86, 0.87, 0.86], -0.3); }
  const PEN = { brow: 1.7, lid: 1.15, mouth: 1.15, fine: 0.8, seam: 0.55, fold: 0.5, hole: 0.9 };
  for (const m of D.marks) {
    if (m.kind === 'hole') { const mid = [0, 1, 2].map((a) => m.p.reduce((s, q) => s + q[a], 0) / m.p.length), v = (q) => B.vertexIn(id[m.part], q, [0, 0, 1], [q[0], q[1]], [0.5, 0.2, 0.17], 0, -0.3), c = v(mid), r = m.p.map(v); for (let i = 1; i < r.length; i++) B.tri(c, r[i - 1], r[i]); }
    B.drawn(m.p, { w: PEN[m.kind], follow: [id[m.part], 0], ends: m.kind === 'hole' ? [1, 1] : [0.35, 0.35], press: m.kind === 'fold' ? 0.7 : 1 });
  }
  people[K] = { D, id };
}
/** head: [nod, turn, tilt] in degrees. mouth: smile, glad or sad. eyes: open or happy. */
export function posePerson(put, K, m, { head = [], eyes = 'open', mouth = 'smile', ink = 1, show = 1 } = {}) {
  const { D, id } = people[K], o = { ink, show }, h = m && mul(m, about(D.neck, turn(head)));
  put(id.body, m ?? NONE, o); put(id.head, h ?? NONE, o); for (const n of ['open', 'happy']) put(id[n], h && n === eyes ? h : NONE, o); for (const n of ['smile', 'sad', 'glad']) put(id[n], h && n === mouth ? h : NONE, o);
}
