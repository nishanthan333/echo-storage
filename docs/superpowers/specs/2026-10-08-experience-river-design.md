# /experience rebuild: the river of data — design

Date: 2026-10-08
Status: approved in brainstorming, awaiting written-spec review
Mockup: `.superpowers/brainstorm/64543-1791447129/content/river.html` (rough, git-ignored; the look the user approved, Dusk)

## Goal

Let a potential customer *imagine* their organisation's records moving into the cloud and coming back as knowledge.
The page tells one story, in the user's words: from owning archives at the point of creation, an organisation's
history and knowledge are carried through; files are added easily into an auto-catalogued system; Echo Spaces builds
an indexed (vector) store from them; and members of the organisation get valuable insights back.

Success: a visitor scrolls once from top to bottom and can say, in plain words, "our files go in, get sorted and
understood, and anyone on the team can ask questions and get answers with sources."

## Decisions made in brainstorming

| Topic | Decision |
|---|---|
| Where | Rebuild `/experience` in place. The current tower page (`ArchiveBuilding3D.jsx`, its `FLOORS` copy) is replaced. |
| Metaphor | A river of data: records float from the organisation's building, down a river, into a cloud, and back out as answers. |
| Interaction | Native page scroll drives the story. No scroll hijacking. |
| Technology | three.js 3D (the user's choice over an SVG + GSAP version). three.js is already a dependency. |
| Look | Dusk: night sky, dark ground, glowing blue records and river. No light theme. |
| `/models` | Removed: the page, its building generators and the "Compare 3D Models" link. |

## The story: six stages

Progress `p` runs from 0 to 6 across a tall scroll section (about 700vh) with a sticky full-screen stage.
Stage `k = floor(p)` (capped at 5) picks the caption and step chip. Everything on screen is a pure function of `p`,
so scrolling back up rewinds exactly.

| # | Chip | Caption heading | Caption body | What happens in 3D |
|---|---|---|---|---|
| 1 | Create | Your history starts the moment a record is made. | Papers, photos, drawings and emails pile up across the organisation, year after year. | Records appear in the windows of the organisation's building on the left bank and step out to the river. |
| 2 | Add | Add what you already have. | Bulk upload, no special setup. Every item passes a scanner and becomes a safe digital copy. | Records float downstream as a strung-out stream and pass a glowing scanner gate; after the gate they glow. |
| 3 | Catalogue | Everything gets catalogued for you. | Dates, people and places are picked up automatically, and records sort themselves. | The stream splits into three lanes by kind (paper, photo, drawing). |
| 4 | Index | Echo Spaces learns what each record means. | In your cloud, related records gather together by meaning, not just by name. | The river rises into a translucent cloud; records settle into three clusters. |
| 5 | Ask | Anyone can ask a question in plain words. | "When did we first export to Russia?" The records that matter light up. | A person stands on the right bank; matching records brighten and link with lines. |
| 6 | Insight | Answers come back with their sources. | Every answer links to the exact pages it came from, so your team can trust it. | A beam runs from the cloud to the person; matching records stream down it; the answer card fades in. |

The answer card is labelled **Example** and reads: "The first recorded shipment left Colombo in March 1958: 120 chests
for a buyer in Moscow." with the source line "Estate ledger, 1958 · page 42 — “120 chests BOP, shipped for Moscow”".

Above the story: a short intro ("Your archive's journey" plus one line and "Scroll"). Below it: "See it with your own
archive." and the existing demo-request call to action (`/?request=demo#request`, the same target `SiteHeader` uses).

## Scene

Colours are Echo's blue accent on a dusk palette: background and fog `#0b1220`, ground `#111a2e`, river `#1d4ed8`
(semi-transparent), building `#1e293b`, cloud `#334155` at low opacity, records white / amber `#f59e0b` / green `#22c55e`
by kind, glow and links `#2563eb`/`#60a5fa`.

Story objects (as in the mockup): the building with lit windows, the river ribbon along a curve that runs right and
rises into the cloud, the scanner gate, the cloud of soft spheres, the three record clusters inside it, the person,
the link lines and the answer beam. Records are thin boxes, about 72 on desktop.

Background objects (approved in the Dusk mockup):
- about 900 stars and a moon with a halo, both unaffected by fog;
- low-poly hills on the horizon fading into the fog;
- a distant town of about 40 instanced buildings with warm lit windows (points);
- instanced trees along both banks, kept thin near the camera and clear of the building plot;
- fireflies drifting over the banks;
- pale specks flowing along the river into the cloud.

Fireflies, river specks and the gate's laser keep moving while the visitor is not scrolling. Everything else moves only with `p`.

Camera: one stop per stage (position and look-at). The camera holds at a stop for the first ~45% of a stage and eases
to the next stop over the rest. On narrow screens it pulls back by `max(1, 1.6 / aspect)`.

## Page structure and units

All under `landing/src/experience/`:

| File | Responsibility |
|---|---|
| `ExperiencePage.jsx` (rewritten) | Page layout: chrome, intro, story section with sticky stage, captions, step chips, answer card, outro. Chooses 3D or the static fallback. |
| `river/story.js` | Pure data and maths, no three.js: `STAGES` (copy above), `stageAt(p)`, `cameraAt(p)`, `recordAt(record, p)`, `progressFrom(rect, viewportHeight)`, seeded random. |
| `river/RiverScene.js` | Builds the three.js scene (story objects + background), `render(p)`, ambient `tick(time)`, `resize()`, `dispose()` (uses `disposeScene`). Takes a quality level. |
| `river/RiverCanvas.jsx` | React wrapper: creates `RiverScene` in an effect, listens to scroll (rAF-throttled) and resize, pauses when hidden or off screen, disposes on unmount. Calls `onFail` if WebGL can't start. |
| `river/StaticStory.jsx` | The fallback: six stage cards, each with a small inline SVG illustration in the dusk palette and the same caption. |
| `river/river.css` | Styles for the page (replaces `experience.css`). |

Removed: `ArchiveBuilding3D.jsx`, `experience.css`, the old `experience.test.js` (replaced),
`models/` (whole folder), `landing/models/index.html`, `landing/src/models.jsx`, the `models` entry and `models` in the
clean-URL regex in `vite.config.js`, and the "Compare 3D Models" link. `disposeScene.js` stays and is used by `RiverScene`.

Kept: `landing/experience/index.html`, `landing/src/experience.jsx`, the "Experience" link in `SiteChrome.jsx`.
Added: `/experience` to `landing/public/sitemap.xml`.

## Accessibility

- Native scrolling; no wheel, touch or key interception.
- Captions are real DOM text with headings in reading order (the page has one `h1`; stage headings are `h2`).
  All six captions are in the DOM; the inactive ones are visually hidden but still read in order.
- The canvas is `aria-hidden="true"`; the story is complete without it.
- The step chips are buttons; activating one scrolls to the start of that stage (smooth unless reduced motion).
- Caption and answer cards are light on dark with body text at AA contrast or better (≥ 4.5:1).
- Visible focus rings on chips and links.

## Fallback

The static story (`StaticStory`) is shown instead of the 3D scene when any of these is true:
- `motionOK(window)` from `onboarding/PixelSwarm.js` is false (reduced motion, Save-Data, 2G, no canvas);
- WebGL fails to start (`RiverCanvas` calls `onFail`).

three.js is loaded with a dynamic `import()` inside `RiverCanvas`, so fallback visitors never download it.

## Mobile and performance

Quality levels, picked once on load:
- **full** (not a phone): 72 records, all background objects, pixel ratio capped at 2.
- **lite** (`isPhone()` from `onboarding/state.js`, or `hardwareConcurrency <= 4`): 36 records, half the stars and
  trees, no fireflies, pixel ratio capped at 1.5.

On phones the caption is a bottom card limited to about 35% of the screen height; the step chips shrink to numbers.

The render loop pauses when `document.hidden` or when the story section is off screen (IntersectionObserver).
Scroll renders are throttled to one per animation frame. On unmount the scene's GPU memory is released.

## Testing

Vitest, in `river/story.test.js`:
- `stageAt` returns 0 at the top, 5 at the end, and the right stage at each boundary.
- `cameraAt` holds at a stop early in a stage and reaches the next stop at the stage end.
- `recordAt` is a pure function of `p`: the same `p` gives the same position after visiting other values (rewind).
- Records end stage 4 at their cluster position; only matching records move in stage 6.
- `progressFrom` clamps to 0–6.

In `river/fallback.test.js`, testing the choice function `ExperiencePage` uses (`useStatic(win)`):
- `useStatic` is true when `motionOK` is false, and false otherwise.
- `STAGES` has six entries, each with a chip, heading and body.

Manual: browser check at phone, tablet and desktop widths; no console errors; scroll down and back up.

## Out of scope

- Per-industry versions of the river (the onboarding already tailors by industry).
- Sound, a light theme, real customer data.
- Changes to the landing page or the onboarding.
