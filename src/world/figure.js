// Draws the layered figure as SVG text. No DOM and no dependencies, so the browser,
// the Astro build and scripts/build-world.mjs all use this one file.
//
// Each layer is an open-centred square plate seen from above. A point on the plate is
// (x, y); z is height. `t` walks around the plate: 0 left corner, 1 front, 2 right, 3 back.
// Fields sit on half steps of t. Links between layers rise between those steps,
// clear of the fields and their labels.
const OUT = 208, IN = 98, MID = 153, A = 0.8654, THICK = 9;
export const DESKTOP = { half: 98, gap: 160, glyph: 1, above: false, mark: 1, step: 0.25, lanes: [0, 1, -1, 2, -2], titles: 'side' };
export const PHONE = { half: 130, gap: 260, glyph: 1.5, above: true, mark: 1.9, step: 0.35, lanes: [0, 1, 2, 3, 4], titles: 'top' };
const SLOTS = { 3: [0, 1, 2], 4: [3.5, 0.5, 1.5, 2.5] };
const r1 = (n) => Math.round(n * 10) / 10;

export function geometry(data, g = DESKTOP) {
  const B = g.half / (2 * OUT);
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
      at[id] = { id, t, layer: l.n, x, y: y + cy[l.n], back: t > 2 };
    });
  });
  return { g, B, p, corners, ring, cy, at };
}

/* ---------- small solids ---------- */
function kit(G) {
  const { p, B } = G, s = G.g.glyph;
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
  return { face, line, box, cyl, roof, man, home };
}

const GLYPH = {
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
// Unnamed agents that give each layer its scale. [t, drawing]
const AGENTS = {
  1: [[0, (k) => k.home(-6, 0, 17) + k.man(12, -2) + k.man(16, 8)], [2, (k) => k.man(-4, 4) + k.man(8, -2)]],
  2: [[0, (k) => k.box(0, 0, 0, 20, 16, 12) + k.box(0, 9, 12, 22, 5, 2)], [2, (k) => k.man(-8, 6) + k.man(2, 2) + k.man(12, -2)]],
  3: [[0, (k) => k.man(-8, 4) + k.man(2, 2) + k.man(12, 0)], [2, (k) => k.box(0, 0, 0, 14, 14, 12) + k.man(0, 0, '', 12)]],
  4: [[3.5, (k) => k.home(-8, 6, 12) + k.home(8, -6, 12)], [2.5, (k) => k.cyl(-14, -8, 0, 2.4, 22) + k.box(0, 0, 0, 24, 14, 11)]],
  5: [[3.5, (k) => k.face('f2', [-20, 6, 4], [16, 6, 4], [10, 6, 0], [-14, 6, 0]) + k.box(-2, 2, 4, 30, 9, 4) + k.box(-8, 2, 8, 8, 8, 8)], [2.5, (k) => k.cyl(0, 0, 0, 15, 2) + k.cyl(0, 0, 2, 8, 2)]],
};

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
function marker(G, type, t, dir, n) {
  const k = G.g.mark, [x, y] = lane(G, t, n);
  if (type === 'idea') return `<circle class="end" cx="${r1(x)}" cy="${r1(y)}" r="${3.4 * k}"/>`;
  const [bx, by] = lane(G, t - dir * 0.08, n), len = Math.hypot(x - bx, y - by), ux = (x - bx) / len, uy = (y - by) / len, L = 10 * k, W = 5 * k;
  if (type === 'rule') { const q = 4 * k; return `<rect class="end" x="${r1(x - q)}" y="${r1(y - q)}" width="${2 * q}" height="${2 * q}"/>`; }
  return `<path class="end" d="M${r1(x + ux * L * 0.5)} ${r1(y + uy * L * 0.5)}L${r1(x - ux * L * 0.5 - uy * W)} ${r1(y - uy * L * 0.5 + ux * W)}L${r1(x - ux * L * 0.5 + uy * W)} ${r1(y - uy * L * 0.5 - ux * W)}Z"/>`;
}
/** Split one link into floor pieces per layer and, if it changes layer, a vertical piece. */
export function route(G, link, lift = 0) {
  const a = G.at[link.a], b = G.at[link.b];
  const gap = ((b.t - a.t) % 4 + 4) % 4;
  // Shortest way round; ties go by the front, where nothing hides the line.
  const dir = gap === 0 ? (a.t >= 1 && a.t < 3 ? -1 : 1) : gap < 2 ? 1 : gap > 2 ? -1 : a.t < 1 || a.t > 3 ? 1 : -1;
  const span = gap === 0 ? 0 : dir > 0 ? gap : gap - 4;
  const floors = [], ends = 0.2;
  const from = a.t, to = a.t + span;
  if (a.layer === b.layer) {
    const e = to - dir * ends;
    floors.push([a.layer, `<path class="ln-${link.type}" d="${d(along(G, from + dir * (link.type === 'idea' ? ends : 0), e, a.layer))}"/>` + marker(G, link.type, e, dir, a.layer) + (link.type === 'idea' ? marker(G, 'idea', from + dir * ends, dir, a.layer) : '')]);
    return { floors, rise: '', at: null };
  }
  const tv = from + dir * (G.g.step + lift * 0.045);
  const inDir = Math.sign(to - tv) || -dir, e = to - inDir * ends;
  const up = lane(G, tv, a.layer), dn = lane(G, tv, b.layer);
  floors.push([a.layer, `<path class="ln-${link.type}" d="${d(along(G, from, tv, a.layer))}"/>`]);
  floors.push([b.layer, `<path class="ln-${link.type}" d="${d(along(G, tv, e, b.layer))}"/>` + marker(G, link.type, e, inDir, b.layer)]);
  return { floors, at: ((from + dir * G.g.step) % 4 + 4) % 4, rise: `<path class="halo" d="${d([up, dn])}"/><path class="ln-${link.type}" d="${d([up, dn])}"/>` + (link.type === 'idea' ? `<circle class="end" cx="${r1(up[0])}" cy="${r1(up[1])}" r="${3.4 * G.g.mark}"/>` : '') };
}

/* ---------- whole figure ---------- */
const ROD = [-27, -9, 9, 27], ROD_LABEL = [-262, -92, 78, 250];
export function bounds(data, g) {
  const last = (data.layers.length - 1) * g.gap;
  return g.titles === 'side' ? [-560, -112, 928, last + 112 + g.half + 88] : [-372, -168, 744, last + 168 + g.half + 40];
}
export const crop = (G, n) => [-372, G.cy[n] - 172, 744, 172 + G.g.half + 24];

export function figure(data, g = DESKTOP, { labels = true } = {}) {
  const G = geometry(data, g), k = kit(G), last = (data.layers.length - 1) * g.gap;
  const up = [...data.layers].reverse(); // paint from the bottom layer up
  const put = (x, y, s) => `<g transform="translate(${r1(x)} ${r1(y)})">${s}</g>`;
  const rods = (y1, y2) => data.methods.map((m, i) => `<path class="rod" data-m="${m.id}" d="M${ROD[i]} ${r1(y1)}V${r1(y2)}"/>`).join('');
  const names = data.layers.flatMap((l) => l.fields.map((id) => {
    const o = G.at[id], dy = g.above ? (o.back ? -46 * g.glyph - 8 : 40) : o.back ? 17 : 22;
    return `<text class="lab" data-f="${id}" data-l="${l.n}" text-anchor="middle" x="${r1(o.x)}" y="${r1(o.y + dy)}">${data.fields[id].label.replace('&', '&amp;')}</text>`;
  })).join('');
  let s = `<g class="rods">${rods(last + g.half + 28, last)}</g>`;
  up.forEach((l) => {
    const y0 = G.cy[l.n], nodes = l.fields.map((id) => G.at[id]).sort((a, b) => a.y - b.y);
    const items = [
      ...nodes.map((o) => ({ y: o.y, s: `<g class="node" data-f="${o.id}">${put(o.x, o.y, `<ellipse class="pad" rx="${46 * Math.min(1.35, g.glyph)}" ry="${r1(46 * Math.min(1.35, g.glyph) * G.B / A)}"/>` + GLYPH[o.id](k))}` + '</g>' })),
      ...AGENTS[l.n].map(([t, draw]) => { const [x, y] = G.p(...G.ring(t)); return { y: y + y0, s: `<g class="agent">${put(x, y + y0, draw(k))}</g>` }; }),
    ].sort((a, b) => a.y - b.y);
    s += `<g class="layer" data-l="${l.n}">${plate(G, l.n).replace('<g class="slab">', '<g class="ink"><g class="slab">')}<g class="floor" data-floor="${l.n}"></g>${items.map((i) => i.s).join('')}`;
    if (labels) {
      const side = g.titles === 'side', x = side ? -524 : -366, y = side ? y0 - 6 : y0 - 118, lh = side ? 21 : 33;
      s += `<g class="title">${side ? `<text class="num" x="-558" y="${y0 + 8}">${l.n}</text>` : ''}` +
        l.short.map((w, i) => `<text class="tl" x="${x}" y="${y + i * lh}">${!side && i === 0 ? `<tspan class="n2">${l.n}</tspan> ` : ''}${w.replace('&', '&amp;')}</text>`).join('') + '</g>';
    }
    s += '</g></g>';
    s += `<g class="rods">${rods(y0, l.n === data.layers.length ? y0 - g.half * 0.9 : y0 - g.gap)}</g>`;
  });
  if (labels && g.titles === 'side') {
    const y = last + g.half + 28;
    s += `<g class="mlabels">` + data.methods.map((m, i) => `<g data-m="${m.id}"><path class="rod" data-m="${m.id}" d="M${ROD[i]} ${y}L${ROD_LABEL[i]} ${y + 18 }V${y + 24}"/><text class="lab" text-anchor="middle" x="${ROD_LABEL[i]}" y="${y + 41}">${{ history: 'Economic history', econometrics: 'Econometrics', theory: 'Math &amp; theory', experiments: 'Experiments' }[m.id]}</text></g>`).join('') + `<text class="tl" x="-524" y="${y + 41}">Methods</text></g>`;
  }
  s += `<g class="rises"></g><g class="names">${labels ? names : ''}</g>`; // names last: links pass behind them
  return { svg: s, G, box: bounds(data, g) };
}

/** Markup for the links to show; the caller drops each piece into its layer. */
export function linkMarkup(G, links, cls = '') {
  const floors = {}, seen = {};
  let rises = '';
  links.forEach((l) => {
    // Links that would rise at the same corner sit side by side instead.
    const key = route(G, l).at, n = key === null ? 0 : (seen[key] = (seen[key] ?? -1) + 1);
    const r = route(G, l, G.g.lanes[n] ?? 0);
    r.floors.forEach(([n2, m]) => { floors[n2] = (floors[n2] || '') + `<g class="link ${cls}" data-t="${l.type}">${m}</g>`; });
    if (r.rise) rises += `<g class="link ${cls}" data-t="${l.type}">${r.rise}</g>`;
  });
  return { floors, rises };
}

export const layerOf = (data, id) => data.layers.find((l) => l.fields.includes(id));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** Everything in the module as plain, semantic HTML: the no-script and read-as-text version. */
export function readable(data) {
  return [...data.layers].reverse().map((l) => `<section><h3>${l.n}. ${esc(l.name)}</h3><p>${esc(l.about)} ${esc(l.question)}</p><dl>` + l.fields.map((id) => {
    const f = data.fields[id];
    const con = data.links.filter((k) => k.a === id || k.b === id).map((k) => `<li><strong>${esc(data.fields[k.a === id ? k.b : k.a].name)}</strong> (${data.types[k.type].name.toLowerCase()}): ${esc(k.note)}</li>`).join('');
    const sp = Object.entries(f.spans).map(([n, q]) => `<li>${esc(data.layers.find((x) => x.n == n).name)}: ${esc(q)}</li>`).join('');
    return `<dt>${esc(f.name)}</dt><dd><p>${esc(f.what)}</p><p>Example question: ${esc(f.question)}</p><p>Connections</p><ul>${con}</ul><p>Also asked at other scales</p><ul>${sp}</ul></dd>`;
  }).join('') + '</dl></section>').join('') + `<section><h3>Methods used at every scale</h3><dl>${data.methods.map((m) => `<dt>${esc(m.name)}</dt><dd><p>${esc(m.what)}</p><p>Example question: ${esc(m.question)}</p></dd>`).join('')}</dl></section>` +
  `<section><h3>One example: from a paycheck to the whole economy</h3><ol>${data.tour.map((t) => `<li><strong>${esc(data.fields[t.field].name)}. ${esc(t.title)}</strong> ${esc(t.text)} ${esc(t.care)}</li>`).join('')}</ol></section>`;
}
