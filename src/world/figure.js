// Draws the layered figure as SVG text. No DOM and no dependencies, so the browser,
// the Astro build and scripts/build-world.mjs all use this one file.
//
// Each layer is an open-centred square plate seen from above. A point on the plate is
// (x, y); z is height. `t` walks around the plate: 0 left corner, 1 front, 2 right, 3 back.
// Fields run left to right along the two front edges, on half steps of t. The back edge
// holds one labelled exchange between people or organizations (t 3.5) and, when a field
// from another layer also works here, that field's anchor (t 2.5). Links between layers
// rise at quarter steps, clear of the fields and their names.
const OUT = 208, IN = 98, MID = 153, THICK = 9, AGENT = 3.5, ANCHOR = 2.5;
export const DESKTOP = { wide: 330, half: 62, gap: 112, glyph: 1, mark: 1, label: 20, side: true };
export const PHONE = { wide: 360, half: 130, gap: 250, glyph: 1.4, mark: 1.9, label: 36, side: false };
const SLOTS = { 3: [0, 1, 2], 4: [0, 0.5, 1.5, 2], 5: [0, 0.5, 1, 1.5, 2] };
const STEP = 0.25, LANES = [0, 1, -1, 2, -2];
const r1 = (n) => Math.round(n * 10) / 10;

export function geometry(data, g = DESKTOP) {
  const A = g.wide / (2 * OUT), B = g.half / (2 * OUT);
  const p = (x, y, z = 0) => [(x - y) * A, (x + y) * B - z];
  const corners = (m) => [[-m, m], [m, m], [m, -m], [-m, -m]];
  const ring = (t, m = MID) => {
    t = ((t % 4) + 4) % 4;
    const c = corners(m), i = Math.floor(t), f = t - i, a = c[i], b = c[(i + 1) % 4];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  const cy = {}, at = {};
  data.layers.forEach((l, i) => {
    cy[l.n] = i * g.gap;
    l.fields.forEach((id, k) => {
      const t = SLOTS[l.fields.length][k], [x, y] = p(...ring(t));
      at[id] = { id, t, layer: l.n, x, y: y + cy[l.n] };
    });
  });
  const [ax, ay] = p(...ring(ANCHOR));
  const anchor = (n) => ({ t: ANCHOR, layer: n, x: ax, y: ay + cy[n] });
  return { g, A, B, anchor, p, corners, ring, cy, at };
}

/* ---------- small solids ---------- */
function kit(G, s = G.g.glyph) {
  const { p, A, B } = G;
  const q = (x, y, z = 0) => { const [a, b] = p(x * s, y * s, z * s); return `${r1(a)} ${r1(b)}`; };
  const face = (c, ...pts) => `<path class="${c}" d="M${pts.map((v) => q(...v)).join('L')}Z"/>`;
  const line = (c, ...pts) => `<path class="${c}" d="M${pts.map((v) => q(...v)).join('L')}"/>`;
  const box = (x, y, z, w, d, h, hot = '') => {
    const a = x - w / 2, b = x + w / 2, c = y - d / 2, e = y + d / 2, k = z + h;
    return face('f2 ' + hot, [a, e, z], [b, e, z], [b, e, k], [a, e, k]) + face('f3 ' + hot, [b, c, z], [b, e, z], [b, e, k], [b, c, k]) + face('f1 ' + hot, [a, c, k], [b, c, k], [b, e, k], [a, e, k]);
  };
  const cyl = (x, y, z, r, h, hot = '') => {
    const [cx, y0] = p(x * s, y * s, z * s), y1 = y0 - h * s, rx = r1(r * A * Math.SQRT2 * s), ry = r1(r * B * Math.SQRT2 * s);
    return `<path class="f2 ${hot}" d="M${r1(cx - rx)} ${r1(y1)}V${r1(y0)}A${rx} ${ry} 0 0 0 ${r1(cx + rx)} ${r1(y0)}V${r1(y1)}Z"/><ellipse class="f1 ${hot}" cx="${r1(cx)}" cy="${r1(y1)}" rx="${rx}" ry="${ry}"/>`;
  };
  const roof = (x, y, z, w, d, h, hot = '') => { // ridge runs along x
    const a = x - w / 2, b = x + w / 2, c = y - d / 2, e = y + d / 2;
    return face('f1 ' + hot, [a, c, z], [b, c, z], [b, y, z + h], [a, y, z + h]) + face('f2 ' + hot, [a, e, z], [b, e, z], [b, y, z + h], [a, y, z + h]) + face('f3 ' + hot, [b, c, z], [b, e, z], [b, y, z + h]);
  };
  const man = (x, y, hot = '', z = 0) => {
    const [cx, y0] = p(x * s, y * s, z * s), u = (n) => r1(n * s);
    return `<path class="f1 ${hot}" d="M${r1(cx - 5 * s)} ${r1(y0)}v${u(-9)}a${u(5)} ${u(5)} 0 0 1 ${u(10)} 0v${u(9)}a${u(5)} ${u(1.8)} 0 0 1 ${u(-10)} 0Z"/><circle class="f1 ${hot}" cx="${r1(cx)}" cy="${r1(y0 - 18.5 * s)}" r="${u(4)}"/>`;
  };
  const home = (x, y, w = 16, hot = '') => box(x, y, 0, w, w, w * 0.6, hot) + roof(x, y, w * 0.6, w, w, w * 0.55, hot);
  /** One arrow on the floor: who gives something to whom. */
  const give = (x1, y1, x2, y2) => {
    const [a, b] = p(x1 * s, y1 * s), [c, e] = p(x2 * s, y2 * s), n = Math.hypot(c - a, e - b), ux = (c - a) / n, uy = (e - b) / n, h = 5 * s;
    return `<path class="give" d="M${r1(a)} ${r1(b)}L${r1(c - ux * h)} ${r1(e - uy * h)}"/><path class="give-h" d="M${r1(c)} ${r1(e)}L${r1(c - ux * h - uy * h * 0.55)} ${r1(e - uy * h + ux * h * 0.55)}L${r1(c - ux * h + uy * h * 0.55)} ${r1(e - uy * h - ux * h * 0.55)}Z"/>`;
  };
  const deal = () => give(6, 28, 28, 6) + give(-6, -28, -28, -6);
  return { face, line, box, cyl, roof, man, home, give, deal };
}

const GLYPH = {
  micro: (k) => k.man(-18, 8) + k.box(0, 0, 0, 14, 14, 9) + k.cyl(0, 0, 9, 4, 6, 'hot') + k.man(17, -9),
  business: (k) => k.box(-13, 13, 0, 13, 13, 9) + k.box(13, -13, 0, 13, 13, 9) + k.line('ln2', [-13, 13, 9], [-13, 13, 17], [13, -13, 17], [13, -13, 9]) + k.line('ln2', [0, 0, 17], [0, 0, 22]) + k.box(0, 0, 22, 14, 14, 10, 'hot'),
  inequality: (k) => k.box(-16, 16, 0, 13, 13, 4) + k.man(-16, 16, '', 4) + k.box(0, 0, 0, 13, 13, 11) + k.man(0, 0, '', 11) + k.box(16, -16, 0, 13, 13, 24, 'hot') + k.man(16, -16, '', 24),
  history: (k) => k.box(0, 0, 0, 44, 18, 4) + k.cyl(-16, 0, 4, 4, 22) + k.cyl(-1, 0, 4, 4, 32, 'hot') + k.cyl(14, 0, 4, 4, 12),
  systems: (k) => k.box(-14, 10, 0, 18, 18, 14) + k.box(14, -14, 0, 9, 9, 9, 'hot') + k.box(4, -18, 0, 9, 9, 9) + k.box(20, -4, 0, 9, 9, 9) + k.line('ln2', [-5, 5, 14], [8, -8, 14]),
  behavioral: (k) => k.box(-13, 12, 0, 13, 13, 7) + k.box(14, -14, 0, 13, 13, 26, 'hot') + k.man(8, 14),
  education: (k) => k.box(-6, 6, 0, 30, 22, 6) + k.box(-6, 6, 6, 26, 20, 6, 'hot') + k.box(-6, 6, 12, 28, 21, 6) + k.man(16, -14),
  labor: (k) => k.man(-14, 4) + k.box(2, 0, 0, 15, 26, 11, 'hot') + k.man(20, -2),
  health: (k) => k.box(0, 0, 0, 28, 28, 24) + k.face('hotline', [-3, -9, 24], [3, -9, 24], [3, -3, 24], [9, -3, 24], [9, 3, 24], [3, 3, 24], [3, 9, 24], [-3, 9, 24], [-3, 3, 24], [-9, 3, 24], [-9, -3, 24], [-3, -3, 24]) + k.face('f1', [-4, 14, 0], [4, 14, 0], [4, 14, 11], [-4, 14, 11]),
  urban: (k) => k.box(-12, -12, 0, 13, 13, 34) + k.box(10, -13, 0, 12, 12, 22, 'hot') + k.box(-13, 9, 0, 12, 12, 17) + k.box(8, 8, 0, 13, 13, 11),
  io: (k) => k.cyl(-16, -4, 0, 3.4, 34) + k.box(-10, 8, 0, 26, 18, 16) + k.cyl(18, -20, 0, 3, 22) + k.box(16, -10, 0, 16, 14, 10, 'hot'),
  innovation: (k) => k.box(0, 0, 0, 26, 26, 9) + k.line('ln dash', [-7, 7, 9], [-7, 7, 19]) + k.line('ln dash', [7, -7, 9], [7, -7, 19]) + k.line('ln dash', [7, 7, 9], [7, 7, 19]) + k.box(0, 0, 19, 13, 13, 10, 'hot'),
  finance: (k) => [[-12, -8, 3], [4, -12, 5], [-8, 10, 2], [12, 6, 7]].map(([x, y, n], j) => Array.from({ length: n }, (_, i) => k.cyl(x, y, i * 4, 8, 4, j === 3 ? 'hot' : '')).join('')).join(''),
  politics: (k) => k.man(-16, -4) + k.box(2, 2, 0, 20, 20, 17) + k.face('hotline', [-5, 2, 17], [8, 2, 17], [8, 2, 29], [-5, 2, 29]) + k.man(24, 6),
  public: (k) => k.box(0, 0, 0, 40, 26, 4) + k.box(0, -4, 4, 30, 12, 18) + [-13, -4.5, 4.5, 13].map((x) => k.cyl(x, 8, 4, 1.9, 18)).join('') + k.box(0, 0, 22, 34, 22, 3) + k.roof(0, 0, 25, 34, 22, 9, 'hot'),
  environment: (k) => { const tree = (x, y, h, hot) => k.cyl(x, y, 0, 1.8, 7) + `<g>${[0, 1].map((i) => k.face('f2 ' + hot, [x - 8 + i * 2, y + 8 - i * 2, 7 + i * h / 3], [x + 8 - i * 2, y - 8 + i * 2, 7 + i * h / 3], [x, y, h + 7 - (1 - i) * 7])).join('')}</g>`; return tree(-12, -10, 26, '') + tree(10, -12, 20, '') + tree(-2, 8, 24, 'hot'); },
  law: (k) => k.box(0, 0, 0, 16, 16, 5) + k.line('ln2', [0, 0, 5], [0, 0, 38]) + k.line('ln2', [-15, 15, 34], [15, -15, 38]) + k.line('ln', [-15, 15, 34], [-15, 15, 20]) + k.line('ln', [15, -15, 38], [15, -15, 24]) + k.cyl(-15, 15, 17, 7, 3, 'hot') + k.cyl(15, -15, 21, 7, 3),
  growth: (k) => [0, 1, 2, 3].map((i) => k.box(-15 + i * 10, 0, 0, 10, 22, 7 + i * 9, i === 3 ? 'hot' : '')).join(''),
  macro: (k) => [16, 26, 34, 22, 12, 20].map((h, i) => k.box(-17.5 + i * 7, 17.5 - i * 7, 0, 7, 7, h, i === 2 ? 'hot' : '')).reverse().join(''),
  money: (k) => k.box(-4, -2, 0, 28, 24, 24) + k.face('f1', [-12, 10, 4], [4, 10, 4], [4, 10, 20], [-12, 10, 20]) + k.line('ln', [-4, 10, 8], [-4, 10, 16]) + k.line('ln', [-8, 10, 12], [0, 10, 12]) + k.cyl(18, 12, 0, 8, 4, 'hot') + k.cyl(18, 12, 4, 8, 4, 'hot'),
  development: (k) => k.home(-15, 4, 12) + k.home(1, -4, 17) + k.box(20, -14, 0, 18, 18, 24, 'hot') + k.line('ln', [29, -18, 8], [29, -10, 8]) + k.line('ln', [29, -18, 16], [29, -10, 16]),
  trade: (k) => k.box(-8, -10, 0, 30, 12, 11) + k.box(-8, -10, 11, 30, 12, 11, 'hot') + k.box(4, 8, 0, 30, 12, 11) + k.line('ln', [-4, 14, 0], [-4, 14, 11]) + k.line('ln', [4, 14, 0], [4, 14, 11]) + k.line('ln', [12, 14, 0], [12, 14, 11]),
  intlfinance: (k) => k.cyl(-14, 14, 0, 11, 6) + k.cyl(14, -14, 0, 11, 6, 'hot') + k.line('ln2', [-10, 8, 14], [0, -2, 24], [10, -12, 14]) + k.line('ln', [10, -7, 14], [10, -12, 14], [6, -12, 18]),
};
const ACTOR = {
  person: (k) => k.man(0, 0), people: (k) => k.man(-9, 5) + k.man(9, -5) + k.man(5, 9), home: (k) => k.home(0, 0, 22),
  firm: (k) => k.cyl(-10, -8, 0, 3, 28) + k.box(0, 0, 0, 26, 20, 16), gov: GLYPH.public, bank: GLYPH.money, clinic: GLYPH.health, court: GLYPH.law, archive: (k) => k.box(0, 0, 0, 28, 20, 7) + k.box(0, 0, 7, 24, 18, 7, 'hot') + k.box(0, 0, 14, 27, 19, 7),
  school: (k) => k.box(0, 0, 0, 34, 20, 15) + k.roof(0, 0, 15, 34, 20, 9, 'hot') + k.line('ln', [0, 0, 24], [0, 0, 38]) + k.face('hotline', [0, 0, 38], [9, 0, 35], [0, 0, 31]),
};
// One exchange per layer, so each plate has people on it. The names are in world.json (agents).
const AGENTS = {
  1: (k) => k.man(-17, 17) + k.deal() + k.man(17, -17),
  2: (k) => k.box(17, -17, 0, 16, 16, 12, 'hot') + k.deal() + k.man(-17, 17),
  3: (k) => k.box(17, -17, 0, 12, 12, 8) + k.man(17, -17, '', 8) + k.deal() + k.man(-24, 12) + k.man(-15, 21),
  4: (k) => k.cyl(12, -26, 0, 2.6, 24) + k.box(18, -18, 0, 17, 17, 12) + k.deal() + k.home(-18, 18, 15),
  5: (k) => k.box(18, -18, 0, 16, 16, 12) + k.deal() + k.box(-18, 18, 0, 16, 16, 12, 'hot'),
};

/** Who gives what to whom, for the side panel. The only place besides AGENTS where arrows appear. */
export function scene(data, id) {
  const [ka, na, kb, nb, ab, ba] = data.fields[id].scene, A = 0.8, B = 0.22, W = 340;
  const p = (x, y, z = 0) => [(x - y) * A, (x + y) * B - z], k = kit({ p, A, B, g: { glyph: 1.35 } });
  const who = (kind, x) => `<g transform="translate(${x} 74)">${ACTOR[kind](k)}</g>`;
  const arrow = (x1, x2, y) => { const s = Math.sign(x2 - x1); return `<path class="give" d="M${x1} ${y}H${x2 - s * 8}"/><path class="give-h" d="M${x2} ${y}L${x2 - s * 9} ${y - 5}V${y + 5}Z"/>`; };
  const txt = (x, y, t, c = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="middle">${t}</text>`;
  return `<svg class="we-scene" viewBox="0 0 ${W} 116" role="img" aria-label="${na} gives ${nb}: ${ab}. ${nb} gives ${na}: ${ba}.">${who(ka, 46)}${who(kb, W - 46)}${arrow(98, W - 98, 46)}${arrow(W - 98, 98, 64)}${txt(W / 2, 36, ab)}${txt(W / 2, 84, ba)}${txt(46, 110, na, 'nm')}${txt(W - 46, 110, nb, 'nm')}</svg>`;
}

/* ---------- plates ---------- */
function plate(G, n) {
  const { p, corners } = G, y0 = G.cy[n];
  const at = (m, z) => corners(m).map(([x, y]) => { const [a, b] = p(x, y, z); return [r1(a), r1(b + y0)]; });
  const poly = (pts) => 'M' + pts.map((v) => v.join(' ')).join('L') + 'Z';
  const o = at(OUT, 0), i = at(IN, 0), ob = at(OUT, -THICK), ib = at(IN, -THICK), inset = at(OUT - 9, 0), inset2 = at(IN + 7, 0);
  return `<path class="base" d="M${[o[0], o[3], o[2], ob[2], ob[1], ob[0]].map((v) => v.join(' ')).join('L')}Z${poly(ib)}" fill-rule="evenodd"/><g class="slab"><path class="side a" d="${poly([o[0], o[1], ob[1], ob[0]])}"/><path class="side b" d="${poly([o[1], o[2], ob[2], ob[1]])}"/>` +
    `<path class="side b" d="${poly([i[0], i[3], ib[3], ib[0]])}"/><path class="side a" d="${poly([i[3], i[2], ib[2], ib[3]])}"/>` +
    `<path class="top" fill-rule="evenodd" d="${poly(o)}${poly(i)}"/><path class="inset out" d="${poly(inset)}"/><path class="inset" d="${poly(inset2)}"/></g>`;
}

/* ---------- links ---------- */
// The lane sits a little behind the fields, so links pass behind them, never over a label.
function lane(G, t, n) { const [x, y] = G.ring(t), d = 34, [a, b] = G.p(x - d, y - d); return [a, b + G.cy[n]]; }
function along(G, from, to, n) {
  const pts = [lane(G, from, n)], s = Math.sign(to - from);
  if (s > 0) for (let c = Math.floor(from) + 1; c < to; c++) pts.push(lane(G, c, n));
  else for (let c = Math.ceil(from) - 1; c > to; c--) pts.push(lane(G, c, n));
  pts.push(lane(G, to, n));
  return pts;
}
const d = (pts) => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L');
function marker(G, type, t, n) { // same mark at both ends: a link between fields has no direction
  const k = G.g.mark, [x, y] = lane(G, t, n), q = 4 * k;
  if (type === 'idea') return `<circle class="end" cx="${r1(x)}" cy="${r1(y)}" r="${3.4 * k}"/>`;
  if (type === 'rule') return `<rect class="end" x="${r1(x - q)}" y="${r1(y - q)}" width="${2 * q}" height="${2 * q}"/>`;
  return `<path class="end" d="M${r1(x - q * 1.5)} ${r1(y)}L${r1(x)} ${r1(y - q * 1.1)}L${r1(x + q * 1.5)} ${r1(y)}L${r1(x)} ${r1(y + q * 1.1)}Z"/>`;
}
/** Split one link into floor pieces per layer and, if it changes layer, a vertical piece. */
export function route(G, link, lift = 0) {
  const a = G.at[link.a], b = G.at[link.b];
  const gap = ((b.t - a.t) % 4 + 4) % 4;
  // Shortest way round; ties go by the front, where nothing hides the line.
  const dir = gap === 0 ? (a.t >= 1 && a.t < 3 ? -1 : 1) : gap < 2 ? 1 : gap > 2 ? -1 : a.t < 1 || a.t > 3 ? 1 : -1;
  const span = gap === 0 ? 0 : dir > 0 ? gap : gap - 4;
  const floors = [], ends = 0.2, from = a.t + dir * ends, to = a.t + span, cls = `ln-${link.type}`;
  const floor = (n, t1, t2, mark) => floors.push([n, `<path class="${cls}" d="${d(along(G, t1, t2, n))}"/>` + marker(G, link.type, mark, n)]);
  if (a.layer === b.layer) {
    const e = to - dir * ends;
    floors.push([a.layer, `<path class="${cls}" d="${d(along(G, from, e, a.layer))}"/>` + marker(G, link.type, from, a.layer) + marker(G, link.type, e, a.layer)]);
    return { floors, rise: '', at: null };
  }
  const tv = a.t + dir * (STEP + lift * 0.045), e = to - (Math.sign(to - tv) || -dir) * ends;
  const up = lane(G, tv, a.layer), dn = lane(G, tv, b.layer);
  floor(a.layer, from, tv, from);
  floor(b.layer, tv, e, e);
  return { floors, at: ((a.t + dir * STEP) % 4 + 4) % 4, rise: `<path class="halo" d="${d([up, dn])}"/><path class="${cls}" d="${d([up, dn])}"/>` };
}

/* ---------- whole figure ---------- */
const ROD = [-32, -16, 0, 16, 32], ROD_LABEL = [-262, -146, -22, 104, 248];
export const rodLabel = (i) => ROD_LABEL[i];
export function bounds(data, g) {
  const last = (data.layers.length - 1) * g.gap;
  return g.side ? [-512, -76, 862, last + 76 + g.half + 54] : [-372, -160, 744, last + 160 + g.half + 30];
}
export const crop = (G, n) => [-372, G.cy[n] - 142, 744, 142 + G.g.half + 30];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const put = (x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)})">${s}</g>`;
const pad = (G, c = 1) => { const x = 46 * c * Math.min(1.25, G.g.glyph); return `<ellipse class="pad" rx="${r1(x)}" ry="${r1(x * G.B / G.A)}"/>`; };

/** The selected field's anchor on another layer it reaches: same drawing, same name, copper outline. */
export function anchor(data, G, id, n) {
  const o = G.anchor(n);
  return put(o.x, o.y, pad(G, 0.85) + GLYPH[id](kit(G, G.g.glyph * 0.72)));
}
export const anchorName = (data, G, id, n) => { const o = G.anchor(n); return `<text class="lab" text-anchor="middle" x="${r1(o.x)}" y="${r1(o.y + G.g.label - 2)}">${esc(data.fields[id].label)}</text>`; };
/** The line beside the plates that ties one field's places together. */
export function rail(G, layers) {
  const x = G.g.side ? G.g.wide + 9 : G.g.wide + 5, ys = layers.map((n) => G.cy[n]);
  return `<path class="rail" d="M${x} ${Math.min(...ys)}V${Math.max(...ys)}"/>` + ys.map((y) => `<circle class="rail-dot" cx="${x}" cy="${y}" r="${4 * G.g.mark}"/>`).join('');
}

export function figure(data, g = DESKTOP, { labels = true } = {}) {
  const G = geometry(data, g), k = kit(G), last = (data.layers.length - 1) * g.gap;
  const rods = (y1, y2) => data.methods.map((m, i) => `<path class="rod" data-m="${m.id}" d="M${ROD[i]} ${r1(y1)}V${r1(y2)}"/>`).join('');
  const names = data.layers.flatMap((l) => l.fields.map((id) => {
    const o = G.at[id];
    return `<text class="lab" data-f="${id}" data-l="${l.n}" text-anchor="middle" x="${r1(o.x)}" y="${r1(o.y + g.label)}">${esc(data.fields[id].label)}</text>`;
  })).join('');
  let s = `<g class="rods">${rods(last + g.half + 20, last)}</g>`;
  [...data.layers].reverse().forEach((l) => { // paint from the bottom layer up
    const y0 = G.cy[l.n], nodes = l.fields.map((id) => G.at[id]).sort((a, b) => a.y - b.y), [ax, ay] = G.p(...G.ring(AGENT));
    s += `<g class="layer" data-l="${l.n}">${plate(G, l.n).replace('<g class="slab">', '<g class="ink"><g class="slab">')}<g class="floor" data-floor="${l.n}"></g>` +
      `<g class="agent">${put(ax, ay + y0, AGENTS[l.n](k))}${labels && !g.side ? `<text class="who" x="-366" y="${r1(ay + y0 - 36 * g.glyph)}">${esc(l.agents)}</text>` : ''}</g><g class="gslot" data-g="${l.n}"></g>` +
      nodes.map((o) => `<g class="node" data-f="${o.id}">${put(o.x, o.y, pad(G) + GLYPH[o.id](k))}</g>`).join('');
    if (labels) {
      const x = g.side ? -478 : -366, y = g.side ? y0 - 3 : y0 - 122, lh = g.side ? 19 : 32;
      s += `<g class="title">${g.side ? `<text class="num" x="-510" y="${y0 + 11}">${l.n}</text>` : ''}` +
        l.short.map((w, i) => `<text class="tl" x="${x}" y="${y + i * lh}">${!g.side && i === 0 ? `<tspan class="n2">${l.n}</tspan> ` : ''}${esc(w)}</text>`).join('') + (g.side ? `<text class="who" x="${x}" y="${y + 2 * lh}">${esc(l.agents)}</text>` : '') + '</g>';
    }
    s += '</g></g>';
    s += `<g class="rods">${rods(y0, l.n === data.layers.length ? y0 - g.half * 0.9 : y0 - g.gap)}</g>`;
  });
  if (labels && g.side) {
    const y = last + g.half + 20;
    s += '<g class="mlabels">' + data.methods.map((m, i) => `<g data-m="${m.id}"><path class="rod" data-m="${m.id}" d="M${ROD[i]} ${y}L${ROD_LABEL[i]} ${y + 9}V${y + 12}"/><text class="lab" text-anchor="middle" x="${ROD_LABEL[i]}" y="${y + 27}">${m.label}</text></g>`).join('') + `<text class="tl" x="-478" y="${y + 27}">Toolkits</text></g>`;
  }
  s += `<g class="rails"></g><g class="rises"></g><g class="names">${labels ? names : ''}</g><g class="gnames"></g>`; // names last: links pass behind them
  return { svg: s, G, box: bounds(data, g) };
}

/** Markup for the links to show; the caller drops each piece into its layer. */
export function linkMarkup(G, links, cls = '') {
  const floors = {}, seen = {};
  let rises = '';
  links.forEach((l) => {
    // Links that would rise at the same corner sit side by side instead.
    const key = route(G, l).at, n = key === null ? 0 : (seen[key] = (seen[key] ?? -1) + 1);
    const r = route(G, l, LANES[n] ?? 0);
    r.floors.forEach(([n2, m]) => { floors[n2] = (floors[n2] || '') + `<g class="link ${cls}" data-t="${l.type}">${m}</g>`; });
    if (r.rise) rises += `<g class="link ${cls}" data-t="${l.type}">${r.rise}</g>`;
  });
  return { floors, rises };
}

export const layerOf = (data, id) => data.layers.find((l) => l.fields.includes(id));
/** Everything in the module as plain, semantic HTML: the no-script and read-as-text version. */
export function readable(data) {
  const name = (id) => esc(data.fields[id].name), layer = (n) => data.layers.find((x) => x.n === +n);
  return [...data.layers].reverse().map((l) => `<section><h3>${l.n}. ${esc(l.name)}</h3><p>${esc(l.about)} ${esc(l.question)}</p><dl>` + l.fields.map((id) => {
    const f = data.fields[id], [, na, , nb, ab, ba] = f.scene;
    const con = data.links.filter((k) => k.a === id || k.b === id).map((k) => `<li><strong>${name(k.a === id ? k.b : k.a)}</strong> (${data.types[k.type].name.toLowerCase()}): ${esc(k.note)}</li>`).join('');
    return `<dt>${esc(f.name)} (JEL ${f.jel})</dt><dd><p>${esc(f.what)}</p>${f.foundation ? `<p>${esc(f.foundation)}</p>` : ''}<p>Example question: ${esc(f.question)}</p><p>One exchange it studies: ${esc(na)} gives ${esc(nb)} ${esc(ab)}. ${esc(nb)} gives ${esc(na)} ${esc(ba)}.</p><p>From one scale to another: ${esc(f.mech)} Be careful: ${esc(f.care)}</p>` +
      `<p>The same field on other layers</p><ul>${Object.entries(f.spans).map(([n, v]) => `<li>${esc(layer(n).name)}: ${esc(v.question)}</li>`).join('')}</ul><p>Linked fields</p><ul>${con}</ul>` +
      (f.subs.length ? `<p>Inside this field</p><ul>${f.subs.map((x) => `<li>${esc(x.name)} (JEL ${x.jel}): ${esc(x.what)}</li>`).join('')}</ul>` : '') + '</dd>';
  }).join('') + '</dl></section>').join('') +
  `<section><h3>Toolkits used on every layer</h3><dl>${data.methods.map((m) => `<dt>${esc(m.name)}${m.jel ? ` (JEL ${m.jel})` : ''}</dt><dd><p>${esc(m.what)} ${esc(m.note)}</p><p>Example question: ${esc(m.question)}</p></dd>`).join('')}</dl></section>` +
  `<section><h3>One example: from a paycheck to the whole economy</h3><ol>${data.tour.map((t) => `<li><strong>${name(t.field)}, layer ${t.at}. ${esc(t.title)}</strong> ${esc(t.text)} ${esc(t.care)}</li>`).join('')}</ol></section>` +
  `<section><h3>JEL categories, A to Z</h3><ul>${data.jel.map((c) => `<li><strong>${c.code}</strong> ${esc(c.what)}${c.subs.length ? `<ul>${c.subs.map((x) => `<li>${x.code} ${esc(x.what)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ul></section>`;
}
