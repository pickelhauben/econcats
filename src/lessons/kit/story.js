// Runs one lesson: the reader scrolls, and one scene moves with them. Copied from the coffee v0.4 page and made general.
// A lesson brings its story, its sliders and its drawings. This file knows nothing about economics.
import { createStage, onPage, onStand, ease, clamp, mix } from './stage.js';

/** Cuts the parts of a flat drawing that lie under the given screen patches, so its lines never run through the words on a leaf. */
function around(place, rects) {
  const m = place.slice(9, -1).split(',').map(Number), [a, d, g, b, e, h, c, f, i] = [m[0], m[1], m[3], m[4], m[5], m[7], m[12], m[13], m[15]];
  const back = (X, Y) => { const x = (e * i - f * h) * X + (c * h - b * i) * Y + (b * f - c * e), y = (f * g - d * i) * X + (a * i - c * g) * Y + (c * d - a * f), w = (d * h - e * g) * X + (b * g - a * h) * Y + (a * e - b * d); return `${(x / w).toFixed(1)} ${(y / w).toFixed(1)}`; };
  return `path(evenodd, "M-9999 -9999H9999V9999H-9999Z${rects.map((r) => `M${back(r.x, r.y)}L${back(r.x + r.w, r.y)}L${back(r.x + r.w, r.y + r.h)}L${back(r.x, r.y + r.h)}Z`).join('')}")`;
}

export function mount(lesson) {
  const { story, start, steps = [], sliders, views } = lesson;
  for (const s of Object.values(sliders)) { s.read ??= (t) => t[s.var]; s.apply ??= (v) => ({ [s.var]: v }); } // most sliders move one value, some move several together
  const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), big = matchMedia('(min-width: 1200px)');
  const root = $('#lesson'), track = $('#track'), book = $('#book'), stage = $('#stage'), desk = $('#desk'), board = $('#board'), range = $('#range'), folded = $('#folded'), marks = $('#marks'), grip = $('#grip'), looks = $('#looks'), say = $('#say'), reading = $('#reading'), folio = $('#folio'), plain = $('#graph'), notes = $('#notes'), replay = $('#replay');
  const beats = story.beats, els = all('.beat', root), N = beats.length, LEN = beats.map((b) => b.len ?? 1), VARS = Object.keys(start).filter((k) => !steps.includes(k));
  const draft = (e, x) => { if (e.textContent !== x) e.textContent = x; }, near = (s, v) => Math.round(v / s.step) * s.step;

  // ---- What the reader has done. Everything else follows from where they are in the story ----
  const fresh = () => ({ pick: {}, open: {}, hand: {}, mark: null, seen: {}, told: {} });
  let my = fresh();
  const gates = beats.flatMap((b, i) => (b.gate ? [i] : []));
  const waiting = () => gates.find((g) => !my.open[g]) ?? -1, end = () => { const g = waiting(); return g < 0 ? N - 1 : g; };
  const CAM = ['x', 'y', 'z', 'pitch', 'wide', 'tall'], camOf = (b) => { const c = views[big.matches ? b.cam : (b.scam ?? `s_${b.cam}`)]; return [...c.at, c.pitch, c.wide, c.tall]; };
  /** The scene at one place in the story. Each beat starts from wherever the one before it, or the reader, left things. */
  function at(pos) {
    const n = Math.min(N - 1, Math.floor(pos)); let m = { ...start, cam: camOf(beats[0]) };
    for (let i = 0; i <= n; i++) {
      const b = beats[i], p = i < n ? 1 : pos - n, hold = b.gate && !my.open[i], jump = calm.matches ? (p > (b.check ? 0 : 0.3) ? 1 : 0) : -1, slim = !big.matches;
      const k = jump >= 0 ? jump : ease((p - (hold ? 0.04 : slim ? 0.28 : 0.14)) / (hold ? 0.4 : slim ? 0.5 : 0.6)), c = jump >= 0 ? jump : ease((p - (b.to.fold ? (slim ? 0.42 : 0.36) : slim && !hold ? 0.12 : 0.02)) / (hold ? 0.4 : 0.5)), to = { ...b.to, ...(my.told[i] ? b.told : null) };
      const r = { ...m }, soon = jump >= 0 ? -1 : b.check ? ease(p / 0.12) : slim && b.transfer ? ease((p - 0.02) / 0.22) : -1; // the graph and its numbers have to be ready while their question is on screen
      for (const v of VARS) if (v in to) r[v] = mix(m[v], to[v], soon >= 0 ? soon : k);
      for (const v of steps) if (v in to) r[v] = (soon >= 0 ? soon : k) > 0.5 || (v === 'show' && to.show && k > 0.12) ? to[v] : m[v];
      if (i in my.hand) Object.assign(r, sliders[b.play].apply(my.hand[i]));
      r.cam = m.cam.map((x, j) => mix(x, camOf(b)[j], soon >= 0 ? soon : c)); m = r;
    }
    return m;
  }

  // ---- Where the reader is: a beat, and how far through it ----
  let pos = 0, goal = 0, raf = 0, last = 0, now = at(0), cur = -1, cum = [], total = 0, vh = 1, easing = true, playing = 0, frame = null, pull = 0;
  const headH = () => parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 0, absTop = (e) => e.getBoundingClientRect().top + scrollY;
  const deep = () => big.matches && !root.classList.contains('noglass'); // the wide book, held still while the page scrolls
  const readLine = () => innerHeight * (big.matches ? 0.5 : 0.82); // on a phone a beat begins when its words come up from the bottom. A wide page without 3D goes by the middle of the screen
  function lay() {
    const last = end(); els.forEach((e, i) => (e.hidden = i > last)); notes.hidden = last < N - 1 && !root.classList.contains('early'); $('#more').hidden = !notes.hidden;
    vh = Math.max(560, innerHeight - headH()) * 0.92; cum = []; total = 0; for (let i = 0; i <= last; i++) { cum[i] = total; total += LEN[i]; }
    track.style.height = deep() ? `${Math.round((total - 0.12) * vh + book.offsetHeight)}px` : '';
  }
  function where() {
    const last = end(); if (deep()) { const x = clamp((scrollY - absTop(track) + headH()) / vh, 0, total - 0.001); let i = last; while (i && cum[i] > x) i--; return i + Math.min(0.999, (x - cum[i]) / LEN[i]); }
    const y = readLine(); let i = last; while (i && els[i].getBoundingClientRect().top > y) i--; const r = els[i].getBoundingClientRect(); return i + clamp((y - r.top) / r.height, 0, 0.999);
  }
  const yOf = (i, p) => (deep() ? absTop(track) - headH() + (cum[i] + p * LEN[i]) * vh : absTop(els[i]) + p * els[i].offsetHeight - readLine());

  // ---- The set, and the words printed on the book ----
  const labels = {}, label = (id) => (labels[id] ??= (() => { const e = document.createElement('p'); e.className = 'plane tag'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<b></b><span class="small"></span><span class="extra"></span>'; stage.insertBefore(e, grip); return e; })());
  const about = () => { const b = beats[Math.max(0, cur)]; return { beat: b, wide: big.matches, told: !!my.told[cur], guess: my.mark, seen: b.seen ? my.seen[b.seen] ?? [] : [], free: !!b.play }; };
  const art = (e, G, h) => { const key = G.k + '|' + h; if (e.was === key) return; e.was = key; e.setAttribute('viewBox', `0 0 ${G.W} ${G.H}`); e.style.width = `${G.W}px`; e.style.height = `${G.H}px`; e.innerHTML = h; for (const x of e.querySelectorAll('text')) if (x.textContent.includes('$')) x.classList.add('money'); };
  function lettering(f) {
    if (cur < 0) return; frame = f;
    const wide = big.matches, k = wide ? Math.max(500, Math.min(f.unit, stage.clientWidth / 2.1)) : f.unit, up = Math.min(1.36, 1 / Math.sin(f.pitch)), put = (e, m, o = 1, more = '') => { const s = e.style; s.transform = f.place(m) + more; s.opacity = String(Math.round(o * 100) / 100); s.visibility = o < 0.02 ? 'hidden' : 'visible'; };
    const back = ease((f.fold - 0.25) / 0.5), over = []; // over: the patches of the picture that a turned-up leaf covers
    if (wide) {
      const w = `${Math.round(k * mix(0.87, 0.83, back))}px`, card = (i) => beats[i].slip || !!laid, floor = stage.clientHeight; let leaf = null, top = 0; // cards are leaves of the book, turned up towards the reader
      els.forEach((e, i) => {
        const close = i === cur || i === cur + 1 || i === cur - 1; if (!close) { if (e.style.opacity !== '0') { e.style.opacity = '0'; e.classList.remove('on'); } return; }
        const p = pos - i, first = i === 0, final = i === end(), a = calm.matches ? (i === cur ? 1 : 0) : (first ? 1 : ease(p / 0.12)) * (final ? 1 : 1 - ease((p - 0.9) / 0.1)), slide = calm.matches ? 0 : (first ? 0 : 1 - ease(p / 0.14)) - (final ? 0 : ease((p - 0.88) / 0.12));
        e.style.opacity = (a * (beats[i].slip ? 1 : dim)).toFixed(2); e.classList.toggle('on', a > 0.4); if (a < 0.01) return;
        if (e.classList.contains('slip') !== !!card(i)) { e.classList.toggle('slip', !!card(i)); requestAnimationFrame(() => requestAnimationFrame(draw)); } // its size settles a frame later
        if (card(i) && e.style.width) e.style.width = ''; if (card(i)) { const x = beats[i].slip === 'right' && !laid ? stage.clientWidth - e.offsetWidth - 34 : 34, h = e.offsetHeight, o = a * (beats[i].slip ? 1 : dim), y = floor - h - 14 + (1 - o) * (h + 30); e.style.transform = `translate(${x}px, ${stage.offsetTop + y}px)`; if (o > top) { top = o; leaf = { x: x - 8, y: y - 10, w: e.offsetWidth + 16, h: floor - y + 44 }; } }
        else { if (e.style.width !== w) e.style.width = w; e.style.transform = f.place(onPage(-0.95, (lesson.textZ ?? -0.185) - 0.37 * back + slide * 0.07, k, up)); }
      });
      if (leaf) over.push(leaf); set3d?.slip(0, leaf); desk.classList.toggle('card', !!laid); desk.style.opacity = dim < 1 ? dim.toFixed(2) : '';
      const rw = laid ? '' : `${Math.round(k * 0.86)}px`; if (desk.style.width !== rw) desk.style.width = rw; desk.style.transform = laid ? `translate(${stage.clientWidth - desk.offsetWidth - 34}px, ${floor - desk.offsetHeight - 14 + (1 - dim) * (desk.offsetHeight + 30)}px)` : f.place(onPage(0.075, 0.605 - desk.offsetHeight * up / k, k, up));
      const sums = laid && !desk.classList.contains('away') ? { x: stage.clientWidth - desk.offsetWidth - 42, y: floor - desk.offsetHeight - 24 + (1 - dim) * (desk.offsetHeight + 30), w: desk.offsetWidth + 16, h: desk.offsetHeight + 58 } : null; if (sums) over.push(sums); set3d?.slip(1, sums);
      draft(folio, `${story.chapters.find((c) => c.id === beats[cur].ch).tab} · ${cur + 1}`); folio.style.transform = f.place(onPage(-0.95, 0.572, k, up)); folio.style.opacity = card(cur) ? '0' : dim.toFixed(2);
    }
    const c = about(), K = wide ? 640 : 330, Z = Math.max(1, Math.round((f.unit / K / (wide ? 1.35 : 1.2)) * 20) / 20), G = lesson.plane(K * Z), corner = (z) => onStand(f.stand, 0, lesson.top, z, G.k); G.near = Z > 1.6;
    art(marks, G, f.fold < 0.35 ? lesson.marks(G, now, c) : ''); if (f.fold > 0.6) art(folded, G, lesson.graph(G, now, c));
    put(marks, corner(lesson.markZ ?? 0.12), 1 - Math.min(1, f.fold / 0.3)); put(folded, corner(0.2), clamp((f.fold - 0.86) / 0.14)); folded.style.clipPath = f.fold > 0.86 && over.length ? around(f.place(corner(0.2)), over) : '';
    const px = wide ? Math.max(640, f.unit / 1.3) : Math.max(Math.min(430, f.unit), f.unit / 1.1), said = new Set(), box = (e) => [e.offsetLeft, e.offsetTop, e.offsetLeft + e.offsetWidth, e.offsetTop + e.offsetHeight], taken = [], bar = looks.hidden ? null : box(looks);
    if (laid && wide) { const W = stage.clientWidth, H = stage.clientHeight, e = els[cur]; taken.push([26, H - e.offsetHeight - 24, 42 + e.offsetWidth, H], [W - desk.offsetWidth - 42, H - desk.offsetHeight - 24, W, H]); }
    const meets = (a, b) => a[0] < b[2] + 4 && a[2] > b[0] - 4 && a[1] < b[3] + 4 && a[3] > b[1] - 4;
    for (const l of lesson.labels(now, c, f)) {
      const e = label(l.id); said.add(l.id); draft(e.children[0], l.big); draft(e.children[1], l.small ?? ''); draft(e.children[2], l.extra ?? ''); e.className = `plane tag ${l.c ?? ''}`;
      const m = onStand(l.on ?? f.stand, l.at[0], l.at[1], l.at[2] ?? 0.14, px, l.flat ? 0 : 0.5), q = f.place(m).slice(9, -1).split(',').map(Number), key = e.className + e.textContent + wide; if (e.was !== key) { e.was = key; e.w = e.offsetWidth; e.h = e.offsetHeight; }
      const W = stage.clientWidth, H = stage.clientHeight, pin = (c, size, a, max) => clamp(c, 5 + size * a, Math.max(5 + size * a, max - 5 - size * (1 - a))) - c, out = q[12] < 0 || q[12] > W || q[13] < 0 || q[13] > H, dx = pin(q[12], e.w * q[0] + 2 * Math.abs(q[4]) * e.h, l.ax ?? 0.5, W), x0 = q[12] + dx - e.w * q[0] * (l.ax ?? 0.5), wh = e.h * q[5]; let dy = pin(q[13], wh, l.ay ?? 0.5, H), y0 = q[13] + dy - wh * (l.ay ?? 0.5); // a tag stays whole inside the picture, or goes away with the thing it names
      const area = () => [x0, y0, x0 + e.w * q[0], y0 + wh]; if (bar && meets(area(), bar)) { const by = wide ? bar[3] + 8 - y0 : bar[1] - 8 - y0 - wh; dy += by; y0 += by; }
      const lost = out || (!!view && taken.some((r) => meets(area(), r))); if (view && !lost && l.o !== 0) taken.push(area());
      put(e, m, lost ? 0 : (l.o ?? 1) * (1 - Math.min(1, f.fold / 0.3)), ` translate(${-100 * (l.ax ?? 0.5)}%, ${-100 * (l.ay ?? 0.5)}%)`); if (!lost && (dx || dy)) e.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) ${e.style.transform}`;
    }
    for (const id in labels) if (!said.has(id) && labels[id].style.visibility !== 'hidden') { labels[id].style.visibility = 'hidden'; labels[id].style.opacity = '0'; }
    const s = c.free && sliders[c.beat.play], h = s?.grip?.(now, f); grip.hidden = !h; if (h) { put(grip, onStand(f.stand, h.at[0], h.at[1], h.at[2] ?? 0.21, f.unit), 1, ' translate(-50%, -50%)'); pull = h.per * f.unit * (h.up ? Math.max(0.35, Math.cos(f.pitch) * (1 - f.L) + Math.sin(f.pitch) * f.L) : 1); grip.dataset.dir = h.up ? 'up' : 'side'; }
  }
  const set3d = createStage($('#paper'), { build: lesson.build, pose: lesson.pose, calm: () => calm.matches, onPlace: lettering });
  const flatBook = () => { root.classList.add('noglass', 'early'); $('#plain').open = true; lay(); }; // no WebGL: the words and the plain graph take over
  $('#paper').addEventListener('nopaper', flatBook);

  function draw() {
    const b = beats[cur], s = sliders[b.play], c = about();
    board.classList.toggle('away', !s); if (s) { const v = near(s, s.read(now)); if (board.dataset.for !== b.play) { board.dataset.for = b.play; range.min = s.min; range.max = s.max; range.step = s.step; range.style.setProperty('--n', (s.max - s.min) / s.step); range.setAttribute('aria-label', s.label); $('.what', board).textContent = s.label; $('.down', board).setAttribute('aria-label', s.less); $('.up', board).setAttribute('aria-label', s.moreOf); $('.nums', board).replaceChildren(...s.ends.map((x) => { const e = document.createElement('span'); e.textContent = x; return e; })); } if (Math.abs(Number(range.value) - v) > 1e-6) range.value = String(v); }
    range.disabled = !s; all('.nudge', board).forEach((x) => { x.disabled = !s; });
    const r = lesson.reading(now, c), line = r.strong + r.rest; if (reading.textContent !== line) { const e = document.createElement('strong'); e.textContent = r.strong; reading.replaceChildren(e, r.rest); } if (s) range.setAttribute('aria-valuetext', `${s.format(near(s, s.read(now)))}. ${line}`);
    desk.classList.toggle('away', !!b.slip && !s || !!now.bare);
    hold(); looks.hidden = !canLook();
    let cam = {}; if (view) cam = aimed(); else CAM.forEach((x, i) => (cam[x] = now.cam[i])); set3d?.set({ ...now, slim: !big.matches, cam, slow: !!view || performance.now() < slowTo }); drawPlain();
  }
  /** The graph on its own, for anyone who prefers it. It never gets ahead of a prediction. */
  function drawPlain() { if (notes.hidden || !$('#plain').open || !plain.clientWidth) return; const h = my.open[gates[0]] ? lesson.chart(now, about()) : '<p>The graph shows here once you’ve made a prediction.</p>'; if (plain.was !== h) { plain.was = h; plain.innerHTML = h; } }

  // ---- Where the reader looks from. Three set angles and nothing in between: the lesson's own, eye level, and close to one person or thing ----
  let view = '', subject = 0, wish = { v: '', name: '' }, laid = '', dim = 1, fade = 0, slowTo = 0;
  const canLook = () => !!set3d && now.fold < 0.02 && !now.bare && !root.classList.contains('noglass'), things = () => lesson.looks.close.filter((s) => !s.when || s.when(now));
  const aimed = () => {
    const wide = big.matches, [x, y, z, pitch, w, h] = now.cam; if (view === 'eye') { if (!wide) return { x, y: y - 0.05, z, pitch: 4, wide: w * 0.82, tall: h * 0.82 }; const c = lesson.looks.eye; return { x: c.at[0], y: c.at[1], z: c.at[2], pitch: c.pitch, wide: c.wide, tall: c.tall }; }
    const l = things(), s = l[subject % l.length], p = s.at(now), size = s.size * (wide ? 1.7 : 1.3); return { x: p[0], y: p[1] - (wide ? 0.2 : 0.13) * size, z: p[2], pitch: s.pitch ?? 7, turn: s.turn ?? 0, wide: size * (wide ? 1.5 : 1), tall: size };
  };
  /** The reader's choice lasts until they change it. The lesson takes over only while the scene lies folded into the graph, then hands it back. */
  function hold() { let v = canLook() ? wish.v : '', i = 0; if (v === 'close') { i = things().findIndex((s) => s.name === wish.name); if (i < 0) { v = ''; i = 0; } } if (v !== view || (v === 'close' && i !== subject)) setView(v, i); }
  const pick = (v, i = 0) => { if (v && !canLook()) return; wish = { v, name: v === 'close' ? things()[i].name : '' }; setView(v, i); };
  /** On the wide book the words leave the page and wait on two cards, because a page seen from the side can't be read. */
  function setView(v, i = 0) {
    if (v && !canLook()) return; const was = view; view = v; subject = i; root.dataset.view = v; slowTo = performance.now() + 1800;
    const name = v === 'close' ? things()[i % things().length].name : ''; all('button', looks).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.look === v))); draft($('.which', looks), name); $('[data-look=close]', looks).setAttribute('aria-label', name ? `Close up: ${name}. Press for the next one` : 'Close up');
    cancelAnimationFrame(fade); if (calm.matches || !!v === !!laid) { laid = v; dim = 1; wake(); return; }
    const t0 = performance.now(), go = (t) => { const k = clamp((t - t0) / 460); dim = Math.abs(1 - 2 * k); if (k >= 0.5) laid = view; if (k >= 1) dim = 1; draw(); if (k < 1) fade = requestAnimationFrame(go); }; if (was !== v) fade = requestAnimationFrame(go);
  }
  const spot = (e) => { if (!canLook() || !frame || e.target.closest?.('#looks, #grip')) return -1; const r = stage.getBoundingClientRect(), reach = Math.max(34, Math.min(110, frame.unit * 0.07)); let best = -1, d = reach; things().forEach((s, i) => { const p = s.at(now), m = frame.place(new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...p, 1])).slice(9, -1).split(',').map(Number), q = Math.hypot(m[12] - e.clientX + r.left, m[13] - e.clientY + r.top); if (q < d) { d = q; best = i; } }); return best; };
  stage.addEventListener('click', (e) => { const i = spot(e); if (i >= 0) { pick('close', i); say.textContent = `Close up: ${things()[i].name}`; } });
  looks.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.look; pick(v, v === 'close' && view === 'close' ? (subject + 1) % things().length : 0); say.textContent = v === 'close' ? `Close up: ${things()[subject].name}` : v === 'eye' ? 'Eye-level view' : 'Page view'; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && view) pick(''); });

  /** Moves smoothly to where the reader has scrolled, then stops until something changes. */
  function tick(time) {
    raf = 0; const dt = Math.min(0.1, last ? (time - last) / 1000 : 0.016); last = time;
    goal = where(); if (!easing || calm.matches || Math.abs(goal - pos) > 2.2) { pos = goal; easing = true; } else { pos += (goal - pos) * (1 - Math.exp(-dt * 10)); if (Math.abs(goal - pos) < 0.0015) pos = goal; }
    const was = cur; cur = Math.min(end(), Math.floor(pos)); now = at(pos);
    const b = beats[cur]; if (b.seen && now.show) note(b.seen, sliders[b.seen].read(now));
    if (cur !== was) { arrive(); if (was >= 0) say.textContent = ''; }
    draw(); $('#fill').style.transform = `scaleX(${clamp(progress())})`;
    if (pos !== goal) raf = requestAnimationFrame(tick); else last = 0;
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  function note(name, v) { const x = near(sliders[name], v), l = (my.seen[name] ??= []); if (!l.includes(x)) l.push(x); }
  const progress = () => { const c = story.chapters.findIndex((c) => c.id === beats[cur].ch), a = beats.findIndex((b) => b.ch === beats[cur].ch), n = beats.filter((b) => b.ch === beats[cur].ch).length; return (c + (pos - a) / n) / story.chapters.length; };
  function arrive() {
    root.dataset.beat = String(cur); root.dataset.ch = beats[cur].ch; els.forEach((e, i) => e.classList.toggle('here', i === cur));
    all('.line button', root).forEach((b) => (b.dataset.ch === beats[cur].ch ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    els.forEach((e, i) => all('input, button, a', e).forEach((x) => { x.tabIndex = beats[cur].play && i > cur ? -1 : 0; })); // Tab goes to the slider before the next question
    replay.disabled = !Object.keys(beats[cur].to).some((k) => VARS.includes(k)) || !!beats[cur].gate || cur === 0 || cur === N - 1; if (document.activeElement === range && !beats[cur].play) range.blur();
  }

  // ---- Predictions: the story waits, then goes on ----
  function verdict() {
    for (const b of all('.result', root)) {
      const i = Number(b.closest('.beat').dataset.i), g = [...gates].reverse().find((x) => x < i), q = beats[g], line = (c, x) => { const e = document.createElement('p'); e.className = c; e.textContent = x; b.append(e); };
      b.replaceChildren(); if (!my.open[g]) continue;
      if (q.options) { const ok = q.options.find((o) => o.ok), o = q.options[my.pick[g]], low = (x) => (/^(I |Ana|Ben|Dee|Eli)/.test(x) ? x : x[0].toLowerCase() + x.slice(1)); if (!o) line('hit', `${ok.t}.`); else { line(o.ok ? 'hit' : 'miss', `${o.ok ? 'You called it' : 'You said'}: ${low(o.t)}.`); if (!o.ok) line('', o.say); } }
      else if (my.mark !== null) { const [c, x] = lesson.judge(my.mark, !!beats[i].said); line(c, x); }
      b.hidden = !b.childElementCount;
    }
  }
  function unlock(g, skip = false) {
    const F = $('.predict', els[g]), need = $('.need', F), pick = F.querySelector('input:checked');
    if (!skip) { if (beats[g].options ? !pick : !(g in my.hand)) { need.hidden = false; say.textContent = need.textContent; return; } if (pick) my.pick[g] = Number(pick.value); else my.mark = my.hand[g]; }
    if (skip && pick) pick.checked = false;
    need.hidden = true; my.open[g] = true; $('.go', F).hidden = true; const after = $('.after', F); after.hidden = false; after.textContent = skip ? 'Scroll on to see.' : 'Locked in. Scroll on to see.';
    verdict(); lay(); wake();
  }
  all('.predict', root).forEach((F) => {
    const g = Number(F.closest('.beat').dataset.i), on = (skip) => { unlock(g, skip); if (my.open[g]) { glide(g + 1, 0.8, 2600); const e = els[g + 1]; e.tabIndex = -1; e.focus({ preventScroll: true }); } };
    F.addEventListener('submit', (e) => { e.preventDefault(); on(false); }); $('[data-skip]', F).addEventListener('click', () => on(true));
    F.addEventListener('change', () => { $('.need', F).hidden = true; if (my.open[g]) { my.pick[g] = Number(F.querySelector('input:checked').value); verdict(); } });
  });

  // ---- Moving through the story without the wheel. The reader can always take over ----
  const playbar = (on) => { replay.classList.toggle('playing', on); replay.setAttribute('aria-label', on ? 'Pause' : 'Replay this moment'); $('span', replay).textContent = on ? 'Pause' : 'Replay'; };
  const halt = () => { if (playing) { cancelAnimationFrame(playing); playing = 0; step = -1; playbar(false); } };
  function glide(i, p, ms, from = scrollY) {
    halt(); if (calm.matches) { scrollTo(0, yOf(i, p)); wake(); return; }
    const t0 = performance.now(), go = (t) => { const k = clamp((t - t0) / ms); scrollTo({ top: mix(from, yOf(i, p), k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2), behavior: 'instant' }); if (k < 1) playing = requestAnimationFrame(go); else halt(); };
    playing = requestAnimationFrame(go);
  }
  addEventListener('touchstart', halt, { passive: true }); addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) halt(); }, { passive: true }); addEventListener('keydown', (e) => { if (/^(Arrow(Up|Down)|Page|Home|End| |Escape)/.test(e.key)) halt(); });
  /** One step on or back: the next part plays by itself and stops where its words can be read. A question holds the way until it is answered. */
  let step = -1;
  function turn(d) {
    const rest = (i) => (beats[i].gate || !big.matches ? 0.6 : 0.8), moving = playing && step >= 0; let i = (moving ? step : cur) + d;
    if (d > 0 && !moving && cur > 0 && pos - cur < 0.4 && Object.keys(beats[cur].to).length) i = cur; // see this part through first
    if (i > end()) { const g = end(), F = $('.predict', els[g]); if (F && !my.open[g]) { if (beats[g].options ? F.querySelector('input:checked') : g in my.hand) $('[type=submit]', F).focus({ preventScroll: big.matches }); else { unlock(g); (F.querySelector('input') ?? range).focus({ preventScroll: big.matches }); } } return; }
    if (i < 0) i = 0; const goal = d < 0 && i === 0 ? 0 : rest(i); glide(i, goal, clamp(Math.abs(i + goal - pos) / 1.2, 0.35, 1) * 2400); step = i; say.textContent = '';
  }
  const busy = (e) => e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'radio') || e.target.isContentEditable;
  const here = () => !root.classList.contains('noglass') && track.getBoundingClientRect().bottom > innerHeight * 0.5;
  addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d || busy(e) || !here()) return; e.preventDefault(); turn(d); });
  // a sideways swipe on a trackpad: one swipe is one step, however long it coasts
  let side = 0, rested = 0, spent = false;
  root.addEventListener('wheel', (e) => { if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.2 || !here()) return; const t = performance.now(); if (t - rested > 180) { side = 0; spent = false; } rested = t; side += e.deltaX * (e.deltaMode ? 24 : 1); if (!spent && Math.abs(side) > 40) { spent = true; turn(Math.sign(side)); } }, { passive: true });
  // a sideways swipe with a finger across the picture
  let touch = null; stage.addEventListener('touchstart', (e) => { const p = e.touches[0]; touch = e.touches.length === 1 && !e.target.closest('#grip, #looks') ? [p.clientX, p.clientY] : null; }, { passive: true });
  stage.addEventListener('touchend', (e) => { if (!touch || !here()) return; const p = e.changedTouches[0], x = p.clientX - touch[0], y = p.clientY - touch[1]; touch = null; if (Math.abs(x) > 45 && Math.abs(x) > 1.6 * Math.abs(y)) turn(x < 0 ? 1 : -1); }, { passive: true });
  replay.addEventListener('click', () => { if (playing) { halt(); return; } const i = cur; delete my.hand[i]; easing = false; const from = yOf(i, 0.13); scrollTo({ top: from, behavior: 'instant' }); glide(i, 0.8, 4200, from); if (playing) playbar(true); });
  all('[data-go]', root).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.go); halt(); for (const g of gates) if (g < i && !my.open[g]) unlock(g, true); scrollTo({ top: i ? yOf(i, big.matches ? 0.45 : 0.62) : 0, behavior: 'instant' }); wake(); els[i].querySelector('h2')?.focus({ preventScroll: true }); }));
  root.addEventListener('focusin', (e) => { const b = e.target.closest('.beat'); if (b && deep() && !playing) { const i = Number(b.dataset.i); if (i !== cur && !b.classList.contains('on')) { scrollTo({ top: yOf(i, 0.6), behavior: 'instant' }); wake(); } } });
  $('#more').addEventListener('click', () => { root.classList.add('early'); lay(); drawPlain(); $('#notes-title').scrollIntoView({ block: 'center' }); });
  $('#again').addEventListener('click', () => { halt(); pick(''); my = fresh(); all('form', root).forEach((F) => { F.reset(); $('.go', F).hidden = false; $('.after', F).hidden = true; }); all('.transfer', root).forEach((x) => { all('input', x).forEach((i) => (i.checked = false)); all('label', x).forEach((l) => l.classList.remove('right', 'wrong')); $('.why', x).textContent = ''; }); all('.found', root).forEach((e) => (e.hidden = true)); verdict(); lay(); easing = false; scrollTo({ top: 0, behavior: 'instant' }); wake(); $('#h-0').focus({ preventScroll: true }); });

  // ---- The reader's hand ----
  let later = 0; const tell = () => { const r = lesson.reading(now, about()); say.textContent = r.strong + r.rest; };
  function set(v, fine = false) {
    const b = beats[cur], s = sliders[b.play]; if (!s) return; v = clamp(fine ? v : near(s, v), s.min, s.max); my.hand[cur] = v;
    const need = els[cur].querySelector('.need'); if (need) need.hidden = true; if (b.seen) note(b.seen, v);
    if (b.find !== undefined) { const e = els[cur].querySelector('.found'), x = near(s, v) - b.find, hit = Math.abs(x) < 1e-6; if (hit) { e.hidden = false; draft(e, e.dataset.found); } else if (e.dataset.past) { e.hidden = x < 0; if (x > 0) draft(e, e.dataset.past); } }
    wake();
  }
  range.addEventListener('input', () => set(Number(range.value))); range.addEventListener('change', () => { clearTimeout(later); later = setTimeout(tell, 200); }); // once the scene has the new numbers
  all('.nudge', board).forEach((b) => b.addEventListener('click', () => { const s = sliders[beats[cur].play]; if (!s) return; set(near(s, s.read(now)) + Number(b.dataset.by) * s.step); clearTimeout(later); later = setTimeout(tell, 400); }));
  grip.addEventListener('pointerdown', (e) => {
    const s = sliders[beats[cur].play]; if (!s || e.button) return; e.preventDefault(); halt(); grip.setPointerCapture(e.pointerId); grip.classList.add('held'); range.focus({ preventScroll: true });
    const up = grip.dataset.dir === 'up', from = up ? e.clientY : e.clientX, v0 = near(s, s.read(now)), per = pull, go = (m) => set(v0 + (up ? from - m.clientY : m.clientX - from) / per, true);
    const done = () => { grip.classList.remove('held'); grip.removeEventListener('pointermove', go); for (const x of ['pointerup', 'pointercancel']) grip.removeEventListener(x, done); set(s.read(now)); setTimeout(tell, 60); };
    grip.addEventListener('pointermove', go); for (const x of ['pointerup', 'pointercancel']) grip.addEventListener(x, done);
  });
  all('.transfer', root).forEach((x) => x.addEventListener('change', (e) => {
    const i = e.target, ok = i.dataset.ok === '1', b = Number(x.closest('.beat').dataset.i); all('label', x).forEach((l) => l.classList.remove('right', 'wrong')); i.closest('label').classList.add(ok ? 'right' : 'wrong');
    $('.why', x).textContent = ok ? i.dataset.say : `Not quite. ${i.dataset.say}`; if (ok) my.told[b] = true; wake();
  }));

  stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') stage.style.cursor = spot(e) >= 0 ? 'zoom-in' : ''; if (e.pointerType === 'mouse' && big.matches && !grip.classList.contains('held')) { const r = stage.getBoundingClientRect(); set3d?.lean((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); } });
  addEventListener('scroll', wake, { passive: true });
  let W0 = 0; const measure = () => { const keep = where(), turn = innerWidth !== W0; W0 = innerWidth; if (turn) { els.forEach((e, i) => { e.removeAttribute('style'); e.classList.toggle('slip', !!beats[i].slip); }); desk.removeAttribute('style'); desk.classList.remove('card'); folio.removeAttribute('style'); for (const i of [0, 1]) set3d?.slip(i, null); if (view) setView(''); laid = ''; dim = 1; } lay(); set3d?.size(stage.clientWidth, stage.clientHeight); if (turn && cur > 0) { const i = Math.floor(keep); scrollTo({ top: yOf(i, keep - i), behavior: 'instant' }); } easing = false; wake(); };
  history.scrollRestoration = 'manual'; new ResizeObserver(measure).observe(stage); $('#plain').addEventListener('toggle', drawPlain);
  verdict(); lay(); if (!set3d) flatBook(); cur = 0; arrive(); measure(); tick(performance.now());
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ready')));
}
