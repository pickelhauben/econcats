# The World of Economics: guide

A learning module at `/learn/world-of-economics`. Visitors move up and down between five scales of economic questions, and across the research fields on each one. It is a draft: the page is `noindex` until it is approved.

## Files

| File | What it holds |
|---|---|
| `src/world/world.json` | All text: layers, fields, questions, links, toolkits, the JEL index and the five-step example. Edit this to change content. |
| `src/world/figure.js` | Draws the figure in code. No images. The browser and the build share it. |
| `src/world/app.js` | Selection, keyboard, swipe and the side panel. |
| `src/world/world.css` | Styles. Uses the site's tokens and adds ivory and copper. |
| `src/world/glass.css`, `src/world/glass.js` | The dark scene and the glass caption on the overview, in the site's glass style (`src/glass/glass.js`). |
| `src/world/page.html`, `shell.html` | The page around the figure, shared by the site and the standalone copy. |
| `src/pages/learn/world-of-economics.astro` | The page on the site. |
| `scripts/build-world.mjs` | Makes a single-file HTML copy and two editable SVGs: `node scripts/build-world.mjs <out folder> [font folder]`. |

The entry point is the Learn page (`/learn`, modules in `src/data/learning.json`), which is in the menu. The old address under `/projects` redirects. No dependencies were added, nothing is stored, and there is no backend.

## Changing content

- **A field's text:** edit it under `fields`. `jel` is its JEL code. `spans` lists the other layers it reaches, each with a question and what it looks like there; every entry becomes a clickable copy of the field on that layer. `mech` and `care` are the cross-scale example and its caution. `subs` lists topics inside the field, which the search also finds.
- **A link:** add a line to `links` with `a`, `b`, `type` and `note`. Links marked `main` also show in the overview, so keep those to two per layer.
- **A new field:** add it to `fields` and to one layer, then add a small drawing with the same id to `GLYPH` in `figure.js`. A layer holds three to five fields.
- **Addresses:** `#labor` opens a field, `#labor/2` the same field on layer 2, `#layer-3` a layer and `#find` the index. The browser's Back button works.
- Links on the same layer should join neighbors, so lines stay short.

## Lines, outlines and arrows

Color, dash and end shape always change together, so color is never the only signal.

| Mark | Meaning | Look |
|---|---|---|
| `mech` | Shared mechanism: both fields study the same process between people or organizations | Solid copper, diamonds |
| `rule` | Policy or institutional channel | Dashed green, squares |
| `idea` | Shared research question | Dotted cyan, round ends |
| Copper outline | The open field again, on another layer | Ring and copper name |
| Arrow | One person or organization gives something to another | Thin dark arrow |

Links between fields look the same at both ends, because fields do not send each other anything. Arrows appear only between named people or organizations: on each plate (`AGENTS` in `figure.js`, named in each layer's `agents`) and in each field's `scene` in the side panel. Write each link note so it says who does what. A link is not a causal claim.

## Where the categories come from

- JEL letters, the listed subcodes and the AEA description of economics come from reference notes that G1 checked on December 22, 2026 against https://www.aeaweb.org/econlit/jelCodes.php?view=jel and https://www.aeaweb.org/resources/students/what-is-economics.
- The builder of this module did not open those pages. Wording is paraphrased.
- That check did not cover the definitions, questions, links or cautions, which were written for this module.
- Only subcodes in those notes are shown. A topic without one (such as demography or housing) carries its top-level letter.

## Before launch

1. Have an economics faculty member or advisor check the definitions, questions, link notes and "Be careful" notes.
2. Compare the figure with "How a society takes shape" (societal-structure-model, pull request 21), which the build session could not open.
3. Test in Safari and Firefox and on a real phone.
4. Add related courses only if someone supplies a verified list. None are shown now.
5. Remove `noindex` from the page.
