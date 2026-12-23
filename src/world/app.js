// The World of Economics: state, buttons, keyboard, swipe and page address. All drawing is in figure.js.
import { DESKTOP, PHONE, figure, linkMarkup, crop, layerOf, anchor, anchorName, rail, rodLabel, scene } from './figure.js';

export function mount(root, data, { onDraw } = {}) {
  const $ = (s, el = root) => el.querySelector(s), $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const fig = $('.we-fig'), panel = $('.we-panel'), mini = $('.we-mini'), map = $('.we-mini-map'), live = $('#we-live');
  const wide = matchMedia('(min-width: 1120px)');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const layers = data.layers, F = data.fields, total = Object.keys(F).length;
  const L = (n) => layers.find((l) => l.n === n), home = (id) => layerOf(data, id).n;
  const reach = (id) => [home(id), ...Object.keys(F[id].spans).map(Number)].sort((a, b) => a - b);
  const opened = new Set(); // this visit only; nothing is stored
  const blank = { view: 'home', layer: null, field: null, at: null, method: null, step: 0 };
  let st = { ...blank }, cur, small;

  const linksOf = (id) => data.links.filter((k) => k.a === id || k.b === id);
  const other = (k, id) => (k.a === id ? k.b : k.a);
  const tourLinks = (n) => data.tour.slice(0, n + 1).filter((t) => t.link).map((t) => data.links.find((k) => k.a === t.link[0] && k.b === t.link[1]));

  /* ---------- figure ---------- */
  function build() {
    const g = wide.matches ? DESKTOP : PHONE;
    cur = figure(data, g);
    small = figure(data, g, { labels: false });
    fig.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${cur.svg}</svg><div class="we-hits"></div>`;
    map.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${small.box.join(' ')}">${small.svg}</svg>`;
    let h = '';
    layers.forEach((l) => {
      h += `<button type="button" class="hit layer-hit" data-layer="${l.n}" aria-label="Layer ${l.n}: ${esc(l.name)}"></button>`;
      l.fields.forEach((id) => { h += `<button type="button" class="hit field-hit" data-field="${id}" aria-label="${esc(F[id].name)}"></button>`; });
      h += `<button type="button" class="hit anchor-hit" data-scale="${l.n}"></button>`;
    });
    if (wide.matches) data.methods.forEach((m) => { h += `<button type="button" class="hit method-hit" data-method="${m.id}" aria-label="${esc(m.name)}, a toolkit used on every layer"></button>`; });
    $('.we-hits').innerHTML = h;
    paint();
  }

  function place() {
    if (!fig.clientWidth) return;
    const box = !wide.matches && st.layer ? crop(cur.G, st.layer) : cur.box, [vx, vy, vw, vh] = box;
    $('svg', fig).setAttribute('viewBox', box.join(' '));
    fig.style.aspectRatio = wide.matches ? '' : `${vw} / ${vh}`;
    const w = fig.clientWidth, h = fig.clientHeight, s = Math.min(w / vw, h / vh), ox = (w - vw * s) / 2, oy = (h - vh * s) / 2, G = cur.G, big = wide.matches;
    fig.style.setProperty('--px', 1 / s); // one screen pixel in drawing units
    const set = (b, x, y, bw, bh, show = true) => {
      b.hidden = !show || y + bh / 2 < vy || y + bh / 2 > vy + vh;
      Object.assign(b.style, { left: `${ox + (x - vx) * s}px`, top: `${oy + (y - vy) * s}px`, width: `${bw * s}px`, height: `${bh * s}px` });
    };
    const span = st.field && st.view === 'field' ? reach(st.field) : [];
    $$('.layer-hit').forEach((b) => {
      const n = +b.dataset.layer, y = G.cy[n];
      if (big) set(b, -512, y - 28, 176, 56); else set(b, -368, y - 134, 736, 246, !st.layer);
      b.setAttribute('aria-pressed', String(st.layer === n));
    });
    $$('.field-hit').forEach((b) => {
      const id = b.dataset.field, o = G.at[id];
      if (big) set(b, o.x - 50, o.y - 34, 100, 60); else set(b, o.x - 62, o.y - 60, 124, 104, o.layer === st.layer);
      b.tabIndex = o.layer === st.layer ? 0 : -1; // pick a layer first, then its fields join the tab order
      b.setAttribute('aria-pressed', String(st.field === id && st.at === o.layer));
    });
    $$('.anchor-hit').forEach((b) => {
      const n = +b.dataset.scale, on = span.includes(n) && n !== home(st.field), o = G.anchor(n);
      if (big) set(b, o.x - 50, o.y - 32, 100, 54, on); else set(b, o.x - 62, o.y - 70, 124, 108, on && n === st.layer);
      b.setAttribute('aria-pressed', String(on && st.at === n));
      if (on) b.setAttribute('aria-label', `${F[st.field].name} on layer ${n}, ${L(n).name}`);
    });
    $$('.method-hit').forEach((b, i) => { set(b, rodLabel(i) - 58, G.cy[1] + G.g.half + 26, 116, 30); b.setAttribute('aria-pressed', String(st.method === b.dataset.method)); });
  }

  function paint() {
    const f = st.field, tour = st.view === 'tour', at = st.at, focus = f || tour;
    const near = new Set(), spans = st.view === 'field' ? reach(f).filter((n) => n !== home(f)) : tour && at !== home(f) ? [at] : [];
    let show;
    if (tour) { show = tourLinks(st.step); data.tour.slice(0, st.step + 1).forEach((t) => near.add(t.field)); near.delete(f); }
    else if (f) {
      show = linksOf(f);
      if (at !== home(f)) show = show.filter((k) => home(other(k, f)) === at); // away from home, only what meets it here
      show.forEach((k) => near.add(other(k, f)));
    } else if (st.layer) show = data.links.filter((k) => home(k.a) === st.layer && home(k.b) === st.layer);
    else show = data.links.filter((k) => k.main);
    [[fig, cur], [map, small]].forEach(([el, c]) => {
      const m = linkMarkup(c.G, show, focus ? 'strong' : '');
      $('svg', el).setAttribute('class', `v-${st.view}`);
      $$('.floor', el).forEach((n) => { n.innerHTML = m.floors[n.dataset.floor] || ''; });
      $('.rises', el).innerHTML = m.rises;
      $$('.gslot', el).forEach((n) => { const id = +n.dataset.g; n.innerHTML = spans.includes(id) ? `<g class="node anchor ${at === id ? 'on' : ''}">${anchor(data, c.G, f, id)}</g>` : ''; });
      if (el === fig) $('.gnames', el).innerHTML = spans.map((id) => `<g class="${at === id ? 'on' : ''} ${st.layer === id ? 'here' : ''}">${anchorName(data, c.G, f, id)}</g>`).join('');
      $('.rails', el).innerHTML = spans.length ? rail(c.G, [home(f), ...spans]) : '';
      $$('.layer', el).forEach((n) => {
        const id = +n.dataset.l, has = L(id).fields.some((x) => near.has(x) || x === f) || spans.includes(id);
        const far = st.view === 'layer' ? st.layer !== id : focus ? !has : false;
        n.classList.toggle('on', st.layer === id);
        n.classList.toggle('far', far);
        $$(`.lab[data-l="${id}"]`, el).forEach((t) => { t.classList.toggle('far', far); t.classList.toggle('here', st.layer === id); });
      });
      $$('.node[data-f], .lab[data-f]', el).forEach((n) => {
        const id = n.dataset.f;
        n.classList.toggle('on', id === f && at === home(f));
        n.classList.toggle('home', id === f && at !== home(f));
        n.classList.toggle('near', near.has(id));
        n.classList.toggle('dim', !!focus && id !== f && !near.has(id));
      });
      $$('[data-m]', el).forEach((n) => n.classList.toggle('on', st.method === n.dataset.m));
    });
    const inLayer = !!st.layer;
    root.dataset.view = st.view;
    mini.hidden = wide.matches || !inLayer;
    $('#we-do').hidden = !wide.matches && inLayer;
    if (inLayer) {
      $('#we-mini-k').textContent = tour ? `Step ${st.step + 1} of ${data.tour.length} · Layer ${st.layer}` : `Layer ${st.layer} of ${layers.length}`;
      $('#we-mini-name').textContent = L(st.layer).name;
      const set = f ? reach(f) : layers.map((l) => l.n);
      $('[data-go=up]', mini).disabled = st.layer >= Math.max(...set); $('[data-go=down]', mini).disabled = st.layer <= Math.min(...set);
      $('.we-steps').hidden = tour;
    }
    $('#we-do strong').textContent = st.view === 'home' ? 'Start here.' : 'Next.';
    $('#we-do-text').textContent = { home: 'Pick a layer, then a field. Left to right is the field, up and down is the scale.', layer: 'Pick a field on this layer.', field: 'Move left or right to another field, or up and down to see this one at another scale.', method: 'This toolkit runs through every layer.', tour: 'Use Next to follow the example.', index: 'Pick a result to find it on the map.' }[st.view];
    place();
  }

  /* ---------- panel ---------- */
  const key = (t) => `<svg class="key" viewBox="0 0 44 14" aria-hidden="true"><path class="ln-${t}" d="M5 7H39"/>${[6, 38].map((x) => (t === 'mech' ? `<path class="end k-mech" d="M${x - 6} 7L${x} 2.6L${x + 6} 7L${x} 11.4Z"/>` : t === 'rule' ? `<rect class="end k-rule" x="${x - 4}" y="3" width="8" height="8"/>` : `<circle class="end k-idea" cx="${x}" cy="7" r="3.4"/>`)).join('')}</svg>`;
  const legend = () => `<ul class="we-key">${Object.entries(data.types).map(([t, v]) => `<li>${key(t)}<span><strong>${v.name}.</strong> ${v.what}</span></li>`).join('')}<li><svg class="key" viewBox="0 0 44 14" aria-hidden="true"><path class="give" d="M2 7H34"/><path class="give-h" d="M43 7L33 2V12Z"/></svg><span><strong>Arrow.</strong> A person or organization gives something to another. Fields never have arrows.</span></li><li><svg class="key" viewBox="0 0 44 14" aria-hidden="true"><ellipse class="k-same" cx="22" cy="7" rx="17" ry="5"/></svg><span><strong>Copper outline.</strong> The open field again, at another scale. Click it to see what changes.</span></li></ul>`;
  const chip = (id, n) => `<button type="button" class="chip" data-field="${id}"${n ? ` data-at="${n}"` : ''}>${esc(F[id].name)}</button>`;
  const jelName = (c) => data.jel.find((j) => j.code === c[0]).what;
  const SHORT = { 5: 'World', 4: 'Economy', 3: 'Policy', 2: 'Firms', 1: 'People' };
  const jel = (c, more = '') => `<p class="we-jel">JEL ${c} · ${esc(c.length > 1 ? data.jel.find((j) => j.code === c[0]).subs.find((s) => s.code === c)?.what ?? jelName(c) : jelName(c))}${more}</p>`;
  const progress = () => `<p class="we-prog"><span class="we-track" aria-hidden="true"><i style="width:${opened.size / total * 100}%"></i></span>${opened.size} of ${total} fields opened</p>`;
  const nav = (back, mid = '') => `<div class="we-nav">${back ? `<button type="button" data-go="back">← ${back}</button>` : ''}${mid}<span class="we-gap"></span>${st.view === 'index' ? '' : '<button type="button" data-go="index" aria-label="Find a field">Find</button>'}${st.view === 'home' ? '' : '<button type="button" data-go="reset">Reset</button>'}</div>`;

  function indexList(q) {
    q = q.trim().toLowerCase();
    const has = (...a) => a.some((x) => String(x).toLowerCase().includes(q));
    const row = (code, body) => `<li><b>${code}</b><div>${body}</div></li>`;
    let out = '';
    if (q) {
      const hits = [
        ...Object.entries(F).filter(([, f]) => has(f.name, f.label, f.what) || f.jel.toLowerCase() === q).map(([id, f]) => row(f.jel, `${chip(id)}<p>${esc(f.what)}</p>`)),
        ...Object.entries(F).flatMap(([id, f]) => f.subs.filter((s) => has(s.name, s.what) || s.jel.toLowerCase() === q).map((s) => row(s.jel, `<strong>${esc(s.name)}</strong><p>${esc(s.what)} Part of:</p>${chip(id)}`))),
        ...data.methods.filter((m) => has(m.name, m.what) || m.jel.toLowerCase() === q).map((m) => row(m.jel || '·', `<button type="button" class="chip" data-method="${m.id}">${esc(m.name)}</button><p>A toolkit used on every layer.</p>`)),
      ];
      if (hits.length) out += `<h3>On the map</h3><ul class="we-jels">${hits.join('')}</ul>`;
    }
    const cats = data.jel.filter((c) => !q || c.code.toLowerCase() === q || has(c.what) || c.subs.some((s) => has(s.what) || s.code.toLowerCase() === q));
    if (cats.length) {
      out += `<h3>JEL categories</h3><ul class="we-jels">${cats.map((c) => {
        const mine = Object.entries(F).filter(([, f]) => f.jel[0] === c.code).map(([id]) => chip(id)), tools = data.methods.filter((m) => m.jel[0] === c.code).map((m) => `<button type="button" class="chip" data-method="${m.id}">${esc(m.name)}</button>`);
        const subs = q ? c.subs.filter((s) => c.code.toLowerCase() === q || has(c.what) || has(s.what) || s.code.toLowerCase() === q) : c.subs;
        return row(c.code, `<strong>${esc(c.what[0].toUpperCase() + c.what.slice(1))}</strong>${mine.length || tools.length ? `<div class="chips">${mine.join('')}${tools.join('')}</div>` : '<p>For reference. Not a field on this map.</p>'}${subs.length ? `<p>${subs.map((s) => `${s.code} ${esc(s.what)}`).join(' · ')}</p>` : ''}`);
      }).join('')}</ul>`;
    }
    return out || '<p class="we-none">Nothing matches. Try a broader word, such as “jobs”, “taxes” or “housing”.</p>';
  }

  function draw() {
    const l = st.layer && L(st.layer);
    let head = '', h = '';
    if (st.view === 'home') {
      head = nav('') + '<h2 tabindex="-1">One discipline, many scales</h2>';
      h = `<p>The bottom layer is one person choosing. The top is the world. Each object on a layer is a research field.</p>
        <button type="button" class="btn primary" data-go="tour">Follow one example <span aria-hidden="true">→</span></button>
        <p class="we-note">Five steps, from one paycheck to the whole economy.</p>
        <h3>Two foundations</h3><p>Microeconomics starts from individual choices. Macroeconomics starts from the total. Most fields use both.</p><div class="chips">${chip('micro')}${chip('macro')}</div>
        <h3>What the lines mean</h3>${legend()}
        <h3>Toolkits run through every layer</h3><p>The five lines in the open center are ways of working, not fields.</p>
        <div class="chips">${data.methods.map((m) => `<button type="button" class="chip" data-method="${m.id}">${esc(m.name)}</button>`).join('')}</div>`;
    } else if (st.view === 'layer') {
      const inside = data.links.filter((k) => home(k.a) === l.n && home(k.b) === l.n), guests = Object.keys(F).filter((id) => F[id].spans[l.n]);
      head = nav('All layers') + `<p class="we-k">Layer ${l.n} of ${layers.length}</p><h2 tabindex="-1">${esc(l.name)}</h2>`;
      h = `<p>${esc(l.about)}</p><p class="we-q">${esc(l.question)}</p>
        <h3>Fields that often start here</h3><div class="chips">${l.fields.map((id) => chip(id)).join('')}</div>
        <h3>Links on this layer</h3><ul class="we-links">${inside.map((k) => `<li>${key(k.type)}<span><strong>${esc(F[k.a].name)} and ${esc(F[k.b].name.toLowerCase())}</strong><em>${data.types[k.type].name}</em>${esc(k.note)}</span></li>`).join('')}</ul>
        <h3>Fields that also work at this scale</h3><div class="chips">${guests.map((id) => chip(id, l.n)).join('')}</div>${progress()}`;
    } else if (st.view === 'field') {
      const f = F[st.field], i = l.fields.indexOf(st.field), hm = home(st.field), con = linksOf(st.field), away = st.at !== hm, here = away ? f.spans[st.at] : { question: f.question, look: f.look };
      const row = (k) => { const o = other(k, st.field), n = home(o); return `<li><button type="button" class="we-link" data-field="${o}">${key(k.type)}<span><strong>${esc(F[o].name)}</strong><em>${data.types[k.type].name}${n === hm ? '' : ` · ${n > hm ? '↑' : '↓'} layer ${n}`}</em>${esc(k.note)}</span></button></li>`; };
      const same = con.filter((k) => home(other(k, st.field)) === hm), cross = con.filter((k) => !same.includes(k));
      const mid = away ? '' : `<button type="button" data-go="prev" aria-label="Previous field on this layer">←</button><button type="button" data-go="next" aria-label="Next field on this layer">→</button>`;
      head = nav(away ? `Layer ${hm}` : 'Layer', mid) + `<h2 tabindex="-1">${esc(f.name)}</h2>${jel(f.jel, away ? '' : ` · field ${i + 1} of ${l.fields.length} here`)}
        <div class="we-scale" role="group" aria-label="See this field at another scale">${reach(st.field).reverse().map((n) => `<button type="button" data-scale="${n}" aria-pressed="${n === st.at}" aria-label="Layer ${n}: ${esc(L(n).name)}${n === hm ? ', where it often starts' : ''}"><b>${n}</b>${SHORT[n]}</button>`).join('')}</div>`;
      h = `<p class="we-k">${away ? 'The same field' : 'Often starts'} at layer ${st.at}: ${esc(L(st.at).name.toLowerCase())}</p><p class="we-q">${esc(here.question)}</p><p class="we-look">At this scale: ${esc(here.look[0].toLowerCase() + here.look.slice(1))}</p>
        ${away ? '' : `<h3>What it studies</h3><p>${esc(f.what)}</p>${f.foundation ? `<p class="we-found">${esc(f.foundation)}</p>` : ''}`}
        ${away ? '' : `<h3>One exchange it studies</h3>${scene(data, st.field)}`}
        <h3>From one scale to another</h3><p>${esc(f.mech)}</p><div class="we-care"><strong>Be careful</strong><p>${esc(f.care)}</p></div>
        ${same.length ? `<h3>Linked on layer ${hm}</h3><ul class="we-links">${same.map(row).join('')}</ul>` : ''}
        ${cross.length ? `<h3>Linked across layers</h3><ul class="we-links">${cross.map(row).join('')}</ul>` : ''}
        ${f.subs.length ? `<h3>Inside this field</h3><ul class="we-subs">${f.subs.map((x) => `<li><b>${x.jel}</b><span><strong>${esc(x.name)}</strong>${esc(x.what)}</span></li>`).join('')}</ul>` : ''}${progress()}`;
    } else if (st.view === 'method') {
      const m = data.methods.find((x) => x.id === st.method);
      head = nav('All layers') + `<p class="we-k">Toolkit, used on every layer</p><h2 tabindex="-1">${esc(m.name)}</h2>${m.jel ? jel(m.jel) : ''}`;
      h = `<p>${esc(m.what)}</p><h3>A question it helps answer</h3><p class="we-q">${esc(m.question)}</p><p>${esc(m.note)}</p>${m.id === 'historical' ? `<div class="chips">${chip('history')}</div>` : ''}
        <h3>Other toolkits</h3><div class="chips">${data.methods.filter((x) => x !== m).map((x) => `<button type="button" class="chip" data-method="${x.id}">${esc(x.name)}</button>`).join('')}</div>`;
    } else if (st.view === 'index') {
      head = nav('All layers') + '<h2 tabindex="-1">Find a field</h2><label class="we-find">Search by topic, field or JEL code<input type="search" id="we-q" autocomplete="off" spellcheck="false"></label>';
      h = `<div id="we-results">${indexList('')}</div><p class="we-note">JEL is how the American Economic Association files research. It is not a ranking or a course list. Wording here is our paraphrase.</p>`;
    } else {
      const t = data.tour[st.step], end = st.step === data.tour.length - 1;
      head = nav('All layers') + `<p class="we-k">Step ${st.step + 1} of ${data.tour.length} · ${esc(F[t.field].name)}, layer ${t.at}</p><h2 tabindex="-1">${esc(t.title)}</h2>`;
      h = `<p>${esc(t.text)}</p><div class="we-care"><strong>Be careful</strong><p>${esc(t.care)}</p></div>
        <div class="we-tour"><button type="button" class="btn" data-go="tprev" ${st.step ? '' : 'disabled'}>Back</button>${end ? `<button type="button" class="btn primary" data-field="${t.field}">Open ${esc(F[t.field].name.toLowerCase())}</button>` : `<button type="button" class="btn primary" data-go="tnext">Next: ${esc(F[data.tour[st.step + 1].field].label.toLowerCase())}, layer ${data.tour[st.step + 1].at}</button>`}</div>
        <ol class="we-path">${data.tour.map((x, i) => `<li class="${i === st.step ? 'on' : i < st.step ? 'past' : ''}" ${i === st.step ? 'aria-current="step"' : ''}>${esc(F[x.field].label)} (${x.at})</li>`).join('')}</ol>
        <p class="we-note">The lines show how the questions connect. They do not show that one thing always causes the next.</p>`;
    }
    panel.innerHTML = `<div class="we-head">${head}</div><div class="we-body"${wide.matches ? ' tabindex="0" role="region" aria-label="Details"' : ''}>${h}</div>`;
    panel.dataset.view = st.view;
    onDraw?.(panel, st.view); // before focus moves, so a skin may rearrange the panel
  }

  /* ---------- moves ---------- */
  const address = () => (st.view === 'field' ? `#${st.field}${st.at === home(st.field) ? '' : `/${st.at}`}` : st.view === 'layer' ? `#layer-${st.layer}` : st.view === 'index' ? '#find' : '');
  function read() {
    const h = decodeURIComponent(location.hash.slice(1)), [id, n] = h.split('/'), lay = +(h.match(/^layer-(\d)$/)?.[1] ?? 0);
    if (Object.hasOwn(F, id)) return { view: 'field', field: id, at: reach(id).includes(+n) ? +n : home(id) };
    if (L(lay)) return { view: 'layer', layer: lay };
    return h === 'find' ? { view: 'index' } : {};
  }
  function go(next, focus, push = true) {
    st = { ...blank, ...next };
    if (st.view === 'tour') Object.assign(st, { field: data.tour[st.step].field, at: data.tour[st.step].at });
    if (st.field) { st.at ??= home(st.field); st.layer = st.at; }
    if (st.view === 'field') opened.add(st.field);
    draw(); paint();
    live.textContent = st.view === 'field' ? `${F[st.field].name}, layer ${st.at}, ${L(st.at).name}. ${linksOf(st.field).length} linked fields.` : st.view === 'layer' ? L(st.layer).name : st.view === 'tour' ? `Step ${st.step + 1}` : '';
    const a = address();
    if (push && a !== location.hash) { try { history.pushState(null, '', a || location.pathname + location.search); } catch { /* some viewers block this */ } }
    if (focus === 'fig') {
      const b = $(st.field ? (st.at === home(st.field) ? `.field-hit[data-field=${st.field}]` : `.anchor-hit[data-scale="${st.at}"]`) : st.layer ? `.layer-hit[data-layer="${st.layer}"]` : '.layer-hit');
      (b.hidden ? $('h2', panel) : b).focus({ preventScroll: true });
    } else if (focus) (st.view === 'index' && focus === 'panel' ? $('#we-q') : $(focus === 'panel' ? 'h2' : focus, panel) ?? $('h2', panel)).focus({ preventScroll: true });
    // The frame fits the window on a desktop, so nothing scrolls. On a phone, come back up only if the figure is out of view.
    if (!wide.matches && focus) { const y = root.getBoundingClientRect().top - (parseFloat(getComputedStyle(root).scrollMarginTop) || 0); if (y < -4) scrollBy({ top: y, behavior: 'instant' }); }
  }
  const openLayer = (n, f) => go({ view: 'layer', layer: n }, f), openField = (id, f, at) => go({ view: 'field', field: id, at: at ?? null }, f);
  function sibling(d, f) {
    if (!st.layer || st.view === 'tour') return;
    const a = L(st.layer).fields, i = a.indexOf(st.field);
    openField(i < 0 ? a[d > 0 ? 0 : a.length - 1] : a[(i + d + a.length) % a.length], f);
  }
  function scale(d, f) { // with a field open, move that field between its scales; otherwise change layer
    if (st.view === 'tour') return;
    if (st.field) { const r = reach(st.field), n = r[r.indexOf(st.at) + d]; if (n) openField(st.field, f, n); return; }
    const n = st.layer ? st.layer + d : d > 0 ? 1 : layers.length;
    if (L(n)) openLayer(n, f);
  }
  function back(f) { if (st.view === 'field') { if (st.at !== home(st.field)) openField(st.field, f); else openLayer(st.layer, f); } else if (st.view !== 'home') go({}, f); }
  const act = {
    back: () => back('panel'), reset: () => { opened.clear(); go({}, 'panel'); }, index: () => go({ view: 'index' }, 'panel'),
    prev: () => sibling(-1, '[data-go=prev]'), next: () => sibling(1, '[data-go=next]'), up: () => scale(1, 'panel'), down: () => scale(-1, 'panel'),
    tour: () => go({ view: 'tour' }, 'panel'), tnext: () => go({ view: 'tour', step: st.step + 1 }, 'panel'), tprev: () => go({ view: 'tour', step: st.step - 1 }, 'panel'),
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) {
      const hit = b.classList.contains('hit') && wide.matches, where = hit ? 'fig' : 'panel', v = b.dataset;
      if (v.go) act[v.go]();
      else if (v.scale) openField(st.field, hit ? 'fig' : `[data-scale="${v.scale}"]`, +v.scale);
      else if (v.field) openField(v.field, where, v.at ? +v.at : null);
      else if (v.layer) openLayer(+v.layer, where);
      else if (v.method) { go({ view: 'method', method: v.method }, hit ? null : 'panel'); if (hit) b.focus({ preventScroll: true }); }
      return;
    }
    const l = e.target.closest('.we-fig .layer'); // the plate itself is a larger mouse target
    if (l && wide.matches) openLayer(+l.dataset.l, 'fig');
  });
  root.addEventListener('input', (e) => { if (e.target.id === 'we-q') { $('#we-results').innerHTML = indexList(e.target.value); live.textContent = `${$$('#we-results li').length} results`; } });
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
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.6 * Math.abs(dy)) { sibling(dx < 0 ? 1 : -1, 'panel'); }
  });
  addEventListener('popstate', () => go(read(), null, false));
  wide.addEventListener('change', () => { build(); draw(); });
  new ResizeObserver(place).observe(fig);

  build();
  go(read(), null, false);
  root.classList.add('ready');
}
