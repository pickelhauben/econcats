# The World of Economics: guide

A learning module at `/projects/world-of-economics`. Visitors move up and down between five scales of economic questions, and across the research fields on each one. It is a draft: the page is `noindex` until it is approved.

## Files

| File | What it holds |
|---|---|
| `src/world/world.json` | All text: layers, fields, questions, links, methods and the four-step example. Edit this to change content. |
| `src/world/figure.js` | Draws the figure in code. No images. The browser and the build share it. |
| `src/world/app.js` | Selection, keyboard, swipe and the side panel. |
| `src/world/world.css` | Styles. Uses the site's tokens and adds ivory and copper. |
| `src/world/page.html`, `shell.html` | The page around the figure, shared by the site and the standalone copy. |
| `src/pages/projects/world-of-economics.astro` | The page on the site. |
| `scripts/build-world.mjs` | Makes a single-file HTML copy and two editable SVGs: `node scripts/build-world.mjs <out folder> [font folder]`. |

The entry point is a short section at the bottom of `src/pages/projects.astro`. Nothing was added to the menu or the home page. No dependencies were added, nothing is stored, and there is no backend.

## Changing content

- **A field's text:** edit it under `fields`. `jel` is the top-level JEL letter. `spans` lists the other layers it reaches, with one question for each.
- **A link:** add a line to `links` with `a`, `b`, `type` and `note`. Links marked `main` also show in the overview, so keep those to two per layer.
- **A new field:** add it to `fields` and to one layer, then add a small drawing with the same id to `GLYPH` in `figure.js`. A layer holds three or four fields.
- Links on the same layer should join neighbors, so lines stay short.

## The three kinds of link

Color, dash and end shape always change together, so color is never the only signal.

| Type | Meaning | Look |
|---|---|---|
| `flow` | People, money, goods or skills move | Solid copper, arrow |
| `rule` | One sets terms the other works under | Dashed green, square |
| `idea` | Both study the same puzzle | Dotted cyan, round ends |

A link says that two questions connect. It is not a causal claim.

## Before launch

1. Have an economics faculty member or advisor check the definitions, questions and link notes. They were written for this module and are not quoted from a source.
2. Open both AEA pages and check the JEL category names. The build session could not open aeaweb.org, so the names come from search results.
3. Compare the figure with "How a society takes shape" (societal-structure-model, pull request 21), which that session could not open.
4. Test in Safari and Firefox and on a real phone.
5. Remove `noindex` from the page.
