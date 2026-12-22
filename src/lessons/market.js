// Supply and demand for one made-up market. Pure functions, no DOM: the page draws the first view at build time
// and the browser redraws with the same code.
//   Buyers want  120 - 20 × price + 30 × demand shift   (never below 0)
//   Sellers offer 30 × price - 30 + 30 × supply shift   (never below 0)
// A shift is -1, 0 or 1. Every combination balances at a multiple of $0.10.
export const wanted = (p, d = 0) => Math.max(0, Math.round(120 - 20 * p + 30 * d));
export const offered = (p, s = 0) => Math.max(0, Math.round(30 * p - 30 + 30 * s));
export const balance = (d = 0, s = 0) => { const p = Math.round((150 + 30 * d - 30 * s) / 5) / 10; return { p, q: wanted(p, d) }; };
export const money = (p) => `$${p.toFixed(2)}`;

/** One or two plain sentences on what the picture shows. */
export function describe({ p, d, s }) {
  const w = wanted(p, d), o = offered(p, s), gap = w - o, now = `At ${money(p)}, buyers want ${w} cups and sellers offer ${o}.`;
  if (!gap) return { kind: 'balance', title: 'In balance', text: `${now} Everyone who wants a cup at this price gets one, so nothing pushes the price up or down.` };
  if (gap > 0) return { kind: 'shortage', title: `Shortage of ${gap} cups`, text: `${now} Some buyers leave without coffee. Sellers can charge more and still sell every cup, so the price tends to rise.` };
  return { kind: 'surplus', title: `Surplus of ${-gap} cups`, text: `${now} Cups go unsold. Sellers cut the price to clear them, so the price tends to fall.` };
}
/** How the new balance compares with the starting one. Empty until something changes. */
export function compare({ d, s }) {
  if (!d && !s) return '';
  const a = balance(), b = balance(d, s), say = (x, y, f) => (y === x ? `stays at ${f(x)}` : `${y > x ? 'rises' : 'falls'} from ${f(x)} to ${f(y)}`);
  return `Compared with the start: the price ${say(a.p, b.p, money)}, and the amount sold ${say(a.q, b.q, (q) => `${q} cups`)}.${d && s ? ' The two shifts are the same size here. With other sizes, one of these could go another way.' : ''}`;
}

const n = (x) => Math.round(x * 10) / 10;
const QMAX = 150, PMAX = 6;

/** The graph, drawn at the width it is shown, so its text keeps its size. */
export function chart({ p, d, s }, W, { mini = false, gap = true, note = '' } = {}) {
  const H = mini ? 190 : Math.max(280, Math.min(400, W * 0.66)), L = mini ? 26 : 50, R = 12, T = mini ? 12 : 28, B = mini ? 26 : 50;
  const x = (q) => n(L + (q / QMAX) * (W - L - R)), y = (v) => n(H - B - (v / PMAX) * (H - T - B));
  const line = (c, q1, p1, q2, p2) => `<path class="${c}" d="M${x(q1)} ${y(p1)}L${x(q2)} ${y(p2)}"/>`;
  const dem = (k, c) => { const top = Math.min(PMAX, 6 + 1.5 * k), q0 = 120 + 30 * k; return line(c, q0 - 20 * top, top, q0, 0); };
  const sup = (k, c) => { const q0 = 30 * k - 30, lo = Math.max(0, -q0 / 30), hi = Math.min(PMAX, (QMAX - q0) / 30); return line(c, q0 + 30 * lo, lo, q0 + 30 * hi, hi); };
  const text = (c, X, Y, t, a = 'start') => `<text class="${c}" x="${n(X)}" y="${n(Y)}" text-anchor="${a}">${t}</text>`;
  let g = '';
  if (!mini) {
    for (let v = 1; v <= PMAX; v++) g += `<path class="grid" d="M${L} ${y(v)}H${W - R}"/>` + text('tick', L - 8, y(v) + 4, `$${v}`, 'end');
    for (let q = 30; q <= QMAX; q += 30) g += text('tick', x(q), H - B + 19, q, q === QMAX ? 'end' : 'middle');
    g += text('axis-name', 4, 14, 'Price of a cup') + text('axis-name', W - R, H - 8, 'Cups per hour', 'end');
  } else g += text('tick', L - 6, T + 8, 'P', 'end') + text('tick', W - R, H - 8, 'Q', 'end');
  g += `<path class="axis" d="M${L} ${T}V${H - B}H${W - R}"/>`;
  if (d) g += dem(0, 'dem old');
  if (s) g += sup(0, 'sup old');
  g += dem(d, 'dem') + sup(s, 'sup');
  const eq = balance(d, s), start = balance(), w = wanted(p, d), o = offered(p, s);
  if (d || s) g += `<circle class="dot old" cx="${x(start.q)}" cy="${y(start.p)}" r="5"/>`;
  if (!mini) {
    // Names sit by the low-price end of demand and the high-price end of supply, where the lines are far apart.
    let dp = 0.75;
    while (x(wanted(dp, d)) > W - R - 66) dp += 0.05; // climb the line until the name fits beside it
    const dq = wanted(dp, d), sp = 4.75, sq = offered(sp, s);
    g += text('name dem-name', x(dq) + 8, y(dp) - 8, 'Demand') + text('name sup-name', x(sq) - 10, y(sp) - 6, 'Supply', 'end');
    g += `<path class="price" d="M${L} ${y(p)}H${W - R}"/>`;
    if (gap && w !== o) g += `<path class="gap" d="M${x(Math.min(w, o))} ${y(p)}H${x(Math.max(w, o))}"/>`;
    g += w === o ? `<circle class="dot" cx="${x(w)}" cy="${y(p)}" r="6.5"/>` : `<circle class="dot dem-dot" cx="${x(w)}" cy="${y(p)}" r="5.5"/><rect class="dot sup-dot" x="${x(o) - 5}" y="${y(p) - 5}" width="10" height="10"/>`;
  } else if (note === 'along') { // same curve, two points
    const a = 4, b = 2;
    g += `<circle class="dot old" cx="${x(wanted(a))}" cy="${y(a)}" r="5"/><circle class="dot" cx="${x(wanted(b))}" cy="${y(b)}" r="5.5"/>` + arrow(x(wanted(a)) + 12, y(a) - 4, x(wanted(b)) + 6, y(b) - 13);
  } else if (note === 'shift') {
    g = g.replace(/<circle class="dot old"[^>]*>/, '') + arrow(x(82), y(2.05), x(106), y(2.05));
  }
  return `<svg viewBox="0 0 ${n(W)} ${n(H)}" width="${n(W)}" height="${n(H)}" aria-hidden="true" focusable="false">${g}</svg>`;
}
function arrow(x1, y1, x2, y2) {
  const l = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / l, v = (y2 - y1) / l;
  return `<path class="move" d="M${n(x1)} ${n(y1)}L${n(x2 - u * 7)} ${n(y2 - v * 7)}"/><path class="move-h" d="M${n(x2)} ${n(y2)}L${n(x2 - u * 9 - v * 5)} ${n(y2 - v * 9 + u * 5)}L${n(x2 - u * 9 + v * 5)} ${n(y2 - v * 9 - u * 5)}Z"/>`;
}

/** Buyers and cups on a plate, one figure for about ten. Whoever or whatever is left without a match is copper. */
export function people({ p, d, s }, W) {
  const a = Math.round(wanted(p, d) / 10), b = Math.round(offered(p, s) / 10), slot = (W - 44) / 15, k = Math.min(1.15, slot / 24), H = 132, X = (i) => 20 + slot * (i + 0.5);
  const man = (i) => `<g class="${i >= b ? 'left' : ''}" transform="translate(${n(X(i) + 8)} 62) scale(${n(k)})"><path class="solid" d="M-6 0v-11a6 6 0 0 1 12 0v11a6 2.2 0 0 1 -12 0Z"/><circle class="solid" cy="-22" r="4.8"/></g>`;
  const cup = (i) => `<g class="${i >= a ? 'left' : ''}" transform="translate(${n(X(i) - 4)} 104) scale(${n(k)})"><path class="solid" d="M-6 -15L-4.4 0a4.4 1.8 0 0 0 8.8 0L6 -15Z"/><ellipse class="solid lid" cy="-15" rx="6.8" ry="2.4"/></g>`;
  const row = (c, f) => Array.from({ length: Math.min(15, c) }, (_, i) => f(i)).join('');
  return `<svg viewBox="0 0 ${n(W)} ${H}" width="${n(W)}" height="${H}" aria-hidden="true" focusable="false"><path class="plate-side" d="M4 116H${n(W - 24)}L${n(W - 4)} 40v8L${n(W - 24)} 125H4Z"/><path class="plate" d="M24 40H${n(W - 4)}L${n(W - 24)} 116H4Z"/>${row(a, man)}${row(b, cup)}</svg>`;
}
