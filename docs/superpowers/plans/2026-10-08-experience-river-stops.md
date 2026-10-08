# River Landmarks and Stops Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the six-stage `/experience` river into a 13-stop route past six themed 3D landmarks, so each step of the flow has its own place and several camera stops.

**Architecture:**
- `story.js` stays the pure, three.js-free source of all story numbers. Its new contents:
  - the 13 stops and the six steps;
  - landmark anchor positions;
  - 14 camera stops;
  - a record pose at every stop boundary.
- A new `landmarks.js` builds the six landmarks from three.js primitives.
- `RiverScene.js` composes them with the records and background.
- The page and the static story move from 6 stages to 13 stops.
- A short-lived block of legacy exports in `story.js` keeps every task's suite green until Task 4 removes it.

**Tech Stack:** Vite 8, React 19, three.js ^0.186.1, Vitest 5 (node environment, no jsdom).

**Spec:** `docs/superpowers/specs/2026-10-08-experience-river-stops-design.md` (builds on `docs/superpowers/specs/2026-10-08-experience-river-design.md`)

All paths are relative to `landing/` unless they start with `docs/`. Run commands from `landing/`.

## Global Constraints

- **Pure story maths:** every story movement is a pure function of scroll progress `p` (0–13). Nothing in a `pose(p)` may depend on time; time-based motion lives only in `tick(seconds)`.
- **Ambient motion:** only these move without scrolling: fireflies, river specks, the scanner laser, the mill wheel and the server-rack lights.
- **Lazy three.js:** three.js is imported only by `src/experience/river/RiverScene.js` and `src/experience/river/landmarks.js`. `landmarks.js` is imported only by `RiverScene.js`, which is reached only through the dynamic `import()` in `RiverCanvas.jsx`.
- **Copy:** caption text is exactly the `STOPS` table in Task 1 (from the spec). Kicker format: `<step number> · <step name> · <n> of <stops in step>`. The answer card stays labelled "Example answer".
- **Palette:** the Dusk palette from the base spec is unchanged:
  - background and fog `#0b1220`, ground `#111a2e`, river `#1d4ed8`;
  - records `#ffffff` / `#f59e0b` / `#22c55e` (paper / photo / drawing);
  - glow `#2563eb` / `#60a5fa`.
- **Record counts:** 48 at full quality and 24 at lite. Other quality values are unchanged.
- **Accessibility:**
  - The canvas is `aria-hidden="true"`, with one `h1` on the page.
  - In the 3D path, stop captions are `h2`. In the static story, steps are `h2` and stops are `h3`.
  - Stop dots are decorative (`aria-hidden="true"`).
  - Step chips are `<button>`s and keep their accessible names.
- **Off limits:** never stage or commit `src/App.jsx`, `src/content.js`, `../.claude/`, `../ARCHITECTURE*.md`. Always `git add` explicit paths.
- **Commits:** end every commit message with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **House style:**
  - two-space indent, single quotes;
  - a short "why" comment above functions;
  - no TypeScript;
  - follow the existing patterns in `src/experience/river/`.

## Review Focus

1. **Scrolling back up across any stop boundary (p = 1…12):** records must not jump or teleport. Task 1's boundary test pins this.
2. **Lite quality on phones (24 records):** there must still be matching records, or the Ask and Insight stops show nothing lighting up. Task 1's records test pins this.
3. **No `document` (server render, Vitest):** the landmarks and the world must still build, with labels and the ledger texture skipped. Tasks 2 and 3 pin this.
4. **A portrait phone (aspect 390/844):** at every one of the 14 camera stops the look-at point must stay less than halfway into the scaled fog. Task 1's fog test pins this.
5. **A step chip:** must land on the first stop of that step (Catalogue → stop 5, not 4 or 6). Task 1's `firstStopOf` test pins the numbers the page uses.

---

## File Structure

| File | Status | Responsibility |
|---|---|---|
| `src/experience/river/story.js` | Rewrite (Task 1), then trim (Task 4) | Steps, stops, copy, landmark anchors, river curve, camera stops, record poses, effects. No three.js. |
| `src/experience/river/story.test.js` | Rewrite | Tests for the above. |
| `src/experience/river/landmarks.js` | Create | The six landmark builders, the `makeLabel` canvas sprite helper and the `KINDS` colours. |
| `src/experience/river/landmarks.test.js` | Create | Node tests for the landmarks. |
| `src/experience/river/RiverScene.js` | Rewrite | Background, river, landmarks, records with tag chips, links, beam; renderer and camera. |
| `src/experience/river/RiverScene.test.js` | Modify | 48 / 24 records, six landmarks, tags. |
| `src/experience/river/fallback.js`, `fallback.test.js` | Modify | Record counts 48 / 24. |
| `src/experience/ExperiencePage.jsx`, `ExperiencePage.test.jsx` | Modify | 13 captions with kicker, stop dots, chips jumping to the first stop of a step. |
| `src/experience/river/StaticStory.jsx`, `StaticStory.test.jsx` | Modify | Six step cards listing their stops. |
| `src/experience/river/river.css` | Modify | 1400vh story, stop dots, static stop styles, phone offsets. |

---

### Task 1: The 13-stop story (`story.js`)

**Files:**
- Rewrite: `src/experience/river/story.js`
- Rewrite: `src/experience/river/story.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces (later tasks use these exact names):
  - `STEPS: string[6]`, `STOPS: { step, heading, body }[13]`, `STOP_COUNT = 13`, `ANSWER: { text, source }`
  - `clamp`, `lerp`, `ease`, `seeded(seed)`
  - `progressFrom(rect, viewportHeight) → 0–13`
  - `stopAt(p) → 0–12`, `stepAt(p) → 0–5`, `firstStopOf(step) → stop index`, `kickerFor(stop) → string`
  - `RIVER_Z = 4.5`, `OFFICE`, `DOCK_X`, `GATE_X`, `VAULT`, `MILL_X`, `CLOUD`, `KIOSK`, `PAVILION`, `LECTERN`, `BEAM_FROM`, `CLUSTERS`
  - `riverAt(u) → [x, y, z]`
  - `CAMERA_STOPS` (14 × `{ pos, look }`), `zoomFor(aspect)`, `cameraAt(p, aspect) → { pos, look }`
  - `makeRecords(count, rnd?) → { i, kind, t0, match, shelf, star, end, rise }[]`
  - `keyAt(record, k) → [x, y, z]`
  - `recordAt(record, p) → { pos, scale, glow, tags (0–3), spin }`
  - `effectsAt(p) → { vault, question, questionRise, links, beam, answer, page }`, each 0–1 (links up to 0.8)
  - Legacy, deleted in Task 4: `STAGE_COUNT`, `STAGES`, `stageAt`, `PERSON`, `PERSON_HEAD`, `CLOUD_EXIT`. The current page, static story and scene still import these.

- [ ] **Step 1: Replace the tests**

Replace the whole of `src/experience/river/story.test.js` with:

```js
import { describe, it, expect } from 'vitest';
import {
  STEPS, STOPS, STOP_COUNT, ANSWER, stopAt, stepAt, firstStopOf, kickerFor, progressFrom, cameraAt, zoomFor,
  CAMERA_STOPS, riverAt, makeRecords, keyAt, recordAt, effectsAt,
} from './story.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('route', () => {
  it('has six steps and 13 stops, with two or three stops per step', () => {
    expect(STEPS).toEqual(['Create', 'Add', 'Catalogue', 'Index', 'Ask', 'Insight']);
    expect(STOPS).toHaveLength(13);
    expect(STOP_COUNT).toBe(13);
    STEPS.forEach((_, s) => {
      const n = STOPS.filter(x => x.step === s).length;
      expect(n >= 2 && n <= 3).toBe(true);
    });
    for (const s of STOPS) expect(s.heading && s.body).toBeTruthy();
  });
  it('visits the steps in order', () => {
    const steps = STOPS.map(s => s.step);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
  });
  it('keeps the exact question and answer-source copy', () => {
    expect(STOPS[9].body).toBe('“When did we first export to Russia?”');
    expect(ANSWER.source).toBe('Estate ledger, 1958 · page 42 — “120 chests BOP, shipped for Moscow”');
  });
  it.each([[-1, 0, 0], [0, 0, 0], [1.5, 1, 0], [2, 2, 1], [4.9, 4, 1], [5, 5, 2], [7, 7, 3], [9, 9, 4], [11, 11, 5], [12.9, 12, 5], [13, 12, 5], [20, 12, 5]])(
    'p=%s is stop %s in step %s', (p, k, s) => {
      expect(stopAt(p)).toBe(k);
      expect(stepAt(p)).toBe(s);
    });
  it('finds the first stop of every step', () => {
    expect(STEPS.map((_, s) => firstStopOf(s))).toEqual([0, 2, 5, 7, 9, 11]);
  });
  it('writes the caption kicker', () => {
    expect(kickerFor(0)).toBe('1 · Create · 1 of 2');
    expect(kickerFor(3)).toBe('2 · Add · 2 of 3');
    expect(kickerFor(12)).toBe('6 · Insight · 2 of 2');
  });
});

describe('progressFrom', () => {
  it('is 0 at the top, 6.5 halfway and 13 at the end', () => {
    expect(progressFrom({ top: 0, height: 14000 }, 1000)).toBe(0);
    expect(progressFrom({ top: -6500, height: 14000 }, 1000)).toBe(6.5);
    expect(progressFrom({ top: -13000, height: 14000 }, 1000)).toBe(13);
  });
  it('clamps before and after the story', () => {
    expect(progressFrom({ top: 500, height: 14000 }, 1000)).toBe(0);
    expect(progressFrom({ top: -99999, height: 14000 }, 1000)).toBe(13);
  });
  it('stays finite when the story is no taller than the viewport', () => {
    expect(Number.isFinite(progressFrom({ top: -10, height: 800 }, 1000))).toBe(true);
    expect(Number.isFinite(progressFrom({ top: 0, height: 1000 }, 1000))).toBe(true);
  });
});

describe('camera', () => {
  it('has one stop per caption plus a resting stop', () => {
    expect(CAMERA_STOPS).toHaveLength(14);
  });
  it('holds at a stop early in it', () => {
    const c = cameraAt(5.2, 16 / 9);
    CAMERA_STOPS[5].pos.forEach((v, i) => expect(c.pos[i]).toBeCloseTo(v));
    CAMERA_STOPS[5].look.forEach((v, i) => expect(c.look[i]).toBeCloseTo(v));
  });
  it('reaches the resting stop at the end', () => {
    const c = cameraAt(13, 16 / 9);
    CAMERA_STOPS[13].pos.forEach((v, i) => expect(c.pos[i]).toBeCloseTo(v));
  });
  it('pulls back, never in, on a portrait screen', () => {
    const wide = cameraAt(3.1, 16 / 9), tall = cameraAt(3.1, 0.5);
    expect(tall.look).toEqual(wide.look);
    expect(dist(tall.pos, tall.look)).toBeGreaterThan(dist(wide.pos, wide.look));
  });
  it('zoomFor is 1 on wide screens and grows as the screen narrows', () => {
    expect(zoomFor(16 / 9)).toBe(1);
    expect(zoomFor(1.6)).toBe(1);
    expect(zoomFor(0.5)).toBeCloseTo(3.2);
  });
  it('keeps every look-at point less than halfway into the scaled fog on a phone, at all 14 stops', () => {
    const a = 390 / 844, z = zoomFor(a);
    for (let k = 0; k < 14; k++) {
      const c = cameraAt(k === 13 ? 13 : k + 0.2, a);
      expect(dist(c.pos, c.look)).toBeLessThan(30 * z + (90 - 30) * z * 0.5);
    }
  });
});

describe('riverAt', () => {
  it('runs flat from the office to x = 0, then rises into the cloud', () => {
    expect(riverAt(0)).toEqual([-70, 0.05, 4.5]);
    riverAt(0.8).forEach((v, i) => expect(v).toBeCloseTo([0, 0.05, 4.5][i]));
    riverAt(1).forEach((v, i) => expect(v).toBeCloseTo([8, 11.5, 2][i]));
  });
});

describe('records', () => {
  const records = makeRecords(48);

  it('are the same every time (seeded)', () => {
    expect(makeRecords(48)).toEqual(records);
  });
  it('include matches at both quality levels', () => {
    expect(records.some(r => r.match)).toBe(true);
    expect(makeRecords(24).some(r => r.match)).toBe(true);
  });
  it('have a finite resting place at every stop boundary', () => {
    for (const r of records) for (let k = 0; k <= 13; k++) expect(keyAt(r, k).every(Number.isFinite)).toBe(true);
  });
  it('are a pure function of p, so scrolling back rewinds exactly', () => {
    const r = records[5];
    const before = recordAt(r, 6.3);
    recordAt(r, 11.1);
    recordAt(r, 0.4);
    expect(recordAt(r, 6.3)).toEqual(before);
  });
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])('do not jump at the stop boundary p=%s', p => {
    for (const r of records) expect(dist(recordAt(r, p - 1e-6).pos, recordAt(r, p).pos)).toBeLessThan(0.05);
  });
  it('sit in their cluster while the question is asked', () => {
    for (const r of records) expect(recordAt(r, 9).pos).toEqual(r.star);
  });
  it('send only the matches to the ledger, which then shrink away', () => {
    for (const r of records) expect(recordAt(r, 12.5).pos).toEqual(r.match ? r.end : r.star);
    for (const r of records.filter(x => x.match)) expect(recordAt(r, 12.2).scale).toBeLessThan(0.01);
  });
  it('grow from nothing in the office', () => {
    expect(recordAt(records[0], 0).scale).toBeLessThan(0.01);
    expect(recordAt(records[0], 1).scale).toBe(1);
  });
  it('glow after the scanner, and brighter when matched', () => {
    const r = records.find(x => x.match);
    expect(recordAt(r, 0.5).glow).toBe(0);
    expect(recordAt(r, 4).glow).toBeGreaterThan(0);
    expect(recordAt(r, 10.8).glow).toBeGreaterThan(recordAt(r, 9).glow);
  });
  it('carry their tag chips only around the mill', () => {
    const r = records[0];
    expect(recordAt(r, 4).tags).toBe(0);
    expect(recordAt(r, 6).tags).toBe(3);
    expect(recordAt(r, 9).tags).toBe(0);
  });
});

describe('effectsAt', () => {
  it('times the vault, question, links, beam, answer and ledger', () => {
    expect(effectsAt(4).vault).toBe(0);
    expect(effectsAt(4.5).vault).toBe(1);
    expect(effectsAt(9).question).toBe(0);
    expect(effectsAt(9.5).question).toBe(1);
    expect(effectsAt(11.6).question).toBe(0);
    expect(effectsAt(9).links).toBe(0);
    expect(effectsAt(10.7).links).toBeCloseTo(0.8);
    expect(effectsAt(11.8).beam).toBe(1);
    expect(effectsAt(11.3).answer).toBe(0);
    expect(effectsAt(11.7).answer).toBe(1);
    expect(effectsAt(12.5).page).toBe(1);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/experience/river/story.test.js`
Expected: FAIL. The new names (`STEPS`, `STOPS`, `stopAt` and so on) are not exported yet.

- [ ] **Step 3: Rewrite `story.js`**

Replace the whole of `src/experience/river/story.js` with:

```js
// The river-of-data story as pure data and maths (no three.js), so it can be tested and scrolling back up rewinds exactly.
// p is scroll progress through the story: 0 at the top, 13 at the end; stop k covers [k, k + 1).

export const STEPS = ['Create', 'Add', 'Catalogue', 'Index', 'Ask', 'Insight'];

export const STOPS = [
  { step: 0, heading: 'Your history starts the moment a record is made.', body: 'Letters, ledgers, photos and drawings are made every day in your offices.' },
  { step: 0, heading: 'Year after year, it piles up.', body: 'Boxes fill, cabinets overflow, and nobody remembers what is where.' },
  { step: 1, heading: 'Add what you already have, in bulk.', body: 'Load whole boxes at once. No special setup, no re-typing.' },
  { step: 1, heading: 'Every item passes the scanner.', body: 'Each record is captured once, carefully, as a digital copy.' },
  { step: 1, heading: 'Each one becomes a safe digital copy.', body: 'The originals stay with you. Protected copies float on.' },
  { step: 2, heading: 'Dates, people and places are picked up automatically.', body: 'Every record gets its tags without anyone filling in a form.' },
  { step: 2, heading: 'Records sort themselves.', body: 'Papers, photos and drawings each find their own lane.' },
  { step: 3, heading: 'The river rises into your private cloud.', body: 'Everything lands in a space that belongs to your organisation.' },
  { step: 3, heading: 'Echo Spaces learns what each record means.', body: 'Related records gather together by meaning, not just by name.' },
  { step: 4, heading: 'Anyone can ask in plain words.', body: '“When did we first export to Russia?”' },
  { step: 4, heading: 'The records that matter light up.', body: 'Echo Spaces finds them across decades and formats.' },
  { step: 5, heading: 'Answers come back with their sources.', body: 'A short answer, built from your own records.' },
  { step: 5, heading: 'Check the exact page it came from.', body: 'Every answer opens the page and line it was taken from.' },
];
export const STOP_COUNT = STOPS.length;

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

// Progress 0–13 from the story section's bounding rect; the story spans its height minus one screen
export const progressFrom = (rect, viewportHeight) => clamp(-rect.top / Math.max(1, rect.height - viewportHeight)) * STOP_COUNT;

export const stopAt = p => Math.min(STOP_COUNT - 1, Math.max(0, Math.floor(p)));
export const stepAt = p => STOPS[stopAt(p)].step;
export const firstStopOf = step => STOPS.findIndex(s => s.step === step);

// "2 · Add · 2 of 3": the step, and where this stop falls inside it
export function kickerFor(stop) {
  const { step } = STOPS[stop];
  const total = STOPS.filter(s => s.step === step).length;
  return `${step + 1} · ${STEPS[step]} · ${stop - firstStopOf(step) + 1} of ${total}`;
}

// Where the landmarks stand. The river runs along z = RIVER_Z; landmarks sit on the far bank (z ≤ 0), facing the camera.
export const RIVER_Z = 4.5;
export const OFFICE = [-60, 0, -1];
export const DOCK_X = -42;
export const GATE_X = -34;
export const VAULT = [-28, 0, -3];
export const MILL_X = -14;
export const CLOUD = [8, 13, 0];
export const KIOSK = [27, 0, 1];
export const PAVILION = [41, 0, 1];
export const LECTERN = [41, 2.6, 3];
export const BEAM_FROM = [12, 12, 3];
// Where each kind of record gathers in the cloud: paper, photo, drawing
export const CLUSTERS = [[5, 13.5, 2.5], [8.5, 14.8, 3.2], [12, 13.3, 3.6]];

// The river's centre line: flat from the office to x = 0 (u ≤ 0.8), then a curve rising into the cloud
const RISE_START = [0, 0.05, RIVER_Z], RISE_BEND = [6, 0.4, RIVER_Z], RISE_END = [8, 11.5, 2];
export function riverAt(u) {
  if (u <= 0.8) return [lerp(-70, 0, u / 0.8), 0.05, RIVER_Z];
  const t = (u - 0.8) / 0.2, m = 1 - t;
  return RISE_START.map((v, i) => m * m * v + 2 * m * t * RISE_BEND[i] + t * t * RISE_END[i]);
}

// One camera stop per caption, plus the final resting stop (a close-up of the ledger)
export const CAMERA_STOPS = [
  { pos: [-60, 6, 15], look: [-60, 2.6, -1] },
  { pos: [-55, 8, 18], look: [-57, 2, 0] },
  { pos: [-43, 7, 15], look: [-42, 1.4, 1] },
  { pos: [-36, 5, 13], look: [-34, 2, 2.5] },
  { pos: [-28, 7, 16], look: [-29, 1.4, 1] },
  { pos: [-17, 6, 15], look: [-16, 2, 2] },
  { pos: [-5, 8, 17], look: [-6, 1, 3] },
  { pos: [0, 12, 27], look: [5, 8, 1] },
  { pos: [8, 17, 21], look: [8, 12.5, 1] },
  { pos: [27, 6, 16], look: [27, 3.6, 1] },
  { pos: [20, 13, 26], look: [16, 10, 2] },
  { pos: [33, 10, 22], look: [37, 5, 2] },
  { pos: [41, 6.4, 6.6], look: [41, 2.5, 3] },
  { pos: [41, 5.6, 5.4], look: [41, 2.5, 3] },
];

// How far the camera pulls back on narrow screens (1 on wide ones); the fog and far plane scale by the same factor
export const zoomFor = aspect => Math.max(1, 1.6 / aspect);

// Holds at a stop for the first 45% of it, then eases to the next. Narrow screens pull back so the scene fits.
export function cameraAt(p, aspect) {
  const k = stopAt(p), t = ease(clamp((p - k - 0.45) / 0.55));
  const a = CAMERA_STOPS[k], b = CAMERA_STOPS[k + 1];
  const look = mix(a.look, b.look, t), pos = mix(a.pos, b.pos, t);
  const zoom = zoomFor(aspect);
  return { pos: pos.map((v, i) => look[i] + (v - look[i]) * zoom), look };
}

// Each record's fixed traits. kind 0 paper, 1 photo, 2 drawing; t0 staggers its moves; match lights up for the question.
export function makeRecords(count, rnd = seeded(7)) {
  return Array.from({ length: count }, (_, i) => {
    const kind = i % 3, [cx, cy, cz] = CLUSTERS[kind];
    const t0 = rnd() * 0.25;
    const match = kind === 0 && rnd() < 0.65;
    const shelf = [OFFICE[0] - 5 + rnd() * 10, 0.8 + rnd() * 4, OFFICE[2] - 2 + rnd() * 3];
    const star = [cx + (rnd() - 0.5) * 3, cy + (rnd() - 0.5) * 2, cz + (rnd() - 0.5) * 2];
    const end = [LECTERN[0] + (rnd() - 0.5) * 1.4, LECTERN[1] + 0.4 + rnd() * 0.6, LECTERN[2] + (rnd() - 0.5)];
    return { i, kind, t0, match, shelf, star, end, rise: 0.86 + (i / count) * 0.14 };
  });
}

// Where record r rests at stop boundary k (0–13): office, pile, conveyor, past the scanner, at the mill, in lanes,
// rising, in the cloud, and finally (matches only) on the ledger
export function keyAt(r, k) {
  const col = r.i % 16, row = Math.floor(r.i / 16);
  switch (k) {
    case 0: case 1: return r.shelf;
    case 2: return [-53 + row * 1.3, 0.5 + col * 0.1, 2 + (col % 4) * 0.3];
    case 3: return [DOCK_X - 5.5 + col * 0.7, 1.25, 1.2 + (row - 1) * 0.6];
    case 4: return [GATE_X + 2 + col * 0.6, 0.35, RIVER_Z + (row - 1) * 1.1];
    case 5: return [-24 + col * 0.45, 0.35, RIVER_Z + (row - 1) * 1.2];
    case 6: return [-4 + col * 0.3 - row * 1.8, 0.35, RIVER_Z + (r.kind - 1) * 1.8];
    case 7: { const [x, y, z] = riverAt(r.rise); return [x, y + 0.3, z + (r.kind - 1)]; }
    case 8: case 9: case 10: case 11: return r.star;
    default: return r.match ? r.end : r.star;
  }
}

const SCANNED = 0.8, LIT = 1.5;

// One record's pose at progress p: eased from its rest at the start of the stop to its rest at the end, so nothing
// jumps at a boundary. tags is how many of its three tag chips show (only around the mill).
export function recordAt(r, p) {
  const k = stopAt(p), t = ease(clamp((p - k) * 1.25 - r.t0));
  const pos = mix(keyAt(r, k), keyAt(r, k + 1), t);
  let scale;
  if (p < 1) scale = ease(clamp(p * 1.5 - r.t0));
  else if (p < 7) scale = 1;
  else if (r.match && p >= 11) scale = lerp(0.55, 0, clamp((p - 11) * 0.9));
  else scale = lerp(1, 0.55, clamp((p - 7) * 1.2));
  const scanned = pos[0] > GATE_X;
  const lit = r.match ? clamp((p - 10) * 1.5) : 0;
  const tags = p > 5.2 && p < 8 ? [0, 1, 2].filter(j => p > 5.2 + j * 0.15).length : 0;
  return {
    pos,
    scale: Math.max(scale, 0.001),
    glow: (scanned ? SCANNED : 0) + lit * LIT,
    tags,
    spin: [Math.sin(clamp(p - 7) * Math.PI) * 1.2, scanned ? 0.25 * (r.kind - 1) * (1 - clamp(p - 7)) : 0, 0],
  };
}

// Strength of the landmark and answer effects at progress p
export const effectsAt = p => ({
  vault: clamp((p - 4) * 2),
  question: clamp((p - 9.1) * 3) * (1 - clamp((p - 11.2) * 3)),
  questionRise: clamp(p - 9),
  links: clamp((p - 10.2) * 2) * 0.8,
  beam: clamp((p - 11) * 1.4),
  answer: clamp((p - 11.3) * 3),
  page: clamp((p - 12) * 2),
});

// Legacy names the current page, static story and scene still import until Tasks 3–4 move them onto the stops.
// Task 4 deletes this block.
export const STAGE_COUNT = 6;
export const STAGES = [
  { chip: 'Create', heading: 'Your history starts the moment a record is made.', body: 'Papers, photos, drawings and emails pile up across the organisation, year after year.' },
  { chip: 'Add', heading: 'Add what you already have.', body: 'Bulk upload, no special setup. Every item passes a scanner and becomes a safe digital copy.' },
  { chip: 'Catalogue', heading: 'Everything gets catalogued for you.', body: 'Dates, people and places are picked up automatically, and records sort themselves.' },
  { chip: 'Index', heading: 'Echo Spaces learns what each record means.', body: 'In your cloud, related records gather together by meaning, not just by name.' },
  { chip: 'Ask', heading: 'Anyone can ask a question in plain words.', body: '“When did we first export to Russia?” The records that matter light up.' },
  { chip: 'Insight', heading: 'Answers come back with their sources.', body: 'Every answer links to the exact pages it came from, so your team can trust it.' },
];
export const stageAt = p => Math.min(STAGE_COUNT - 1, Math.max(0, Math.floor(p)));
export const PERSON = [24, 0, 3];
export const PERSON_HEAD = [24, 4.6, 3];
export const CLOUD_EXIT = [14, 10, 1];
```

- [ ] **Step 4: Run the tests**

Run: `npx vitest run src/experience/river/story.test.js`
Expected: PASS.

Run: `npm test`
Expected: PASS. The page, the static story and the scene still import the legacy names, so their tests keep passing.

If a boundary test fails, check `keyAt` and the stagger. At `p = k − 1e-6` the ease input is `1.25·(1 − 1e-6) − t0 > 1` because `t0 < 0.25`, so the pose equals `keyAt(r, k)`. At `p = k` the input is `−t0 ≤ 0`, so the pose is again `keyAt(r, k)`.

- [ ] **Step 5: Commit**

```bash
git add src/experience/river/story.js src/experience/river/story.test.js
git commit -m "Lay out the river as 13 stops at six landmarks, with a record pose at every stop

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: The six landmarks (`landmarks.js`)

**Files:**
- Create: `src/experience/river/landmarks.js`
- Create: `src/experience/river/landmarks.test.js`

**Interfaces:**
- Consumes from story.js: `OFFICE`, `DOCK_X`, `GATE_X`, `VAULT`, `MILL_X`, `RIVER_Z`, `CLOUD`, `KIOSK`, `PAVILION`, `effectsAt`, `lerp`.
- Produces:
  - `KINDS = [0xffffff, 0xf59e0b, 0x22c55e]` (paper, photo, drawing).
  - `makeLabel(text, size = 0.9, { color, bg }) → THREE.Sprite | null` (null without a `document` or 2D canvas).
  - `buildLandmarks() → { name, group, tick?(seconds), pose?(p) }[6]`, with names in route order `office`, `dock`, `mill`, `cloud`, `kiosk`, `pavilion`. Each `group.name` equals its `name`.
  - Named objects inside: `scanner-laser`, `vault-ring` (dock), `mill-wheel` (mill), `question` (kiosk; only with a document), `ledger-page` (pavilion).

Ruling: the spec sketches builders as `buildOffice(THREE, label)`. Here `landmarks.js` imports three itself, and the builders take no arguments. This module is reached only through `RiverScene.js`'s dynamic chunk, so three.js still loads lazily, and the call sites are simpler.

- [ ] **Step 1: Write the failing tests**

`src/experience/river/landmarks.test.js`:

```js
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { buildLandmarks, makeLabel, KINDS } from './landmarks.js';
import { disposeScene } from '../disposeScene.js';

describe('buildLandmarks', () => {
  const marks = buildLandmarks();
  const find = name => marks.find(m => m.name === name);

  it('builds the six landmarks in route order', () => {
    expect(marks.map(m => m.name)).toEqual(['office', 'dock', 'mill', 'cloud', 'kiosk', 'pavilion']);
    for (const m of marks) expect(m.group.name).toBe(m.name);
  });
  it('gives every landmark real 3D objects', () => {
    for (const m of marks) {
      let meshes = 0;
      m.group.traverse(o => { if (o.isMesh) meshes++; });
      expect(meshes).toBeGreaterThanOrEqual(8);
    }
  });
  it('poses and ticks across the whole route without throwing', () => {
    expect(() => {
      for (let p = 0; p <= 13; p += 0.25) for (const m of marks) { m.pose?.(p); m.tick?.(p * 2); }
    }).not.toThrow();
  });
  it('lights the vault ring at the safe-copy stop', () => {
    const dock = find('dock'), ring = dock.group.getObjectByName('vault-ring');
    dock.pose(3.5);
    const before = ring.material.emissiveIntensity;
    dock.pose(4.6);
    expect(ring.material.emissiveIntensity).toBeGreaterThan(before);
  });
  it('turns the mill wheel over time', () => {
    const mill = find('mill'), wheel = mill.group.getObjectByName('mill-wheel');
    mill.tick(0);
    const at0 = wheel.rotation.z;
    mill.tick(2);
    expect(wheel.rotation.z).not.toBe(at0);
  });
  it('puts the ledger page on the lectern', () => {
    expect(find('pavilion').group.getObjectByName('ledger-page')).toBeTruthy();
  });
  it('skips canvas labels when there is no document', () => {
    expect(makeLabel('Records office')).toBeNull();
    let sprites = 0;
    for (const m of marks) m.group.traverse(o => { if (o.isSprite) sprites++; });
    expect(sprites).toBe(0);
  });
  it('shares the record colours', () => {
    expect(KINDS).toEqual([0xffffff, 0xf59e0b, 0x22c55e]);
  });
  it('can be freed', () => {
    const scene = new THREE.Scene();
    for (const m of marks) scene.add(m.group);
    expect(() => disposeScene(scene)).not.toThrow();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/experience/river/landmarks.test.js`
Expected: FAIL with "Failed to resolve import './landmarks.js'".

- [ ] **Step 3: Write `landmarks.js`**

```js
// The six landmarks along the river, built from three.js primitives: records office, upload dock, sorting mill,
// the data centre in the cloud, the question kiosk and the reading pavilion. Positions come from story.js.
// Each builder returns { name, group, tick?(seconds), pose?(p) }; pose is a pure function of scroll, tick is time only.
// Labels and the ledger page draw on a canvas, so they are skipped where there is no document (tests, server render).
import * as THREE from 'three';
import { OFFICE, DOCK_X, GATE_X, VAULT, MILL_X, RIVER_Z, CLOUD, KIOSK, PAVILION, effectsAt, lerp } from './story.js';

export const KINDS = [0xffffff, 0xf59e0b, 0x22c55e]; // paper, photo, drawing

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
const glow = (color, intensity = 0.8) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity });

function box(parent, [w, h, d], material, [x, y, z]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function cyl(parent, [top, bottom, height, segments = 16], material, [x, y, z]) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function group(name, at = [0, 0, 0]) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(...at);
  return g;
}
// The rotation that turns an object at local (x, z) to face its group's centre
const faceCentre = (x, z) => Math.atan2(-x, -z);

// A floating name, or null when there is no canvas to draw it on
export function makeLabel(text, size = 0.9, { color = '#e2e8f0', bg = 'rgba(15, 23, 42, 0.85)' } = {}) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  if (!g) return null;
  const font = '600 44px system-ui, sans-serif';
  g.font = font;
  const width = Math.ceil(g.measureText(text).width) + 48;
  canvas.width = width; // resizing clears the canvas, including its font
  canvas.height = 84;
  g.fillStyle = bg;
  g.beginPath();
  if (g.roundRect) g.roundRect(0, 0, width, 84, 42); else g.rect(0, 0, width, 84);
  g.fill();
  g.font = font;
  g.fillStyle = color;
  g.textBaseline = 'middle';
  g.fillText(text, 24, 44);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set((size * width) / 84, size, 1);
  return sprite;
}
function addLabel(parent, text, [x, y, z], size) {
  const sprite = makeLabel(text, size);
  if (sprite) { sprite.position.set(x, y, z); parent.add(sprite); }
}

// 1. A cut-away office so the camera can see the records being made and piling up
function buildOffice() {
  const g = group('office', OFFICE);
  const wall = std(0x1e293b), wood = std(0x7c5a3c), metal = std(0x64748b, { roughness: 0.5 });
  box(g, [13, 0.3, 8], std(0x334155), [0, 0.15, 0]);
  box(g, [13, 7, 0.3], wall, [0, 3.5, -4]);
  box(g, [0.3, 7, 8], wall, [-6.5, 3.5, 0]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(9.6, 3, 4), std(0x334155));
  roof.position.set(0, 8.5, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.62;
  g.add(roof);
  const handle = glow(0xcbd5e1, 0.2);
  for (let i = 0; i < 3; i++) {
    const cabinet = box(g, [1.4, 3.2, 1.2], metal, [-5.2 + i * 1.6, 1.9, -3.1]);
    for (let d = 0; d < 3; d++) box(cabinet, [0.5, 0.08, 0.05], handle, [0, -1 + d, 0.62]);
  }
  for (let r = 0; r < 3; r++) box(g, [5, 0.15, 1.2], wood, [2.8, 1.2 + r * 1.6, -3.3]);
  box(g, [3.2, 0.2, 1.6], wood, [-1, 1.6, 0.6]);
  for (const [x, z] of [[-2.4, -0.1], [0.4, -0.1], [-2.4, 1.3], [0.4, 1.3]]) box(g, [0.15, 1.5, 0.15], wood, [x, 0.8, z]);
  cyl(g, [0.06, 0.06, 1, 8], metal, [-0.1, 2.2, 0.3]);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.4, 12, 1, true), glow(0xfbbf24, 1.2));
  shade.position.set(-0.1, 2.75, 0.3);
  g.add(shade);
  const lamp = new THREE.PointLight(0xfbbf24, 18, 12);
  lamp.position.set(-0.1, 2.6, 0.5);
  g.add(lamp);
  box(g, [1, 0.5, 0.8], std(0xe2e8f0), [-2.1, 1.95, 0.6]);
  const cardboard = std(0xa16207);
  for (let i = 0; i < 6; i++) box(g, [1.1, 0.8, 0.8], cardboard, [4.6 - (i % 3) * 1.2, 0.7 + Math.floor(i / 3) * 0.82, 2.4]);
  [0x7f1d1d, 0x1e3a8a, 0x14532d, 0x713f12, 0x581c87].forEach((c, i) => box(g, [0.3, 1, 0.8], std(c), [1.2 + i * 0.34, 1.8, -3.3]));
  const paper = std(0xe7d8b5);
  for (let i = 0; i < 3; i++) cyl(g, [0.18, 0.18, 1.8, 10], paper, [3.9, 3.5, -3.1 + i * 0.3]).rotation.z = Math.PI / 2;
  addLabel(g, 'Records office', [0, 10.8, 0]);
  return { name: 'office', group: g };
}

// 2. The jetty and conveyor where boxes are loaded, the scanner gate across the river, and the vault for safe copies
function buildDock() {
  const g = group('dock');
  const wood = std(0x6b4f35);
  box(g, [16, 0.3, 4], wood, [DOCK_X + 2, 0.5, 1.2]);
  for (let i = 0; i < 6; i++) cyl(g, [0.18, 0.18, 1.4, 8], wood, [DOCK_X - 5 + i * 3, 0, 3]);
  box(g, [12, 0.25, 2.2], std(0x334155), [DOCK_X, 1.05, 1.2]);
  const roller = std(0x94a3b8);
  for (let i = 0; i < 12; i++) cyl(g, [0.14, 0.14, 2.3, 8], roller, [DOCK_X - 5.5 + i, 0.85, 1.2]).rotation.x = Math.PI / 2;
  const crate = std(0xa16207);
  for (let i = 0; i < 5; i++) box(g, [1.2, 1.1, 1.2], crate, [DOCK_X - 7 + (i % 3) * 1.3, 1.2 + Math.floor(i / 3) * 1.1, -1.4]);
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.7, 5, 8, 1, false, 0, Math.PI), std(0x7c2d12));
  hull.rotation.set(0, 0, Math.PI / 2);
  hull.position.set(DOCK_X - 2, 0.4, RIVER_Z + 1.6);
  g.add(hull);

  const gateMat = glow(0x2563eb, 0.6);
  box(g, [0.5, 5, 0.5], gateMat, [GATE_X, 2.5, -0.4]);
  box(g, [0.5, 5, 0.5], gateMat, [GATE_X, 2.5, 6.6]);
  box(g, [0.5, 0.5, 7.5], gateMat, [GATE_X, 5, 3.1]);
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.6), new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  laser.name = 'scanner-laser';
  laser.rotation.y = Math.PI / 2;
  laser.position.set(GATE_X, 2.4, 3.1);
  g.add(laser);

  box(g, [3, 3, 3], std(0x1e293b, { metalness: 0.6, roughness: 0.3 }), [VAULT[0], 1.5, VAULT[2]]);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.14, 10, 32), glow(0x60a5fa, 0.2));
  ring.name = 'vault-ring';
  ring.position.set(VAULT[0], 1.7, VAULT[2] + 1.55);
  g.add(ring);
  addLabel(g, 'Upload dock', [DOCK_X, 7.5, 0]);
  return {
    name: 'dock',
    group: g,
    tick(t) { laser.material.opacity = 0.12 + 0.12 * Math.sin(t * 3.3); },
    pose(p) { ring.material.emissiveIntensity = 0.2 + effectsAt(p).vault * 1.6; },
  };
}

// 3. A mill with a turning water wheel and three chutes into labelled bins, one per kind of record
function buildMill() {
  const g = group('mill');
  box(g, [6, 5, 5], std(0x292524), [MILL_X, 2.5, -3]);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.4, 4), std(0x57534e));
  roof.position.set(MILL_X, 6.2, -3);
  roof.rotation.y = Math.PI / 4;
  g.add(roof);
  const wheel = group('mill-wheel', [MILL_X - 4, 2.6, 1.6]);
  const timber = std(0x78350f);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.18, 8, 32), timber));
  for (let i = 0; i < 8; i++) box(wheel, [4.8, 0.14, 0.5], timber, [0, 0, 0]).rotation.z = (i * Math.PI) / 8;
  g.add(wheel);
  const chuteMat = std(0x475569);
  ['Papers', 'Photos', 'Drawings'].forEach((label, k) => {
    const x = MILL_X + 4.5 + k * 2.4;
    box(g, [2.6, 0.18, 0.9], chuteMat, [x - 1.2, 2.2, -1.2]).rotation.z = -0.5;
    box(g, [1.6, 1.4, 1.6], std(KINDS[k], { emissive: KINDS[k], emissiveIntensity: 0.15 }), [x, 0.7, -0.6]);
    addLabel(g, label, [x, 3.3, -0.6], 0.55);
  });
  addLabel(g, 'Sorting mill', [MILL_X, 9, -3]);
  return { name: 'mill', group: g, tick(t) { wheel.rotation.z = -t * 0.8; } };
}

// 4. The private cloud: soft spheres around a glowing deck with a ring of server racks
function buildCloud() {
  const g = group('cloud', CLOUD);
  const puff = new THREE.MeshStandardMaterial({ color: 0x334155, transparent: true, opacity: 0.2, roughness: 1, depthWrite: false });
  for (const [x, y, z, r] of [[0, 0, 0, 5], [5, -0.6, 1, 3.6], [-5, -0.4, -1, 3.8], [2, 2.2, -1.4, 3.4], [-2.4, 1.8, 1.6, 3.2], [8, 0.4, -1, 2.6]]) {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), puff);
    sphere.position.set(x, y, z);
    g.add(sphere);
  }
  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(6, 6, 0.2, 40),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, transparent: true, opacity: 0.45, emissive: 0x1d4ed8, emissiveIntensity: 0.3 }),
  );
  deck.position.y = -3;
  g.add(deck);
  const rackMat = std(0x0f172a, { metalness: 0.5, roughness: 0.4 });
  const strips = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * 4.2, z = Math.sin(a) * 4.2;
    const rack = box(g, [1, 3, 0.9], rackMat, [x, -1.4, z]);
    rack.rotation.y = faceCentre(x, z);
    for (let l = 0; l < 6; l++) strips.push(box(rack, [0.6, 0.06, 0.05], glow(l % 2 ? 0x22c55e : 0x60a5fa, 1), [0, -1.1 + l * 0.42, 0.47]));
  }
  addLabel(g, 'Your private cloud', [0, 6.5, 0]);
  return {
    name: 'cloud',
    group: g,
    tick(t) { strips.forEach((s, i) => { s.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); }); },
  };
}

// 5. A lit pavilion where a person asks their question at a terminal; the question rises as a floating label
function buildKiosk() {
  const g = group('kiosk', KIOSK);
  cyl(g, [3, 3.2, 0.4, 32], std(0x334155), [0, 0.2, 0]);
  const post = std(0x94a3b8);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    cyl(g, [0.15, 0.15, 4, 8], post, [Math.cos(a) * 2.4, 2.2, Math.sin(a) * 2.4]);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.8, 6), std(0x1e3a8a, { emissive: 0x1d4ed8, emissiveIntensity: 0.25 }));
  roof.position.y = 5.1;
  g.add(roof);
  box(g, [0.2, 1.2, 1.6], std(0x0f172a), [0.9, 1.5, 0]);
  box(g, [0.05, 0.8, 1.3], glow(0x60a5fa, 1.4), [0.8, 1.7, 0]);
  const light = new THREE.PointLight(0x60a5fa, 14, 10);
  light.position.set(0, 3.5, 0);
  g.add(light);
  const personMat = std(0xe2e8f0, { emissive: 0x60a5fa, emissiveIntensity: 0.25 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.3, 4, 12), personMat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), personMat);
  torso.position.set(-0.4, 1.6, 0);
  head.position.set(-0.4, 3, 0);
  g.add(torso, head);
  const question = makeLabel('When did we first export to Russia?', 0.8, { color: '#0f172a', bg: 'rgba(255, 255, 255, 0.95)' });
  if (question) {
    question.name = 'question';
    question.material.opacity = 0;
    g.add(question);
  }
  addLabel(g, 'Question kiosk', [0, 9, 0]);
  return {
    name: 'kiosk',
    group: g,
    pose(p) {
      if (!question) return;
      const fx = effectsAt(p);
      question.material.opacity = fx.question;
      question.position.set(-0.4, lerp(4.2, 7.4, fx.questionRise), 1.5);
    },
  };
}

// The 1958 estate ledger, page 42, with the quoted line highlighted
function drawLedger(g) {
  g.fillStyle = '#f5ecd7';
  g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = '#c9b88f';
  g.lineWidth = 2;
  for (let y = 70; y < 640; y += 42) { g.beginPath(); g.moveTo(30, y); g.lineTo(994, y); g.stroke(); }
  g.fillStyle = '#d6c7a1';
  g.fillRect(508, 0, 8, 640);
  g.fillStyle = '#64748b';
  for (let y = 60; y < 620; y += 42) {
    g.fillRect(50, y - 18, 150 + ((y * 7) % 280), 10);
    g.fillRect(540, y - 18, 140 + ((y * 11) % 300), 10);
  }
  g.fillStyle = 'rgba(250, 204, 21, 0.75)';
  g.fillRect(536, 270, 450, 40);
  g.fillStyle = '#0f172a';
  g.font = 'italic 30px Georgia, serif';
  g.fillText('120 chests BOP, shipped for Moscow', 548, 300);
  g.font = 'bold 26px Georgia, serif';
  g.fillText('Estate ledger · 1958', 60, 40);
  g.fillText('page 42', 860, 40);
}

// 6. A reading pavilion: bookshelves in an arc and a lectern holding the source ledger, which brightens at the last stop
function buildPavilion() {
  const g = group('pavilion', PAVILION);
  cyl(g, [4, 4.2, 0.4, 40], std(0x334155), [0, 0.2, 0]);
  const shelfMat = std(0x5b3a1e), spines = [0x7f1d1d, 0x1e3a8a, 0x14532d, 0x713f12].map(c => std(c));
  for (let i = 0; i < 3; i++) {
    const a = Math.PI + 0.5 + i * 0.6, x = Math.cos(a) * 3.2, z = Math.sin(a) * 3.2 - 1;
    const shelf = box(g, [2.4, 4, 0.7], shelfMat, [x, 2.2, z]);
    shelf.rotation.y = faceCentre(x, z);
    for (let r = 0; r < 4; r++) for (let b = 0; b < 6; b++) box(shelf, [0.3, 0.7, 0.4], spines[(r + b) % 4], [-0.9 + b * 0.36, -1.4 + r * 0.95, 0.2]);
  }
  cyl(g, [0.2, 0.35, 2.2, 8], shelfMat, [0, 1.3, 2]);
  const board = box(g, [1.6, 0.1, 1.1], shelfMat, [0, 2.45, 2]);
  board.rotation.x = 0.35; // sloping down towards the reader
  let pageMat;
  if (typeof document !== 'undefined' && document.createElement('canvas').getContext('2d')) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    drawLedger(canvas.getContext('2d'));
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    pageMat = new THREE.MeshStandardMaterial({ map: texture, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.08 });
  } else {
    pageMat = new THREE.MeshStandardMaterial({ color: 0xf5ecd7, emissive: 0xffffff, emissiveIntensity: 0.08 });
  }
  const page = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.95), pageMat);
  page.name = 'ledger-page';
  page.rotation.x = -Math.PI / 2; // lies flat on the board, text upright for the reader
  page.position.y = 0.056;
  board.add(page);
  const light = new THREE.PointLight(0xfbbf24, 6, 10);
  light.position.set(0, 4.5, 3);
  g.add(light);
  addLabel(g, 'Reading pavilion', [0, 7.6, 0]);
  return { name: 'pavilion', group: g, pose(p) { pageMat.emissiveIntensity = 0.08 + effectsAt(p).page * 0.22; } };
}

export function buildLandmarks() {
  return [buildOffice(), buildDock(), buildMill(), buildCloud(), buildKiosk(), buildPavilion()];
}
```

- [ ] **Step 4: Run the tests**

Run: `npx vitest run src/experience/river/landmarks.test.js`
Expected: PASS.

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/experience/river/landmarks.js src/experience/river/landmarks.test.js
git commit -m "Build the six river landmarks: office, dock, mill, cloud data centre, question kiosk and reading pavilion

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Put the landmarks and the new route into the scene (`RiverScene.js`)

**Files:**
- Rewrite: `src/experience/river/RiverScene.js`
- Modify: `src/experience/river/RiverScene.test.js`, `src/experience/river/fallback.js`, `src/experience/river/fallback.test.js`

**Interfaces:**
- Consumes:
  - From story.js: `makeRecords`, `recordAt`, `effectsAt`, `riverAt`, `cameraAt`, `zoomFor`, `seeded`, `BEAM_FROM`, `LECTERN`, `OFFICE`, `DOCK_X`, `VAULT`, `MILL_X`, `KIOSK`, `PAVILION`.
  - From landmarks.js: `buildLandmarks`, `KINDS`.
  - From fallback.js: `QUALITY`.
- Produces:
  - `buildWorld(level) → { scene, records: { mesh, tags, data }[], landmarks, fireflies, pose(p), tick(seconds) }`
  - `createRiverScene(canvas, level) → { render, tick, resize, dispose }`. This signature is unchanged; it still throws without WebGL.

- [ ] **Step 1: Update the tests**

In `src/experience/river/fallback.test.js`, change the two `QUALITY` expectations to:

```js
    expect(QUALITY.full).toEqual({ records: 48, stars: 900, trees: 70, fireflies: 120, pixelRatio: 2 });
    expect(QUALITY.lite).toEqual({ records: 24, stars: 450, trees: 35, fireflies: 0, pixelRatio: 1.5 });
```

Replace the whole of `src/experience/river/RiverScene.test.js` with:

```js
import { describe, it, expect } from 'vitest';
import { buildWorld, createRiverScene } from './RiverScene.js';
import { recordAt } from './story.js';
import { disposeScene } from '../disposeScene.js';

describe('buildWorld', () => {
  it('has 48 records at full quality and 24 at lite', () => {
    expect(buildWorld('full').records).toHaveLength(48);
    expect(buildWorld('lite').records).toHaveLength(24);
  });
  it('drops the fireflies at lite quality', () => {
    expect(buildWorld('full').fireflies).not.toBeNull();
    expect(buildWorld('lite').fireflies).toBeNull();
  });
  it('places the six landmarks in the scene', () => {
    const { scene } = buildWorld('lite');
    for (const name of ['office', 'dock', 'mill', 'cloud', 'kiosk', 'pavilion']) expect(scene.getObjectByName(name)).toBeTruthy();
  });
  it.each([0.5, 3.4, 6.1, 9, 12.6])('poses each record where story.js says at p=%s', p => {
    const world = buildWorld('lite');
    world.pose(p);
    for (const { mesh, tags, data } of world.records) {
      const want = recordAt(data, p);
      mesh.position.toArray().forEach((v, i) => expect(v).toBeCloseTo(want.pos[i]));
      expect(mesh.scale.x).toBeCloseTo(want.scale);
      expect(mesh.material.emissiveIntensity).toBeCloseTo(want.glow);
      expect(tags.filter(t => t.visible)).toHaveLength(want.tags);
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

Run: `npx vitest run src/experience/river/RiverScene.test.js src/experience/river/fallback.test.js`
Expected: FAIL. The record counts are still 72 / 36, and there are no landmark groups yet.

- [ ] **Step 3: Change the record counts in `fallback.js`**

```js
export const QUALITY = {
  full: { records: 48, stars: 900, trees: 70, fireflies: 120, pixelRatio: 2 },
  lite: { records: 24, stars: 450, trees: 35, fireflies: 0, pixelRatio: 1.5 },
};
```

- [ ] **Step 4: Rewrite `RiverScene.js`**

Replace the whole file with:

```js
// The river of data in three.js: builds the dusk world once, then poses it for scroll progress p (0–13).
// Story movement comes from story.js and the landmarks from landmarks.js; this file wires them into one scene.
import * as THREE from 'three';
import { QUALITY } from './fallback.js';
import {
  makeRecords, recordAt, effectsAt, riverAt, cameraAt, zoomFor, seeded,
  BEAM_FROM, LECTERN, OFFICE, DOCK_X, VAULT, MILL_X, KIOSK, PAVILION,
} from './story.js';
import { buildLandmarks, KINDS } from './landmarks.js';
import { disposeScene } from '../disposeScene.js';

const DUSK = { bg: 0x0b1220, ground: 0x111a2e, river: 0x1d4ed8, glow: 0x2563eb };
const TAGS = [0x60a5fa, 0xf472b6, 0xa3e635]; // date, person, place
// Plots kept clear of trees so every landmark stays visible
const PLOTS_X = [OFFICE[0], DOCK_X, VAULT[0], MILL_X, KIOSK[0], PAVILION[0]];

function points(scene, positions, material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pts = new THREE.Points(geo, material);
  scene.add(pts);
  return pts;
}

// Sky, hills, a distant town, trees and fireflies along the whole route: atmosphere only, nothing here moves with scroll
function addBackground(scene, q, rnd) {
  const sky = new Float32Array(q.stars * 3);
  for (let i = 0; i < q.stars; i++) {
    const th = rnd() * Math.PI * 2, ph = rnd() * Math.PI * 0.42, r = 180;
    sky.set([Math.cos(th) * Math.sin(ph) * r, Math.cos(ph) * r * 0.8 + 6, Math.sin(th) * Math.sin(ph) * r - 40], i * 3);
  }
  points(scene, sky, new THREE.PointsMaterial({ color: 0xcbd5e1, size: 0.6, fog: false, transparent: true, opacity: 0.85 }));

  const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 32, 16), new THREE.MeshBasicMaterial({ color: 0xe0e7ff, fog: false }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(8, 32, 16), new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.12, fog: false }));
  moon.position.set(60, 40, -140);
  halo.position.copy(moon.position);
  scene.add(moon, halo);

  const hillMat = new THREE.MeshStandardMaterial({ color: 0x15213b, flatShading: true, roughness: 1 });
  for (let i = 0; i < 24; i++) {
    const h = 8 + rnd() * 16, hill = new THREE.Mesh(new THREE.ConeGeometry(10 + rnd() * 12, h, 5), hillMat);
    hill.position.set(-100 + i * 10 + rnd() * 6, h / 2 - 0.5, -50 - rnd() * 20);
    hill.rotation.y = rnd() * 3;
    scene.add(hill);
  }

  // A distant town of other organisations, windows lit
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1e293b }), 60);
  const lights = [];
  for (let i = 0; i < 60; i++) {
    const w = 1.5 + rnd() * 2, h = 2 + rnd() * 10, x = -90 + i * 2.8 + rnd(), z = -32 - rnd() * 6;
    towers.setMatrixAt(i, m4.compose(new THREE.Vector3(x, h / 2, z), q0, new THREE.Vector3(w, h, w)));
    for (let k = 0; k < h * 1.2; k++) if (rnd() < 0.5) lights.push(x + (rnd() - 0.5) * w * 0.8, 0.6 + rnd() * (h - 1), z + w / 2 + 0.05);
  }
  scene.add(towers);
  points(scene, new Float32Array(lights), new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.28, transparent: true, opacity: 0.9 }));

  // Trees on the far bank, kept out of the landmark plots
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(0.9, 2.6, 6), new THREE.MeshStandardMaterial({ color: 0x1f3b4d, flatShading: true }), q.trees);
  let placed = 0;
  for (let tries = 0; tries < q.trees * 3 && placed < q.trees; tries++) {
    const x = -80 + rnd() * 140, z = -8 - rnd() * 20, s = 0.7 + rnd();
    if (z > -14 && PLOTS_X.some(px => Math.abs(x - px) < 7)) continue;
    trees.setMatrixAt(placed++, m4.compose(new THREE.Vector3(x, 1.3 * s, z), q0, new THREE.Vector3(s, s, s)));
  }
  trees.count = placed;
  scene.add(trees);

  if (!q.fireflies) return null;
  const seeds = Array.from({ length: q.fireflies }, () => [-75 + rnd() * 130, 0.5 + rnd() * 4, -12 + rnd() * 22, rnd() * 6]);
  const flies = points(scene, new Float32Array(q.fireflies * 3), new THREE.PointsMaterial({ color: 0xa5f3fc, size: 0.22, transparent: true, opacity: 0.8 }));
  flies.userData.seeds = seeds;
  return flies;
}

// Fog and far-plane distances at the base (wide-screen) camera distance; resize() scales them on narrow screens
const FOG_NEAR = 30, FOG_FAR = 90, CAMERA_FAR = 260;

export function buildWorld(level = 'full') {
  const q = QUALITY[level], rnd = seeded(11);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(DUSK.bg);
  scene.fog = new THREE.Fog(DUSK.bg, FOG_NEAR, FOG_FAR);
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(-10, 20, 12);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.55), sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 90), new THREE.MeshStandardMaterial({ color: DUSK.ground, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // The river ribbon, sampled from the same riverAt() the records follow
  const ribbon = [], idx = [];
  for (let i = 0; i <= 200; i++) {
    const [x, y, z] = riverAt(i / 200);
    ribbon.push(x, y, z - 2.4, x, y, z + 2.4);
    if (i) { const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); }
  }
  const riverGeo = new THREE.BufferGeometry();
  riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribbon, 3));
  riverGeo.setIndex(idx);
  riverGeo.computeVertexNormals();
  scene.add(new THREE.Mesh(riverGeo, new THREE.MeshStandardMaterial({ color: DUSK.river, transparent: true, opacity: 0.55, side: THREE.DoubleSide })));

  const landmarks = buildLandmarks();
  for (const m of landmarks) scene.add(m.group);

  // The records, each with its own material so it can glow on its own, and three tag chips shown at the mill
  const recordGeo = new THREE.BoxGeometry(1.1, 0.08, 1.4), tagGeo = new THREE.BoxGeometry(0.32, 0.12, 0.2);
  const tagMats = TAGS.map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1 }));
  const records = makeRecords(q.records).map(data => {
    const mesh = new THREE.Mesh(recordGeo, new THREE.MeshStandardMaterial({ color: KINDS[data.kind], roughness: 0.6, emissive: DUSK.glow, emissiveIntensity: 0 }));
    const tags = tagMats.map((mat, j) => {
      const tag = new THREE.Mesh(tagGeo, mat);
      tag.position.set(-0.38 + j * 0.38, 0.35, 0);
      tag.visible = false;
      mesh.add(tag);
      return tag;
    });
    scene.add(mesh);
    return { mesh, tags, data };
  });

  // Lines between the matching records (Ask)
  const matches = records.filter(r => r.data.match).map(r => new THREE.Vector3(...r.data.star));
  const links = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(matches.flatMap((v, i) => (i ? [matches[i - 1], v] : []))),
    new THREE.LineBasicMaterial({ color: DUSK.glow, transparent: true, opacity: 0 }),
  );
  scene.add(links);

  // The answer beam from the cloud down to the lectern (Insight): a unit cylinder from its base, stretched along the way
  const from = new THREE.Vector3(...BEAM_FROM), to = new THREE.Vector3(...LECTERN);
  const beamLength = from.distanceTo(to);
  const beamGeo = new THREE.CylinderGeometry(0.07, 0.07, 1, 8);
  beamGeo.translate(0, 0.5, 0);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0 }));
  beam.position.copy(from);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  scene.add(beam);

  // Pale specks flowing along the river into the cloud
  const speckCount = level === 'lite' ? 180 : 360;
  const specks = Array.from({ length: speckCount }, () => [rnd(), (rnd() - 0.5) * 4]);
  const shimmer = points(scene, new Float32Array(speckCount * 3), new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.2, transparent: true, opacity: 0.9 }));

  const fireflies = addBackground(scene, q, rnd);

  function pose(p) {
    for (const { mesh, tags, data } of records) {
      const r = recordAt(data, p);
      mesh.position.fromArray(r.pos);
      mesh.scale.setScalar(r.scale);
      mesh.rotation.set(...r.spin);
      mesh.material.emissiveIntensity = r.glow;
      tags.forEach((tag, j) => { tag.visible = j < r.tags; });
    }
    const fx = effectsAt(p);
    links.material.opacity = fx.links;
    beam.material.opacity = fx.beam * 0.6;
    beam.scale.set(1, beamLength * fx.beam + 0.001, 1);
    for (const m of landmarks) m.pose?.(p);
  }

  // Ambient motion that runs while the visitor isn't scrolling
  function tick(t) {
    const sp = shimmer.geometry.attributes.position;
    specks.forEach(([u, z], i) => {
      const [x, y, rz] = riverAt((u + t * 0.02) % 1);
      sp.array.set([x, y + 0.12, rz + z], i * 3);
    });
    sp.needsUpdate = true;
    if (fireflies) {
      const fp = fireflies.geometry.attributes.position;
      fireflies.userData.seeds.forEach(([x, y, z, o], i) => fp.array.set([x + Math.sin(t * 0.4 + o) * 1.2, y + Math.sin(t * 0.9 + o * 2) * 0.5, z + Math.cos(t * 0.3 + o) * 1.2], i * 3));
      fp.needsUpdate = true;
    }
    for (const m of landmarks) m.tick?.(t);
  }

  pose(0);
  tick(0);
  return { scene, records, landmarks, fireflies, pose, tick };
}

// The world plus a renderer and camera. Throws when WebGL can't start; RiverCanvas catches that and shows the static story.
export function createRiverScene(canvas, level) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(QUALITY[level].pixelRatio, globalThis.devicePixelRatio || 1));
  const world = buildWorld(level);
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, CAMERA_FAR);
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
      const z = zoomFor(camera.aspect);
      world.scene.fog.near = FOG_NEAR * z;
      world.scene.fog.far = FOG_FAR * z;
      camera.far = CAMERA_FAR * z;
      camera.updateProjectionMatrix();
      draw();
    },
    dispose() { disposeScene(world.scene); renderer.dispose(); },
  };
}
```

- [ ] **Step 5: Run the tests**

Run: `npx vitest run src/experience/river/RiverScene.test.js src/experience/river/fallback.test.js`
Expected: PASS.

Run: `npm test`
Expected: PASS.

Run: `npm run build`
Expected: the build succeeds, and `grep -l "WebGLRenderer" dist/assets/*.js` lists only the RiverScene chunk.

- [ ] **Step 6: Commit**

```bash
git add src/experience/river/RiverScene.js src/experience/river/RiverScene.test.js src/experience/river/fallback.js src/experience/river/fallback.test.js
git commit -m "Place the six landmarks along the river and send 48 records (24 on phones) along the 13-stop route

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: The page and the static story move to 13 stops

**Files:**
- Modify: `src/experience/ExperiencePage.jsx`, `src/experience/ExperiencePage.test.jsx`
- Modify: `src/experience/river/StaticStory.jsx`, `src/experience/river/StaticStory.test.jsx`
- Modify: `src/experience/river/river.css`
- Modify: `src/experience/river/story.js` (delete the legacy block)

**Interfaces:**
- Consumes from story.js: `STEPS`, `STOPS`, `STOP_COUNT`, `stopAt`, `firstStopOf`, `kickerFor`, `effectsAt`, `progressFrom`, `ANSWER`.
- Produces: the final page. Nothing imports `STAGES`, `STAGE_COUNT`, `stageAt`, `PERSON`, `PERSON_HEAD` or `CLOUD_EXIT` any more.

- [ ] **Step 1: Update the tests**

Replace the whole of `src/experience/river/StaticStory.test.jsx` with:

```jsx
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import StaticStory from './StaticStory.jsx';
import { STEPS, STOPS, ANSWER } from './story.js';

describe('StaticStory', () => {
  const html = renderToString(<StaticStory />);
  const inOrder = at => at.every(i => i >= 0) && at.every((v, i) => i === 0 || v > at[i - 1]);

  it('shows the six steps as h2, in order', () => {
    expect(inOrder(STEPS.map((name, s) => html.indexOf(`<h2>${s + 1} · ${name}</h2>`)))).toBe(true);
    expect(html.match(/<h2>/g)).toHaveLength(6);
  });
  it('lists all 13 stops as h3 under their steps, in order', () => {
    expect(inOrder(STOPS.map(s => html.indexOf(`<h3>${s.heading}</h3>`)))).toBe(true);
    expect(html.match(/<h3>/g)).toHaveLength(13);
  });
  it('has one decorative illustration per step', () => {
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)).toHaveLength(6);
  });
  it('labels the answer as an example', () => {
    expect(html).toContain('Example answer');
    expect(html).toContain('120 chests');
    expect(ANSWER.source).toContain('page 42');
  });
});
```

In `src/experience/ExperiencePage.test.jsx`, change the import and the first test to:

```jsx
import { STOPS } from './river/story.js';
```

```jsx
  it('has one h1 and every stop heading', () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    for (const s of STOPS) expect(html).toContain(s.heading);
  });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run src/experience/river/StaticStory.test.jsx src/experience/ExperiencePage.test.jsx`
Expected: FAIL. The static story still renders the six legacy stages.

- [ ] **Step 3: Rewrite `StaticStory`'s default export and header comment**

Change line 1 of `src/experience/river/StaticStory.jsx` to:

```jsx
// The river story without 3D: six step cards listing their stops, for visitors who asked for less motion, are saving data or have no WebGL.
```

Change the import line to:

```jsx
import { STEPS, STOPS, ANSWER } from './story.js';
```

Replace the `StaticStory` function with:

```jsx
export default function StaticStory() {
  return (
    <section className="river-static" aria-label="The journey, step by step">
      <ol>
        {STEPS.map((name, s) => (
          <li key={name}>
            <Art k={s} />
            <h2>{`${s + 1} · ${name}`}</h2>
            {STOPS.filter(stop => stop.step === s).map(stop => (
              <div key={stop.heading} className="river-static-stop">
                <h3>{stop.heading}</h3>
                <p>{stop.body}</p>
              </div>
            ))}
          </li>
        ))}
      </ol>
      <AnswerCard className="river-answer-static" />
    </section>
  );
}
```

(`Art`, `ART`, `Cloud`, `Person` and `AnswerCard` stay as they are.)

- [ ] **Step 4: Update `ExperiencePage.jsx`**

Change the story import to:

```jsx
import { STEPS, STOPS, STOP_COUNT, stopAt, firstStopOf, kickerFor, effectsAt, progressFrom } from './river/story.js';
```

Replace `const [stage, setStage] = useState(0);` with `const [stop, setStop] = useState(0);`.

In `update`, replace `setStage(stageAt(p));` with `setStop(stopAt(p));`, and replace `scaleX(${p / STAGE_COUNT})` with `scaleX(${p / STOP_COUNT})`.

Replace the `jump` comment and function with:

```jsx
  // A step chip scrolls to just inside the start of that step's first stop
  const jump = k => {
    const el = storyRef.current;
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * (k / STOP_COUNT) + 1;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: still ? 'auto' : 'smooth' });
  };
```

Replace the `<nav className="river-steps" …>…</nav>` and `<ol className="river-captions">…</ol>` blocks with:

```jsx
              <nav className="river-steps" aria-label="Steps">
                {STEPS.map((name, s) => (
                  <button key={name} type="button" aria-current={s === STOPS[stop].step ? 'step' : undefined} onClick={() => jump(firstStopOf(s))}>
                    <span className="river-step-n">{s + 1}</span> <span className="river-step-label">{name}</span>
                  </button>
                ))}
              </nav>
              <ol className="river-dots" aria-hidden="true">
                {STOPS.map((s, k) => <li key={s.heading} className={k === stop ? 'on' : undefined} />)}
              </ol>
              <ol className="river-captions">
                {STOPS.map((s, k) => (
                  <li key={s.heading} className={k === stop ? 'on' : undefined}>
                    <p className="river-cap-kicker">{kickerFor(k)}</p>
                    <h2>{s.heading}</h2>
                    <p>{s.body}</p>
                  </li>
                ))}
              </ol>
```

- [ ] **Step 5: Update `river.css`**

Make these exact edits:

1. `.river-story { height: 700vh; position: relative; }` becomes `.river-story { height: 1400vh; position: relative; }`.
2. Insert this directly after the `.river-steps button:focus-visible` rule:

```css
/* One dot per stop under the chips; decorative, since the captions carry the story */
.river-dots { list-style: none; margin: 0; padding: 0; position: absolute; top: 132px; left: 50%; translate: -50% 0; display: flex; gap: 6px; }
.river-dots li { width: 7px; height: 7px; border-radius: 50%; background: rgb(148 163 184 / .35); transition: background .3s, transform .3s; }
.river-dots li.on { background: #60a5fa; transform: scale(1.35); }
```

3. The comment `/* All six captions stay in the DOM …` becomes `/* All 13 captions stay in the DOM so screen readers read the whole story; only the current one is visible */`.
4. Replace `.river-captions li > p:last-child, .river-static li > p:last-child { margin: 0; color: var(--river-card-muted); }` with:

```css
.river-captions li > p:last-child, .river-static-stop p { margin: 0; color: var(--river-card-muted); }
.river-static h3 { font-size: 1.05rem; line-height: 1.3; margin: 14px 0 4px; }
```

5. Inside `@media (max-width: 767px)`:
   - add `.river-dots { top: 128px; gap: 4px; }`;
   - change `.river-answer { left: 16px; right: 16px; top: 132px; …` so that `top: 132px` becomes `top: 148px`.
6. Inside `@media (prefers-reduced-motion: reduce)`, change `.river-captions li { transition: none; }` to `.river-captions li, .river-dots li { transition: none; }`.

- [ ] **Step 6: Delete the legacy block from `story.js`**

Delete everything in `src/experience/river/story.js` from the comment line `// Legacy names the current page, static story and scene still import until Tasks 3–4 move them onto the stops.` to the end of the file. That covers `STAGE_COUNT`, `STAGES`, `stageAt`, `PERSON`, `PERSON_HEAD` and `CLOUD_EXIT`.

Run: `grep -rn "STAGES\|STAGE_COUNT\|stageAt\|PERSON_HEAD\|CLOUD_EXIT\|\bPERSON\b" src`
Expected: no matches.

- [ ] **Step 7: Run the tests and the build**

Run: `npm test`
Expected: PASS.

Run: `npm run build`
Expected: the build succeeds.

- [ ] **Step 8: Commit**

```bash
git add src/experience/ExperiencePage.jsx src/experience/ExperiencePage.test.jsx src/experience/river/StaticStory.jsx src/experience/river/StaticStory.test.jsx src/experience/river/river.css src/experience/river/story.js
git commit -m "Show 13 stop captions with stop dots and step chips, and list each step's stops in the static story

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Browser verification

No new code unless a check fails. Each failure becomes a fix with its own commit.

**Files:** none, unless fixing.

- [ ] **Step 1: Preview**

Start the `landing` launch configuration with `preview_start`.

The browser pane reports a 2G connection, which correctly shows the static story. To see the 3D path, create a temporary, untracked `experience/qa-fast.html`: a copy of `experience/index.html` with this before the module script:

```html
<script>Object.defineProperty(Navigator.prototype,"connection",{get:()=>({effectiveType:"4g",saveData:false}),configurable:true});</script>
```

Delete it when done.

- [ ] **Step 2: Desktop**

Scroll through all 13 stops and back up. Check:
- Each landmark is visible at its stops.
- The records move office → pile → conveyor → past the scanner → mill (with tags) → lanes → cloud → ledger.
- The kicker and dots update.
- The step chips land on the first stop of their step.
- There are no console errors.

The pane throttles animation frames, so take a throwaway screenshot before each real one.

- [ ] **Step 3: Phone (390×844)**

Check:
- No horizontal scroll.
- The dots don't overlap the chips or the answer card.
- The caption stays at or below 35% of the screen height.
- The cloud stop and the ledger stop are visible and not lost in fog.

- [ ] **Step 4: Static story**

On the pane's own 2G connection, check:
- Six step cards, each listing its stops.
- No RiverScene or three.js chunk requested.

- [ ] **Step 5: Clean up and report**

Delete `experience/qa-fast.html`. Post screenshots as proof.
