// Glass overview: an experiment, used only by `scripts/build-world.mjs --glass`. The live page does not load it.
// One glass caption sits over a scene of large plates, drawn from the same shape as the map's layers.
// Longer text never sits on glass: it goes under the map, or in the solid panel once something is open.
function scenery() {
  const plate = (x, y, w, c, side) => {
    const h = w * 0.19, i = 0.47, t = w * 0.03, d = (k) => `M${x - w * k} ${y}L${x} ${y + h * k}L${x + w * k} ${y}L${x} ${y - h * k}Z`;
    return `<path d="M${x - w} ${y}L${x} ${y + h}L${x + w} ${y}v${t}L${x} ${y + h + t}L${x - w} ${y + t}Z" fill="${side}"/><path d="${d(1)}${d(i)}" fill="${c}" fill-rule="evenodd"/>`;
  };
  const colors = [['#375D52', '#294840'], ['#1F7F97', '#175F72'], ['#8DC4A0', '#5E9674'], ['#D59A6C', '#9E5424'], ['#2C5796', '#1A3A6A']];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${colors.map(([c, s], i) => plate(350, 720 - i * 150, 430, c, s)).join('')}</svg>`;
}

// Bends the scene at the rim of the caption. Chromium only; elsewhere the plain frost in glass.css stays.
// Rebuilt when the caption changes size, because the lens is a picture of one exact size.
let lens = '';
function bend(el, depth = 24, pull = 26) {
  if (!navigator.userAgentData) return;
  const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight), r = parseFloat(getComputedStyle(el).borderRadius) || 0;
  if (!w || !h) return;
  if (lens !== `${w}x${h}`) {
    lens = `${w}x${h}`;
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), ctx = c.getContext('2d'), img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const corner = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)), edge = corner + Math.min(Math.max(qx, qy), 0) - r;
      const nx = corner ? Math.max(qx, 0) / corner : +(qx > qy), ny = corner ? Math.max(qy, 0) / corner : +(qx <= qy);
      const m = edge < 0 ? Math.max(0, 1 + edge / depth) ** 2 : 0;
      img.data.set([128 - 127 * m * nx * Math.sign(px), 128 - 127 * m * ny * Math.sign(py), 128, 255], (y * w + x) * 4);
    }
    ctx.putImageData(img, 0, 0);
    document.getElementById('we-lens')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<svg id="we-lens" width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="we-bend" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="soft"/><feImage href="${c.toDataURL()}" width="${w}" height="${h}" result="map"/><feDisplacementMap in="soft" in2="map" scale="${pull * 2}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
  }
  el.classList.add('bend');
}

export function glassSkin(root) {
  root.classList.add('we-glass');
  root.insertAdjacentHTML('afterbegin', `<div class="we-back">${scenery()}</div>`);
  const watch = new ResizeObserver(([e]) => bend(e.target));
  return {
    onDraw(panel, view) {
      watch.disconnect();
      if (view !== 'home') return;
      const head = panel.querySelector('.we-head'), body = panel.querySelector('.we-body'), caption = document.createElement('div');
      caption.className = 'we-caption';
      body.before(caption);
      caption.append(head, ...[...body.children].slice(0, 3)); // the introduction, its button and the note
      body.classList.add('we-more');
      ['tabindex', 'role', 'aria-label'].forEach((a) => body.removeAttribute(a)); // it no longer scrolls on its own
      // Each heading and what follows it becomes one column.
      let group;
      [...body.children].forEach((n) => { if (n.tagName === 'H3') { group = document.createElement('section'); n.before(group); } group.append(n); });
      watch.observe(caption);
    },
  };
}
