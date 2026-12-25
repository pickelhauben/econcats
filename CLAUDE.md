# EconCats — Economics Student Association website

Website for the Economics Student Association (ESA, "EconCats") at the University of Arizona.
ESA was formed by three organizations: EES ([EES FULL NAME]), WEC ([WEC FULL NAME]) and ODE (Omicron Delta Epsilon, ΟΔΕ).
The logo reads "Arizona · EES · WEC · ΟΔΕ · Est. 2026 · Economics Student Association".
Domain: econcats.com (registered at GoDaddy, DNS pointed to Vercel). Use "ESA" for the official name and "EconCats" as the site's voice and identity.

## Voice
- ESA welcomes undergraduates, graduate students and faculty. Show this through who we describe at events, never with phrases like "we represent all undergraduates" or "open to everyone". Keep the tone confident and specific.
- ESA's roots go back further than our records. Never give a founding year for economics student organizations at Arizona; use "for decades" or "generations of economics students" instead. Use specific dates only for verified milestones.

## Verified dates and facts
- WEC (Women in Economics Club) founded fall 2018 by economics lecturer Erin Yetter.
- ODE Arizona Beta reactivated 2026.
- EES constitution: November 13, 2024.
- Eller Experience Award, won as the Eller Economics Society.
- Omicron Delta Epsilon founded 1915. Arizona Beta eligibility: 3.0 GPA; 12 economics credits, waived after one year of active ESA membership. Applications each semester.

## Links (all in `src/data/site.json`)
- ESA Instagram @econcats: https://www.instagram.com/econcats/
- WEC Instagram @ua_wec: https://www.instagram.com/ua_wec/
- ESA LinkedIn: https://www.linkedin.com/company/106468095
- ODE International: https://www.omicrondeltaepsilon.org/
External links open in a new tab. Social links use `SocialLink.astro` (icon + visible handle).
Meeting day/time/place, dues, duesPaymentUrl (Square), weeklyEmailUrl (CampusGroups signup), and alumniFormUrl also live in `site.json`; pages and the footer read them from there.
No contact forms that submit anywhere: links and copy buttons (`CopyEmail.astro`) only.

## Facts to confirm before launch
Shown on the site in [brackets] until confirmed:
1. ODE "first time since 2007". (Member count removed from the home page for now: 19 admitted, 11 in the first inducted class.)
2. Permission from any alumni, supporters or members named on the site.
Do not mention EpicHire anywhere on the site.

## Stack
- Astro, static output, deployed on Vercel (project "econcats", team pathwise7). Every pushed branch gets a preview at `econcats-git-<branch>-pathwise7.vercel.app` (behind Vercel login). **Merging to `main` publishes live.**
- No UI framework. Plain `.astro` components, one global stylesheet, a small amount of vanilla JS.
- `draft/` holds the first static HTML mock-up. It's a reference for porting the hero and pillars, not part of the build.

## Commands
- `npm run dev`: dev server at http://localhost:4321
- `npm run build`: builds to `dist/`
- `npm run preview`: serves the built site

## How work is done here
- One branch per change; open a draft PR and give Lawrence the preview link. **Lawrence approves every merge**: never merge to `main` yourself.
- **Self-review, one review per merge:** run `/code-review` on your own PR and check bugs, security, secrets in the diff, and that it matches what Lawrence asked. Fix what you find and say in the PR that it was self-reviewed. An outside review happens only when Lawrence asks for one on that PR.
- **Checks:** there is no test suite. While working, check the pages you touched with `npm run dev` at 375px. Before asking for the merge, run `npm run build` once on the finished branch and say in the PR that it passed.
- Small, named commits. No secrets in the repo; keys live in Vercel environment variables.
- **When you finish a session, and after every merge, run the `agent-report` skill** (`.claude/skills/agent-report/SKILL.md`; other models follow the same file). It updates the Notion report "econcats.com · Design and Build Report" and posts a row to Agent Handoffs.

## Brand tokens (from the ESA logo)
| Token | Hex | Use |
|---|---|---|
| `--esa-green` | #375D52 | Main ring, primary brand color |
| `--deep` | #1C3430 | Dark backgrounds, wordmark/text on light |
| `--mint` | #8DC4A0 | Wordmark/accents on dark |
| `--cyan` | #2AACCC | Second ring, WEC color (`--wec`) |
| `--navy` | #1A3A6A | Third ring, ODE color (`--ode`) |
| `--white` | #FFFFFF | Light background |

Glass style (Dec 2026, Lawrence's choice): the menu pages open with one glass caption over the photo of our pins (`src/assets/photos/home/pins.jpg`, blurred in the file itself; the UA block A pin in it is fine only because it is a blurred background, Lawrence's call). Learn keeps the coloured plates, because they are the map's layers (`src/components/GlassScene.astro`, `plates` shows them and shifts the colours; styles `.scene`/`.glass` in `global.css`, drawing and lens in `src/glass/glass.js`). Home uses it over the hero photo and for the closing call to action; The World of Economics through `src/world/glass.js` and `glass.css`. Short text only on glass, one caption per scene, never body text. On glass use `--pale` and `--mint-lit`, not `--mint`. Research articles, lessons, heritage, `/links` and `/workplace` stay plain for reading.

Fonts: Fraunces (display serif), Inter (body). Style: clean, editorial, art-portfolio feel with lots of white space.
Logo: `public/logo.png` (540×540, merged from the Canva PDF), used through `src/components/Logo.astro`.
Its center is transparent, so it always sits on a white disc. Ask for an SVG export from Canva for sharper large sizes.
Favicon (`public/favicon.png`), Apple touch icon and `og-image.png` use this logo; the old three-ring placeholder mark is retired.
Heritage logos in `public/logos/`: `ees.png` (Eller Economics Society), `wec.jpg` (Women in Economics Club) and `ode.png` (ODE key emblem, low-res source; swap in an official high-res file from ODE International when available), shown on the Home and About org cards.

## Site map
Menu: Home · About · Events · Research · Learn · Projects · Alumni · Join. Merged pages are built from section components in
`src/components/sections/` (each takes `intro={false}` to drop its own heading block when it opens a page).
Old URLs redirect in `vercel.json` (/work, /leadership, /activities, /calendar, /featured); old `/work#research…` anchors forward to /research and `#ode` to /about#ode, from a small script on the Projects page.

| Page | Route | Content |
|---|---|---|
| Home | `/` | Hero, key figures, the three organizations, heritage band, upcoming events, latest projects, "Join us" call to action |
| About | `/about` | Mission and the three pillars (Connect, Grow, Access, with example activities; the only place they are written out), the merger story, heritage (`#heritage`, `#ees`, `#wec`, `#ode`: the only full write-up of the ODE Arizona Beta chapter, with eligibility and applications), timeline, then Leadership (`LeadershipSection`): `#leadership`, board, member wall (`#members`, opt-in dues payers for the current semester), `#advisors`, "Lead with us" |
| Events | `/events` | ESA's own events (`ActivitiesSection`): coming up, weekly rhythm, speakers, highlights, past events and gallery; then the Arizona econ calendar (`CalendarSection`, `#arizona`): every econ event in Arizona. UA/ASU feeds pulled daily by `.github/workflows/az-events.yml` (`scripts/fetch-az-events.mjs` → `src/data/az-events.auto.json`, never edit by hand); hand-added events from the sheet's `az_events` tab, fallback `src/data/az-calendar.json` |
| Research | `/research` | Its own menu tab (`src/pages/research/index.astro` + `ResearchSection`): the "A model is a map" statement (`#lens`, written into the page, Lawrence's wording; edit only with his say), then finished research only (featured papers, `#models` with Behavioral Revelation, `#member-research`, `#submit`), data `src/data/research.json`; an item shows only with `"published": true`, and empty sections hide themselves. The model and project pages below sit under this route |
| Learn | `/learn` | Learning modules from `src/data/learning.json` (`learningModules()`): the first leads the page (The World of Economics), then Economics basics (finished lessons, then ways into the map). Led by the VP of Academia & Mentorship |
| Projects | `/projects` (old `/work` redirects) | `ProjectsSection`: each project once, in three groups set from the row itself: Explore and use (link to another site), Take part, Coming next (Planned). Pillars appear as labels only, no filter |
| The World of Economics (draft, `noindex`) | `/learn/world-of-economics` (old `/projects/world-of-economics` redirects) | Interactive learning module: five layers of economic questions, 23 fields that can each be opened at several scales, five toolkits and a searchable JEL index. Text and links in `src/world/world.json`, drawing in `src/world/figure.js`; guide in `docs/world-of-economics.md`. Leads the Learn page |
| Economics basics lessons (`noindex`) | `/learn/basics/<lesson>` | Short interactive lessons in one format: a question, a diagram with a slider and changes to try, the idea, words to know, a common mistake, cautions, three practice questions. Ready: tradeoffs, one-more, supply-and-demand, elasticity, pollution, trade, measuring, downturns (all eight planned). One page builds them all (`src/pages/learn/basics/[lesson].astro`); words in `src/lessons/lessons.json`, each lesson's numbers and pictures in its own file in `src/lessons/`, order in `src/data/learning.json`. Example numbers are made up and labelled so. Nothing stored |
| Behavioral Revelation | `/research/behavioral-revelation`, `/societies`, `/decisions` | Lawrence Zhang's own research program, organized by question; ESA hosts it. Words in `src/data/behavioral-revelation.json`; a question with `"published": false` (education) is named but gets no page. On `/research` it fills `#models`, which also keeps the old `#societal-structure-model` and `#light-the-far-side` anchors. Models by other members show in `#member-models` |
| The Societal Structure Model | `/research/societal-structure-model` (old `/research/speed-and-the-floor` redirects) | Lawrence Zhang's model in six pages sharing a tab bar (`src/components/model/ModelShell.astro`), latest model first: The latest model (`index.astro`, December 2026 update at his request: the frozen Phase 1 minimum model, six terms and odds, the one held-out test 2015-2024 with a calibration chart built at build time from numbers in the frontmatter (copied from `frozen/stageR_results.txt` in pickelhauben/societal-structure-model; never change them without a new frozen run), where it fails, the new approach, how far to trust it; marked In progress), Who is in the system (`/society`: the Blut und Wille "Society as Settlement" framework, marked In progress: pyramid, definitions, the six-layer figure "How a society takes shape" (`#shape`, images `src/assets/research/society-takes-shape*.png`, drawn in `concept-art/v2/` of pickelhauben/societal-structure-model; illustrative, approved by Lawrence Dec 2026), what is an order vs what an order builds (`#not-orders`) and scale axis, eight orders with instinct seeds, 36 treaties, captured functions and shadow organizations, gates, alignment; data and clicks in `public/research/societal-structure-model/society.js`), The simulation (v5.1) (`/v5`: the former latest page, marked Superseded: USSR insider/outsider belief chart, findings, six societies as event timelines, 1 of 5 on unseen cases, sensitivity, related work), How v5 works (`/how-it-works`: v5.1 definitions and terms, the eight orders' seed/reach/fragility, one simulated year, renegotiation/revolution/collapse, v4 with its six-society table, what is judgment), The first model (v3) (`/v3`), Try v3 (`/try`: the live v3 simulator). Pages in `src/pages/research/societal-structure-model/`; old `#try`/`#read`/`#terms`/`#factors`/`#weights` anchors and the old v5 section anchors (`#findings`, `#cases`, `#how`, `#tested`, `#related`) forward from the index; its scripts and video sit in `public/research/societal-structure-model/` |
| Light the Far Side | `/research/light-the-far-side` | Lawrence Zhang's ongoing research on revealed preference in games: question, plan, limitations, references, and a four-round GARP choice demo (inline script, nothing stored). Listed in `research.json` models with stage "In progress" |
| Heat Resilience | `/research/heat-resilience` | Member project by Zoie Staats (Economics) and Jackson Peterson (Political Science), Mo's Scholars Program: problem, three-step approach, Yuma and Bisbee findings, Bisbee mobile-home map (`src/assets/research/heat-bisbee-mobile-homes.jpg`), Bisbee policy levers, legal frame, limits and next steps. Written up from their final presentation; listed in `research.json` members |
| CuBe | `/research/cube` | Lawrence Zhang and team eCUnomists' mining-logistics project. Listed under Member projects (moved from Models and theorems, Dec 2026) |
| Alumni | `/alumni` | Spotlights, ways to get involved, supporters wall, Get featured (`FeaturedSection`, `#featured`: the four ways onto the site, data `src/data/featured.json`), reconnect |
| Join / Contact | `/join` | Meetings, dues, email, Instagram |
| Board workplace | `/workplace` | Private board page: tasks, decisions, meetings, member counts, budget, event reports. Ships no data; board members sign in with Google and the browser reads the sheets with their own access (sharing in Drive decides who sees what). Config `src/data/workplace.json`, client ID `googleClientId` in `site.json`, setup in `docs/workplace-setup.md`. Not in the menu; `noindex` |
| Links | `/links` | Link-in-bio for Instagram: pay dues (Square), weekly email, next event, socials. No header/footer (`Layout bare`) |

## Rules
- Mobile-first: write base styles for phones, add `min-width` media queries for larger screens.
- Content comes from data, never hard-coded into pages. Pages read it only through `src/lib/content.ts`.
  Eight collections (events, projects, board, advisors, alumni, supporters, achievements, members) load from the
  "ESA Website Content" Google Sheet at build time (CSV URLs in `src/data/sources.json`, loader `src/lib/sheet.ts`),
  falling back to `src/data/*.json`. Board-member guide: `docs/updating-the-site.md`.
  Exception: Home hero/pillars and About are mostly static and may be written into the page.
- No University of Arizona logos or trademarks (no Wilbur/Wildcat marks, no block A) in the site's own design. UA logos that happen to be in the background of a photo (e.g. an Eller step-and-repeat behind a headshot) are fine.
- Never invent facts: names, dates, quotes, numbers, links. Unknown values go in `[SQUARE BRACKETS]`.
- Only publish photos, names and quotes of people who have agreed, especially alumni and supporters.
- Research: publish finished work only. Drafts and papers in revision stay in `research.json` with `"published": false` until their author says they are done.
  Exception: an author may list an ongoing project on purpose; it shows with stage "In progress" and its page says plainly that it is unfinished (e.g. Light the Far Side).
- Keyboard focus must stay visible; check every page at phone width (375px).
- One build step per session: check in the browser, commit, then move on.

## Build prompts
The step-by-step prompts for the remaining pages live in `docs/build-prompts.md`. Run one per session, in order.

## Build order
0. Setup ✅ · 1. Foundation (layout, nav, empty pages) · 2. Home and About · 3. Data-driven pages with sample JSON ·
4. Google Sheet as CSV at build time (daily rebuild removed; redeploy on Vercel to pick up sheet edits) · 5. Photos with Astro `<Image>` · 6. Polish (favicon, meta, 404) ·
7. Launch on Vercel with the club account · 8. Handover guide.
