# Desktop scroll onboarding: design

Date: 2026-10-07 · Branch: `feat/desktop-scroll-onboarding` · Builds on: `2026-10-07-mobile-onboarding-journey-design.md` (merged in PR #17)

## Goal

First-time desktop visitors pick their industry at the top of the landing page, then scroll through a pinned, full-bleed version of the mobile pixel-swarm journey. The animation is driven by the scroll position (scrolling up rewinds it), and the story flows straight into the landing page, tailored to the industry they picked. Phones keep today's tap-through onboarding unchanged.

## Decisions (agreed)

| Topic | Decision |
|---|---|
| Who sees it | Non-phone visitors (not `(max-width: 767px) and (pointer: coarse)`), first visit only |
| Where | At the top of the landing page, above the nav: picker, then the story, then the (tailored) landing page |
| Choosing | Click a photo tile (6 industries + Other), then scroll |
| Layout | "Full-bleed": the pixel stage fills the width and stays pinned; one text card at a time fades in bottom-left |
| Engine | GSAP + ScrollTrigger pin and scrub the stage; a custom canvas renderer draws the particles at the scroll position |
| Content | Reuses the mobile journeys (`journeys.js`): copy, photos, scene backdrops, record pictures, icons |

Reference mockup: `.superpowers/brainstorm/*/content/desktop-layouts.html` (option B; local only, not committed).

## 1. Architecture and flow

### Who sees it

- `isPhone()` is false **and** the saved state is not `done` → render the desktop onboarding at the top of `App`.
- Same localStorage key and shape as mobile (`echo.onboarding`, `{ v: 1, domain, scene, status }`), so finishing on either counts in that browser. Desktop always saves `scene: 0` while in progress.
- The same overrides as mobile apply: `?onboarding=off`, `reset`, `always`, `normal`; deep links (`?request=…`, a non-scene hash such as `#request` or `#industries`) skip onboarding without saving anything.
- Blocked storage → no onboarding.

### Page structure

```
┌ Picker (100vh) ─ logo · "Which world are you from?" · 4×2 photo tiles · "Pick your world, then scroll ↓" · Skip to site
├ Story (pinned full-bleed stage, 5 viewport-heights of scroll)
│    scroll progress 0 ─────────────────────────────── 5
│    1 photo builds │ 2 decay │ 3 morph → record cards │ 4 morph → answer │ 5 morph → icon
│    text card bottom-left · progress bar top · "Skip to site" top-right
└ Landing page (existing App: nav, hero, sections), tailored to the picked industry
```

The landing page nav comes after the onboarding in the DOM, so it appears only once the visitor reaches the page. The picker and stage show a small Echo Spaces logo top-left.

### Picking

- Clicking an industry tile: save `{ domain, scene: 0, status: 'in-progress' }`, tailor the landing page below immediately (App holds the industry in live state), and smooth-scroll to the start of the story. The tile's rect seeds the first burst.
- Clicking **Other**: save `{ domain: null, status: 'done' }` and scroll to the landing page's hero (`#top`). The picker and story stay rendered for this visit, so nothing jumps; they are not rendered on the next visit.

### Finishing and returning

- Scrolling past the end of the story, or pressing "Skip to site", saves `status: 'done'` (keeping the domain).
- A visitor who left mid-story sees the picker again on return, with their industry tile highlighted. Scroll position is not restored.
- The existing "Not {industry}? Change" chip clears the saved state and reloads, which brings the picker back.

### Files

New, under `landing/src/onboarding/desktop/`:

| File | Purpose |
|---|---|
| `DesktopOnboarding.jsx` | Picker, pinned stage, text cards, progress bar, Skip, ScrollTrigger setup, reduced-motion fallback |
| `scrollSwarm.js` | Builds the nine particle layouts for a journey and stage size; draws the canvas at a scroll position; pure helpers exported for tests |
| `desktop.css` | Desktop onboarding styles, on the existing tokens |

Edited:

- `src/onboarding/state.js`: add `gateDesktop({ search, hash, phone, storage })` (same rules as `gate`, but for non-phones).
- `src/App.jsx`: lazy-load `DesktopOnboarding` above the nav when `gateDesktop` says so (wrapped in an error boundary that renders nothing on failure); hold the tailoring industry in state that the onboarding can set.
- `landing/package.json`: add `gsap` (^3.15, free "no charge" standard licence). It is imported only inside the desktop chunk.

## 2. The scroll story

### Scroll timeline

The story section is 5 viewport-heights of scroll after the pin starts. ScrollTrigger (`pin: true`, `scrub: true`) maps it to a progress value `p` from 0 to 5. Within each scene, motion happens over the first 75% of its scroll and holds for the last 25%, so the text can be read at rest.

Nine particle layouts are chained into eight segments:

| Layout | Content |
|---|---|
| L0 | Scattered below the stage (or inside the clicked tile's rect) |
| L1 | Main photo (`journey.photo`) |
| L2 | Decayed: the whole photo grey, about a third of pixels fallen below the stage |
| L3 | Scene-3 photo (`journey.scenePhotos[0]`) |
| L4 | Record cards: three card rects on the right, each rebuilt from its `recordPhotos[k]` |
| L5 | Scene-4 photo (`scenePhotos[1]`) |
| L6 | Answer card rect on the right |
| L7 | Scene-5 photo (`scenePhotos[2]`) |
| L8 | Industry icon on the right |

| Scene (p) | Segments | Text card |
|---|---|---|
| 1 (0–1) | L0 → L1 | Industry label · hero line · sub |
| 2 (1–2) | L1 → L2 | "What goes wrong" · risk title · risk body |
| 3 (2–3) | L2 → L3, then L3 → L4 | "Kept safe" · cards show name + "Checked today · N versions" |
| 4 (3–4) | L4 → L5, then L5 → L6 | "Ask it" · the question types out with scroll, then the cited answer (labelled "Example") |
| 5 (4–5) | L6 → L7, then L7 → L8 | "Made for {industry}" · "Keep scrolling to see Echo Spaces for {industry} ↓" |

Rules:

- Each particle's position is interpolated between the two layouts of its segment with a smooth ease; its colour switches halfway. The draw is a pure function of `p`, so fast scrolling, jumps and scrolling back up all land on the right frame.
- The sharp photo fades in only when the scroll rests on L1 (the main photo, in scene 1's hold); L3/L5/L7 are passed mid-scene in about 20px of scroll, so they stay as pixels (amended during implementation).
- Card, answer and icon positions are measured from DOM placeholders on the right half of the stage, so they never sit under the text card.

### Layout at 1440×900

- Text card: bottom-left, about 420px wide, 92% white background (4.5:1 contrast). One card at a time, crossfading with scroll.
- Record cards, answer card and icon: right half.
- Progress bar: across the top. "Skip to site": top right.

### Picker

- 4×2 grid of photo tiles: the six industries, plus Other spanning two cells. A slight lift on hover.
- Clicking a tile bursts its pixels into the stage as the page smooth-scrolls into the story.
- A gentle "Scroll ↓" hint. The story only starts after a tile is chosen; before that the story section is not rendered.

### Quality and performance

- Particle budget 20,000 (10,000 when `hardwareConcurrency <= 4` or `deviceMemory <= 2`); step from `stepFor(width, height, budget)`, about 8px at 1440×900.
- Positions and colours in typed arrays; at most one draw per animation frame; no drawing while the stage is off-screen.
- Photos load as their scene approaches.

## 3. Accessibility, fallbacks and testing

### Reduced motion

`prefers-reduced-motion: reduce`, Save-Data, 2G or no canvas: no pin, no scrub, no canvas, and GSAP is not loaded. The story renders as 5 stacked one-viewport sections, each with its scene photo and its text card in the final state (record cards with pictures, the full answer, the icon).

### Keyboard and screen readers

- Picker: `<fieldset>` with `<legend>`, real `<button>` tiles, visible focus. Enter or Space picks.
- Scrolling is native: Space, Page Down and arrow keys move through the story.
- Each scene's text is a `<section aria-labelledby>` in reading order; the canvas is `aria-hidden`.
- "Skip to site" is a real link to `#main`.

### Failures and edge cases

| Case | Behaviour |
|---|---|
| Desktop chunk or GSAP fails to load, or the onboarding throws | Error boundary renders nothing; the landing page shows normally |
| Storage blocked | No onboarding |
| A photo fails to load | That layout uses the industry's colour gradient (as mobile) |
| Window resize or zoom | ScrollTrigger refreshes; layouts are rebuilt for the new size (debounced) |
| Fast scroll, Home/End, scrollbar drag | Correct frame (draw is a function of `p`) |
| Phone-sized touch window | Mobile onboarding; the desktop chunk never loads |
| Back button | Normal page history; the story adds no history entries |

### Testing

- Vitest unit tests:
  - `gateDesktop` (desktop first visit, done, in progress, overrides, deep links, blocked storage).
  - Scroll mapping from `p` to segment and local progress, including the 75% motion and 25% hold.
  - Layout building: all nine layouts have the same particle count; card, answer and icon particles fall inside their rects.
  - The scene photo order.
- Manual checks in the browser pane:
  - 1440×900 and 1280×720: all six industries, Other, Skip, scrolling up to rewind, a resize mid-story, keyboard only.
  - Reduced-motion and failed-load fallbacks, forced temporarily.
  - 375×812: the mobile onboarding unchanged; no desktop chunk requested.
- Budgets: the desktop chunk (GSAP plus onboarding) loads only for first-time desktop visitors; the main bundle grows by under 1 KB gzipped.

## Out of scope

- Restoring the scroll position mid-story.
- Touch-specific gestures on tablets: tablets wider than 767px get this desktop version and scroll it by touch like any page.
- New photography or copy (reused from the mobile journeys).

## Amendment: who sees the onboarding (2026-10-07)

Replaces "first visit only" and resuming mid-journey, on phones and desktop alike:

- Visitors who pick **Other** are remembered in that browser (`{ domain: null, status: 'done' }`). Every later load shows the original landing page with no onboarding, plus a small "Choose your industry" link in the hero that forgets the choice and reloads into the picker.
- **Everyone else** gets the onboarding on every load, starting at the picker: first-time visitors, people who finished or skipped an industry journey, and people who left mid-way. Resuming on the same scene is removed.
- Unchanged: the landing page is tailored to the last industry journey; deep links (`?request=…`, a non-scene hash) skip the onboarding; the `?onboarding=` QA flags still work. "Skip to site" no longer adds `#main` to the address bar, so it doesn't count as a deep link on the next load.
