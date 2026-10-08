# /experience River of Data Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the `/experience` tower page with a scroll-driven three.js "river of data" story. It shows records moving from an organisation, through Echo Spaces, into a cloud and back out as answers.

**Architecture:**
- All motion is a pure function of scroll progress `p` (0–6), computed in `story.js` with no three.js, so it can be tested and rewinds exactly.
- `RiverScene.js` turns those numbers into a dusk three.js world.
- `RiverCanvas.jsx` loads it with a dynamic import and drives it from scroll.
- `ExperiencePage.jsx` renders the page: real DOM captions over a sticky canvas, or `StaticStory` (six still SVG cards) when motion is unwelcome or WebGL fails.

**Tech Stack:** Vite 8 multi-page build, React 19, three.js ^0.186.1 (already a dependency), Vitest 5 (node environment, no jsdom).

**Spec:** `docs/superpowers/specs/2026-10-08-experience-river-design.md`

All paths below are relative to `landing/` unless they start with `docs/`. Run commands from `landing/`.

## Global Constraints

- Native page scroll only: no wheel, touch or key interception, and no `body` overflow locking.
- Dusk palette only. Background and fog `#0b1220`, ground `#111a2e`, river `#1d4ed8`, building `#1e293b`, cloud `#334155`, records `#ffffff` / `#f59e0b` / `#22c55e` (paper / photo / drawing), glow `#2563eb` / `#60a5fa`.
- Stage copy is exactly the six `STAGES` entries in Task 2. The answer card is labelled "Example".
- three.js is imported only by `src/experience/river/RiverScene.js`, which is reached only through a dynamic `import()` in `RiverCanvas.jsx`.
- Fallback rule: show `StaticStory` when `motionOK(window)` is false or WebGL fails to start.
- Quality levels:
  - full: 72 records, 900 stars, 70 trees, 120 fireflies, pixel ratio ≤ 2.
  - lite: 36 records, 450 stars, 35 trees, 0 fireflies, pixel ratio ≤ 1.5.
  - lite is used when `isPhone(window)` is true or `navigator.hardwareConcurrency <= 4`.
- The canvas is `aria-hidden="true"`. Captions are DOM text: one `h1` on the page, stage headings are `h2`. Step chips are `<button>`s.
- On phones, the caption card is at most 35% of the screen height and the step chips show numbers only (labels stay in the accessible name).
- Never stage or commit `src/App.jsx`, `src/content.js`, `../.claude/launch.json`, `../ARCHITECTURE*.md` or `../.claude/skills/`. They are the user's own uncommitted work. Always `git add` explicit paths, never `-A` or `.`.
- Match the house style: two-space indent, single quotes, short "why" comments above functions, no TypeScript.

## Review Focus

1. **Scrolling across a stage boundary (p = 1, 3, 4, 5):** records must not jump. The Task 2 continuity test pins this.
2. **A story section no taller than the viewport, or a zoomed-out browser:** progress must stay a finite 0–6, never NaN. The Task 2 `progressFrom` edge tests pin this.
3. **A portrait phone (aspect < 1):** the camera must pull back so the scene fits, never move closer. The Task 2 `cameraAt` aspect test pins this.
4. **A browser without WebGL:** `createRiverScene` must throw so `RiverCanvas` can switch to the static story, not leave a blank canvas. The Task 4 test pins this.
5. **No `window` (server render, or a test):** the page renders the static story with all six headings and no canvas. The Task 6 test pins this.

---

## File Structure

| File | Status | Responsibility |
|---|---|---|
| `src/experience/river/story.js` | Create | Stage copy, answer copy, progress/stage/camera/record maths, river curve, seeded random. No three.js. |
| `src/experience/river/story.test.js` | Create | Unit tests for story.js. |
| `src/experience/river/fallback.js` | Create | `prefersStatic(win)`, `qualityFor(win)`, `QUALITY`. |
| `src/experience/river/fallback.test.js` | Create | Unit tests for fallback.js. |
| `src/experience/river/RiverScene.js` | Create | `buildWorld(level)` (three.js scene, no renderer) and `createRiverScene(canvas, level)`. |
| `src/experience/river/RiverScene.test.js` | Create | Node tests for buildWorld and the no-WebGL throw. |
| `src/experience/river/StaticStory.jsx` | Create | Fallback: six cards with SVG art, plus `AnswerCard`. |
| `src/experience/river/StaticStory.test.jsx` | Create | renderToString test. |
| `src/experience/river/RiverCanvas.jsx` | Create | React wrapper: dynamic import, scroll/resize, pause when hidden, dispose. |
| `src/experience/river/river.css` | Create | Page styles. |
| `src/experience/ExperiencePage.jsx` | Rewrite | Page layout, captions, chips, fallback choice. |
| `src/experience/ExperiencePage.test.jsx` | Create | renderToString test of the no-window path. |
| `src/experience/ArchiveBuilding3D.jsx`, `src/experience/experience.css`, `src/experience/experience.test.js`, `src/experience/models/`, `models/index.html`, `src/models.jsx` | Delete | Old tower and `/models`. |
| `vite.config.js` | Modify | Drop the `models` input and `models` from the clean-URL regex. |
| `experience/index.html` | Modify | New title, description and theme colour. |
| `public/sitemap.xml` | Modify | Add `/experience`. |

---

### Task 1: Snapshot the current 3D work before replacing it

The user's tower page, `/models` and the mechanical fixes are uncommitted. Committing them first makes the later deletions recoverable from git history.

**Files:**
- Commit as-is (no edits):
  - `experience/index.html`, `models/index.html`
  - `src/experience.jsx`, `src/models.jsx`, `src/experience/` (whole folder)
  - `src/SiteChrome.jsx`, `src/styles.css`, `vite.config.js`
  - `package.json`, `package-lock.json`

**Interfaces:**
- Consumes: nothing.
- Produces: a commit containing the old `/experience` and `/models` code.

- [ ] **Step 1: Run the test suite**

Run: `npm test`
Expected: all tests PASS. If anything fails, stop and report: do not commit a red tree.

- [ ] **Step 2: Commit only the listed paths**

```bash
git add experience/index.html models/index.html src/experience.jsx src/models.jsx src/experience src/SiteChrome.jsx src/styles.css vite.config.js package.json package-lock.json
git status --short
```

Expected: `src/App.jsx` and `src/content.js` still show as ` M` (unstaged). Nothing under `../.claude/` or `../ARCHITECTURE*` is staged.

```bash
git commit -m "Snapshot the 3D tower /experience and /models pages with their WebGL fallback and cleanup fixes

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Story maths (`story.js`)

**Files:**
- Create: `src/experience/river/story.js`
- Test: `src/experience/river/story.test.js`

**Interfaces:**
- Produces:
  - `STAGE_COUNT = 6`
  - `STAGES: { chip, heading, body }[]` (6 entries)
  - `ANSWER: { text, source }`
  - `clamp(v, a=0, b=1)`, `lerp(a, b, t)`, `ease(t)`
  - `seeded(seed) → () => number in (0,1)`
  - `progressFrom(rect: { top, height }, viewportHeight) → number 0–6`
  - `stageAt(p) → int 0–5`
  - `CAMERA_STOPS: { pos: [x,y,z], look: [x,y,z] }[]` (7 entries)
  - `cameraAt(p, aspect) → { pos: [x,y,z], look: [x,y,z] }`
  - `riverAt(u) → [x,y,z]` for u in 0–1
  - `CLUSTERS: [x,y,z][]` (3 entries)
  - `PERSON = [24, 0, 3]`, `PERSON_HEAD = [24, 4.6, 3]`, `CLOUD_EXIT = [14, 10, 1]`
  - `makeRecords(count, rnd?) → { kind, start, lane, t0, star, match }[]`
  - `recordAt(record, p) → { pos: [x,y,z], scale, glow, spin: [x,y,z] }`
  - `effectsAt(p) → { links, beam, answer }`, each 0–1 (links up to 0.8)

- [ ] **Step 1: Write the failing tests**

`src/experience/river/story.test.js`:

```js
import { describe, it, expect } from 'vitest';
import {
  STAGES, ANSWER, stageAt, progressFrom, cameraAt, CAMERA_STOPS, riverAt,
  makeRecords, recordAt, effectsAt, PERSON_HEAD,
} from './story.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('copy', () => {
  it('has six stages, each with a chip, heading and body', () => {
    expect(STAGES).toHaveLength(6);
    for (const s of STAGES) expect(s.chip && s.heading && s.body).toBeTruthy();
  });
  it('has an example answer with its source', () => {
    expect(ANSWER.text).toContain('1958');
    expect(ANSWER.source).toContain('Estate ledger');
  });
});

describe('stageAt', () => {
  it.each([[-1, 0], [0, 0], [0.99, 0], [1, 1], [4.5, 4], [5.5, 5], [6, 5], [9, 5]])('p=%s is stage %s', (p, k) => {
    expect(stageAt(p)).toBe(k);
  });
});

describe('progressFrom', () => {
  it('is 0 at the top, 3 halfway and 6 at the end', () => {
    expect(progressFrom({ top: 0, height: 7000 }, 1000)).toBe(0);
    expect(progressFrom({ top: -3000, height: 7000 }, 1000)).toBe(3);
    expect(progressFrom({ top: -6000, height: 7000 }, 1000)).toBe(6);
  });
  it('clamps before and after the story', () => {
    expect(progressFrom({ top: 500, height: 7000 }, 1000)).toBe(0);
    expect(progressFrom({ top: -9999, height: 7000 }, 1000)).toBe(6);
  });
  it('stays finite when the story is no taller than the viewport', () => {
    expect(Number.isFinite(progressFrom({ top: -10, height: 800 }, 1000))).toBe(true);
    expect(Number.isFinite(progressFrom({ top: 0, height: 1000 }, 1000))).toBe(true);
  });
});

describe('cameraAt', () => {
  it('holds at a stage stop early in the stage', () => {
    const c = cameraAt(2.2, 16 / 9);
    CAMERA_STOPS[2].pos.forEach((v, i) => expect(c.pos[i]).toBeCloseTo(v));
    CAMERA_STOPS[2].look.forEach((v, i) => expect(c.look[i]).toBeCloseTo(v));
  });
  it('reaches the last stop at the end', () => {
    const end = cameraAt(6, 16 / 9);
    CAMERA_STOPS[6].pos.forEach((v, i) => expect(end.pos[i]).toBeCloseTo(v));
  });
  it('pulls back, never in, on a portrait screen', () => {
    const wide = cameraAt(3.1, 16 / 9), tall = cameraAt(3.1, 0.5);
    expect(tall.look).toEqual(wide.look);
    expect(dist(tall.pos, tall.look)).toBeGreaterThan(dist(wide.pos, wide.look));
  });
});

describe('riverAt', () => {
  it('starts by the building, is flat at the bend and ends in the cloud', () => {
    expect(riverAt(0)).toEqual([-26, 0.05, 2]);
    riverAt(0.55).forEach((v, i) => expect(v).toBeCloseTo([-4, 0.05, 0][i]));
    expect(riverAt(1)[1]).toBeGreaterThan(8);
  });
});

describe('records', () => {
  const records = makeRecords(72);

  it('are the same every time (seeded)', () => {
    expect(makeRecords(72)).toEqual(records);
  });
  it('include matches at both quality levels', () => {
    expect(records.some(r => r.match)).toBe(true);
    expect(makeRecords(36).some(r => r.match)).toBe(true);
  });
  it('are a pure function of p, so scrolling back rewinds exactly', () => {
    const r = records[5];
    const before = recordAt(r, 2.3);
    recordAt(r, 5.1);
    recordAt(r, 0.4);
    expect(recordAt(r, 2.3)).toEqual(before);
  });
  it.each([1, 3, 4, 5])('do not jump at the stage boundary p=%s', p => {
    for (const r of records) expect(dist(recordAt(r, p - 1e-6).pos, recordAt(r, p).pos)).toBeLessThan(0.05);
  });
  it('sit in their cluster at the end of Index', () => {
    for (const r of records) expect(recordAt(r, 4).pos).toEqual(r.star);
  });
  it('only matches leave the cluster for the person in Insight', () => {
    for (const r of records) {
      const moved = dist(recordAt(r, 5.8).pos, r.star) > 0.01;
      expect(moved).toBe(r.match);
    }
    const lead = records.find(r => r.match);
    expect(dist(recordAt(lead, 6).pos, PERSON_HEAD)).toBeLessThan(dist(lead.star, PERSON_HEAD));
  });
  it('glow after the scanner and glow brighter when matched', () => {
    const r = records.find(x => x.match);
    expect(recordAt(r, 0.5).glow).toBe(0);
    expect(recordAt(r, 2.9).glow).toBeGreaterThan(0);
    expect(recordAt(r, 5).glow).toBeGreaterThan(recordAt(r, 4).glow);
  });
});

describe('effectsAt', () => {
  it('shows links in Ask, the beam in Insight and the answer near the end', () => {
    expect(effectsAt(4)).toEqual({ links: 0, beam: 0, answer: 0 });
    expect(effectsAt(4.8).links).toBeCloseTo(0.8);
    expect(effectsAt(5.7).beam).toBe(1);
    expect(effectsAt(5.4).answer).toBe(0);
    expect(effectsAt(6).answer).toBe(1);
  });
});
```

(At p = 5.8, `(5.8 - 5) * 1.3 - t0 > 0.69` for every record because `t0 < 0.35`, so every match has visibly moved.)

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/experience/river/story.test.js`
Expected: FAIL with "Failed to resolve import './story.js'".

- [ ] **Step 3: Write `story.js`**

```js
// The river-of-data story as pure data and maths (no three.js), so it can be tested and scrolling back up rewinds exactly.
// p is scroll progress through the story: 0 at the top, 6 at the end; stage k covers [k, k + 1).

export const STAGE_COUNT = 6;

export const STAGES = [
  { chip: 'Create', heading: 'Your history starts the moment a record is made.', body: 'Papers, photos, drawings and emails pile up across the organisation, year after year.' },
  { chip: 'Add', heading: 'Add what you already have.', body: 'Bulk upload, no special setup. Every item passes a scanner and becomes a safe digital copy.' },
  { chip: 'Catalogue', heading: 'Everything gets catalogued for you.', body: 'Dates, people and places are picked up automatically, and records sort themselves.' },
  { chip: 'Index', heading: 'Echo Spaces learns what each record means.', body: 'In your cloud, related records gather together by meaning, not just by name.' },
  { chip: 'Ask', heading: 'Anyone can ask a question in plain words.', body: '“When did we first export to Russia?” The records that matter light up.' },
  { chip: 'Insight', heading: 'Answers come back with their sources.', body: 'Every answer links to the exact pages it came from, so your team can trust it.' },
];

// Made-up example, labelled as such on the page
export const ANSWER = {
  text: 'The first recorded shipment left Colombo in March 1958: 120 chests for a buyer in Moscow.',
  source: 'Estate ledger, 1958 · page 42 — “120 chests BOP, shipped for Moscow”',
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// A repeatable random stream (Park–Miller), so every visit and every test sees the same scene
export const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Progress 0–6 from the story section's bounding rect; the story spans its height minus one screen
export const progressFrom = (rect, viewportHeight) => clamp(-rect.top / Math.max(1, rect.height - viewportHeight)) * STAGE_COUNT;

export const stageAt = p => Math.min(STAGE_COUNT - 1, Math.max(0, Math.floor(p)));

// One camera stop per stage, plus the final resting stop
export const CAMERA_STOPS = [
  { pos: [-31, 7, 22], look: [-29, 3, 0] },
  { pos: [-20, 6, 18], look: [-17, 1.5, 0] },
  { pos: [-8, 7, 17], look: [-6, 1, 0] },
  { pos: [4, 12, 24], look: [10, 8, -1] },
  { pos: [14, 13, 22], look: [14, 10, -1] },
  { pos: [20, 9, 22], look: [20, 6, 0] },
  { pos: [22, 8, 20], look: [21, 5, 0] },
];

// Holds at a stage's stop for the first 45% of it, then eases to the next. Narrow screens pull back so the scene fits.
export function cameraAt(p, aspect) {
  const k = stageAt(p), t = ease(clamp((p - k - 0.45) / 0.55));
  const a = CAMERA_STOPS[k], b = CAMERA_STOPS[k + 1];
  const look = mix(a.look, b.look, t), pos = mix(a.pos, b.pos, t);
  const zoom = Math.max(1, 1.6 / aspect);
  return { pos: pos.map((v, i) => look[i] + (v - look[i]) * zoom), look };
}

// The river's centre line: flat from the building to the bend (u ≤ 0.55), then a curve rising into the cloud
const BEND = [-4, 0.05, 0], RISE = [8, 0.3, 0];
export const CLOUD_EXIT = [14, 10, 1];
export function riverAt(u) {
  if (u <= 0.55) return mix([-26, 0.05, 2], BEND, u / 0.55);
  const t = (u - 0.55) / 0.45, m = 1 - t;
  return BEND.map((v, i) => m * m * v + 2 * m * t * RISE[i] + t * t * CLOUD_EXIT[i]);
}

// Where each kind of record gathers in the cloud: paper, photo, drawing
export const CLUSTERS = [[10.6, 10.6, 1.2], [14, 11.8, 2], [17.4, 10.6, 2.8]];
export const PERSON = [24, 0, 3];
export const PERSON_HEAD = [24, 4.6, 3];

// Each record's fixed traits. kind 0 paper, 1 photo, 2 drawing; t0 staggers it along the river; match lights up for the question.
export function makeRecords(count, rnd = seeded(7)) {
  return Array.from({ length: count }, (_, i) => {
    const kind = i % 3, [cx, cy, cz] = CLUSTERS[kind];
    const start = [-31 + (rnd() - 0.5) * 5, 1 + rnd() * 5, 4.8 + rnd() * 0.4];
    const t0 = rnd() * 0.35;
    const star = [cx + (rnd() - 0.5) * 3.2, cy + (rnd() - 0.5) * 2.2, cz + (rnd() - 0.5) * 2];
    const match = kind === 0 && rnd() < 0.7;
    return { kind, start, lane: (kind - 1) * 1.4, t0, star, match };
  });
}

const SCANNED = 0.84, LIT = 1.4, SPUN = [3, 4, 0];

// One record's pose at progress p. Each stage ends exactly where the next begins, so nothing jumps at a boundary.
export function recordAt(r, p) {
  if (p < 1) { // appear in the building's windows, then step out of the door
    const grow = ease(clamp(p * 1.4 - r.t0));
    const out = clamp((p - 0.4 - r.t0) / (0.6 - r.t0));
    const door = [-26, 0.35 + Math.sin(4 + r.t0 * 20) * 0.08, 2 + r.lane * 0.2];
    return { pos: mix(r.start, door, out), scale: Math.max(grow, 0.001), glow: 0, spin: [0, 0, 0] };
  }
  if (p < 3) { // float down the river as a strung-out stream, glow after the scanner gate, split into lanes by kind
    const u = (p - 1) / 2;
    const x = Math.max(-26, lerp(-26 - r.t0 * 40, -4, u));
    const laneT = clamp((x + 10) / 6);
    const y = 0.35 + Math.sin(p * 4 + r.t0 * 20) * 0.08 * (1 - u);
    const scanned = x > -14;
    return { pos: [x, y, lerp(2 + r.lane * 0.2, r.lane, laneT)], scale: 1, glow: scanned ? SCANNED : 0, spin: [0, scanned ? (x + 4) * 0.3 : 0, 0] };
  }
  if (p < 4) { // rise along the river into the cloud and settle into the cluster for its kind
    const t = ease(clamp((p - 3 - r.t0 * 0.4) / (1 - r.t0 * 0.4)));
    const onRiver = riverAt(0.55 + t * 0.45);
    const s = clamp(t * 1.6 - 0.6);
    return { pos: mix([onRiver[0], onRiver[1] + 0.3, onRiver[2] + r.lane], r.star, s), scale: lerp(1, 0.55, s), glow: SCANNED, spin: [t * 3, t * 4, 0] };
  }
  // Ask and Insight: matches light up, then stream down to the person
  const lit = r.match ? clamp((p - 4) * 2) : 0;
  const go = r.match ? ease(clamp((p - 5) * 1.3 - r.t0)) : 0;
  return { pos: mix(r.star, PERSON_HEAD, go), scale: lerp(0.55, 0.2, go), glow: SCANNED + lit * LIT, spin: SPUN };
}

// Strength of the stage 5–6 effects: link lines between matches, the answer beam and the answer card
export const effectsAt = p => ({
  links: clamp((p - 4.2) * 2) * 0.8,
  beam: clamp((p - 5) * 1.5),
  answer: clamp((p - 5.4) * 3),
});
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/experience/river/story.test.js`
Expected: PASS (all tests).

If the `p=3` boundary test fails, check the stage 2–3 z formula: at x = −4, `laneT` must be 1 so z equals `r.lane`, which matches `riverAt(0.55)[2] + r.lane = r.lane`.

- [ ] **Step 5: Commit**

```bash
git add src/experience/river/story.js src/experience/river/story.test.js
git commit -m "Add the river story maths: stages, camera stops and record poses as pure functions of scroll

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Fallback and quality choice (`fallback.js`)

**Files:**
- Create: `src/experience/river/fallback.js`
- Test: `src/experience/river/fallback.test.js`

**Interfaces:**
- Consumes:
  - `motionOK(win)` from `src/onboarding/PixelSwarm.js`: false with reduced motion, Save-Data, 2G or no canvas.
  - `isPhone(win)` from `src/onboarding/state.js`: matches `(max-width: 767px) and (pointer: coarse)`.
- Produces:
  - `prefersStatic(win) → boolean`
  - `qualityFor(win) → 'full' | 'lite'`
  - `QUALITY: { full: {records, stars, trees, fireflies, pixelRatio}, lite: {...} }`

Ruling: the spec names this function `useStatic`. It is renamed `prefersStatic` because a `use…` name marks a React hook, and this is a plain function.

- [ ] **Step 1: Write the failing tests**

`src/experience/river/fallback.test.js`:

```js
import { describe, it, expect } from 'vitest';
import { prefersStatic, qualityFor, QUALITY } from './fallback.js';

// A window stand-in, the same shape the onboarding tests use
function win({ reduce = false, saveData = false, effectiveType = '4g', canvas = true, phone = false, cores = 8 } = {}) {
  return {
    matchMedia: q => ({ matches: (reduce && q === '(prefers-reduced-motion: reduce)') || (phone && q.includes('max-width: 767px')) }),
    navigator: { connection: { saveData, effectiveType }, hardwareConcurrency: cores },
    document: { createElement: () => ({ getContext: () => (canvas ? {} : null) }) },
  };
}

describe('prefersStatic', () => {
  it('is false on a normal desktop', () => expect(prefersStatic(win())).toBe(false));
  it.each([
    ['reduced motion', { reduce: true }],
    ['Save-Data', { saveData: true }],
    ['2G', { effectiveType: '2g' }],
    ['no canvas', { canvas: false }],
  ])('is true with %s', (_, opts) => expect(prefersStatic(win(opts))).toBe(true));
});

describe('qualityFor', () => {
  it('is full on a desktop with plenty of cores', () => expect(qualityFor(win())).toBe('full'));
  it('is lite on a phone', () => expect(qualityFor(win({ phone: true }))).toBe('lite'));
  it('is lite with 4 cores or fewer', () => expect(qualityFor(win({ cores: 4 }))).toBe('lite'));
});

describe('QUALITY', () => {
  it('halves the scene for lite and drops the fireflies', () => {
    expect(QUALITY.full).toEqual({ records: 72, stars: 900, trees: 70, fireflies: 120, pixelRatio: 2 });
    expect(QUALITY.lite).toEqual({ records: 36, stars: 450, trees: 35, fireflies: 0, pixelRatio: 1.5 });
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/experience/river/fallback.test.js`
Expected: FAIL with "Failed to resolve import './fallback.js'".

- [ ] **Step 3: Write `fallback.js`**

```js
// Who gets the 3D river, and how much of it. Shares the onboarding's rules for motion and phones.
import { motionOK } from '../../onboarding/PixelSwarm.js';
import { isPhone } from '../../onboarding/state.js';

// Six still cards instead of 3D for reduced motion, Save-Data, 2G or no canvas
export const prefersStatic = win => !motionOK(win);

// Phones and low-core machines get a lighter scene
export const qualityFor = win => (isPhone(win) || win.navigator?.hardwareConcurrency <= 4 ? 'lite' : 'full');

export const QUALITY = {
  full: { records: 72, stars: 900, trees: 70, fireflies: 120, pixelRatio: 2 },
  lite: { records: 36, stars: 450, trees: 35, fireflies: 0, pixelRatio: 1.5 },
};
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/experience/river/fallback.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/experience/river/fallback.js src/experience/river/fallback.test.js
git commit -m "Choose between the 3D river and the static story, and between full and lite quality

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: The three.js world (`RiverScene.js`)

**Files:**
- Create: `src/experience/river/RiverScene.js`
- Test: `src/experience/river/RiverScene.test.js`

**Interfaces:**
- Consumes:
  - From story.js: `makeRecords`, `recordAt`, `effectsAt`, `riverAt`, `cameraAt`, `seeded`, `PERSON`, `PERSON_HEAD`, `CLOUD_EXIT`.
  - From fallback.js: `QUALITY`.
  - From `../disposeScene.js`: `disposeScene(scene)`.
- Produces:
  - `buildWorld(level: 'full'|'lite') → { scene, records: { mesh, data }[], fireflies: THREE.Points|null, pose(p), tick(seconds) }`
  - `createRiverScene(canvas, level) → { render(p), tick(seconds), resize(), dispose() }`. It throws if WebGL can't start.

- [ ] **Step 1: Write the failing tests**

`src/experience/river/RiverScene.test.js`:

```js
import { describe, it, expect } from 'vitest';
import { buildWorld, createRiverScene } from './RiverScene.js';
import { recordAt } from './story.js';
import { disposeScene } from '../disposeScene.js';

describe('buildWorld', () => {
  it('has 72 records at full quality and 36 at lite', () => {
    expect(buildWorld('full').records).toHaveLength(72);
    expect(buildWorld('lite').records).toHaveLength(36);
  });
  it('drops the fireflies at lite quality', () => {
    expect(buildWorld('full').fireflies).not.toBeNull();
    expect(buildWorld('lite').fireflies).toBeNull();
  });
  it('poses each record where story.js says', () => {
    const world = buildWorld('lite');
    world.pose(4.5);
    for (const { mesh, data } of world.records) {
      const want = recordAt(data, 4.5);
      mesh.position.toArray().forEach((v, i) => expect(v).toBeCloseTo(want.pos[i]));
      expect(mesh.material.emissiveIntensity).toBeCloseTo(want.glow);
    }
  });
  it('keeps the ambient motion going without throwing', () => {
    const world = buildWorld('full');
    expect(() => { world.tick(0); world.tick(12.5); }).not.toThrow();
  });
  it('can be freed', () => {
    expect(() => disposeScene(buildWorld('lite').scene)).not.toThrow();
  });
});

describe('createRiverScene', () => {
  it('throws when the browser has no WebGL, so the page can fall back', () => {
    const canvas = { getContext: () => null, addEventListener() {}, removeEventListener() {}, style: {} };
    expect(() => createRiverScene(canvas, 'lite')).toThrow();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/experience/river/RiverScene.test.js`
Expected: FAIL with "Failed to resolve import './RiverScene.js'".

- [ ] **Step 3: Write `RiverScene.js`**

```js
// The river of data in three.js: builds the dusk world once, then poses it for scroll progress p (0–6).
// Every story movement comes from story.js; this file only turns those numbers into meshes.
import * as THREE from 'three';
import { QUALITY } from './fallback.js';
import { makeRecords, recordAt, effectsAt, riverAt, cameraAt, seeded, PERSON, PERSON_HEAD, CLOUD_EXIT } from './story.js';
import { disposeScene } from '../disposeScene.js';

const DUSK = { bg: 0x0b1220, ground: 0x111a2e, river: 0x1d4ed8, building: 0x1e293b, roof: 0x334155, cloud: 0x334155, glow: 0x2563eb, light: 0x60a5fa };
const KINDS = [0xffffff, 0xf59e0b, 0x22c55e]; // paper, photo, drawing

function points(scene, positions, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pts = new THREE.Points(geo, material);
  scene.add(pts);
  return pts;
}

// Sky, hills, a distant town, trees and fireflies: atmosphere only, nothing here moves with scroll
function addBackground(scene, q, rnd) {
  const sky = new Float32Array(q.stars * 3);
  for (let i = 0; i < q.stars; i++) {
    const th = rnd() * Math.PI * 2, ph = rnd() * Math.PI * 0.42, r = 140;
    sky.set([Math.cos(th) * Math.sin(ph) * r, Math.cos(ph) * r * 0.8 + 6, Math.sin(th) * Math.sin(ph) * r - 30], i * 3);
  }
  points(scene, sky, new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.55, fog: false, transparent: true, opacity: 0.85 }));

  const moon = new THREE.Mesh(new THREE.SphereGeometry(4, 32, 16), new THREE.MeshBasicMaterial({ color: 0xe0e7ff, fog: false }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 16), new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.12, fog: false }));
  moon.position.set(70, 26, -110);
  halo.position.copy(moon.position);
  scene.add(moon, halo);

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x15213b, flatShading: true, roughness: 1 });
  for (let i = 0; i < 16; i++) {
    const h = 8 + rnd() * 14, hill = new THREE.Mesh(new THREE.ConeGeometry(10 + rnd() * 10, h, 5), hillMat);
    hill.position.set(-70 + i * 10 + rnd() * 6, h / 2 - 0.5, -42 - rnd() * 18);
    hill.rotation.y = rnd() * 3;
    scene.add(hill);
  }

  // A distant town of other organisations, windows lit
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1e293b }), 40);
  const lights = [];
  for (let i = 0; i < 40; i++) {
    const w = 1.5 + rnd() * 2, h = 2 + rnd() * 9, x = -50 + i * 2.6 + rnd(), z = -26 - rnd() * 6;
    towers.setMatrixAt(i, m4.compose(new THREE.Vector3(x, h / 2, z), q0, new THREE.Vector3(w, h, w)));
    for (let k = 0; k < h * 1.2; k++) if (rnd() < 0.55) lights.push(x + (rnd() - 0.5) * w * 0.8, 0.6 + rnd() * (h - 1), z + w / 2 + 0.05);
  }
  scene.add(towers);
  points(scene, new Float32Array(lights), new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.28, transparent: true, opacity: 0.9 }));

  // Trees on both banks: the near bank stays thin so it never blocks the camera, and the building plot stays clear
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.9, 2.6, 6), new THREE.MeshStandardMaterial({ color: 0x1f3b4d, flatShading: true }), q.trees);
  let placed = 0;
  for (let i = 0; i < q.trees; i++) {
    const near = i % 2 === 1, x = -44 + rnd() * 80, z = near ? 6 + rnd() * 3 : -(5.5 + rnd() * 12), s = 0.7 + rnd() * 0.9;
    if (near && x < -24 && x > -38) continue;
    trees.setMatrixAt(placed++, m4.compose(new THREE.Vector3(x, 1.3 * s, z), q0, new THREE.Vector3(s, s, s)));
  }
  trees.count = placed;
  scene.add(trees);

  if (!q.fireflies) return null;
  const seeds = Array.from({ length: q.fireflies }, () => [-40 + rnd() * 70, 0.5 + rnd() * 4, (rnd() - 0.5) * 26, rnd() * 6]);
  const flies = points(scene, new Float32Array(q.fireflies * 3), new THREE.PointsMaterial({ color: 0xa5f3fc, size: 0.22, transparent: true, opacity: 0.8 }));
  flies.userData.seeds = seeds;
  return flies;
}

export function buildWorld(level = 'full') {
  const q = QUALITY[level], rnd = seeded(11);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(DUSK.bg);
  scene.fog = new THREE.Fog(DUSK.bg, 30, 90);
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-10, 20, 12);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.55), sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 60), new THREE.MeshStandardMaterial({ color: DUSK.ground, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // The river ribbon, sampled from the same riverAt() the records follow
  const ribbon = [], idx = [];
  for (let i = 0; i <= 120; i++) {
    const [x, y, z] = riverAt(i / 120);
    ribbon.push(x, y, z - 2.2, x, y, z + 2.2);
    if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); }
  }
  const riverGeo = new THREE.BufferGeometry();
  riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribbon, 3));
  riverGeo.setIndex(idx);
  riverGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(riverGeo, new THREE.MeshStandardMaterial({ color: DUSK.river, transparent: true, opacity: 0.55, side: THREE.DoubleSide })));

  // The organisation's building on the left bank
  const building = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(7, 6, 5), new THREE.MeshStandardMaterial({ color: DUSK.building, roughness: 0.8 }));
  body.position.y = 3;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.4, 4), new THREE.MeshStandardMaterial({ color: DUSK.roof }));
  roof.position.y = 7.2;
  roof.rotation.y = Math.PI / 4;
  building.add(body, roof);
  const winMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x93c5fd, emissiveIntensity: 0.4 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1, 0.1), winMat);
    w.position.set(-2.2 + c * 2.2, 2 + r * 2.2, 2.56);
    building.add(w);
  }
  building.position.set(-31, 0, 2);
  scene.add(building);

  // The scanner gate
  const gateMat = new THREE.MeshStandardMaterial({ color: DUSK.glow, emissive: DUSK.glow, emissiveIntensity: 0.5 });
  const gate = new THREE.Group();
  const postA = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 0.5), gateMat), postB = postA.clone();
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 5.4), gateMat);
  postA.position.set(0, 2.5, -2.6);
  postB.position.set(0, 2.5, 2.6);
  lintel.position.set(0, 5, 0);
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(5, 4.6), new THREE.MeshBasicMaterial({ color: DUSK.light, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  laser.rotation.y = Math.PI / 2;
  laser.position.y = 2.4;
  gate.add(postA, postB, lintel, laser);
  gate.position.set(-14, 0, 1);
  scene.add(gate);

  // The cloud: soft, see-through spheres around the clusters
  const cloudMat = new THREE.MeshStandardMaterial({ color: DUSK.cloud, transparent: true, opacity: 0.22, roughness: 1, depthWrite: false });
  const cloud = new THREE.Group();
  for (const [x, y, z, r] of [[0, 0, 0, 4.2], [4, -0.6, 1, 3.2], [-4, -0.4, -1, 3.4], [1.8, 1.8, -1.4, 3], [-2, 1.5, 1.6, 2.8], [6.5, 0.4, -1, 2.4]]) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), cloudMat);
    puff.position.set(x, y, z);
    cloud.add(puff);
  }
  cloud.position.set(14, 11, -2);
  scene.add(cloud);

  // The person asking, on the right bank
  const personMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: DUSK.light, emissiveIntensity: 0.25 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 1.6, 4, 12), personMat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), personMat);
  torso.position.y = 1.6;
  head.position.y = 3.4;
  const person = new THREE.Group();
  person.add(torso, head);
  person.position.fromArray(PERSON);
  scene.add(person);

  // The records, each with its own material so it can glow on its own
  const recordGeo = new THREE.BoxGeometry(1.5, 0.1, 2);
  const records = makeRecords(q.records).map(data => {
    const mesh = new THREE.Mesh(recordGeo, new THREE.MeshStandardMaterial({ color: KINDS[data.kind], roughness: 0.6, emissive: DUSK.glow, emissiveIntensity: 0 }));
    scene.add(mesh);
    return { mesh, data };
  });

  // Lines between the matching records (Ask)
  const matches = records.filter(r => r.data.match).map(r => new THREE.Vector3(...r.data.star));
  const links = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(matches.flatMap((v, i) => (i ? [matches[i - 1], v] : []))),
    new THREE.LineBasicMaterial({ color: DUSK.glow, transparent: true, opacity: 0 }),
  );
  scene.add(links);

  // The answer beam from the cloud to the person (Insight): a unit cylinder from its base, stretched along the way
  const from = new THREE.Vector3(...CLOUD_EXIT), to = new THREE.Vector3(...PERSON_HEAD);
  const beamLength = from.distanceTo(to);
  const beamGeo = new THREE.CylinderGeometry(0.06, 0.06, 1, 8);
  beamGeo.translate(0, 0.5, 0);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: DUSK.glow, transparent: true, opacity: 0 }));
  beam.position.copy(from);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  scene.add(beam);

  // Pale specks flowing along the river into the cloud
  const speckCount = level === 'lite' ? 130 : 260;
  const specks = Array.from({ length: speckCount }, () => [rnd(), (rnd() - 0.5) * 3.6]);
  const shimmer = points(scene, new Float32Array(speckCount * 3), new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.2, transparent: true, opacity: 0.9 }));

  const fireflies = addBackground(scene, q, rnd);

  function pose(p) {
    for (const { mesh, data } of records) {
      const r = recordAt(data, p);
      mesh.position.fromArray(r.pos);
      mesh.scale.setScalar(r.scale);
      mesh.rotation.set(...r.spin);
      mesh.material.emissiveIntensity = r.glow;
    }
    const fx = effectsAt(p);
    links.material.opacity = fx.links;
    beam.material.opacity = fx.beam * 0.6;
    beam.scale.set(1, beamLength * fx.beam + 0.001, 1);
  }

  // Ambient motion that runs while the visitor isn't scrolling: the scanner's shimmer, the river specks, the fireflies
  function tick(t) {
    laser.material.opacity = 0.12 + 0.12 * Math.sin(t * 3.3);
    const sp = shimmer.geometry.attributes.position;
    specks.forEach(([u, z], i) => {
      const [x, y, rz] = riverAt((u + t * 0.025) % 1);
      sp.array.set([x, y + 0.12, rz + z], i * 3);
    });
    sp.needsUpdate = true;
    if (fireflies) {
      const fp = fireflies.geometry.attributes.position;
      fireflies.userData.seeds.forEach(([x, y, z, o], i) => fp.array.set([x + Math.sin(t * 0.4 + o) * 1.2, y + Math.sin(t * 0.9 + o * 2) * 0.5, z + Math.cos(t * 0.3 + o) * 1.2], i * 3));
      fp.needsUpdate = true;
    }
  }

  pose(0);
  tick(0);
  return { scene, records, fireflies, pose, tick };
}

// The world plus a renderer and camera. Throws when WebGL can't start; RiverCanvas catches that and shows the static story.
export function createRiverScene(canvas, level) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(QUALITY[level].pixelRatio, globalThis.devicePixelRatio || 1));
  const world = buildWorld(level);
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 200);
  let p = 0;

  const draw = () => {
    const c = cameraAt(p, camera.aspect);
    camera.position.fromArray(c.pos);
    camera.lookAt(...c.look);
    renderer.render(world.scene, camera);
  };

  return {
    render(next) { p = next; world.pose(p); draw(); },
    tick(seconds) { world.tick(seconds); draw(); },
    resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return; // hidden or not laid out yet: keep the last good size
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    },
    dispose() { disposeScene(world.scene); renderer.dispose(); },
  };
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx vitest run src/experience/river/RiverScene.test.js`
Expected: PASS.

If the no-WebGL test fails because the error is thrown asynchronously or not at all, check the three.js version's `WebGLRenderer`. In r186 it throws `Error creating WebGL context.` when `getContext` returns null. If it doesn't, add an explicit guard at the top of `createRiverScene`, then re-run:

```js
if (!canvas.getContext('webgl2') && !canvas.getContext('webgl')) throw new Error('WebGL unavailable');
```

- [ ] **Step 5: Commit**

```bash
git add src/experience/river/RiverScene.js src/experience/river/RiverScene.test.js
git commit -m "Build the dusk river world in three.js, posed from the story maths

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: The static story (`StaticStory.jsx`)

**Files:**
- Create: `src/experience/river/StaticStory.jsx`
- Test: `src/experience/river/StaticStory.test.jsx`

**Interfaces:**
- Consumes: `STAGES` and `ANSWER` from story.js.
- Produces:
  - `export default function StaticStory()`: a `<section class="river-static">` with an `<ol>` of six `<li>`, each holding an SVG, a kicker, an `<h2>` and a body, followed by an `AnswerCard`.
  - `export function AnswerCard({ ref, className })`: the example answer card. In React 19, `ref` is a plain prop.

- [ ] **Step 1: Write the failing test**

`src/experience/river/StaticStory.test.jsx`:

```jsx
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import StaticStory from './StaticStory.jsx';
import { STAGES, ANSWER } from './story.js';

describe('StaticStory', () => {
  const html = renderToString(<StaticStory />);

  it('shows all six stages as headings, in order', () => {
    const at = STAGES.map(s => html.indexOf(`<h2>${s.heading}</h2>`));
    expect(at.every(i => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
  it('has one decorative illustration per stage', () => {
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)).toHaveLength(6);
  });
  it('labels the answer as an example', () => {
    expect(html).toContain('Example answer');
    expect(html).toContain('120 chests');
    expect(ANSWER.source).toContain('page 42');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/experience/river/StaticStory.test.jsx`
Expected: FAIL with "Failed to resolve import './StaticStory.jsx'".

- [ ] **Step 3: Write `StaticStory.jsx`**

```jsx
// The river story without 3D: six still cards for visitors who asked for less motion, are saving data or have no WebGL.
import { STAGES, ANSWER } from './story.js';

const KIND = ['#ffffff', '#f59e0b', '#22c55e']; // paper, photo, drawing
const GLOW = '#2563eb';

// Dots grouped by kind in the cloud, the same three clusters as the 3D scene
const DOTS = Array.from({ length: 18 }, (_, i) => [160 + (i % 3) * 40 + ((i * 37) % 20) - 10, 56 + ((i * 53) % 24) - 12, i % 3]);

const Cloud = ({ lit = false }) => (
  <g>
    <ellipse cx="200" cy="56" rx="92" ry="38" fill="#334155" opacity=".5" />
    {DOTS.map(([x, y, k], i) => <circle key={i} cx={x} cy={y} r="3" fill={lit && k === 0 ? GLOW : KIND[k]} />)}
    {lit && <polyline points={DOTS.filter(d => d[2] === 0).map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={GLOW} strokeWidth="1.2" />}
  </g>
);
const Person = () => (
  <g fill="#e2e8f0">
    <circle cx="276" cy="94" r="7" />
    <rect x="269" y="103" width="14" height="24" rx="7" />
  </g>
);

const ART = [
  <g key="create">
    <rect x="40" y="62" width="70" height="56" fill="#1e293b" />
    <path d="M34 64 L75 36 L116 64Z" fill="#334155" />
    {[0, 1, 2].map(i => <rect key={i} x={50 + i * 20} y="76" width="12" height="10" fill="#93c5fd" />)}
    {[0, 1, 2].map(i => <rect key={`r${i}`} x={122 + i * 18} y="124" width="12" height="4" fill={KIND[i]} />)}
  </g>,
  <g key="add" fill={GLOW}>
    <rect x="150" y="70" width="6" height="62" />
    <rect x="190" y="70" width="6" height="62" />
    <rect x="150" y="66" width="46" height="6" />
    {[0, 1, 2, 3, 4].map(i => <rect key={i} x={60 + i * 34} y="126" width="14" height="4" fill={KIND[i % 3]} />)}
  </g>,
  <g key="catalogue">
    {[0, 1, 2].map(lane => [0, 1, 2, 3].map(i => <rect key={`${lane}-${i}`} x={110 + i * 40} y={118 + lane * 8} width="16" height="4" fill={KIND[lane]} />))}
  </g>,
  <g key="index"><Cloud /></g>,
  <g key="ask"><Cloud lit /><Person /></g>,
  <g key="insight">
    <Cloud lit />
    <line x1="200" y1="76" x2="276" y2="88" stroke={GLOW} strokeWidth="2.5" />
    <Person />
  </g>,
];

function Art({ k }) {
  return (
    <svg viewBox="0 0 320 160" aria-hidden="true" focusable="false">
      <rect width="320" height="160" fill="#0b1220" />
      <rect y="112" width="320" height="48" fill="#111a2e" />
      <path d="M0 132 C 120 126, 180 140, 320 128" stroke="#1d4ed8" strokeWidth="14" fill="none" opacity=".7" />
      {ART[k]}
    </svg>
  );
}

export function AnswerCard({ ref, className = '' }) {
  return (
    <aside ref={ref} className={`river-answer ${className}`.trim()}>
      <p className="river-answer-kicker">Example answer · 3 sources</p>
      <p>{ANSWER.text}</p>
      <blockquote>{ANSWER.source}</blockquote>
    </aside>
  );
}

export default function StaticStory() {
  return (
    <section className="river-static" aria-label="The journey, step by step">
      <ol>
        {STAGES.map((s, k) => (
          <li key={s.chip}>
            <Art k={k} />
            <p className="river-cap-kicker">{k + 1} · {s.chip}</p>
            <h2>{s.heading}</h2>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
      <AnswerCard className="river-answer-static" />
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npx vitest run src/experience/river/StaticStory.test.jsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/experience/river/StaticStory.jsx src/experience/river/StaticStory.test.jsx
git commit -m "Add the static river story: six still cards with dusk illustrations and the example answer

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: The page (`RiverCanvas.jsx`, `ExperiencePage.jsx`, `river.css`)

**Files:**
- Create: `src/experience/river/RiverCanvas.jsx`, `src/experience/river/river.css`, `src/experience/ExperiencePage.test.jsx`
- Rewrite: `src/experience/ExperiencePage.jsx` (replace the whole file)

**Interfaces:**
- Consumes:
  - From story.js: `STAGES`, `stageAt`, `effectsAt`, `progressFrom`, `STAGE_COUNT`.
  - From fallback.js: `prefersStatic`, `qualityFor`.
  - From StaticStory.jsx: `StaticStory` (default) and `AnswerCard`.
  - `createRiverScene` from `./RiverScene.js`, loaded with a dynamic import only.
  - `SiteHeader`, `SiteFooter` from `../SiteChrome.jsx`.
- Produces:
  - `RiverCanvas({ storyRef, quality, onFail })`.
  - `ExperiencePage` (default export, already mounted by `src/experience.jsx`).

- [ ] **Step 1: Write the failing test**

`src/experience/ExperiencePage.test.jsx`:

```jsx
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import ExperiencePage from './ExperiencePage.jsx';
import { STAGES } from './river/story.js';

// Vitest runs in node: there is no window, which is the same path as a visitor who gets the static story
describe('ExperiencePage without a window', () => {
  const html = renderToString(<ExperiencePage />);

  it('has one h1 and every stage heading', () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    for (const s of STAGES) expect(html).toContain(s.heading);
  });
  it('renders the static story, with no canvas', () => {
    expect(html).toContain('river-static');
    expect(html).not.toContain('<canvas');
  });
  it('ends with the demo request link', () => {
    expect(html).toContain('href="/?request=demo#request"');
  });
  it('no longer links to the removed models page', () => {
    expect(html).not.toContain('/models');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npx vitest run src/experience/ExperiencePage.test.jsx`
Expected: FAIL. The old page imports `ArchiveBuilding3D` and locks `body`, and its markup has none of the stage headings.

- [ ] **Step 3: Write `RiverCanvas.jsx`**

```jsx
// The 3D river behind the captions. three.js loads here only, through a dynamic import, so the static story never downloads it.
import { useEffect, useRef } from 'react';
import { progressFrom } from './story.js';

export default function RiverCanvas({ storyRef, quality, onFail }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let river = null, frame = 0, ambient = 0, onScreen = true, gone = false;
    const progress = () => progressFrom(storyRef.current.getBoundingClientRect(), window.innerHeight);
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; river.render(progress()); }); };
    const onResize = () => river.resize();
    // Fireflies, river specks and the scanner keep moving, but only while the story is on screen and the tab is visible
    const loop = time => {
      ambient = requestAnimationFrame(loop);
      if (onScreen && !document.hidden) river.tick(time / 1000);
    };
    const seen = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; });

    import('./RiverScene.js').then(({ createRiverScene }) => {
      if (gone) return;
      try {
        river = createRiverScene(canvasRef.current, quality);
      } catch {
        onFail();
        return;
      }
      river.resize();
      river.render(progress());
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onResize);
      seen.observe(storyRef.current);
      ambient = requestAnimationFrame(loop);
    }, () => { if (!gone) onFail(); });

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(ambient);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      seen.disconnect();
      river?.dispose();
    };
  }, [storyRef, quality, onFail]);

  return <canvas ref={canvasRef} className="river-canvas" aria-hidden="true" />;
}
```

- [ ] **Step 4: Rewrite `ExperiencePage.jsx`**

Replace the whole file with:

```jsx
// /experience: the river of data. Scroll carries an organisation's records into Echo Spaces and back out as answers.
// The 3D scene only illustrates; the captions are the story, so the page reads the same without it.
import { useCallback, useEffect, useRef, useState } from 'react';
import { SiteHeader, SiteFooter } from '../SiteChrome.jsx';
import { STAGES, STAGE_COUNT, stageAt, effectsAt, progressFrom } from './river/story.js';
import { prefersStatic, qualityFor } from './river/fallback.js';
import StaticStory, { AnswerCard } from './river/StaticStory.jsx';
import RiverCanvas from './river/RiverCanvas.jsx';
import './river/river.css';

const hasWindow = typeof window !== 'undefined';

export default function ExperiencePage() {
  const storyRef = useRef(null), answerRef = useRef(null), barRef = useRef(null);
  const [fallback, setFallback] = useState(() => !hasWindow || prefersStatic(window));
  const [quality] = useState(() => (hasWindow ? qualityFor(window) : 'lite'));
  const [stage, setStage] = useState(0);
  const fail = useCallback(() => setFallback(true), []);

  // Captions, progress bar and answer card follow scroll even before three.js has loaded
  useEffect(() => {
    if (fallback) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const p = progressFrom(storyRef.current.getBoundingClientRect(), window.innerHeight);
      setStage(stageAt(p));
      answerRef.current.style.opacity = effectsAt(p).answer;
      barRef.current.style.transform = `scaleX(${p / STAGE_COUNT})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', onScroll); };
  }, [fallback]);

  // A step chip scrolls to just inside the start of its stage
  const jump = k => {
    const el = storyRef.current;
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * (k / STAGE_COUNT) + 1;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <>
      <SiteHeader current="/experience" />
      <main id="main" className="river-page">
        <section className="river-intro">
          <p className="eyebrow">The journey</p>
          <h1>Your archive's journey</h1>
          <p>Follow one organisation's records from the moment they're made to the answers they give back.</p>
          {!fallback && <p className="river-hint" aria-hidden="true">Scroll ↓</p>}
        </section>

        {fallback ? <StaticStory /> : (
          <section className="river-story" ref={storyRef} aria-label="The journey, step by step">
            <div className="river-stage">
              <RiverCanvas storyRef={storyRef} quality={quality} onFail={fail} />
              <div className="river-bar" aria-hidden="true"><i ref={barRef} /></div>
              <nav className="river-steps" aria-label="Steps">
                {STAGES.map((s, k) => (
                  <button key={s.chip} type="button" aria-current={k === stage ? 'step' : undefined} onClick={() => jump(k)}>
                    <span className="river-step-n">{k + 1}</span> <span className="river-step-label">{s.chip}</span>
                  </button>
                ))}
              </nav>
              <ol className="river-captions">
                {STAGES.map((s, k) => (
                  <li key={s.chip} className={k === stage ? 'on' : undefined}>
                    <p className="river-cap-kicker">{k + 1} · {s.chip}</p>
                    <h2>{s.heading}</h2>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
              <AnswerCard ref={answerRef} />
            </div>
          </section>
        )}

        <section className="river-outro">
          <h2>See it with your own archive.</h2>
          <a className="btn" href="/?request=demo#request">Request demo access</a>
        </section>
      </main>
      <SiteFooter current="/experience" />
    </>
  );
}
```

- [ ] **Step 5: Write `river.css`**

```css
/* /experience: the river of data (src/experience/river). Builds on the tokens and .btn, .eyebrow in styles.css. */
.river-page {
  --river-bg: #0b1220;
  --river-text: #e2e8f0;
  --river-muted: #94a3b8;
  --river-card: rgb(255 255 255 / .95);
  --river-card-text: #0f172a;
  --river-card-muted: #475569;
  background: var(--river-bg);
  color: var(--river-text);
}

.river-intro { min-height: 70vh; display: grid; place-content: center; justify-items: center; gap: 12px; text-align: center; padding: 96px 24px 48px; }
.river-intro .eyebrow { color: #60a5fa; margin: 0; }
.river-intro h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); letter-spacing: -.03em; line-height: 1.05; margin: 0; }
.river-intro p { color: var(--river-muted); margin: 0; max-width: 52ch; }
.river-hint { font: .85rem var(--mono); margin-top: 16px !important; }

/* The story: a tall section with a sticky full-screen stage */
.river-story { height: 700vh; position: relative; }
.river-stage { position: sticky; top: 0; height: 100vh; height: 100dvh; overflow: hidden; }
.river-canvas { display: block; width: 100%; height: 100%; }
.river-bar { position: absolute; inset: 0 0 auto; height: 4px; background: rgb(148 163 184 / .2); }
.river-bar i { display: block; height: 100%; background: var(--accent); transform-origin: left; transform: scaleX(0); }

.river-steps { position: absolute; top: 20px; left: 50%; translate: -50% 0; display: flex; gap: 6px; }
.river-steps button { font: 500 .8rem var(--mono); min-height: 36px; padding: 6px 12px; border: 0; border-radius: 999px; background: rgb(15 23 42 / .8); color: #cbd5e1; cursor: pointer; }
.river-steps button[aria-current] { background: var(--accent); color: #fff; }
.river-steps button:focus-visible { outline: 2px solid #93c5fd; outline-offset: 2px; }

/* All six captions stay in the DOM so screen readers read the whole story; only the current one is visible */
.river-captions { list-style: none; margin: 0; padding: 0; position: absolute; left: 48px; bottom: 48px; width: min(440px, calc(100% - 32px)); }
.river-captions li { position: absolute; inset: auto 0 0; padding: 22px 24px; border-radius: var(--r); background: var(--river-card); color: var(--river-card-text); box-shadow: 0 20px 40px rgb(0 0 0 / .35); opacity: 0; transform: translateY(14px); transition: opacity .35s, transform .35s; pointer-events: none; }
.river-captions li.on { opacity: 1; transform: none; pointer-events: auto; }
.river-cap-kicker { font: 500 .75rem var(--mono); letter-spacing: .12em; text-transform: uppercase; color: var(--accent); margin: 0; }
.river-captions h2, .river-static h2 { font-size: 1.6rem; line-height: 1.15; letter-spacing: -.02em; margin: 6px 0; }
.river-captions li > p:last-child, .river-static li > p:last-child { margin: 0; color: var(--river-card-muted); }

.river-answer { position: absolute; right: 48px; top: 26%; width: min(360px, calc(100% - 32px)); padding: 18px 20px; border-radius: 20px; background: var(--river-card); color: var(--river-card-text); box-shadow: 0 20px 40px rgb(0 0 0 / .35); opacity: 0; }
.river-answer-kicker { font: 500 .75rem var(--mono); letter-spacing: .1em; text-transform: uppercase; color: var(--accent); margin: 0 0 6px; }
.river-answer p { margin: 0; }
.river-answer blockquote { margin: 10px 0 0; padding: 10px 12px; border-radius: 12px; background: #f1f5f9; font-size: .85rem; }

/* The static story */
.river-static { max-width: 1100px; margin: 0 auto; padding: 24px 24px 64px; }
.river-static ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
.river-static li { padding: 16px 16px 22px; border-radius: var(--r); background: var(--river-card); color: var(--river-card-text); }
.river-static svg { display: block; width: 100%; height: auto; border-radius: 14px; margin-bottom: 14px; }
.river-answer-static { position: static; opacity: 1; margin: 24px auto 0; }

.river-outro { min-height: 60vh; display: grid; place-content: center; justify-items: center; gap: 20px; text-align: center; padding: 64px 24px; }
.river-outro h2 { font-size: clamp(1.8rem, 4vw, 2.6rem); letter-spacing: -.02em; margin: 0; }

/* Phones: numbers-only chips (labels stay in the accessible name) and a caption card no taller than 35% of the screen */
@media (max-width: 767px) {
  .river-steps { top: 14px; gap: 4px; }
  .river-steps button { min-width: 36px; padding: 6px 10px; }
  .river-step-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .river-captions { left: 16px; right: 16px; bottom: 16px; width: auto; }
  .river-captions li { padding: 16px 18px; max-height: 35vh; max-height: 35dvh; overflow: auto; }
  .river-captions h2, .river-static h2 { font-size: 1.25rem; }
  .river-answer { left: 16px; right: 16px; top: 64px; width: auto; font-size: .9rem; }
}

@media (prefers-reduced-motion: reduce) {
  .river-captions li { transition: none; }
}
```

- [ ] **Step 6: Run the page test and the full suite**

Run: `npx vitest run src/experience/ExperiencePage.test.jsx`
Expected: PASS.

Run: `npm test`
Expected: PASS. The old `src/experience/experience.test.js` still imports `ArchiveBuilding3D.jsx` and `models/` (both still on disk until Task 7), so it keeps passing for now.

- [ ] **Step 7: Commit**

```bash
git add src/experience/river/RiverCanvas.jsx src/experience/river/river.css src/experience/ExperiencePage.jsx src/experience/ExperiencePage.test.jsx
git commit -m "Rebuild /experience as the scroll-driven river of data, with captions over a sticky 3D stage

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Remove the tower and `/models`, update page metadata and sitemap

**Files:**
- Delete:
  - `src/experience/ArchiveBuilding3D.jsx`, `src/experience/experience.css`, `src/experience/experience.test.js`
  - `src/experience/models/` (whole folder), `models/index.html`, `src/models.jsx`
- Modify: `vite.config.js`, `experience/index.html`, `public/sitemap.xml`

**Interfaces:**
- Consumes: Task 6's `ExperiencePage.jsx` no longer imports any of the deleted files.
- Produces: a build with five pages (main, demo, ask, competitors, experience).

- [ ] **Step 1: Check that nothing else imports the files being deleted**

Run: `grep -rn "ArchiveBuilding3D\|experience.css\|experience/models\|models.jsx\|/models" src index.html */index.html vite.config.js`
Expected: matches only inside the files being deleted, plus `vite.config.js`. Anything else is a missed reference: report it, don't delete.

- [ ] **Step 2: Delete them**

```bash
git rm -r src/experience/ArchiveBuilding3D.jsx src/experience/experience.css src/experience/experience.test.js src/experience/models models/index.html src/models.jsx
```

- [ ] **Step 3: Update `vite.config.js`**

Replace the clean-URL comment and regex:

```js
// Dev-only: serve /demo, /ask, /competitors and /experience like Vercel's cleanUrls does in production
const cleanUrls = {
  name: 'clean-urls',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      req.url = req.url.replace(/^\/(demo|ask|competitors|experience)(?=$|\?)/, '/$1/');
      next();
    });
  },
};
```

Replace the pages comment and the `input` block:

```js
// Pages: the landing page (/), the shareable demo guide (/demo), the AI knowledge page (/ask), the comparison page (/competitors) and the river-of-data journey (/experience)
export default defineConfig({
  plugins: [react(), cleanUrls],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        demo: 'demo/index.html',
        ask: 'ask/index.html',
        competitors: 'competitors/index.html',
        experience: 'experience/index.html',
      },
    },
  },
});
```

- [ ] **Step 4: Update `experience/index.html` metadata**

Change these lines; leave everything else as it is:

```html
<title>Your archive's journey | Echo Spaces</title>
<meta name="description" content="Scroll through your archive's journey: records added in bulk, catalogued automatically, understood by meaning, and answering your team's questions with sources.">
<meta property="og:title" content="Your archive's journey | Echo Spaces">
<meta property="og:description" content="Follow an organisation's records from the moment they're made to the answers they give back.">
<meta name="theme-color" content="#0b1220">
```

- [ ] **Step 5: Add `/experience` to the sitemap**

In `public/sitemap.xml`, after the `/demo` line, add:

```xml
  <url><loc>https://echo-storage-cloud.vercel.app/experience</loc></url>
```

- [ ] **Step 6: Run the tests and the build**

Run: `npm test`
Expected: PASS, with no test file importing deleted modules.

Run: `npm run build`
Expected: the build succeeds with no `models` entry, and `dist/experience/index.html` exists. `RiverScene` and three.js land in their own chunk.

Confirm that by running `grep -l "WebGLRenderer" dist/assets/*.js`: it should list a chunk other than the experience entry.

- [ ] **Step 7: Commit**

```bash
git add vite.config.js experience/index.html public/sitemap.xml
git commit -m "Remove the tower and /models pages, retitle /experience and add it to the sitemap

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

(The `git rm` in Step 2 already staged the deletions; they go into this commit.)

---

### Task 8: Browser verification

No new code unless a check fails. A failed check becomes a fix with its own commit.

**Files:**
- None, unless fixing.

- [ ] **Step 1: Start the preview**

Use the `landing` launch configuration through `preview_start` (it uses autoPort, so it won't clash with the user's server on 5173). Open `/experience`.

- [ ] **Step 2: Desktop (about 1440×900)**

Scroll from top to bottom, then back up. Check:
- The six captions change at each stage.
- The progress bar fills.
- The answer card appears near the end.
- Scrolling back up rewinds the scene.
- There are no console errors.
- Tabbing reaches the step chips with a visible focus ring, and Enter on chip 4 lands in the Index stage.

- [ ] **Step 3: Tablet (768×1024) and phone (375×812)**

Check:
- On the phone the chips show numbers only.
- The caption card stays within the bottom 35% of the screen.
- The answer card doesn't overlap the caption.
- There is no horizontal scroll.

- [ ] **Step 4: Fallback**

Emulate `prefers-reduced-motion: reduce` (or run `matchMedia` overrides in the console and reload). Check:
- The six static cards show.
- No request for the RiverScene/three.js chunk appears in the network list.

- [ ] **Step 5: Report**

Take a screenshot of each width and post them as proof. If anything failed and was fixed, commit the fix:

```bash
git add <the files you fixed>
git commit -m "<what you fixed>

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```
