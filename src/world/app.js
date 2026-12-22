// The World of Economics: state, buttons, keyboard and swipe. All drawing is in figure.js.
import { DESKTOP, PHONE, figure, linkMarkup, crop, layerOf } from './figure.js';

export function mount(root, data) {
  const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const fig = $('.we-fig'), panel = $('.we-panel'), mini = $('.we-mini'), map = $('.we-mini-map'), live = $('#we-live');
  const wide = matchMedia('(min-width: 1120px)');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const layers = data.layers, F = data.fields, total = Object.keys(F).length;
  const L = (n) => layers.find((l) => l.n === n);
  const opened = new Set(); // this visit only; nothing is stored
  let st = { view: 'home', layer: null, field: null, method: null, step: 0 }, cur, small;

  const linksOf = (id) => data.links.filter((k) => k.a === id || k.b === id);
  const other = (k, id) => (k.a === id ? k.b : k.a);
  const tourLinks = (n) => data.tour.slice(1, n + 1).map((t) => data.links.find((k) => k.a === t.link[0] && k.b === t.link[1]));

  /* ---------- figure ---------- */
  function build() {
    const g = wide.matches ? DESKTOP : PHONE;
    cur = figure(data, g);
    fig.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${cur.svg}</svg><div class="we-hits"></div>`;
    small = figure(data, g, { labels: false });
    map.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${small.box.join(' ')}">${small.svg}</svg>`;
    let h = '';
    layers.forEach((l) => {
      h += `<button type="button" class="hit layer-hit" data-layer="${l.n}" aria-label="Layer ${l.n}: ${esc(l.name)}"></button>`;
      l.fields.forEach((id) => { h += `<button type="button" class="hit field-hit" data-field="${id}" aria-label="${esc(F[id].name)}"></button>`; });
    });
    if (wide.matches) data.methods.forEach((m) => { h += `<button type="button" class="hit method-hit" data-method="${m.id}" aria-label="${esc(m.name)}, used at every scale"></button>`; });
    $('.we-hits').innerHTML = h;
    paint();
  }

  function view() { return !wide.matches && st.layer ? crop(cur.G, st.layer) : cur.box; }
  function place() {
    const [vx, vy, vw, vh] = view(), svg = $('svg', fig), g = cur.G.g, scale = fig.clientWidth / vw;
    svg.setAttribute('viewBox', [vx, vy, vw, vh].join(' '));
    fig.style.aspectRatio = `${vw} / ${vh}`;
    fig.style.setProperty('--px', 1 / scale); // one screen pixel in drawing units
    const set = (b, x, y, w, h) => {
      const inside = y + h / 2 > vy && y + h / 2 < vy + vh;
      b.hidden = !inside;
      Object.assign(b.style, { left: `${(x - vx) / vw * 100}%`, top: `${(y - vy) / vh * 100}%`, width: `${w / vw * 100}%`, height: `${h / vh * 100}%` });
    };
    $$('.layer-hit').forEach((b) => {
      const y = cur.G.cy[b.dataset.layer];
      if (wide.matches) set(b, -560, y - 36, 184, 72); else set(b, -368, y - 150, 736, 256);
      if (!wide.matches && st.layer) b.hidden = true;
    });
    $$('.field-hit').forEach((b) => {
      const o = cur.G.at[b.dataset.field];
      if (wide.matches) set(b, o.x - 56, o.y - 40, 112, 68);
      else if (o.back) set(b, o.x - 122, o.y - 106, 244, 104);
      else set(b, o.x - 122 + (o.t === 0 ? 20 : o.t === 2 ? -20 : 0), o.y - 48, 244, 100);
      if (!wide.matches && o.layer !== st.layer) b.hidden = true;
      b.tabIndex = o.layer === st.layer ? 0 : -1; // pick a layer first, then its fields join the tab order
      b.setAttribute('aria-pressed', String(st.field === b.dataset.field));
    });
    $$('.layer-hit').forEach((b) => b.setAttribute('aria-pressed', String(st.layer === +b.dataset.layer)));
    $$('.method-hit').forEach((b, i) => { set(b, [-262, -92, 78, 250][i] - 78, cur.G.cy[1] + g.half + 46, 156, 44); b.setAttribute('aria-pressed', String(st.method === b.dataset.method)); });
  }

  function paint() {
    place();
    const f = st.field, tour = st.view === 'tour';
    let show = [], near = new Set(), spans = [];
    if (tour) { show = tourLinks(st.step); data.tour.slice(0, st.step + 1).forEach((t) => near.add(t.field)); }
    else if (f) { show = linksOf(f); show.forEach((k) => near.add(other(k, f))); spans = Object.keys(F[f].spans).map(Number); }
    else if (st.layer) show = data.links.filter((k) => L(st.layer).fields.includes(k.a) && L(st.layer).fields.includes(k.b));
    else show = data.links.filter((k) => k.main);
    [[fig, cur], [map, small]].forEach(([el, c]) => {
      const svg = $('svg', el), m = linkMarkup(c.G, show, f || tour ? 'strong' : '');
      svg.setAttribute('class', `v-${st.view}`);
      $$('.floor', el).forEach((n) => { n.innerHTML = m.floors[n.dataset.floor] || ''; });
      $('.rises', el).innerHTML = m.rises;
      $$('.layer', el).forEach((n) => {
        const id = +n.dataset.l, has = L(id).fields.some((x) => near.has(x) || x === f);
        n.classList.toggle('on', st.layer === id);
        n.classList.toggle('span', spans.includes(id));
        n.classList.toggle('far', st.view === 'layer' ? st.layer !== id : (f || tour) ? !has && !spans.includes(id) : false);
        $$(`.lab[data-l="${id}"]`, el).forEach((t) => { t.classList.toggle('far', n.classList.contains('far')); t.classList.toggle('here', st.layer === id); });
      });
      $$('.node, .lab[data-f]', el).forEach((n) => {
        const id = n.dataset.f;
        n.classList.toggle('on', id === f);
        n.classList.toggle('near', near.has(id) && id !== f);
        n.classList.toggle('dim', !!(f || tour) && id !== f && !near.has(id));
      });
      $$('[data-m]', el).forEach((n) => { n.classList.toggle('on', st.method === n.dataset.m); });
    });
    const inLayer = !!st.layer;
    mini.hidden = wide.matches || !inLayer;
    $('#we-do').hidden = !wide.matches && inLayer;
    if (inLayer) {
      $('#we-mini-k').textContent = tour ? `Step ${st.step + 1} of ${data.tour.length} · Layer ${st.layer}` : `Layer ${st.layer} of ${layers.length}`;
      $('#we-mini-name').textContent = L(st.layer).name;
      $('[data-go=up]', mini).disabled = st.layer === layers.length; $('[data-go=down]', mini).disabled = st.layer === 1;
      $('.we-steps').hidden = tour;
    }
    $('#we-do strong').textContent = st.view === 'home' ? 'Start here.' : 'Next.';
    $('#we-do-text').textContent = { home: 'Pick a layer, then pick a field on it.', layer: 'Now pick a field on this layer.', field: 'Follow a line to a connected field, or move along the layer.', method: 'This method runs through every layer.', tour: 'Follow the copper outline from field to field.' }[st.view];
  }

  /* ---------- panel ---------- */
  const key = (t) => `<svg class="key" viewBox="0 0 44 14" aria-hidden="true"><path class="ln-${t}" d="M${t === 'idea' ? 5 : 1} 7H36"/>${t === 'flow' ? '<path class="end k-flow" d="M43 7L33 2V12Z"/>' : t === 'rule' ? '<rect class="end k-rule" x="34" y="3" width="8" height="8"/>' : '<circle class="end k-idea" cx="5" cy="7" r="3.4"/><circle class="end k-idea" cx="38" cy="7" r="3.4"/>'}</svg>`;
  const legend = () => `<ul class="we-key">${Object.entries(data.types).map(([t, v]) => `<li>${key(t)}<span><strong>${v.name}.</strong> ${v.what}</span></li>`).join('')}</ul>`;
  const chip = (id, on) => `<button type="button" class="chip" data-field="${id}" aria-pressed="${!!on}">${esc(F[id].name)}</button>`;
  const bar = (back) => `<div class="we-bar"><button type="button" data-go="back">← ${back}</button><button type="button" data-go="reset">Start over</button></div>`;
  const progress = () => `<p class="we-prog"><span class="we-track" aria-hidden="true"><i style="width:${opened.size / total * 100}%"></i></span>${opened.size} of ${total} fields opened</p>`;

  function draw() {
    const l = st.layer && L(st.layer), jel = (c) => `<p class="we-jel">JEL ${c} · ${esc(data.jel[c])}</p>`;
    let h = '';
    if (st.view === 'home') {
      h = `<h2 tabindex="-1">Move up and down for scale, across for fields</h2>
        <p>The bottom layer is one person choosing. The top is the world. Each object on a layer is a research field.</p>
        <button type="button" class="btn primary" data-go="tour">Follow one example <span aria-hidden="true">→</span></button>
        <p class="we-note">Four steps, from a paycheck to the whole economy.</p>
        <h3>What the lines mean</h3>${legend()}
        <h3>Methods run through every layer</h3><p>The four lines in the open center are ways of working. Every field uses some of them.</p>
        <div class="chips">${data.methods.map((m) => `<button type="button" class="chip" data-method="${m.id}">${esc(m.name)}</button>`).join('')}</div>`;
    } else if (st.view === 'layer') {
      const inside = data.links.filter((k) => l.fields.includes(k.a) && l.fields.includes(k.b));
      h = bar('All layers') + `<p class="we-k">Layer ${l.n} of ${layers.length}</p><h2 tabindex="-1">${esc(l.name)}</h2><p>${esc(l.about)}</p><p class="we-q">${esc(l.question)}</p>
        <h3>Fields on this layer</h3><div class="chips">${l.fields.map((id) => chip(id)).join('')}</div>
        <h3>Links on this layer</h3><ul class="we-links">${inside.map((k) => `<li>${key(k.type)}<span><strong>${esc(F[k.a].name)} ${k.type === 'idea' ? 'and' : 'to'} ${esc(F[k.b].name.replace(/^(?!JEL)./, (c) => c.toLowerCase()))}</strong>${esc(k.note)}</span></li>`).join('')}</ul>
        <p class="we-note">Also drawn here, for scale: ${esc(l.agents)}.</p>` + progress();
    } else if (st.view === 'field') {
      const f = F[st.field], i = l.fields.indexOf(st.field), con = linksOf(st.field);
      const row = (k) => { const o = other(k, st.field), ol = layerOf(data, o).n; return `<li><button type="button" class="we-link" data-field="${o}">${key(k.type)}<span><strong>${esc(F[o].name)}</strong><em>${data.types[k.type].name}${ol === l.n ? '' : ` · ${ol > l.n ? '↑' : '↓'} layer ${ol}`}</em>${esc(k.note)}</span></button></li>`; };
      const same = con.filter((k) => layerOf(data, other(k, st.field)).n === l.n), cross = con.filter((k) => !same.includes(k));
      h = bar(`Layer ${l.n}`) + `<div class="we-sib"><button type="button" data-go="prev" aria-label="Previous field on this layer">←</button><p>${i + 1} of ${l.fields.length} on layer ${l.n}</p><button type="button" data-go="next" aria-label="Next field on this layer">→</button></div>
        <h2 tabindex="-1">${esc(f.name)}</h2>${jel(f.jel)}<p>${esc(f.what)}</p>
        <h3>A question it asks</h3><p class="we-q">${esc(f.question)}</p>
        ${same.length ? `<h3>Linked on this layer</h3><ul class="we-links">${same.map(row).join('')}</ul>` : ''}
        ${cross.length ? `<h3>Linked across layers</h3><ul class="we-links">${cross.map(row).join('')}</ul>` : ''}
        <h3>The same field at other scales</h3><ul class="we-spans">${Object.entries(f.spans).sort((a, b) => b[0] - a[0]).map(([n, q]) => `<li><b>${n}</b><span><strong>${esc(L(+n).name)}</strong>${esc(q)}</span></li>`).join('')}</ul>` + progress();
    } else if (st.view === 'method') {
      const m = data.methods.find((x) => x.id === st.method);
      h = bar('All layers') + `<p class="we-k">Method · every layer</p><h2 tabindex="-1">${esc(m.name)}</h2>${jel(m.jel)}<p>${esc(m.what)}</p><h3>A question it helps answer</h3><p class="we-q">${esc(m.question)}</p>
        <p>It has no home layer. A labor economist and a macroeconomist can both use it.${m.id === 'history' ? ' Economic history is also a field of its own, with questions at every scale.' : ''}</p>
        <h3>Other methods</h3><div class="chips">${data.methods.filter((x) => x !== m).map((x) => `<button type="button" class="chip" data-method="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
    } else {
      const t = data.tour[st.step], lastStep = st.step === data.tour.length - 1;
      h = bar('All layers') + `<p class="we-k">Step ${st.step + 1} of ${data.tour.length} · ${esc(F[t.field].name)}</p><h2 tabindex="-1">${esc(t.title)}</h2><p>${esc(t.text)}</p><div class="we-care"><strong>Be careful</strong><p>${esc(t.care)}</p></div>
        <div class="we-tour"><button type="button" class="btn" data-go="tprev" ${st.step ? '' : 'disabled'}>Back</button>${lastStep ? `<button type="button" class="btn primary" data-field="${t.field}">Open ${esc(F[t.field].name)}</button>` : `<button type="button" class="btn primary" data-go="tnext">Next: ${esc(F[data.tour[st.step + 1].field].name)}</button>`}</div>
        <ol class="we-path">${data.tour.map((x, i) => `<li class="${i === st.step ? 'on' : i < st.step ? 'past' : ''}" ${i === st.step ? 'aria-current="step"' : ''}>${esc(F[x.field].name)}</li>`).join('')}</ol>
        <p class="we-note">The lines show how the questions connect. They do not show that one thing always causes the next.</p>`;
    }
    panel.innerHTML = h;
    panel.dataset.view = st.view;
  }

  /* ---------- moves ---------- */
  function go(next, focus) {
    st = { view: 'home', layer: null, field: null, method: null, step: 0, ...next };
    if (st.view === 'field') { st.layer = layerOf(data, st.field).n; opened.add(st.field); }
    if (st.view === 'tour') { st.field = data.tour[st.step].field; st.layer = layerOf(data, st.field).n; }
    draw(); paint();
    const name = st.view === 'field' ? F[st.field].name : st.view === 'layer' ? L(st.layer).name : st.view === 'method' ? data.methods.find((m) => m.id === st.method).name : st.view === 'tour' ? `Step ${st.step + 1}, ${F[st.field].name}` : 'All layers';
    live.textContent = st.view === 'field' ? `${name}. Layer ${st.layer}. ${linksOf(st.field).length} linked fields.` : name;
    try { history.replaceState(null, '', st.view === 'field' ? `#${st.field}` : location.pathname + location.search); } catch { /* some viewers block this */ }
    if (focus === 'fig') {
      const b = $(st.field ? `.field-hit[data-field=${st.field}]` : st.layer ? `.layer-hit[data-layer="${st.layer}"]` : '.layer-hit');
      (b.hidden ? $('h2', panel) : b).focus({ preventScroll: true });
    } else if (focus === 'panel') $('h2', panel).focus({ preventScroll: true });
    if (!wide.matches && focus) { const y = root.getBoundingClientRect().top - (parseFloat(getComputedStyle(root).scrollMarginTop) || 0); if (Math.abs(y) > 4) scrollBy({ top: y, behavior: 'instant' }); }
    else if (focus === 'panel' && panel.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  const openLayer = (n, f) => go({ view: 'layer', layer: n }, f), openField = (id, f) => go({ view: 'field', field: id }, f);
  function sibling(d, f) {
    if (!st.layer || st.view === 'tour') return;
    const a = L(st.layer).fields, i = st.field ? a.indexOf(st.field) + d : d > 0 ? 0 : a.length - 1;
    openField(a[(i + a.length) % a.length], f);
  }
  function scale(d, f) {
    if (st.view === 'tour') return;
    const n = st.layer ? st.layer + d : d > 0 ? 1 : layers.length;
    if (n >= 1 && n <= layers.length) openLayer(n, f);
  }
  function back(f) { if (st.view === 'field') openLayer(st.layer, f); else if (st.view !== 'home') go({}, f); }
  const act = {
    back: () => back('panel'), reset: () => { opened.clear(); go({}, 'panel'); }, prev: () => sibling(-1, 'panel'), next: () => sibling(1, 'panel'),
    up: () => scale(1, 'panel'), down: () => scale(-1, 'panel'), tour: () => go({ view: 'tour', step: 0 }, 'panel'),
    tnext: () => go({ view: 'tour', step: st.step + 1 }, 'panel'), tprev: () => go({ view: 'tour', step: st.step - 1 }, 'panel'),
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) {
      const where = b.classList.contains('hit') && wide.matches ? 'fig' : 'panel', v = b.dataset;
      if (v.go) act[v.go]();
      else if (v.field) openField(v.field, where);
      else if (v.layer) openLayer(+v.layer, where);
      else if (v.method) { go({ view: 'method', method: v.method }, where === 'fig' ? null : 'panel'); if (where === 'fig') b.focus({ preventScroll: true }); }
      return;
    }
    const l = e.target.closest('.we-fig .layer'); // the plate itself is a larger mouse target
    if (l && wide.matches) openLayer(+l.dataset.l, 'fig');
  });
  root.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' && st.view !== 'home') { e.preventDefault(); back(fig.contains(document.activeElement) ? 'fig' : 'panel'); return; }
    if (!fig.contains(e.target)) return;
    const f = { ArrowUp: () => scale(1, 'fig'), ArrowDown: () => scale(-1, 'fig'), ArrowRight: () => sibling(1, 'fig'), ArrowLeft: () => sibling(-1, 'fig') }[e.key];
    if (f) { e.preventDefault(); f(); }
  });
  let t0 = null; // swipe along a layer
  fig.addEventListener('touchstart', (e) => { t0 = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  fig.addEventListener('touchend', (e) => {
    if (!t0 || !st.layer) return;
    const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1];
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.6 * Math.abs(dy)) { e.preventDefault(); sibling(dx < 0 ? 1 : -1, 'panel'); }
  });
  wide.addEventListener('change', build);
  new ResizeObserver(place).observe(fig);

  build();
  const id = location.hash.slice(1);
  if (Object.hasOwn(F, id)) openField(id); else draw();
  root.classList.add('ready');
}
