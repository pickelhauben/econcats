// Builds review copies of The World of Economics from src/world:
//   node scripts/build-world.mjs [--glass] <out folder> [folder with fraunces.woff2, fraunces-italic.woff2, inter.woff2]
// --glass adds the glass overview experiment (src/world/glass.css and glass.js), which the live site does not use.
// Writes one self-contained HTML file and two editable SVGs (desktop and phone layouts).
import fs from 'node:fs';
import path from 'node:path';
import { DESKTOP, PHONE, figure, linkMarkup, readable } from '../src/world/figure.js';
const [out, fonts] = process.argv.slice(2).filter((a) => a !== '--glass'), glass = process.argv.includes('--glass'), src = new URL('../src/', import.meta.url);
if (!out) throw new Error('Give an output folder');
const read = (f) => fs.readFileSync(new URL(f, src), 'utf8');
const data = JSON.parse(read('world/world.json')), css = read('world/world.css'), site = read('styles/global.css');
fs.mkdirSync(out, { recursive: true });
const face = (f, fam, style, w) => `@font-face{font-family:"${fam}";font-style:${style};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fonts, f)).toString('base64')}) format("woff2")}`;
const fontCss = fonts ? face('fraunces.woff2', 'Fraunces', 'normal', 400) + face('fraunces-italic.woff2', 'Fraunces', 'italic', 400) + face('inter.woff2', 'Inter', 'normal', '400 600') : '';
const js = read('world/figure.js').replace(/^export /gm, '') + read('world/app.js').replace(/^import .*$/m, '').replace(/^export /gm, '') + (glass ? read('world/glass.js').replace(/^export /gm, '') : '');
const body = read('world/page.html').replace('{{SHELL}}', () => read('world/shell.html')).replace('{{TEXT}}', () => readable(data));
fs.writeFileSync(path.join(out, 'world-of-economics.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>The World of Economics</title>
<meta name="claude:search" content="Interactive layered map of economics for students. Move up from one person's choices to the global economy, and across twenty-three research fields, to see definitions, example questions and how fields connect. Draft for review.">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<style>${fontCss}${site}:root{--header-h:0px}${css}${glass ? read('world/glass.css') : ''}</style></head><body><main>${body}</main>
<script type="module">{${js}
mount(document.getElementById('world'), ${JSON.stringify(data).replace(/</g, '\\u003c')}${glass ? ", glassSkin(document.getElementById('world'))" : ''});}</script></body></html>`);
const tokens = Object.fromEntries([...(site + css).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]).reverse());
const flat = (s) => { for (let i = 0; i < 4; i++) s = s.replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (m, k) => tokens[k] ?? m); return s; };
for (const [name, g, px] of [['desktop', DESKTOP, 1], ['phone', PHONE, 2.1]]) {
  const f = figure(data, g), m = linkMarkup(f.G, data.links.filter((l) => l.main));
  let s = f.svg.replace(/(<g class="floor" data-floor="(\d)">)/g, (x, a, n) => a + (m.floors[n] || '')).replace('<g class="rises">', '<g class="rises">' + m.rises)
    .replace(/<g class="(layer|node)" data-(?:l|f)="(\w+)"/g, (x, a, id) => `<g id="${a}-${id}" class="${a}"`);
  const rules = [...css.split('/* Phone:')[0].matchAll(/^(?:\.we (?:svg|text|\.|\[)[^{]*)\{[^}]*\}(?: \.we [^{]*\{[^}]*\})*/gm)].map((r) => r[0]).filter((r) => !/hit|hidden/.test(r)).join('\n');
  if (name === 'phone') s = s.replace(/<g class="names">.*?<\/g>/, ''); // like the phone overview: layer names only
  const [x, y, w, h] = f.box;
  fs.writeFileSync(path.join(out, `world-of-economics-${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" class="we" viewBox="${f.box.join(' ')}" width="${w}" height="${h}" role="img" aria-label="Five layers of economics with their research fields">
<style>${flat(rules).replace(/calc\((\d+)px \* var\(--px, 1\)\)|calc\((\d+)px \* [^)]*\)/g, (m2, a, b) => (a || b) * px + 'px').replace(/\.we /g, '')}</style>
<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>
${s.replace(/></g, '>\n<')}
</svg>`);
}
console.log('built', fs.readdirSync(out).join(', '));
