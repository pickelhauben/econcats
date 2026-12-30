// Drawing on the standing set and on the graph it folds into. SVG strings, no DOM. Offsets and radii are in screen pixels.
const n = (v) => Math.round(v * 10) / 10;
/** k: drawing units to one page width, more when the camera is close. top: the height of the drawing's upper edge on the set. */
export function plane({ k, top, x0, ux, uy }) {
  const x = (v) => n((x0 + v * ux) * k), y = (v) => n((top - v * uy) * k);
  const G = { k, W: k, H: n(top * k), x, y };
  G.path = (c, pts, more = '') => `<path class="${c}" ${more} d="M${pts.map(([a, b]) => `${x(a)} ${y(b)}`).join('L')}"/>`;
  /** A ruled line gone over by hand: one clear stroke, then a lighter one that starts early, ends late and wanders a little. */
  G.rough = (c, a, b, s = 1) => { const p = [x(a[0]), y(a[1])], q = [x(b[0]), y(b[1])], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / l, dy = (q[1] - p[1]) / l, at = (d, o) => `${n(p[0] + dx * d - dy * o)} ${n(p[1] + dy * d + dx * o)}`; return `<path class="${c}" d="M${at(0, 0)}L${at(l, 0)}"/><path class="${c} loose" d="M${at(-7 * s, 1.2)}Q${at(l * 0.45, -1.9)} ${at(l + 8 * s, 1)}"/>`; };
  G.text = (c, a, b, t, anchor = 'start', dx = 0, dy = 0) => `<text class="${c}" x="${n(x(a) + dx)}" y="${n(y(b) + dy)}" text-anchor="${anchor}">${t}</text>`;
  G.dot = (c, a, b, r = 6) => `<circle class="dot ${c}" cx="${x(a)}" cy="${y(b)}" r="${n(r)}"/>`;
  G.square = (c, a, b, r = 5) => `<rect class="dot ${c}" x="${n(x(a) - r)}" y="${n(y(b) - r)}" width="${n(2 * r)}" height="${n(2 * r)}"/>`;
  G.arrow = (a, b, c, d) => { const p = [x(a), y(b)], q = [x(c), y(d)], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 9) return ''; const u = (q[0] - p[0]) / l, v = (q[1] - p[1]) / l; return `<path class="move" d="M${n(p[0])} ${n(p[1])}L${n(q[0] - u * 7)} ${n(q[1] - v * 7)}"/><path class="move-h" d="M${n(q[0])} ${n(q[1])}L${n(q[0] - u * 9 - v * 5)} ${n(q[1] - v * 9 + u * 5)}L${n(q[0] - u * 9 + v * 5)} ${n(q[1] - v * 9 - u * 5)}Z"/>`; };
  /** A distance with a stop at each end, for measuring. */
  G.span = (c, a, b, d, e, s = 6) => { const h = x(a) !== x(d), o = s; return `<path class="${c}" d="M${x(a)} ${y(b)}L${x(d)} ${y(e)}${h ? `M${x(a)} ${n(y(b) - o)}v${n(2 * o)}M${x(d)} ${n(y(e) - o)}v${n(2 * o)}` : `M${n(x(a) - o)} ${y(b)}h${n(2 * o)}M${n(x(d) - o)} ${y(e)}h${n(2 * o)}`}"/>`; };
  return G;
}
/** The same graph on its own, for the page without the 3D set. pad: room left, right and below, in drawing units. */
export const alone = (G, body, { left = 0, right = G.W, below = 60, above = 34 } = {}) => `<svg class="graph-art" viewBox="${n(left)} ${-above} ${n(right - left)} ${n(G.H + below + above)}" width="${n(right - left)}" height="${n(G.H + below + above)}" aria-hidden="true" focusable="false">${body}</svg>`;
