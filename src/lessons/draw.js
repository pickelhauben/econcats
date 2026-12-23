// Shared drawing for the Economics basics lessons: SVG text, no DOM. Pages draw at build time, browsers redraw.
export const n = (x) => Math.round(x * 10) / 10;
export const money = (p) => `${p < 0 ? '−' : ''}$${Math.abs(p).toFixed(2)}`;
export const dollars = (p) => `${p < 0 ? '−' : ''}$${Math.abs(Math.round(p)).toLocaleString('en-US')}`;
export const count = (q, one, many = `${one}s`) => `${q} ${q === 1 ? one : many}`;
export const text = (c, x, y, t, a = 'start') => `<text class="${c}" x="${n(x)}" y="${n(y)}" text-anchor="${a}">${t}</text>`;
export const wrap = (W, H, g) => `<svg viewBox="0 0 ${n(W)} ${n(H)}" width="${n(W)}" height="${n(H)}" aria-hidden="true" focusable="false">${g}</svg>`;

/** Axes and gridlines at the width they are shown, so text keeps its size. xs and ys are tick values. */
export function axes(W, { xmin = 0, ymin = 0, xmax, ymax, xs = [], ys = [], xf = String, yf = String, xname, yname, mini = false }) {
  const H = mini ? 190 : Math.max(280, Math.min(400, W * 0.66)), L = mini ? 26 : 50, R = 12, T = mini ? 12 : 28, B = mini ? 26 : 50;
  const x = (v) => n(L + ((v - xmin) / (xmax - xmin)) * (W - L - R)), y = (v) => n(H - B - ((v - ymin) / (ymax - ymin)) * (H - T - B));
  let g = ys.map((v) => `<path class="grid" d="M${L} ${y(v)}H${W - R}"/>` + (mini ? '' : text('tick', L - 8, y(v) + 4, yf(v), 'end'))).join('');
  if (!mini) g += xs.map((v) => text('tick', x(v), H - B + 19, xf(v), v === xmax ? 'end' : 'middle')).join('');
  g += mini ? text('tick', L - 6, T + 8, yname, 'end') + text('tick', W - R, H - 8, xname, 'end') : text('axis-name', 4, 14, yname) + text('axis-name', W - R, H - 8, xname, 'end');
  g += `<path class="axis" d="M${L} ${T}V${H - B}H${W - R}"/>`;
  const line = (c, ...pts) => `<path class="${c}" d="M${pts.map(([a, b]) => `${x(a)} ${y(b)}`).join('L')}"/>`;
  return { g, x, y, line, W, H, L, R, T, B };
}
export const dot = (c, x, y, r = 6) => `<circle class="dot ${c}" cx="${n(x)}" cy="${n(y)}" r="${r}"/>`;
export const square = (c, x, y, r = 5) => `<rect class="dot ${c}" x="${n(x - r)}" y="${n(y - r)}" width="${2 * r}" height="${2 * r}"/>`;
export function arrow(x1, y1, x2, y2) {
  const l = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / l, v = (y2 - y1) / l;
  return `<path class="move" d="M${n(x1)} ${n(y1)}L${n(x2 - u * 7)} ${n(y2 - v * 7)}"/><path class="move-h" d="M${n(x2)} ${n(y2)}L${n(x2 - u * 9 - v * 5)} ${n(y2 - v * 9 + u * 5)}L${n(x2 - u * 9 + v * 5)} ${n(y2 - v * 9 - u * 5)}Z"/>`;
}

const SHAPE = { // each stands on (0, 0)
  person: '<path class="solid" d="M-6 0v-11a6 6 0 0 1 12 0v11a6 2.2 0 0 1 -12 0Z"/><circle class="solid" cy="-22" r="4.8"/>',
  cup: '<path class="solid" d="M-6 -15L-4.4 0a4.4 1.8 0 0 0 8.8 0L6 -15Z"/><ellipse class="solid lid" cy="-15" rx="6.8" ry="2.4"/>',
  book: '<path class="solid" d="M-9 -4L0 -7.5L9 -4V1L0 4.5L-9 1Z"/><path class="solid lid" d="M-9 -9L0 -12.5L9 -9L0 -5.5Z"/><path class="solid" d="M-9 -9V-4L0 -.5V-5.5Z"/><path class="solid" d="M9 -9V-4L0 -.5V-5.5Z"/>',
  coin: '<path class="solid" d="M-8 -9V0a8 3 0 0 0 16 0V-9Z"/><path class="solid" d="M-8 -4.5a8 3 0 0 0 16 0" /><ellipse class="solid lid" cy="-9" rx="8" ry="3"/>',
  fuel: '<path class="solid" d="M-7 0V-16H4L7 -12V0Z"/><path class="solid lid" d="M-4 -16v-4h5v4Z"/>',
  can: '<path class="solid" d="M-5.5 -15V0a5.5 2 0 0 0 11 0V-15Z"/><ellipse class="solid lid" cy="-15" rx="5.5" ry="2"/>',
  pot: '<path class="solid" d="M-9 -11V-2a9 3.4 0 0 0 18 0V-11Z"/><path class="solid" d="M-9 -8h-3.5M9 -8h3.5"/><ellipse class="solid lid" cy="-11" rx="9" ry="3.2"/>',
  roll: '<path class="solid" d="M-8 -12V0a8 3.2 0 0 0 16 0V-12Z"/><ellipse class="solid" cy="-12" rx="8" ry="3.2"/><ellipse class="solid lid" cy="-12" rx="2.6" ry="1.1"/>',
};
/** Rows of figures on a plate. rows: [[{ shape, c }]], c is '', 'left' (copper) or 'gone' (outline only). */
export function plate(W, slots, rows) {
  const slot = (W - 44) / slots, k = Math.min(1.15, slot / 24), two = rows.length > 1, H = two ? 132 : 92, bottom = H - 16;
  const items = rows.map((r, j) => r.map((o, i) => `<g class="${o.c ?? ''}" transform="translate(${n(20 + slot * (i + 0.5) + (two ? (j ? -4 : 8) : 2))} ${two ? (j ? 104 : 62) : 60}) scale(${n(k)})">${SHAPE[o.shape]}</g>`).join('')).join('');
  return wrap(W, H, `<path class="plate-side" d="M4 ${bottom}H${n(W - 24)}L${n(W - 4)} 40v8L${n(W - 24)} ${bottom + 9}H4Z"/><path class="plate" d="M24 40H${n(W - 4)}L${n(W - 24)} ${bottom}H4Z"/>${items}`);
}
export const fill = (len, f) => Array.from({ length: Math.max(0, len) }, (_, i) => f(i));
