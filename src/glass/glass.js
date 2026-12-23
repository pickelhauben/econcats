// The site's glass style: a dark scene of large plates, and one glass caption over it. Styles are in global.css
// (.scene, .glass); pages use components/GlassScene.astro. Only short text goes on glass, one caption per scene.

/** Five plates, the shape of the World of Economics layers. `turn` moves the colours along, so pages differ. */
export function scenery(turn = 0) {
  const plate = (x, y, w, c, side) => {
    const h = w * 0.19, i = 0.47, t = w * 0.03, d = (k) => `M${x - w * k} ${y}L${x} ${y + h * k}L${x + w * k} ${y}L${x} ${y - h * k}Z`;
    return `<path d="M${x - w} ${y}L${x} ${y + h}L${x + w} ${y}v${t}L${x} ${y + h + t}L${x - w} ${y + t}Z" fill="${side}"/><path d="${d(1)}${d(i)}" fill="${c}" fill-rule="evenodd"/>`;
  };
  const colors = [['#375D52', '#294840'], ['#1F7F97', '#175F72'], ['#8DC4A0', '#5E9674'], ['#D59A6C', '#9E5424'], ['#2C5796', '#1A3A6A']];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${colors.map((_, i) => colors[(i + turn) % colors.length]).map(([c, s], i) => plate(350, 720 - i * 150, 430, c, s)).join('')}</svg>`;
}

// Bends the scene at the rim of a caption. Chromium only; elsewhere the plain frost in global.css stays.
// Follows the caption's size, because each lens is a picture of one exact size.
let count = 0;
function lens(el, id, depth = 24, pull = 26) {
  const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight), r = parseFloat(getComputedStyle(el).borderRadius) || 0;
  if (!w || !h) return;
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), ctx = c.getContext('2d'), img = ctx.createImageData(w, h), px8 = img.data;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
    const corner = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)), edge = corner + Math.min(Math.max(qx, qy), 0) - r;
    const nx = corner ? Math.max(qx, 0) / corner : +(qx > qy), ny = corner ? Math.max(qy, 0) / corner : +(qx <= qy);
    const m = edge < 0 ? Math.max(0, 1 + edge / depth) ** 2 : 0;
    px8[i] = 128 - 127 * m * nx * Math.sign(px); px8[i + 1] = 128 - 127 * m * ny * Math.sign(py); px8[i + 2] = 128; px8[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  document.getElementById(`${id}-svg`)?.remove();
  document.body.insertAdjacentHTML('beforeend', `<svg id="${id}-svg" class="glass-lens" width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="soft"/><feImage href="${c.toDataURL()}" width="${w}" height="${h}" result="map"/><feDisplacementMap in="soft" in2="map" scale="${pull * 2}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
  el.style.setProperty('--lens', `url("#${id}")`);
  el.classList.add('bend');
}
/** Bend one caption and keep it bent as it changes size. Returns a function that stops and tidies up. */
export function bend(el) {
  if (!navigator.userAgentData) return () => {}; // only Chromium has this, and only it draws url() in backdrop-filter
  const id = `glass-${++count}`, watch = new ResizeObserver(() => lens(el, id));
  watch.observe(el);
  return () => { watch.disconnect(); document.getElementById(`${id}-svg`)?.remove(); };
}
