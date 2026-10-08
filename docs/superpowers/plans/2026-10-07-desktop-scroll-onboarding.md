# Desktop Scroll Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** First-time desktop visitors pick their industry at the top of the landing page, then scroll through a pinned, full-bleed pixel-swarm story that rewinds with scroll and flows into the tailored landing page.

**Architecture:** `App.jsx` lazy-loads `onboarding/desktop/DesktopOnboarding.jsx` above the nav when `gateDesktop()` says so. The picker is plain React; after a pick, `ScrollStory.jsx` (lazy, imports GSAP) pins a full-screen stage with ScrollTrigger and maps scroll to a progress value `p` from 0 to 5. `scrollSwarm.js` builds nine particle layouts per industry and draws the canvas as a pure function of `p`. Reduced-motion visitors get `StaticStory` instead and never load GSAP. Content and photos come from the mobile `journeys.js`; landscape originals come from `widePhotos.js`.

**Tech Stack:** Vite 8, React 19, `@phosphor-icons/react`, GSAP 3.15 + ScrollTrigger (new), Canvas 2D, plain CSS, Vitest.

**Spec:** `docs/superpowers/specs/2026-10-07-desktop-scroll-onboarding-design.md`

All paths are relative to `landing/` unless they start with `docs/`. Run commands from `landing/`.

## Global Constraints

- Desktop onboarding shows only when `isPhone()` is false and the saved state is not `done`. Phones keep today's mobile onboarding, unchanged.
- Same localStorage key and shape as mobile: `echo.onboarding`, `{ v: 1, domain, scene, status }`. Desktop saves `scene: 0` while in progress.
- `?onboarding=off`, `reset`, `always`, `normal` and deep links (`?request=…`, a non-scene hash) behave on desktop exactly as on mobile.
- Blocked storage, a failed chunk or GSAP load, or a crash in the onboarding → the landing page shows normally.
- GSAP is imported only inside `ScrollStory.jsx`. Reduced-motion, Save-Data, 2G and no-canvas visitors never download it.
- One pinned section on the page. Scrolling stays native: no wheel/touch interception, no `preventDefault` on scroll.
- Particle budget on desktop: 20,000, or 10,000 when `hardwareConcurrency <= 4` or `deviceMemory <= 2`.
- Text cards have a 92% white background (4.5:1 contrast). Buttons and links are at least 44px tall.
- Copy and photos are reused from `journeys.js` and existing images. No new copy beyond what the spec lists.
- Main bundle grows by under 1 KB gzipped.
- Commit messages: one plain sentence in sentence case, blank line, then `Co-Authored-By: <the model that wrote it> <noreply@anthropic.com>`.
- The working tree has the user's own uncommitted edits in `src/App.jsx` and `src/content.js`. Never stage them. `git add -p` is not available to agents: stage `App.jsx` by writing `HEAD`'s version plus only your edits to a scratch file and running `git update-index --cacheinfo 100644,$(git hash-object -w FILE),landing/src/App.jsx`, then check `git diff --cached`.

## Review Focus

1. **Re-picking or leaving after GSAP has pinned the stage** → no React `removeChild` crash. GSAP's pin wrapper must sit inside a wrapper React owns, and cleanup runs in a layout effect. (Task 5, step "Manual check: re-pick and unmount".)
2. **Resizing or zooming mid-story** → the pin length and layouts rebuild for the new size, with no stretched canvas and no stuck frame. (Task 5, step "Manual check: resize".)
3. **Jumping with Home/End or dragging the scrollbar from mid-story** → the frame matches the scroll position, both ways. (Task 3 unit tests clamp `segmentAt`; Task 5 manual check.)
4. **Skip or Other, then scrolling back up into the story** → the story still scrubs, and the saved state stays `done`. (Task 5 manual check.)
5. **A short laptop screen (1280×720)** → the text card, right-side cards, answer and icon don't overlap or clip. (Task 6, step "Manual check: small screens".)

---

## File map

| File | Responsibility | Task |
|---|---|---|
| `src/onboarding/state.js` (+ test) | `gateDesktop`, `pendingDomain` | 1 |
| `src/onboarding/desktop/widePhotos.js` (+ test) | landscape original photos per industry and scene | 2 |
| `src/onboarding/journeys.js`, `src/onboarding/Onboarding.jsx` | move `RECORD_VERSIONS` into `journeys.js` for reuse | 2 |
| `src/onboarding/motions.js` | export `iconPoints` | 2 |
| `src/onboarding/desktop/scrollSwarm.js` (+ test) | scroll mapping, layouts, drawing | 3 |
| `src/onboarding/desktop/Scenes.jsx` | scene text card, records, answer, icon, static story | 4 |
| `src/onboarding/desktop/DesktopOnboarding.jsx` | picker, saving, choosing static or scroll story | 4 |
| `src/onboarding/desktop/desktop.css` | all desktop onboarding styles | 4, 5 |
| `src/App.jsx` | lazy-load, error guard, live industry state | 4 |
| `src/onboarding/desktop/ScrollStory.jsx`, `package.json` | GSAP pin and scrub, canvas, rest states | 5 |

Refinements made while planning:
- The first burst comes in from the top edge of the stage (where the picker scrolls away) rather than from the clicked tile's rect. The tile is no longer on screen once the story pins.
- All four of an industry's photos load when it is picked (about 300 KB), instead of one by one as scenes approach. The layouts need every photo to build, and this keeps one build step.

---

### Task 1: Desktop gate

**Files:**
- Modify: `src/onboarding/state.js` (the `gate` function, about lines 66–86)
- Test: `src/onboarding/state.test.js`

**Interfaces:**
- Consumes: existing `loadState`, `clearState`, `sceneFromHash`, `TEST_KEY`.
- Produces:
  - `gateDesktop({ search: string, hash?: string, phone: boolean, storage: Storage|null }) → 'onboarding' | 'site'`
  - `pendingDomain(storage|null) → domain id | null` (the industry of an in-progress visit)
  - `gate(...)` keeps its exact behaviour.

- [ ] **Step 1: Write the failing tests**

Append to `src/onboarding/state.test.js`, and add `gateDesktop, pendingDomain` to the import from `./state.js`:

```js
describe('gateDesktop', () => {
  it('a first-time desktop visitor gets onboarding', () => {
    expect(gateDesktop({ search: '', phone: false, storage: memory() })).toBe('onboarding');
  });
  it('phones never get the desktop onboarding', () => {
    expect(gateDesktop({ search: '', phone: true, storage: memory() })).toBe('site');
  });
  it('a finished visitor gets the site', () => {
    expect(gateDesktop({ search: '', phone: false, storage: saved({ v: 1, domain: 'tea', scene: 0, status: 'done' }) })).toBe('site');
  });
  it('a visitor who left mid-story gets onboarding again', () => {
    expect(gateDesktop({ search: '', phone: false, storage: saved({ v: 1, domain: 'tea', scene: 0, status: 'in-progress' }) })).toBe('onboarding');
  });
  it('?onboarding=off skips it', () => {
    expect(gateDesktop({ search: '?onboarding=off', phone: false, storage: memory() })).toBe('site');
  });
  it('?onboarding=reset clears progress and starts again', () => {
    const s = saved({ v: 1, domain: 'tea', scene: 0, status: 'done' });
    expect(gateDesktop({ search: '?onboarding=reset', phone: false, storage: s })).toBe('onboarding');
    expect(KEY in s.data).toBe(false);
  });
  it('deep links go straight to the page and save nothing', () => {
    const s = memory();
    expect(gateDesktop({ search: '?request=demo', hash: '#request', phone: false, storage: s })).toBe('site');
    expect(gateDesktop({ search: '', hash: '#industries', phone: false, storage: s })).toBe('site');
    expect(KEY in s.data).toBe(false);
  });
  it('no storage, or storage that throws, means the site', () => {
    expect(gateDesktop({ search: '', phone: false, storage: null })).toBe('site');
    expect(gateDesktop({ search: '', phone: false, storage: blocked })).toBe('site');
  });
  it('the mobile gate still ignores desktops', () => {
    expect(gate({ search: '', phone: false, storage: memory() })).toBe('site');
  });
});

describe('pendingDomain', () => {
  it('returns the industry of a visit left mid-story', () => {
    expect(pendingDomain(saved({ v: 1, domain: 'bank', scene: 0, status: 'in-progress' }))).toBe('bank');
  });
  it('is null when finished, missing or unreadable', () => {
    expect(pendingDomain(saved({ v: 1, domain: 'bank', scene: 0, status: 'done' }))).toBe(null);
    expect(pendingDomain(memory())).toBe(null);
    expect(pendingDomain(null)).toBe(null);
    expect(pendingDomain(blocked)).toBe(null);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/onboarding/state.test.js`
Expected: FAIL, "gateDesktop is not a function".

- [ ] **Step 3: Implement**

In `src/onboarding/state.js`, replace the whole `export function gate(...) { ... }` with:

```js
// The rules both gates share: QA flags, deep links and saved progress. `eligible` says whether this device gets
// this onboarding at all. Never throws: without working storage the visitor always gets the site.
// ?onboarding=off skips it, ?onboarding=reset clears progress first, ?onboarding=always / normal toggle test mode (for QA).
function decide({ search, hash, storage }, eligible) {
  if (!storage) return 'site';
  try {
    const flag = new URLSearchParams(search).get('onboarding');
    if (flag === 'off') return 'site';
    // Test mode: ?onboarding=always restarts onboarding on every load in this browser until ?onboarding=normal.
    // Only the tester's own browser stores it.
    if (flag === 'always') storage.setItem(TEST_KEY, '1');
    if (flag === 'normal') storage.removeItem(TEST_KEY);
    if (flag === 'reset' || storage.getItem(TEST_KEY)) clearState(storage);
    if (!eligible) return 'site';
    // Deep links from the site's own pages (?request=…#request) go straight to the page; nothing is saved, so the next plain visit still gets onboarding
    if (new URLSearchParams(search).has('request') || (hash && sceneFromHash(hash) < 0)) return 'site';
    return loadState(storage)?.status === 'done' ? 'site' : 'onboarding';
  } catch {
    return 'site';
  }
}

// 'onboarding' or 'site' for the phone onboarding (main.jsx)
export const gate = ({ search, hash = '', phone, storage }) => decide({ search, hash, storage }, phone);

// 'onboarding' or 'site' for the desktop scroll onboarding at the top of the landing page (App.jsx)
export const gateDesktop = ({ search, hash = '', phone, storage }) => decide({ search, hash, storage }, !phone);

// The industry of a visit left mid-story, so the desktop picker can highlight it
export function pendingDomain(storage) {
  try {
    const s = storage && loadState(storage);
    return s?.status === 'in-progress' ? s.domain : null;
  } catch {
    return null;
  }
}
```

- [ ] **Step 4: Run all tests**

Run: `npm test`
Expected: PASS, including every existing `gate` test.

- [ ] **Step 5: Commit**

```bash
git add src/onboarding/state.js src/onboarding/state.test.js
git commit -m "Add the desktop onboarding gate

Co-Authored-By: <your model> <noreply@anthropic.com>"
```

---

### Task 2: Wide photos and shared pieces

**Files:**
- Create: `src/onboarding/desktop/widePhotos.js`
- Test: `src/onboarding/desktop/widePhotos.test.js`
- Modify: `src/onboarding/journeys.js` (add `RECORD_VERSIONS` export), `src/onboarding/Onboarding.jsx` (import it instead of defining it), `src/onboarding/motions.js` (export `iconPoints`)

**Interfaces:**
- Consumes: `DOMAIN_IDS` (state.js), `JOURNEYS` (journeys.js).
- Produces:
  - `WIDE_PHOTOS: { [domainId]: [main, scene3, scene4, scene5] }` (jpg URLs)
  - `widePhoto(domainId, sceneIndex 0–4) → url`
  - `RECORD_VERSIONS = [4, 2, 7]` exported from `journeys.js`
  - `iconPoints(svg, box, step)` exported from `motions.js`

- [ ] **Step 1: Write the failing test**

Create `src/onboarding/desktop/widePhotos.test.js`:

```js
import { describe, it, expect } from 'vitest';
import { WIDE_PHOTOS, widePhoto } from './widePhotos.js';
import { DOMAIN_IDS } from '../state.js';

describe('WIDE_PHOTOS', () => {
  it('has four landscape originals for every industry', () => {
    expect(Object.keys(WIDE_PHOTOS)).toEqual(DOMAIN_IDS);
    for (const id of DOMAIN_IDS) {
      expect(WIDE_PHOTOS[id]).toHaveLength(4);
      for (const url of WIDE_PHOTOS[id]) expect(url).toMatch(/\.jpg/);
    }
  });
  it('uses the main photo for scenes 1–2, then one photo per later scene', () => {
    const [main, s3, s4, s5] = WIDE_PHOTOS.tea;
    expect([0, 1, 2, 3, 4].map(n => widePhoto('tea', n))).toEqual([main, main, s3, s4, s5]);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npx vitest run src/onboarding/desktop/widePhotos.test.js`
Expected: FAIL, "Failed to resolve import "./widePhotos.js"".

- [ ] **Step 3: Implement**

Create `src/onboarding/desktop/widePhotos.js`:

```js
// The original photos behind the desktop story. The images/onboarding crops are portrait, for phones; the stage
// is landscape, so it uses the originals. Per industry: the main photo (scenes 1–2), then the backdrops of scenes
// 3, 4 and 5, matching scenePhotos in journeys.js. CC0 sources are listed in journeys.js.
const originals = import.meta.glob('../../../images/*.jpg', { eager: true, import: 'default' });
const jpg = name => originals[`../../../images/${name}.jpg`];

export const WIDE_PHOTOS = {
  apparel: ['textile-factory', 'fabric-sampler', 'team-prototype', 'industrial'].map(jpg),
  tea: ['tea-plantation', 'tea-factory', 'tea-misty-hills', 'ceylon-tea-tin'].map(jpg),
  bank: ['colombo-clock-tower', 'colombo-skyline', 'team-contract', 'archive-drawers'].map(jpg),
  hotel: ['galle-fort', 'galle-ramparts', 'team-magazines', 'galle-lighthouse'].map(jpg),
  arch: ['architectural-drawing', 'team-blueprint', 'construction-site', 'colombo-skyline'].map(jpg),
  public: ['palm-leaf-manuscripts', 'peradeniya', 'old-books', 'conservator-gloves'].map(jpg),
};

// The photo behind scene n (0–4)
export const widePhoto = (id, n) => WIDE_PHOTOS[id][n < 2 ? 0 : n - 1];
```

In `src/onboarding/journeys.js`, add after `export const OTHER = …`:

```js
// Example version counts for the three records on the "Kept safe" scene (phone and desktop)
export const RECORD_VERSIONS = [4, 2, 7];
```

In `src/onboarding/Onboarding.jsx`, delete the two lines

```js
// Example version counts for the three records on the "Kept safe" scene
const RECORD_VERSIONS = [4, 2, 7];
```

and change `import { JOURNEYS, OTHER } from './journeys.js';` to `import { JOURNEYS, OTHER, RECORD_VERSIONS } from './journeys.js';`.

In `src/onboarding/motions.js`, change `async function iconPoints(svg, box, step) {` to `export async function iconPoints(svg, box, step) {`.

- [ ] **Step 4: Run all tests and the build**

Run: `npm test && npm run build`
Expected: PASS; the build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/onboarding/desktop/widePhotos.js src/onboarding/desktop/widePhotos.test.js src/onboarding/journeys.js src/onboarding/Onboarding.jsx src/onboarding/motions.js
git commit -m "Add wide photos for the desktop story and share record versions and icon sampling

Co-Authored-By: <your model> <noreply@anthropic.com>"
```

---

### Task 3: Scroll swarm engine

**Files:**
- Create: `src/onboarding/desktop/scrollSwarm.js`
- Test: `src/onboarding/desktop/scrollSwarm.test.js`

**Interfaces:**
- Consumes: `easeInOut`, `grey`, `stepFor` (PixelSwarm.js); `photoParticles`, `iconPoints` (motions.js).
- Produces:
  - `HOLD = 0.25`, `PHOTO_LAYOUTS = [1, 3, 5, 7]`, `ICON = 8`, `CARDS = 4`, `ANSWER = 6`
  - `segmentAt(p) → { seg: 0–7, t: 0–1 }`, `sceneAt(p) → 0–4`, `restingLayout(p) → 0–8 | null`, `typedChars(p, len) → number`
  - `desktopBudget(nav) → 20000 | 10000`
  - Layout objects `{ x: Float32Array, y: Float32Array, c: string[], size: number }`. Builders: `fromPoints(points, size)`, `scatterLayout(rect, n, size, rand?)`, `decayLayout(photo, height, rand?)`, `ontoGroups(groups, n, size)`, `answerLayout(photo, rect, height, size, rand?)`, `iconLayout(points, photo, size)`
  - `drawAt(ctx, layouts, p, width, height)` draws one frame
  - `buildLayouts({ journey, photos, stage, budget, live }) → Promise<{ layouts, width, height, step } | null>`

- [ ] **Step 1: Write the failing tests**

Create `src/onboarding/desktop/scrollSwarm.test.js`:

```js
import { describe, it, expect } from 'vitest';
import {
  HOLD, segmentAt, sceneAt, restingLayout, typedChars, desktopBudget,
  fromPoints, scatterLayout, decayLayout, ontoGroups, answerLayout, iconLayout, drawAt,
} from './scrollSwarm.js';

// A seeded random so layout tests are repeatable
function seeded(seed = 1) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pts = n => Array.from({ length: n }, (_, i) => ({ x: i, y: i * 2, color: `rgb(${i},${i},${i})` }));

describe('segmentAt', () => {
  it('scenes 1 and 2 each move along one segment', () => {
    expect(segmentAt(0)).toEqual({ seg: 0, t: 0 });
    expect(segmentAt(1 + (1 - HOLD) / 2)).toEqual({ seg: 1, t: 0.5 });
  });
  it('holds still for the last quarter of each scene', () => {
    expect(segmentAt(0.8)).toEqual({ seg: 0, t: 1 });
    expect(segmentAt(0.99)).toEqual({ seg: 0, t: 1 });
  });
  it('scenes 3–5 move along two segments each', () => {
    expect(segmentAt(2 + (1 - HOLD) * 0.25)).toEqual({ seg: 2, t: 0.5 });
    expect(segmentAt(2 + (1 - HOLD) * 0.75)).toEqual({ seg: 3, t: 0.5 });
    expect(segmentAt(3.1).seg).toBe(4);
    expect(segmentAt(4.6).seg).toBe(7);
  });
  it('clamps anything outside 0–5', () => {
    expect(segmentAt(-3)).toEqual({ seg: 0, t: 0 });
    expect(segmentAt(9)).toEqual({ seg: 7, t: 1 });
    expect(segmentAt(5)).toEqual({ seg: 7, t: 1 });
  });
});

describe('sceneAt', () => {
  it('maps progress to scenes 0–4', () => {
    expect([0, 0.9, 1, 2.5, 4.99, 5, 7].map(sceneAt)).toEqual([0, 0, 1, 2, 4, 4, 4]);
  });
});

describe('restingLayout', () => {
  it('names the layout the scroll is resting on', () => {
    expect(restingLayout(0.9)).toBe(1);   // main photo, during scene 1's hold
    expect(restingLayout(1.9)).toBe(2);   // decayed
    expect(restingLayout(2.9)).toBe(4);   // record cards
    expect(restingLayout(4.9)).toBe(8);   // icon
  });
  it('is null while pixels are moving', () => {
    expect(restingLayout(0.4)).toBe(null);
  });
});

describe('typedChars', () => {
  it('types the question during the start of scene 4', () => {
    expect(typedChars(2.9, 40)).toBe(0);
    expect(typedChars(3.2, 40)).toBe(20);
    expect(typedChars(3.5, 40)).toBe(40);
    expect(typedChars(4.5, 40)).toBe(40);
  });
});

describe('desktopBudget', () => {
  it('is 20000 on capable machines and 10000 on weak ones', () => {
    expect(desktopBudget({ hardwareConcurrency: 8, deviceMemory: 8 })).toBe(20000);
    expect(desktopBudget({})).toBe(20000);
    expect(desktopBudget({ hardwareConcurrency: 4 })).toBe(10000);
    expect(desktopBudget({ deviceMemory: 2 })).toBe(10000);
  });
});

describe('layouts', () => {
  it('fromPoints copies positions and colours', () => {
    const l = fromPoints(pts(3), 8);
    expect([...l.x]).toEqual([0, 1, 2]);
    expect([...l.y]).toEqual([0, 2, 4]);
    expect(l.c).toEqual(['rgb(0,0,0)', 'rgb(1,1,1)', 'rgb(2,2,2)']);
    expect(l.size).toBe(8);
  });
  it('scatterLayout keeps every particle inside its rect', () => {
    const l = scatterLayout({ x: 10, y: -60, width: 100, height: 60 }, 50, 8, seeded());
    expect(l.x.length).toBe(50);
    for (let i = 0; i < 50; i++) {
      expect(l.x[i]).toBeGreaterThanOrEqual(10);
      expect(l.x[i]).toBeLessThan(110);
      expect(l.y[i]).toBeGreaterThanOrEqual(-60);
      expect(l.y[i]).toBeLessThan(0);
    }
  });
  it('decayLayout turns everything grey and drops about a third below the stage', () => {
    const photo = fromPoints(Array.from({ length: 900 }, (_, i) => ({ x: i % 30, y: Math.floor(i / 30), color: 'rgb(255,0,0)' })), 8);
    const l = decayLayout(photo, 100, seeded(7));
    expect(new Set(l.c)).toEqual(new Set(['rgb(77,77,77)']));
    const fallen = [...l.y].filter(y => y >= 100).length;
    expect(fallen).toBeGreaterThan(900 * 0.25);
    expect(fallen).toBeLessThan(900 * 0.42);
  });
  it('ontoGroups spreads particles across groups in turn', () => {
    const a = [{ x: 1, y: 1, color: 'a' }], b = [{ x: 2, y: 2, color: 'b' }], c = [{ x: 3, y: 3, color: 'c' }];
    const l = ontoGroups([a, b, c], 6, 3);
    expect(l.c).toEqual(['a', 'b', 'c', 'a', 'b', 'c']);
  });
  it('answerLayout keeps particles inside the card, top of the photo first', () => {
    const photo = fromPoints([{ x: 0, y: 0, color: 'x' }, { x: 0, y: 90, color: 'y' }], 8);
    const l = answerLayout(photo, { x: 500, y: 100, width: 200, height: 100 }, 100, 2, seeded());
    expect(l.y[0]).toBeLessThan(l.y[1]);
    for (let i = 0; i < 2; i++) {
      expect(l.x[i]).toBeGreaterThanOrEqual(500);
      expect(l.x[i]).toBeLessThan(700);
      expect(l.y[i]).toBeGreaterThanOrEqual(100);
      expect(l.y[i]).toBeLessThan(200);
    }
    expect(l.c).toEqual(['x', 'y']);
  });
  it('iconLayout uses the icon shape and the photo colours', () => {
    const photo = fromPoints(pts(4), 8);
    const l = iconLayout([{ x: 50, y: 60 }, { x: 51, y: 61 }], photo, 3);
    expect([...l.x]).toEqual([50, 51, 50, 51]);
    expect(l.c).toEqual(photo.c);
  });
  it('iconLayout falls back to the photo when the icon has no points', () => {
    const photo = fromPoints(pts(2), 8);
    expect([...iconLayout([], photo, 3).x]).toEqual([...photo.x]);
  });
});

describe('drawAt', () => {
  it('draws every particle once per frame', () => {
    let rects = 0;
    const ctx = { clearRect() {}, fillRect() { rects++; }, fillStyle: '' };
    const layouts = Array.from({ length: 9 }, () => fromPoints(pts(5), 4));
    drawAt(ctx, layouts, 2.3, 100, 100);
    expect(rects).toBe(5);
  });
});
```

- [ ] **Step 2: Run them to verify they fail**

Run: `npx vitest run src/onboarding/desktop/scrollSwarm.test.js`
Expected: FAIL, "Failed to resolve import "./scrollSwarm.js"".

- [ ] **Step 3: Implement**

Create `src/onboarding/desktop/scrollSwarm.js`:

```js
import { easeInOut, grey, stepFor } from '../PixelSwarm.js';
import { photoParticles, iconPoints } from '../motions.js';

// The desktop story is one scroll timeline, p from 0 to 5 (one unit per scene). The canvas draws the particles
// between nine layouts, chained into eight segments:
// 0 scattered · 1 main photo · 2 decayed · 3 scene-3 photo · 4 record cards · 5 scene-4 photo · 6 answer card ·
// 7 scene-5 photo · 8 icon. Scenes 1–2 move along one segment each; scenes 3–5 along two (morph, then gather).
export const HOLD = 0.25; // the last quarter of each scene's scroll holds still, so its text can be read
export const PHOTO_LAYOUTS = [1, 3, 5, 7];
export const CARDS = 4;
export const ANSWER = 6;
export const ICON = 8;

const clamp = p => Math.min(5, Math.max(0, p));

export const sceneAt = p => Math.min(4, Math.floor(clamp(p)));

// p → the segment the pixels are on (layout seg → seg + 1) and how far along it (0–1)
export function segmentAt(p) {
  const q = clamp(p);
  const scene = sceneAt(q);
  const m = Math.min(1, (q - scene) / (1 - HOLD));
  if (scene < 2) return { seg: scene, t: m };
  const first = 2 * scene - 2;
  return m < 0.5 ? { seg: first, t: m * 2 } : { seg: first + 1, t: (m - 0.5) * 2 };
}

// The layout the scroll is resting on, or null while the pixels are moving
export function restingLayout(p) {
  const { seg, t } = segmentAt(p);
  if (t >= 0.97) return seg + 1;
  if (t <= 0.03) return seg;
  return null;
}

// How much of the "Ask it" question has typed out: it types over the first 40% of scene 4's scroll
export function typedChars(p, len) {
  if (p < 3) return 0;
  return Math.round(len * Math.min(1, (p - 3) / 0.4));
}

// Desktop screens are big, so they get more particles; weaker machines get half
export const desktopBudget = (nav = {}) => (nav.hardwareConcurrency <= 4 || nav.deviceMemory <= 2 ? 10000 : 20000);

// A layout: where every particle is, its colour, and the square size to draw it at
const layout = (n, size) => ({ x: new Float32Array(n), y: new Float32Array(n), c: new Array(n), size });

export function fromPoints(points, size) {
  const l = layout(points.length, size);
  points.forEach((p, i) => { l.x[i] = p.x; l.y[i] = p.y; l.c[i] = p.color; });
  return l;
}

export function scatterLayout(rect, n, size, rand = Math.random) {
  const l = layout(n, size);
  for (let i = 0; i < n; i++) {
    l.x[i] = rect.x + rand() * rect.width;
    l.y[i] = rect.y + rand() * rect.height;
    l.c[i] = 'rgb(255,255,255)';
  }
  return l;
}

// The whole photo turns grey and about a third of it crumbles below the stage
export function decayLayout(photo, height, rand = Math.random) {
  const n = photo.x.length;
  const l = layout(n, photo.size);
  for (let i = 0; i < n; i++) {
    const falls = rand() < 1 / 3;
    l.x[i] = photo.x[i] + (falls ? (rand() - 0.5) * 40 : 0);
    l.y[i] = falls ? height + rand() * 60 : photo.y[i];
    l.c[i] = grey(photo.c[i]);
  }
  return l;
}

// n particles spread over several groups of points in turn (one group per record card)
export function ontoGroups(groups, n, size) {
  const l = layout(n, size);
  for (let i = 0; i < n; i++) {
    const g = groups[i % groups.length];
    const q = g[Math.floor(i / groups.length) % g.length];
    l.x[i] = q.x; l.y[i] = q.y; l.c[i] = q.color;
  }
  return l;
}

// The photo's pixels stream into the answer card, keeping their colours; higher pixels land higher
export function answerLayout(photo, rect, height, size, rand = Math.random) {
  const n = photo.x.length;
  const l = layout(n, size);
  for (let i = 0; i < n; i++) {
    l.x[i] = rect.x + rand() * rect.width;
    l.y[i] = rect.y + Math.min(0.999, Math.max(0, photo.y[i] / height)) * rect.height;
    l.c[i] = photo.c[i];
  }
  return l;
}

// The photo's pixels form the industry icon; with no icon points they stay on the photo
export function iconLayout(points, photo, size) {
  const n = photo.x.length;
  if (!points.length) return { x: photo.x.slice(), y: photo.y.slice(), c: photo.c.slice(), size: photo.size };
  const l = layout(n, size);
  for (let i = 0; i < n; i++) {
    const q = points[i % points.length];
    l.x[i] = q.x; l.y[i] = q.y; l.c[i] = photo.c[i];
  }
  return l;
}

// Draw one frame at scroll progress p. A pure function of p, so scrolling back up rewinds frame for frame.
export function drawAt(ctx, layouts, p, width, height) {
  const { seg, t } = segmentAt(p);
  const a = layouts[seg], b = layouts[seg + 1];
  const e = easeInOut(t);
  const size = a.size + (b.size - a.size) * e;
  ctx.clearRect(0, 0, width, height);
  for (let i = 0; i < a.x.length; i++) {
    ctx.fillStyle = e < 0.5 ? a.c[i] : b.c[i];
    ctx.fillRect(a.x[i] + (b.x[i] - a.x[i]) * e, a.y[i] + (b.y[i] - a.y[i]) * e, size, size);
  }
}

// Build all nine layouts for one industry at the stage's current size. Targets for the record cards, answer and
// icon are measured from their placeholders inside the stage. Returns null if the story unmounted meanwhile.
export async function buildLayouts({ journey, photos, stage, budget, live }) {
  const box = stage.getBoundingClientRect();
  const width = Math.round(box.width), height = Math.round(box.height);
  const step = stepFor(width, height, budget);
  const fallback = ['#eef3fb', journey.accent];
  const rel = el => {
    const r = el.getBoundingClientRect();
    return { x: r.left - box.left, y: r.top - box.top, width: r.width, height: r.height };
  };
  const [main, s3, s4, s5] = await Promise.all(photos.map(url => photoParticles(url, width, height, step, fallback)));
  const files = [...stage.querySelectorAll('[data-swarm-card]')];
  const pictures = await Promise.all(files.map((el, k) => {
    const r = rel(el);
    return photoParticles(journey.recordPhotos[k], Math.round(r.width), Math.round(r.height), 3, fallback, r.x, r.y);
  }));
  const svg = stage.querySelector('[data-swarm-icon] svg');
  const icon = svg ? await iconPoints(svg, box, 4) : [];
  if (!live()) return null;
  const n = main.length;
  const L1 = fromPoints(main, step), L5 = fromPoints(s4, step), L7 = fromPoints(s5, step);
  const layouts = [
    scatterLayout({ x: 0, y: -80, width, height: 80 }, n, step),
    L1,
    decayLayout(L1, height),
    fromPoints(s3, step),
    ontoGroups(pictures, n, 3),
    L5,
    answerLayout(L5, rel(stage.querySelector('[data-swarm-answer]')), height, 2),
    L7,
    iconLayout(icon, L7, 3),
  ];
  return { layouts, width, height, step };
}
```

Note: all photo layouts sample the same `width × height` at the same `step`, so they have the same particle count `n`. The card, answer and icon layouts are built for exactly `n` particles.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/onboarding/desktop/scrollSwarm.test.js`
Expected: PASS. Then run `npm test`; all tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/onboarding/desktop/scrollSwarm.js src/onboarding/desktop/scrollSwarm.test.js
git commit -m "Add the scroll-driven pixel swarm engine for the desktop onboarding

Co-Authored-By: <your model> <noreply@anthropic.com>"
```

---

### Task 4: Picker, static story and landing page integration

After this task, first-time desktop visitors see the picker above the landing page. Picking an industry tailors the page and shows the five scenes as static stacked sections (the reduced-motion version). Task 5 adds the scroll animation.

**Files:**
- Create: `src/onboarding/desktop/Scenes.jsx`, `src/onboarding/desktop/DesktopOnboarding.jsx`, `src/onboarding/desktop/desktop.css`
- Modify: `src/App.jsx` (imports; `journey` state; render above `.nav-shell`)

**Interfaces:**
- Consumes: `gateDesktop`, `pendingDomain`, `persist`, `isPhone`, `safeStorage` (state.js); `JOURNEYS`, `OTHER`, `RECORD_VERSIONS` (journeys.js); `widePhoto` (widePhotos.js); `motionOK` (PixelSwarm.js); `Logo` (`src/Logo.jsx`, props `href`, `size`).
- Produces:
  - `default export DesktopOnboarding({ storage, onPick(domainId | null) })`
  - From `Scenes.jsx`: `sceneText(journey, k) → [eyebrow, title, body|null]`, `SceneCard({ journey, k, id, children })`, `Search({ question, typedRef? })`, `Records({ journey })`, `Answer({ journey })`, `IconMark({ journey })`, `StaticStory({ journey })`
  - DOM hooks for Task 5: `[data-swarm-card]` (×3), `[data-swarm-answer]`, `[data-swarm-icon] svg`
  - `DesktopOnboarding` renders `ScrollStory` (Task 5) only when `motionOK(window)`; until Task 5 exists it always renders `StaticStory`.

- [ ] **Step 1: Write `Scenes.jsx`**

Create `src/onboarding/desktop/Scenes.jsx`:

```jsx
import { CheckCircle, MagnifyingGlass } from '@phosphor-icons/react';
import { RECORD_VERSIONS } from '../journeys.js';
import { widePhoto } from './widePhotos.js';

// The text of each scene, shared by the scroll story and the reduced-motion version
export function sceneText(j, k) {
  return [
    [j.label, j.hero, j.sub],
    ['What goes wrong', j.risk.title, j.risk.body],
    ['Kept safe', 'Every record checked, and linked to its story.', 'Echo Spaces checks every file for silent damage, keeps every version, and needs two people to approve a deletion.'],
    ['Ask it', 'Ask it anything.', null],
    ['Made for you', `Made for ${j.label.toLowerCase()}.`, `Keep scrolling to see Echo Spaces for ${j.short}.`],
  ][k];
}

export function SceneCard({ journey, k, id, children }) {
  const [eyebrow, title, body] = sceneText(journey, k);
  return (
    <section className="dob-card" data-k={k} aria-labelledby={id}>
      <p className="eyebrow">{eyebrow}</p>
      <h3 id={id}>{title}</h3>
      {body && <p>{body}</p>}
      {children}
    </section>
  );
}

// The "Ask it" question. Screen readers get it whole; the visible copy can be typed out through typedRef.
export function Search({ question, typedRef }) {
  return (
    <p className="dob-search">
      <MagnifyingGlass size={18} aria-hidden="true" />
      <span className="sr">{question}</span>
      <span aria-hidden="true" ref={typedRef}>{typedRef ? '' : question}</span>
    </p>
  );
}

export function Records({ journey: j }) {
  return (
    <ul className="dob-records">
      {j.records.map((name, i) => (
        <li key={name} className="dob-record">
          <div className="dob-record-file" data-swarm-card><img src={j.recordPhotos[i]} alt="" /></div>
          <div className="dob-record-body">
            <p className="dob-record-name">{name}</p>
            <p><CheckCircle size={16} weight="fill" aria-hidden="true" />Checked today · {RECORD_VERSIONS[i]} versions</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Answer({ journey: j }) {
  const { company, answer, source } = j.ask;
  return (
    <div className="dob-answer" data-swarm-answer>
      <p className="eyebrow">Example · {company}</p>
      <p>{answer}</p>
      <figure className="dob-source">
        <figcaption>{source.title} · {source.meta}</figcaption>
        <blockquote>“<mark>{source.cited}</mark>”</blockquote>
      </figure>
    </div>
  );
}

export function IconMark({ journey: j }) {
  const Icon = j.icon;
  return <div className="dob-icon" data-swarm-icon><Icon size={200} weight="fill" aria-hidden="true" /></div>;
}

// Reduced motion (and no canvas): the five scenes as plain stacked sections, each in its final state
export function StaticStory({ journey: j }) {
  return (
    <div className="dob-static" style={{ '--accent': j.accent, '--glow': j.glow }}>
      {[0, 1, 2, 3, 4].map(k => (
        <div key={k} className="dob-static-scene" data-k={k}>
          <img className="dob-static-photo" src={widePhoto(j.id, k)} alt={k === 0 ? j.photoAlt : ''} />
          <div className="dob-right">
            {k === 2 && <Records journey={j} />}
            {k === 3 && <Answer journey={j} />}
            {k === 4 && <IconMark journey={j} />}
          </div>
          <SceneCard journey={j} k={k} id={`dob-static-${k}`}>{k === 3 && <Search question={j.ask.question} />}</SceneCard>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Write `DesktopOnboarding.jsx`**

Create `src/onboarding/desktop/DesktopOnboarding.jsx`:

```jsx
import { useRef, useState } from 'react';
import Logo from '../../Logo.jsx';
import { JOURNEYS, OTHER } from '../journeys.js';
import { persist, pendingDomain } from '../state.js';
import { motionOK } from '../PixelSwarm.js';
import { StaticStory } from './Scenes.jsx';
import './desktop.css';

const MOTION = motionOK(window);
const scrollToEl = el => el?.scrollIntoView({ behavior: MOTION ? 'smooth' : 'auto' });

// First-visit desktop onboarding at the top of the landing page: pick an industry, then a story about it.
// See docs/superpowers/specs/2026-10-07-desktop-scroll-onboarding-design.md
export default function DesktopOnboarding({ storage, onPick }) {
  const [journey, setJourney] = useState(null);
  const [pending] = useState(() => pendingDomain(storage));
  const story = useRef(null);
  const save = view => { try { persist(storage, view); } catch {} };

  function choose(d) {
    if (d.id === OTHER.id) {
      save({ screen: 'site', domain: null });
      onPick(null);
      scrollToEl(document.getElementById('top'));
      return;
    }
    save({ screen: 'scene', domain: d.id, scene: 0 });
    onPick(d.id);
    setJourney(d);
    requestAnimationFrame(() => scrollToEl(story.current));
  }
  // Finishing the story, or skipping, marks the onboarding done (keeping the industry if one was picked)
  const finish = () => save({ screen: 'site', domain: journey?.id ?? null });

  return (
    <div className="dob">
      <section className="dob-picker" aria-labelledby="dob-title">
        <div className="dob-bar">
          <Logo href="#top" />
          <a className="dob-skip" href="#main" onClick={finish}>Skip to site</a>
        </div>
        <p className="eyebrow">Welcome to Echo Spaces</p>
        <h2 id="dob-title">Which world are you from?</h2>
        <fieldset className="dob-tiles">
          <legend className="sr">Choose your industry</legend>
          {[...JOURNEYS, OTHER].map(d => (
            <button
              key={d.id} type="button"
              className={`dob-tile${d.thumb ? '' : ' wide'}${d.id === pending ? ' pending' : ''}${d.id === journey?.id ? ' chosen' : ''}`}
              style={d.thumb ? { backgroundImage: `url(${d.thumb})` } : undefined}
              aria-pressed={d.id === journey?.id}
              onClick={() => choose(d)}
            >
              <span>{d.label}</span>
            </button>
          ))}
        </fieldset>
        <p className="dob-hint">{journey ? 'Scroll ↓' : 'Pick your world, then scroll ↓'}</p>
      </section>
      <div ref={story}>{journey && <StaticStory key={journey.id} journey={journey} />}</div>
    </div>
  );
}
```

- [ ] **Step 3: Write `desktop.css`**

Create `src/onboarding/desktop/desktop.css`:

```css
/* Desktop onboarding (src/onboarding/desktop), above the landing page. Builds on the tokens and .eyebrow, .sr in styles.css. */
.dob { position: relative; color: var(--text); }

/* Picker */
.dob-picker { min-height: 100vh; display: flex; flex-direction: column; padding: 24px 48px 32px; }
.dob-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4vh; }
.dob-skip {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border-radius: 999px;
  border: 1px solid var(--glass-border); background: rgb(255 255 255 / .85); color: var(--text);
  font: 500 .9375rem var(--sans); text-decoration: none;
}
.dob-picker h2 { font-size: clamp(2.25rem, 4vw, 3.5rem); letter-spacing: -0.035em; margin: 6px 0 24px; }
.dob-tiles {
  flex: 1; min-height: 340px; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: 1fr 1fr; gap: 14px;
  margin: 0; padding: 0; border: 0;
}
.dob-tile {
  position: relative; border-radius: 22px; overflow: hidden; cursor: pointer; padding: 0; text-align: left;
  border: 1px solid var(--glass-border); background: var(--glass) center / cover; box-shadow: var(--glass-shadow);
  font: inherit; color: var(--text); transition: transform .25s cubic-bezier(.2, .8, .2, 1), box-shadow .25s;
}
.dob-tile:hover { transform: translateY(-4px); box-shadow: 0 24px 48px rgb(37 99 235 / .18); }
.dob-tile:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.dob-tile.wide { grid-column: span 2; }
.dob-tile.pending, .dob-tile.chosen { outline: 3px solid var(--accent); outline-offset: 3px; }
.dob-tile span {
  position: absolute; inset: auto 12px 12px; padding: 8px 12px; border-radius: 14px; font-weight: 600; line-height: 1.2;
  background: rgb(255 255 255 / .85); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
}
.dob-hint { margin-top: 18px; text-align: center; font: 500 .8125rem var(--mono); color: var(--muted); letter-spacing: .06em; }

/* Text cards (shared by the scroll stage and the static story) */
.dob-card {
  position: absolute; left: 48px; bottom: 48px; width: min(420px, 38vw); padding: 24px; border-radius: 22px;
  background: rgb(255 255 255 / .92); box-shadow: 0 20px 40px rgb(15 23 42 / .15);
}
.dob-card h3 { font-size: 1.75rem; line-height: 1.12; letter-spacing: -0.02em; margin: 6px 0 8px; }
.dob-card > p:not(.eyebrow) { color: var(--muted); }
.dob-search {
  display: flex; align-items: center; gap: 10px; min-height: 48px; margin-top: 12px; padding: 10px 14px;
  border-radius: 14px; background: #fff; border: 1px solid var(--line); font-weight: 500;
}

/* Right half: record cards, answer card, icon */
.dob-right { position: absolute; top: 96px; bottom: 48px; right: 48px; width: min(520px, 42vw); display: grid; align-content: center; gap: 14px; }
.dob-records { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
.dob-record { display: flex; gap: 12px; padding: 10px; border-radius: 18px; border: 1px solid rgb(255 255 255 / .9); background: rgb(255 255 255 / .2); }
.dob-record-file { position: relative; flex: 0 0 130px; height: 110px; overflow: hidden; border-radius: 12px; border: 1px solid rgb(255 255 255 / .7); }
.dob-record-file img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: opacity .4s; }
.dob-record-body {
  flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 10px 14px; border-radius: 12px;
  background: rgb(255 255 255 / .92); color: var(--muted); font-size: .875rem; transition: opacity .4s;
}
.dob-record-body p { display: flex; align-items: center; gap: 6px; }
.dob-record-body svg { color: var(--accent); flex: none; }
.dob-record-name { font-weight: 600; font-size: 1rem; color: var(--text); }
.dob-answer { display: grid; gap: 10px; min-height: 260px; padding: 22px; border-radius: 22px; background: rgb(255 255 255 / .92); box-shadow: 0 20px 40px rgb(15 23 42 / .12); }
.dob-answer > * { transition: opacity .4s; }
.dob-source { margin: 0; padding: 12px; border-radius: 14px; background: rgb(15 23 42 / .04); font-size: .875rem; }
.dob-source figcaption { margin-bottom: 6px; font: 500 .75rem var(--mono); color: var(--muted); }
.dob-source blockquote { margin: 0; }
.dob-source mark { padding: 0 2px; border-radius: 3px; background: color-mix(in srgb, var(--accent) 18%, transparent); color: inherit; }
.dob-icon { justify-self: center; width: 200px; height: 200px; color: var(--accent); }
.dob-icon svg { transition: opacity .5s; }

/* Static story: five stacked sections, each one screen tall, everything in its final state */
.dob-static-scene { position: relative; min-height: 100vh; overflow: hidden; background: radial-gradient(40rem 30rem at 20% 10%, var(--glow), transparent 70%), var(--bg); }
.dob-static-photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.dob-static-scene[data-k="1"] .dob-static-photo { filter: grayscale(1) brightness(.85); }
.dob-static-scene[data-k="2"] .dob-static-photo,
.dob-static-scene[data-k="3"] .dob-static-photo,
.dob-static-scene[data-k="4"] .dob-static-photo { filter: blur(18px) brightness(1.15) saturate(.8); }

@media (max-height: 760px) {
  .dob-card { bottom: 28px; padding: 18px; }
  .dob-card h3 { font-size: 1.4rem; }
  .dob-right { top: 72px; bottom: 28px; }
  .dob-record-file { height: 84px; flex-basis: 100px; }
  .dob-answer { min-height: 200px; }
  .dob-icon { width: 150px; height: 150px; }
  .dob-icon svg { width: 150px; height: 150px; }
}
@media (prefers-reduced-motion: reduce) {
  .dob *, .dob { transition: none !important; }
}
```

- [ ] **Step 4: Integrate into `App.jsx`**

Make these edits in `src/App.jsx` (the file has the user's uncommitted edits elsewhere; don't touch those):

1. Change the first import line `import { useEffect, useState } from 'react';` to:

```js
import { Component, Suspense, lazy, useEffect, useState } from 'react';
```

2. Change `import { savedDomain, clearState, safeStorage } from './onboarding/state.js';` to:

```js
import { savedDomain, clearState, safeStorage, gateDesktop, isPhone } from './onboarding/state.js';

// First-time desktop visitors get the scroll onboarding above the page; nobody else downloads it
const DesktopOnboarding = lazy(() => import('./onboarding/desktop/DesktopOnboarding.jsx'));

// If the desktop onboarding fails to load or crashes, show nothing: the landing page below always works
class QuietGuard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}
```

3. Change `const [journey] = useState(() => JOURNEYS.find(j => j.id === savedDomain(safeStorage())) ?? null);` to:

```js
  const [journey, setJourney] = useState(() => JOURNEYS.find(j => j.id === savedDomain(safeStorage())) ?? null);
  const [desktopOnboarding] = useState(() => gateDesktop({ search: location.search, hash: location.hash, phone: isPhone(), storage: safeStorage() }) === 'onboarding');
```

4. Directly after `<a className="skip" href="#main">Skip to content</a>`, add:

```jsx
      {desktopOnboarding && (
        <QuietGuard>
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <DesktopOnboarding storage={safeStorage()} onPick={id => setJourney(JOURNEYS.find(j => j.id === id) ?? null)} />
          </Suspense>
        </QuietGuard>
      )}
```

- [ ] **Step 5: Run the tests and the build**

Run: `npm test && npm run build`
Expected: PASS. The build lists a separate `DesktopOnboarding-*.js` chunk. Compare the main `main-*.js` gzip size with the build before this task (from Task 3's build output); it grows by under 1 KB.

- [ ] **Step 6: Manual check: picker and static story**

The dev server runs at http://localhost:5173 (if not, `preview_start` with name `landing`). In the browser pane, `resize_window` to `width: 1440, height: 900` and open `/?onboarding=reset`.

Expected:
- The picker fills the screen above the landing page: logo, "Skip to site", "Which world are you from?", a 4×2 grid (Other spans two cells).
- Clicking "Tea and plantations" scrolls to the five static scenes. The hero further down now reads "Generations of estate records, one search away." with the tea photo, and Tea is first in the industries section.
- Reload: the picker shows again with the Tea tile outlined (in progress).
- Click "Skip to site" → jumps to the page; reload → no picker.
- `/?onboarding=reset`, then click Other → scrolls to the normal hero; reload → no picker.
- `resize_window` preset `mobile`, open `/?onboarding=reset` → the mobile picker (unchanged), and `read_network_requests` with `urlPattern: "DesktopOnboarding"` shows nothing.
- `read_console_messages` with `onlyErrors: true` shows nothing new.

- [ ] **Step 7: Commit**

Stage the new files by path. Stage `src/App.jsx` with only your hunks: write `git show HEAD:landing/src/App.jsx` plus your four edits to a scratch file, then `git update-index --cacheinfo 100644,$(git hash-object -w SCRATCH),landing/src/App.jsx`. Check `git diff --cached landing/src/App.jsx` shows only your edits, and `git diff landing/src/App.jsx` still shows the user's own edits.

```bash
git add src/onboarding/desktop/Scenes.jsx src/onboarding/desktop/DesktopOnboarding.jsx src/onboarding/desktop/desktop.css
git commit -m "Add the desktop onboarding picker and its static story above the landing page

Co-Authored-By: <your model> <noreply@anthropic.com>"
```

---

### Task 5: Scroll story with GSAP

**Files:**
- Create: `src/onboarding/desktop/ScrollStory.jsx`
- Modify: `package.json` (add `gsap`), `src/onboarding/desktop/DesktopOnboarding.jsx` (render `ScrollStory` when motion is OK), `src/onboarding/desktop/desktop.css` (append stage styles)

**Interfaces:**
- Consumes: everything from Tasks 2–4: `buildLayouts`, `drawAt`, `sceneAt`, `restingLayout`, `typedChars`, `desktopBudget`, `PHOTO_LAYOUTS`, `CARDS`, `ANSWER`, `ICON`, `WIDE_PHOTOS`, `SceneCard`, `Search`, `Records`, `Answer`, `IconMark`.
- Produces: `default export ScrollStory({ journey, onEnd })`.

- [ ] **Step 1: Add GSAP**

```bash
npm install gsap@^3.15.0
```

- [ ] **Step 2: Write `ScrollStory.jsx`**

Create `src/onboarding/desktop/ScrollStory.jsx`:

```jsx
import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SceneCard, Search, Records, Answer, IconMark } from './Scenes.jsx';
import { buildLayouts, drawAt, sceneAt, restingLayout, typedChars, desktopBudget, PHOTO_LAYOUTS } from './scrollSwarm.js';
import { WIDE_PHOTOS } from './widePhotos.js';

gsap.registerPlugin(ScrollTrigger);
const SCENES = 5;

// The pinned full-bleed stage. Scroll progress p (0–5) drives everything: the canvas frame, which text card
// shows, the typed question and the progress bar. Nothing animates on a timer, so scrolling up rewinds it.
export default function ScrollStory({ journey: j, onEnd }) {
  const root = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const photo = useRef(null);
  const typed = useRef(null);
  const bar = useRef(null);

  // A layout effect, so GSAP's pin wrapper is removed before React removes the DOM it was wrapped around
  useLayoutEffect(() => {
    let live = true, built = null, p = 0, frame = 0, timer = 0;
    const ctx = canvas.current.getContext('2d');
    const photos = WIDE_PHOTOS[j.id];

    function paint() {
      frame = 0;
      if (!built) return;
      drawAt(ctx, built.layouts, p, built.width, built.height);
      const rest = restingLayout(p);
      root.current.dataset.scene = sceneAt(p);
      root.current.dataset.rest = rest ?? '';
      // At rest on a photo, the sharp photo fades in over the pixels
      const k = PHOTO_LAYOUTS.indexOf(rest);
      if (k >= 0 && photo.current.getAttribute('src') !== photos[k]) photo.current.src = photos[k];
      photo.current.dataset.on = k >= 0;
      typed.current.textContent = j.ask.question.slice(0, typedChars(p, j.ask.question.length));
      bar.current.style.transform = `scaleX(${p / SCENES})`;
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };

    async function build() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const r = stage.current.getBoundingClientRect();
      canvas.current.width = Math.round(r.width * dpr);
      canvas.current.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const next = await buildLayouts({ journey: j, photos, stage: stage.current, budget: desktopBudget(navigator), live: () => live });
      if (next && live) { built = next; schedule(); }
    }
    build();

    const trigger = ScrollTrigger.create({
      trigger: root.current,
      start: 'top top',
      end: () => `+=${innerHeight * SCENES}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: self => { p = self.progress * SCENES; schedule(); },
      onLeave: onEnd,
    });

    // Rebuild the layouts for a new window size (ScrollTrigger refreshes the pin itself)
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { built = null; build(); }, 200);
    };
    addEventListener('resize', onResize);

    return () => {
      live = false;
      trigger.kill();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      removeEventListener('resize', onResize);
    };
  }, [j]);

  return (
    // GSAP wraps the pinned section in a spacer; this outer div stays React's, so unmounting never fails
    <div>
      <section
        ref={root} className="dob-stage" data-scene="0" data-rest=""
        style={{ '--accent': j.accent, '--glow': j.glow }} aria-label={`${j.label}: how Echo Spaces helps`}
      >
        <div className="dob-stage-inner" ref={stage}>
          <canvas className="dob-canvas" ref={canvas} aria-hidden="true" />
          <img className="dob-photo" ref={photo} alt="" data-on="false" />
          <div className="dob-progress" aria-hidden="true"><i ref={bar} /></div>
          <a className="dob-skip dob-stage-skip" href="#main" onClick={onEnd}>Skip to site</a>
          <div className="dob-right">
            <Records journey={j} />
            <Answer journey={j} />
            <IconMark journey={j} />
          </div>
          {[0, 1, 2, 3, 4].map(k => (
            <SceneCard key={k} journey={j} k={k} id={`dob-k${k}`}>
              {k === 3 && <Search question={j.ask.question} typedRef={typed} />}
            </SceneCard>
          ))}
        </div>
      </section>
    </div>
  );
}
```

- [ ] **Step 3: Append the stage styles**

Append to `src/onboarding/desktop/desktop.css`:

```css
/* Scroll stage: pinned by GSAP for five screens of scroll */
.dob-stage { height: 100vh; overflow: hidden; background: radial-gradient(40rem 30rem at 20% 10%, var(--glow), transparent 70%), var(--bg); }
.dob-stage-inner { position: relative; width: 100%; height: 100%; }
.dob-canvas, .dob-photo { position: absolute; inset: 0; width: 100%; height: 100%; }
.dob-photo { object-fit: cover; opacity: 0; transition: opacity .3s; }
.dob-photo[data-on="true"] { opacity: 1; }
.dob-progress { position: absolute; inset: 0 0 auto; height: 4px; z-index: 3; }
.dob-progress i { display: block; height: 100%; background: var(--accent); transform: scaleX(0); transform-origin: left; }
.dob-stage-skip { position: absolute; top: 20px; right: 24px; z-index: 3; }
.dob-stage .dob-right, .dob-stage .dob-card { z-index: 2; }

/* One text card at a time, crossfading with scroll */
.dob-stage .dob-card { opacity: 0; transform: translateY(16px); transition: opacity .35s, transform .35s; pointer-events: none; }
.dob-stage[data-scene="0"] .dob-card[data-k="0"],
.dob-stage[data-scene="1"] .dob-card[data-k="1"],
.dob-stage[data-scene="2"] .dob-card[data-k="2"],
.dob-stage[data-scene="3"] .dob-card[data-k="3"],
.dob-stage[data-scene="4"] .dob-card[data-k="4"] { opacity: 1; transform: none; pointer-events: auto; }

/* Right-hand pieces: the frames show during their scene (so the pixels have somewhere to land);
   their pictures and text appear once the pixels rest on them */
.dob-stage .dob-records, .dob-stage .dob-answer, .dob-stage .dob-icon { opacity: 0; transition: opacity .35s; }
.dob-stage[data-scene="2"] .dob-records,
.dob-stage[data-scene="3"] .dob-answer,
.dob-stage[data-scene="4"] .dob-icon { opacity: 1; }
.dob-stage .dob-records, .dob-stage .dob-answer, .dob-stage .dob-icon { grid-area: 1 / 1; }
.dob-stage:not([data-rest="4"]) .dob-record-file img,
.dob-stage:not([data-rest="4"]) .dob-record-body,
.dob-stage:not([data-rest="6"]) .dob-answer > *,
.dob-stage:not([data-rest="8"]) .dob-icon svg { opacity: 0; }
.dob-stage .dob-record { background: transparent; }
.dob-stage .dob-answer { background: rgb(255 255 255 / .88); }
```

- [ ] **Step 4: Use the scroll story when motion is OK**

In `src/onboarding/desktop/DesktopOnboarding.jsx`:

1. Change the first line to `import { Suspense, lazy, useRef, useState } from 'react';`.
2. After `const MOTION = motionOK(window);` add:

```js
// GSAP lives only in this chunk, so visitors who prefer less motion never download it
const ScrollStory = lazy(() => import('./ScrollStory.jsx'));
```

3. Replace `<div ref={story}>{journey && <StaticStory key={journey.id} journey={journey} />}</div>` with:

```jsx
      <div ref={story}>
        {journey && (MOTION
          ? <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><ScrollStory key={journey.id} journey={journey} onEnd={finish} /></Suspense>
          : <StaticStory key={journey.id} journey={journey} />)}
      </div>
```

- [ ] **Step 5: Run the tests and the build**

Run: `npm test && npm run build`
Expected: PASS. The build lists `ScrollStory-*.js` as a separate chunk containing GSAP. `main-*.js` gzip is still within 1 KB of its size before Task 4.

- [ ] **Step 6: Manual check: the story**

`resize_window` to `width: 1440, height: 900`, open `/?onboarding=reset`, click Tea. Then scroll with `computer` `scroll` actions (scroll_direction `down`, about 5 ticks at a time), taking a screenshot after each step.

Expected:
- Scene 1: pixels pour in from the top and form the tea estate; at rest the sharp photo shows; the first text card is bottom-left.
- Scene 2: the photo greys and a third of it crumbles away.
- Scene 3: the pixels morph into the tea factory, then file into three record cards on the right, which show their pictures, names and "Checked today · N versions" at rest.
- Scene 4: morph into the misty hills, then stream into the answer card. The question types out as you scroll, and the answer and cited source appear at rest.
- Scene 5: morph into the tea tin, then form the leaf icon.
- The progress bar fills; then the stage unpins and the tailored landing page scrolls up.
- Scrolling back up rewinds every step.
- No console errors.

- [ ] **Step 7: Manual check: re-pick and unmount**

Scroll back to the picker and click Banking: the story rebuilds for banking. Scroll through again. `read_console_messages` with `onlyErrors: true` must show no `removeChild` or other errors.

- [ ] **Step 8: Manual check: resize**

Mid-story (scene 3), `resize_window` to `width: 1280, height: 720`, then back to `1440 × 900`. The canvas fills the stage with no stretched pixels, the frame matches the scroll position, and scrolling continues to the landing page normally.

- [ ] **Step 9: Manual check: jumps, Skip and Other**

- Mid-story, press End (`computer` `key` `End`), then Home: the page jumps and the frames are right both ways.
- `/?onboarding=reset`, pick Tea, scroll to scene 2, click "Skip to site": you land on the page. Scroll back up into the story: it still scrubs. `javascript_tool`: `JSON.parse(localStorage['echo.onboarding']).status` is `"done"`.
- Reduced motion: temporarily change `const MOTION = motionOK(window);` to `const MOTION = false;` in `DesktopOnboarding.jsx`, reload `/?onboarding=reset`, pick Tea. The static story shows and `read_network_requests` with `urlPattern: "ScrollStory"` shows nothing. Revert, and confirm `git diff src/onboarding/desktop/DesktopOnboarding.jsx` contains only this task's edits.

- [ ] **Step 10: Commit**

```bash
git add package.json package-lock.json src/onboarding/desktop/ScrollStory.jsx src/onboarding/desktop/DesktopOnboarding.jsx src/onboarding/desktop/desktop.css
git commit -m "Add the scroll-driven desktop story: GSAP pins the stage and scroll drives the pixel swarm

Co-Authored-By: <your model> <noreply@anthropic.com>"
```

---

### Task 6: Final verification

**Files:** none changed unless a check fails (then fix in the owning file and commit with a sentence describing the fix).

- [ ] **Step 1: Tests and build**

Run: `npm test && npm run build`
Expected: all pass. Record the gzip sizes of `main-*.js`, `DesktopOnboarding-*.js` and `ScrollStory-*.js`.

- [ ] **Step 2: Manual check: all industries**

At 1440×900, for each of the six industries: `/?onboarding=reset`, pick it, scroll to the end. Each scene shows that industry's photos, record pictures, answer and icon, and the tailored landing page follows.

- [ ] **Step 3: Manual check: small screens**

At 1280×720 and 1024×700, go through Tea. The text card, record cards, answer card and icon don't overlap or clip, and every button is reachable.

- [ ] **Step 4: Manual check: keyboard only**

`/?onboarding=reset`. Tab to a tile, press Enter, then use Space and Page Down to scroll through the story. Focus rings are visible, and "Skip to site" is reachable by keyboard.

- [ ] **Step 5: Manual check: phones unchanged**

`resize_window` preset `mobile`, `/?onboarding=reset`. The mobile picker and journey work as before, and no `DesktopOnboarding` or `ScrollStory` request appears.

- [ ] **Step 6: Reset and report**

`resize_window` preset `desktop`. Report the test count, chunk sizes and the results of every check, with screenshots of scenes 1, 3 and 5 for one industry. List anything that failed or was skipped.
