// The table every lesson plays on. It moves things towards where the lesson wants them, points the camera and draws.
// A lesson brings: build(B) to add its shapes, and pose(p) to say where each one is. Copied from the coffee v0.4 set, with the coffee taken out.
import { createInk, mul, move, turnX, look } from './ink.js';
import { builder } from './shapes.js';
export const BACK = -0.4, FRONT = 0.15, FOV = 0.25; // where the set stands, where its foot rests once pressed flat, lens
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const NONE = move(0, -9, 0, 0);

export function createStage(canvas, { build, pose, calm, onPlace }) {
  const B = builder(); build(B); leaves(B); const mesh = B.done(), P = mesh.names, parts = new Float32Array(mesh.count * 20), ink = createInk(canvas, mesh, parts, () => wake());
  if (!ink) return null;
  /** tint: the color of a part's marked faces. ink: how firmly it's drawn. show: 0 hides its lines. */
  const put = (name, m, { tint = [1, 1, 1, 0], ink = 1, glow = 0, show = 1, front = 0 } = {}) => {
    const o = (typeof name === 'number' ? name : P[name]) * 20; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) parts[o + r * 4 + c] = m[c * 4 + r];
    parts.set(tint, o + 12); parts[o + 16] = ink; parts[o + 17] = front; parts[o + 18] = glow; parts[o + 19] = show;
  };
  put(0, move(0, 0, 0));
  const leaf = new Float32Array(100), soft = {};
  /** A value that eases towards its goal in its own time. Returns where it is now. */
  const S = (k, goal, rate = 7) => { const v = (soft[k] ??= { now: goal, goal, rate }); v.goal = goal; v.rate = rate; if (calm()) v.now = goal; return v.now; };
  const slips = [null, null], slipAt = (i, vp, eye, x, y, z, d) => { // a leaf that faces the reader over a patch of the screen, standing where its foot meets the page
    const r = slips[i]; if (!r) { put(`leaf${i}`, NONE); return; } const s = d * Math.tan(FOV / 2) * 2 / H, k = r.near ?? 0.62, a = s * k, P = [r.x - W / 2, H / 2 - r.y - r.h], o = eye.map((e, j) => e - z[j] * d * k + x[j] * P[0] * a + y[j] * P[1] * a);
    put(`leaf${i}`, new Float32Array([...x.map((q) => q * r.w * a), 0, ...y.map((q) => q * r.h * a), 0, ...z.map((q) => q * r.w * a), 0, ...o, 1]), { ink: 0.9, front: 1 });
  };
  let want = null, foldAt = 0, cam = null, lean = [0, 0], leanTo = [0, 0], raf = 0, last = 0, clock = 0, W = 0, H = 0, dpr = 1, frame = null, seen = true, lost = false;

  function place3d() {
    const L = ease((foldAt - 0.2) / 0.8), up = 1 - ease(foldAt / 0.32); // the scenery folds back first, then the shapes that hold data lie down
    const stand = mul(mul(move(0, mix(0, 0.014, L), mix(BACK, FRONT, L)), turnX(-Math.PI / 2 * L)), move(0, 0, 0, 1, 1, mix(1, 0.03, L)));
    const card = (k, z = -0.575) => (k < 0.01 ? NONE : mul(move(0, 0, z), turnX(-Math.PI / 2 * (1 - k))));
    frame = { stand, L, up, glow: [0, 0, 0, 0], glow2: [0, 0, 0, 0], dusk: 0, fold: foldAt, slim: want.slim };
    Object.assign(frame, pose({ t: want, put, S, stand, card, L, up, clock }));
    canvas.dataset.fold = foldAt.toFixed(2); canvas.dataset.at = JSON.stringify(frame.data ?? {});
  }
  const aim = () => { const g = want.cam, unit = Math.min(W / g.wide, H / g.tall); return { at: [g.x, g.y, g.z], pitch: g.pitch, turn: (g.turn ?? 0) * Math.PI / 180, dist: H / 2 / Math.tan(FOV / 2) / unit }; };
  const place = (m, vp) => { // a CSS matrix that lays an element on a plane in the scene. m maps CSS pixels to the scene
    const q = mul(vp, m), o = new Float32Array(16);
    for (let c = 0; c < 4; c++) { const x = q[c * 4], y = q[c * 4 + 1], w = q[c * 4 + 3]; o[c * 4] = (x + w) * W / 2; o[c * 4 + 1] = (w - y) * H / 2; o[c * 4 + 3] = w; }
    o[14] = 600; const n = o[15]; if (n <= 0.02) return 'scale(0)'; return `matrix3d(${Array.from(o, (x) => (x / n).toFixed(7)).join()})`;
  };
  function render(dt) {
    place3d();
    const to = aim(); if (!cam || calm()) cam = { ...to, at: [...to.at] };
    const r = 1 - Math.exp(-dt * (want.slow ? 3.4 : 7)); for (const k of ['pitch', 'dist', 'turn']) cam[k] = mix(cam[k], to[k], r); cam.at = cam.at.map((x, i) => mix(x, to.at[i], r));
    lean = lean.map((x, i) => mix(x, leanTo[i], 1 - Math.exp(-dt * 5)));
    const p = (cam.pitch + lean[1] * 2.2) * Math.PI / 180, y = lean[0] * 0.055 + cam.turn, d = cam.dist, eye = [cam.at[0] + d * Math.cos(p) * Math.sin(y), cam.at[1] + d * Math.sin(p), cam.at[2] + d * Math.cos(p) * Math.cos(y)];
    const f = 1 / Math.tan(FOV / 2), n = 0.3, far = 32, vp = mul(new Float32Array([f * H / W, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + n) / (n - far), -1, 0, 0, 2 * far * n / (n - far), 0]), look(eye, cam.at)), unit = f * H / 2 / d;
    { const z = eye.map((e, i) => (e - cam.at[i]) / d), h = Math.hypot(z[0], z[2]), x = [z[2] / h, 0, -z[0] / h], y3 = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; for (const i of [0, 1]) slipAt(i, vp, eye, x, y3, z, d); }
    ink.draw({ feet: frame.feet, vp, eye, leaf, time: clock, glow: frame.glow, glow2: frame.glow2, dusk: frame.dusk, pen: clamp(unit / 640 * 1.75, want.slim ? 0.62 : 0.95, 2.6) * dpr, unit });
    onPlace({ ...frame, place: (m) => place(m, vp), unit, pitch: p, eye });
    return Math.abs(cam.pitch - to.pitch) + Math.abs(cam.turn - to.turn) + Math.abs(cam.dist - to.dist) + Math.hypot(...cam.at.map((x, i) => x - to.at[i])) + Math.hypot(lean[0] - leanTo[0], lean[1] - leanTo[1]) > 0.004;
  }
  /** Slow machines draw fewer pixels while things move, and a full picture once they rest. */
  let full = 1, slow = 0, share = 1;
  const sharp = (q) => { full = q; dpr = Math.min(2, devicePixelRatio || 1) * q; const w = Math.round(W * dpr), h = Math.round(H * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  function tick(now) {
    raf = 0; if (!want || !W || lost) return;
    const gap = last ? now - last : 16, dt = Math.min(0.12, gap / 1000); last = now; if (gap > 34) { if (++slow > 6 && share > 0.6) { share *= 0.72; slow = 0; } } else slow = Math.max(0, slow - 1);
    if (full !== share) sharp(share); let busy = false; clock += dt;
    const g = want.fold, step = dt / 1.7; if (foldAt !== g) { foldAt = calm() || Math.abs(g - foldAt) < 0.002 ? g : clamp(foldAt + (g - foldAt) * (1 - Math.exp(-dt * 11)), foldAt - step, foldAt + step); busy = true; }
    if (render(dt)) busy = true; // pose() has now said where everything is going
    for (const k in soft) { const s = soft[k]; if (s.now !== s.goal) { s.now += (s.goal - s.now) * (1 - Math.exp(-dt * s.rate)); if (Math.abs(s.goal - s.now) < 0.003) s.now = s.goal; busy = true; } }
    if (seen && busy) raf = requestAnimationFrame(tick); else { last = 0; if (full < 1) { sharp(1); render(0); } }
  }
  const wake = () => { if (!raf && seen) raf = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; canvas.dispatchEvent(new Event('nopaper')); });
  return {
    set(s) { want = s; if (calm()) { foldAt = s.fold; lean = [0, 0]; leanTo = [0, 0]; } wake(); },
    /** Turns up a leaf under a patch of the picture, given in CSS pixels, or lays it away again. */
    slip(i, r) { const o = slips[i]; if (!r && !o) return; if (r && o && ['x', 'y', 'w', 'h'].every((k) => Math.abs(r[k] - o[k]) < 0.6)) return; slips[i] = r; wake(); },
    size(w, h) { W = w; H = h; sharp(1); cam = null; if (want) { cancelAnimationFrame(raf); raf = 0; tick(performance.now()); } },
    lean(x, y) { if (calm()) return; leanTo = [x, y]; wake(); },
  };
}
/** Two loose leaves, one for the words and one for the numbers. Their feet curl out of the page and one corner lifts. */
function leaves(B) {
  const Z = (u, v, s) => 0.10 * Math.exp(-v / 0.09) + 0.10 * Math.max(0, ((s ? 1 - u : u) - 0.80) / 0.20) ** 2 * Math.max(0, (v - 0.45) / 0.55) ** 2 + 0.006 * Math.sin(u * 5 + s * 2), e = 1e-3;
  for (const s of [0, 1]) {
    B.next(`leaf${s}`); const T = (u) => 1 - 0.006 * Math.sin(u * 9 + s) - 0.004 * Math.sin(u * 23), P = (u, v) => [u, v * T(u), Z(u, v, s)], ids = [], nu = 28, nv = 24;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = (j / nv) ** 1.3, n = [-(Z(u + e, v, s) - Z(u - e, v, s)) / 2 / e, -(Z(u, v + e, s) - Z(u, v - e, s)) / 2 / e, 1], l = Math.hypot(...n); ids.push(B.vertex(P(u, v), n.map((x) => x / l), [u, v], [u, v, 1.4], 8, 0)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; B.tri(ids[k], ids[k + 1], ids[k + nu + 2], ids[k], ids[k + nu + 2], ids[k + nu + 1]); }
    B.drawn([...Array.from({ length: 13 }, (_, i) => P(0, i / 12)), ...Array.from({ length: 15 }, (_, i) => P((i + 1) / 15, 1)), ...Array.from({ length: 12 }, (_, i) => P(1, 1 - (i + 1) / 12))].map(([x, y, z]) => [x, y, z + 0.002]), { w: 0.75, n: [0, 0, 1], press: 0.8 });
  }
}
/** Lays an element flat on the page. Its top left corner sits at (x, z), k is CSS pixels to one page width. */
export const onPage = (x, z, k, stretch = 1) => new Float32Array([1 / k, 0, 0, 0, 0, 0, stretch / k, 0, 0, 1 / k, 0, 0, x, 0.006, z, 1]);
/** Hangs an element on the standing set at (x, y), tilted back towards the reader. */
export const onStand = (stand, x, y, z, k, tilt = 0) => mul(mul(stand, mul(move(x, y, z), turnX(-tilt))), new Float32Array([1 / k, 0, 0, 0, 0, -1 / k, 0, 0, 0, 0, 1 / k, 0, 0, 0, 0, 1]));
