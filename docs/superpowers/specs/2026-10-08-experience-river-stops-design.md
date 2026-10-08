# /experience river: landmarks and stops — design

Date: 2026-10-08
Status: approved in brainstorming (route and mockup), awaiting written-spec review
Builds on: `docs/superpowers/specs/2026-10-08-experience-river-design.md` (the "base spec"). Everything in the base spec
still holds unless this document replaces it. Replaced: "The story: six stages", "Scene" (story objects and camera),
the record counts in "Mobile and performance", and the matching tests.
Mockup: `.superpowers/brainstorm/64543-1791447129/content/river-stops.html` (rough, git-ignored; the user said "looks right").

## Goal

Make the river journey richer: each of the six steps gets its own themed landmark on the river with its own 3D objects,
and the camera pauses at 2–3 stops inside each step, 13 stops in all. It stays one continuous world; scroll still drives
everything and scrolling back up still rewinds exactly.

## Decisions made in brainstorming

| Topic | Decision |
|---|---|
| What a "stop" is | Both: a themed landmark per step, and 2–3 camera stops with their own captions inside each step. |
| Approach | One continuous world (extend the current scene), not separate scenes per step. |
| Look | Unchanged: Dusk palette and background from the base spec. |

## The route: 6 steps, 13 stops

Progress `p` runs from 0 to 13 (was 0 to 6). Stop `k = floor(p)`, capped at 12, picks the caption.
Its step picks the active chip.

| Stop | Step | Caption heading | Caption body |
|---|---|---|---|
| 0 | 1 Create | Your history starts the moment a record is made. | Letters, ledgers, photos and drawings are made every day in your offices. |
| 1 | 1 Create | Year after year, it piles up. | Boxes fill, cabinets overflow, and nobody remembers what is where. |
| 2 | 2 Add | Add what you already have, in bulk. | Load whole boxes at once. No special setup, no re-typing. |
| 3 | 2 Add | Every item passes the scanner. | Each record is captured once, carefully, as a digital copy. |
| 4 | 2 Add | Each one becomes a safe digital copy. | The originals stay with you. Protected copies float on. |
| 5 | 3 Catalogue | Dates, people and places are picked up automatically. | Every record gets its tags without anyone filling in a form. |
| 6 | 3 Catalogue | Records sort themselves. | Papers, photos and drawings each find their own lane. |
| 7 | 4 Index | The river rises into your private cloud. | Everything lands in a space that belongs to your organisation. |
| 8 | 4 Index | Echo Spaces learns what each record means. | Related records gather together by meaning, not just by name. |
| 9 | 5 Ask | Anyone can ask in plain words. | “When did we first export to Russia?” |
| 10 | 5 Ask | The records that matter light up. | Echo Spaces finds them across decades and formats. |
| 11 | 6 Insight | Answers come back with their sources. | A short answer, built from your own records. |
| 12 | 6 Insight | Check the exact page it came from. | Every answer opens the page and line it was taken from. |

The caption kicker reads `<step number> · <step name> · <n> of <stops in step>`, e.g. "2 · Add · 2 of 3".
The answer card and its copy are unchanged from the base spec (labelled "Example answer").
It fades in from p = 11.3 to 11.63.

## The world

The river's centre line runs flat along z = 4.5 from x = −70 to x = 0. From there it rises in a curve to (8, 11.5, 2),
into the cloud. Landmarks stand on the far bank (z ≤ 0) so the camera, on the near side, sees them across the water.
The table gives approximate positions; exact values live in code.

| Landmark | Where | Objects |
|---|---|---|
| Records office | x ≈ −60 | A cut-away building with floor, back and side walls and a roof, so the camera can see in. Inside: three filing cabinets with drawer handles, three shelves, five coloured ledgers, three rolled drawings, a desk with a warm lamp (point light), a printer and six archive boxes. |
| Upload dock | x ≈ −42 | A wooden jetty on posts, a conveyor belt with rollers, five crates and a small boat on the river. The scanner gate stands at x ≈ −34. A vault cube at x ≈ −28 has a ring that glows at stop 4. |
| Sorting mill | x ≈ −14 | A mill house with a roof, and a water wheel that turns continuously. Three chutes feed three bins along the bank, labelled Papers, Photos and Drawings and coloured by record kind. |
| Data centre | the cloud, around (8, 13, 0) | The cloud spheres, a glowing translucent deck, and six server racks in a ring with blinking light strips. The three record clusters sit above the deck. |
| Question kiosk | x ≈ 27 | A round pavilion with four posts, a glowing roof, a terminal with a lit screen, a blue point light and the person. The question "When did we first export to Russia?" rises as a floating label during stop 9 and fades by 11.5. |
| Reading pavilion | x ≈ 41 | A round floor, three bookshelves of coloured books in an arc, a lectern and the open source ledger. The ledger's page texture reads "Estate ledger · 1958" and "page 42", and highlights the line "120 chests BOP, shipped for Moscow". It has a warm light. |

Each landmark has a floating name label: Records office, Upload dock, Sorting mill, Your private cloud, Question kiosk, Reading pavilion.

Background (stars, moon, hills, distant town, trees, fireflies, river specks) is kept from the base spec, with changes:
- the hills, town and stars are widened to cover the longer route;
- trees are kept clear of the landmark plots.

Things that move without scrolling:
- fireflies;
- river specks;
- the scanner laser;
- the mill wheel.

## Records

48 records at full quality and 24 at lite (was 72 / 36), of three kinds: paper, photo, drawing.

Each record has a resting pose at every stop boundary k = 0…13. Between two boundaries it eases from one pose to the
next, staggered by its own offset `t0`. The ease fraction is `ease(clamp((p − k) · 1.25 − t0))` with t0 in [0, 0.25).
That reaches 0 at the start of a stop and 1 at its end, so nothing jumps at a stop boundary.

| Boundary | Pose |
|---|---|
| 0 | A slot inside the office (on shelves, desk, cabinets). Scale grows from 0 during stop 0. |
| 1 | Same slot (fully visible). |
| 2 | A pile by the office door. |
| 3 | In rows on the conveyor belt. |
| 4 | On the water just past the scanner gate. |
| 5 | Queued on the river before the mill, with three small tag chips shown above each record (during p 5.2–8). |
| 6 | Sorted into three lanes by kind, after the mill. |
| 7 | Along the rising part of the river. |
| 8–11 | In the cluster for its kind in the cloud. |
| 12–13 | Matches: on the ledger at the lectern, shrinking to nothing by p ≈ 12.1. Others: stay in their cluster. |

Records glow once they have passed the scanner gate. Matches glow brighter during the Ask step, and link lines between
matches fade in from p = 10.2. The answer beam grows from the cloud to the lectern from p = 11.

## Camera

There are 14 camera stops: one for each of the 13 stops, plus a final resting stop. The rules are the same as in the base spec:
- the camera holds at a stop for the first 45% of it, then eases to the next;
- narrow screens pull back by `zoomFor(aspect)`;
- fog near and far, and the camera's far plane, scale with that pull-back.

The base far plane rises from 200 to 260, because the route is longer. Stop 12 is a close-up looking down at the ledger page.

## Page

- Step chips: the six chips stay. Activating one scrolls to the start of that step's first stop.
- Stop dots: 13 small dots under the chips show the current stop. They are decorative (`aria-hidden`).
- Captions: all 13 captions are in the DOM (h2), and only the current one is visible, as in the base spec.
- Scroll length: the story section is 1400vh tall (about one screen per stop).
- The sticky-header offsets from the base build stay: chips start below the 74px header. The dots sit just under the chips.

## Static fallback

The fallback rules are unchanged. `StaticStory` now shows six step cards. Each card keeps its existing illustration and
step name, with the step as `h2` ("1 · Create") and its 2–3 stops listed below as `h3` heading plus body.
The example answer card follows the cards, as before.

## Code shape

All files are in `landing/src/experience/river/`.

| File | Change |
|---|---|
| `story.js` | Replace `STAGES` / `STAGE_COUNT` / `stageAt` with:<br>• `STEPS` (6 names) and `STOPS` (13 × `{ step, heading, body }`)<br>• `STOP_COUNT = 13`, `stopAt(p)`, `stepAt(p)`, `firstStopOf(step)`, `kickerFor(stop)`<br>Landmark anchor positions become exported constants. `riverAt`, `CAMERA_STOPS` (14), `makeRecords`, `recordAt` and `effectsAt` are rewritten for the new route. `progressFrom` scales to 0–13. `zoomFor`, `clamp`, `lerp`, `ease` and `seeded` are kept. Still no three.js. |
| `landmarks.js` (new) | One builder per landmark, e.g. `buildOffice(THREE, label)`. Each returns `{ group, tick?(seconds), pose?(p) }`. Builders only make meshes; positions come from `story.js` constants. |
| `RiverScene.js` | Composes the background, the river, the six landmarks and the records. It calls each landmark's `pose(p)` and `tick(t)` and applies the record poses from `recordAt`. Fog and far-plane scaling are kept, with base far 260. |
| `fallback.js` | `QUALITY.full.records = 48`, `QUALITY.lite.records = 24`. Other values unchanged. |
| `StaticStory.jsx` | Six step cards with their stops, as described above. |
| `ExperiencePage.jsx`, `river.css` | 13 captions with the new kicker, stop dots, chips jumping to `firstStopOf(step)`, 1400vh story. |

Labels and the ledger page use canvas textures. Builders skip them when `document` is undefined, so `buildWorld` still
runs in Vitest's node environment.

## Testing

`story.test.js`:
- `STOPS` has 13 entries, each step has 2 or 3 stops, and every stop has a heading and body;
- `stopAt` and `stepAt` give the right results at 0, at each step's first stop, and at 13;
- `firstStopOf(1)` is 2;
- `kickerFor(3)` is "2 · Add · 2 of 3";
- `progressFrom` returns 0–13 and stays finite in the edge cases;
- `cameraAt` holds early in a stop and reaches the final stop at 13;
- the fog test from the base build covers all 14 camera stops at aspect 390/844;
- records don't jump at any boundary 1…12;
- a record's pose is a pure function of `p` (rewind);
- at p = 9 every record is in its cluster;
- at p = 12.5 every match is at the lectern and every other record is in its cluster.

`RiverScene.test.js`:
- `buildWorld` has 48 records at full and 24 at lite;
- it contains six named landmark groups;
- poses match `recordAt`;
- it runs without `document`.

`StaticStory.test.jsx`: six `h2` step headings and all 13 stop headings, in order.

`ExperiencePage.test.jsx`: all 13 stop headings render on the no-window path.

Manual: a browser pass at desktop and phone widths through all 13 stops, scrolling up and down, with no console errors.

## Out of scope

- Real 3D models or imported assets (glTF). Everything stays built from three.js primitives.
- Per-industry landmark variants.
- Sound, a light theme, real customer data.
