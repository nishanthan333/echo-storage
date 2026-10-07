# Mobile Onboarding Journey Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** First-time phone visitors pick their industry, get a 5-scene animated journey for it ("Frosted Mosaic" look with a "Pixel Swarm" canvas effect), and then land on a landing page tailored to that industry; "Other" goes straight to today's landing page.

**Architecture:** `main.jsx` runs a tiny gate (`onboarding/state.js`) and lazy-loads `onboarding/Onboarding.jsx` only for phones without finished progress. Progress lives in one localStorage key so a visitor who leaves mid-journey resumes on the same scene. A single canvas particle engine (`PixelSwarm.js`) is driven per scene by `motions.js`; all copy lives in `journeys.js`. `App.jsx` reads the saved domain to tailor its hero and industry order.

**Tech Stack:** Vite 8, React 19, `@phosphor-icons/react`, plain CSS, Canvas 2D, Web Animations via CSS. Vitest (new, dev only) for unit tests. `cwebp` and macOS `sips` for one-off image crops.

**Spec:** `docs/superpowers/specs/2026-10-07-mobile-onboarding-journey-design.md`

All paths below are relative to `landing/` unless they start with `docs/`. Run every command from `landing/`.

## Global Constraints

- Phones only: media query `(max-width: 767px) and (pointer: coarse)`. Desktop, tablet and returning visitors must not download the onboarding chunk.
- One localStorage key `echo.onboarding` holding `{ v: 1, domain, scene, status }`; `status` is `'in-progress'` or `'done'`; `scene` is `0..4`.
- Domain ids, in this order: `apparel`, `tea`, `bank`, `hotel`, `arch`, `public`; plus `other` on the picker only.
- If storage is unavailable or throws, show the normal site. Onboarding must never trap a visitor.
- No animation library. DOM animation uses only `transform`, `opacity`, `clip-path`, `filter`; particle work happens on one `<canvas>`.
- No auto-advance between scenes. Back, Next and Skip are always visible buttons (min 44×44 px); gestures are extras.
- `prefers-reduced-motion: reduce`, Save-Data, 2G or no canvas → no swarm; every scene renders its final state.
- Particle budget 7000 (3500 when `hardwareConcurrency <= 4` or `deviceMemory <= 2`).
- Text contrast on glass cards ≥ 4.5:1.
- Only new dependency: `vitest` (dev).
- Copy is plain English in the tone of the current landing page. Every organisation, person and figure in the "Ask it" answers is invented and labelled "Example". The tea line says "generations", never a number of years.
- Commit messages: one plain sentence in sentence case (repo style, e.g. "Add onboarding saved state and gate"), ending with the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Do not stage `src/App.jsx` or `src/content.js` changes you did not make. The working tree may contain unrelated uncommitted copy edits in those two files: when a task modifies them, stage only your hunks with `git add -p`.

## Review Focus

1. **Rapid double tap on Next while a swarm is running** → the journey advances exactly one scene and the particles snap to their final layout; nothing freezes mid-air. (Task 5, step "Manual check: interruptions".)
2. **Rotating the phone or a width change mid-journey** → the canvas is resized, no stretched or blurry pixels, and the scene's text and buttons stay usable. (Task 5, same step.)
3. **Opening a shared link with `#s3` but no saved progress** → the picker shows and the hash is removed. (Task 4, step "Manual check: navigation".)
4. **Photo fails to load (offline or blocked)** → the scene keeps its gradient background, the swarm uses the domain's colours, and the journey can still be finished. (Task 5, step "Manual check: failures".)
5. **Saved `done` state whose domain no longer exists** (renamed in a later release) → the saved state is cleared and today's landing page shows. (Task 1 unit test "savedDomain clears a domain that no longer exists".)

---

## File map

| File | Responsibility | Task |
|---|---|---|
| `package.json` | add `vitest`, `test` script | 1 |
| `src/onboarding/state.js` | saved state, transitions, hash parsing, gate, phone check | 1 |
| `src/onboarding/state.test.js` | unit tests for the above | 1 |
| `scripts/onboarding-images.sh` | makes the WebP crops | 2 |
| `images/onboarding/*.webp` | 6 portrait photos + 6 thumbnails | 2 |
| `src/onboarding/journeys.js` | per-domain data, `tailorIndustries` | 2 |
| `src/onboarding/journeys.test.js` | data integrity + `tailorIndustries` tests | 2 |
| `src/content.js` | add Architecture and construction industry | 2 |
| `src/onboarding/PixelSwarm.js` | particle engine + pure helpers | 3 |
| `src/onboarding/PixelSwarm.test.js` | helper tests | 3 |
| `src/onboarding/Onboarding.jsx` | picker, journey, scenes, navigation, history, resume | 4 |
| `src/onboarding/onboarding.css` | onboarding styles | 4 |
| `src/onboarding/motions.js` | per-scene swarm choreography | 4 (scene 1), 5 (scenes 2–5) |
| `src/main.jsx` | gate + lazy load | 4 |
| `src/App.jsx`, `src/styles.css` | tailored hero, industry order, "Change" chip | 6 |

Deliberate refinements of the spec, decided while planning:
- `motions.js` is split out of `Onboarding.jsx` to keep each file focused.
- The picker uses 360 px thumbnails (`*-thumb.webp`, about 15 KB each). The spec's "photos load only after a domain is picked" applies to the full-size photos.
- `env(safe-area-inset-*)` is not needed: the site's viewport meta has no `viewport-fit=cover`, so the browser already keeps content out of the notch.
- `App.jsx` imports `journeys.js` for the tailored hero. That adds a few KB of copy and image URLs to the main bundle, on top of the gate code.

---

### Task 1: Saved state, transitions and gate

**Files:**
- Modify: `package.json`
- Create: `src/onboarding/state.js`
- Test: `src/onboarding/state.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces (all named exports of `src/onboarding/state.js`):
  - `KEY = 'echo.onboarding'`, `VERSION = 1`, `SCENES = 5`, `DOMAIN_IDS = ['apparel','tea','bank','hotel','arch','public']`
  - `loadState(storage) → { v, domain, scene, status } | null` (clears invalid data)
  - `persist(storage, view) → void`, `clearState(storage) → void`
  - Views: `{ screen: 'picker' } | { screen: 'scene', domain, scene } | { screen: 'site', domain }`
  - `pick(id) → view`, `next(view) → view`, `back(view) → view`, `skip(view) → view`, `fromSaved(state|null) → view`
  - `sceneFromHash(hash: string) → number` (`'#s3'` → `2`, otherwise `-1`)
  - `safeStorage(win = globalThis) → Storage | null`
  - `isPhone(win = globalThis) → boolean`
  - `gate({ search: string, phone: boolean, storage: Storage|null }) → 'onboarding' | 'site'`
  - `savedDomain(storage|null) → domain id | null`

- [ ] **Step 1: Add Vitest**

```bash
npm install --save-dev vitest@^5.0.3
```

Then add a `test` script to `package.json` so the `scripts` block reads:

```json
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "db:setup": "node --env-file=.env.local scripts/db-setup.js"
  },
```

- [ ] **Step 2: Write the failing tests**

Create `src/onboarding/state.test.js`:

```js
import { describe, it, expect } from 'vitest';
import {
  KEY, SCENES, loadState, persist, clearState, pick, next, back, skip, fromSaved,
  sceneFromHash, safeStorage, isPhone, gate, savedDomain,
} from './state.js';

// A localStorage stand-in backed by a plain object
function memory(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: k => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: k => { delete data[k]; },
  };
}
const blocked = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('blocked'); },
  removeItem() { throw new Error('blocked'); },
};
const saved = s => memory({ [KEY]: JSON.stringify(s) });

describe('loadState', () => {
  it('returns null on a first visit', () => {
    expect(loadState(memory())).toBe(null);
  });
  it('reads an in-progress journey', () => {
    expect(loadState(saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' })))
      .toEqual({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' });
  });
  it('reads a finished visit that picked Other', () => {
    expect(loadState(saved({ v: 1, domain: null, scene: 0, status: 'done' })))
      .toEqual({ v: 1, domain: null, scene: 0, status: 'done' });
  });
  it.each([
    ['invalid JSON', '{nope'],
    ['an unknown version', JSON.stringify({ v: 2, domain: 'tea', scene: 0, status: 'in-progress' })],
    ['an unknown domain', JSON.stringify({ v: 1, domain: 'mining', scene: 0, status: 'in-progress' })],
    ['a scene out of range', JSON.stringify({ v: 1, domain: 'tea', scene: 5, status: 'in-progress' })],
    ['a fractional scene', JSON.stringify({ v: 1, domain: 'tea', scene: 1.5, status: 'in-progress' })],
    ['in progress without a domain', JSON.stringify({ v: 1, domain: null, scene: 0, status: 'in-progress' })],
    ['an unknown status', JSON.stringify({ v: 1, domain: 'tea', scene: 0, status: 'paused' })],
  ])('clears %s and returns null', (_, raw) => {
    const s = memory({ [KEY]: raw });
    expect(loadState(s)).toBe(null);
    expect(KEY in s.data).toBe(false);
  });
});

describe('transitions', () => {
  it('Other goes straight to the site', () => {
    expect(pick('other')).toEqual({ screen: 'site', domain: null });
  });
  it('a domain starts on scene 0', () => {
    expect(pick('tea')).toEqual({ screen: 'scene', domain: 'tea', scene: 0 });
  });
  it('next moves one scene forward', () => {
    expect(next({ screen: 'scene', domain: 'tea', scene: 1 })).toEqual({ screen: 'scene', domain: 'tea', scene: 2 });
  });
  it('next on the last scene finishes', () => {
    expect(next({ screen: 'scene', domain: 'tea', scene: SCENES - 1 })).toEqual({ screen: 'site', domain: 'tea' });
  });
  it('back moves one scene back', () => {
    expect(back({ screen: 'scene', domain: 'tea', scene: 3 })).toEqual({ screen: 'scene', domain: 'tea', scene: 2 });
  });
  it('back on scene 0 returns to the picker', () => {
    expect(back({ screen: 'scene', domain: 'tea', scene: 0 })).toEqual({ screen: 'picker' });
  });
  it('skip finishes and keeps the domain', () => {
    expect(skip({ screen: 'scene', domain: 'bank', scene: 1 })).toEqual({ screen: 'site', domain: 'bank' });
  });
});

describe('persist and fromSaved', () => {
  it('round-trips a scene', () => {
    const s = memory();
    persist(s, { screen: 'scene', domain: 'arch', scene: 3 });
    expect(fromSaved(loadState(s))).toEqual({ screen: 'scene', domain: 'arch', scene: 3 });
  });
  it('round-trips a finished visit', () => {
    const s = memory();
    persist(s, { screen: 'site', domain: 'hotel' });
    expect(loadState(s)).toEqual({ v: 1, domain: 'hotel', scene: 0, status: 'done' });
    expect(fromSaved(loadState(s))).toEqual({ screen: 'site', domain: 'hotel' });
  });
  it('the picker removes saved progress', () => {
    const s = saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' });
    persist(s, { screen: 'picker' });
    expect(loadState(s)).toBe(null);
  });
  it('no saved state means the picker', () => {
    expect(fromSaved(null)).toEqual({ screen: 'picker' });
  });
  it('clearState removes the key', () => {
    const s = saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' });
    clearState(s);
    expect(KEY in s.data).toBe(false);
  });
});

describe('sceneFromHash', () => {
  it.each([['#s1', 0], ['#s5', 4], ['#s6', -1], ['#s0', -1], ['', -1], ['#industries', -1], ['#s12', -1]])('%s → %i', (hash, n) => {
    expect(sceneFromHash(hash)).toBe(n);
  });
});

describe('safeStorage', () => {
  it('returns localStorage when it works', () => {
    const s = memory();
    expect(safeStorage({ localStorage: s })).toBe(s);
  });
  it('returns null when reading localStorage throws', () => {
    const win = { get localStorage() { throw new Error('SecurityError'); } };
    expect(safeStorage(win)).toBe(null);
  });
  it('returns null when getItem throws', () => {
    expect(safeStorage({ localStorage: blocked })).toBe(null);
  });
});

describe('isPhone', () => {
  it('matches the phone media query', () => {
    const win = { matchMedia: q => ({ matches: q === '(max-width: 767px) and (pointer: coarse)' }) };
    expect(isPhone(win)).toBe(true);
  });
  it('is false without matchMedia', () => {
    expect(isPhone({})).toBe(false);
  });
});

describe('gate', () => {
  it('desktop always gets the site', () => {
    expect(gate({ search: '', phone: false, storage: memory() })).toBe('site');
  });
  it('a first-time phone visitor gets onboarding', () => {
    expect(gate({ search: '', phone: true, storage: memory() })).toBe('onboarding');
  });
  it('a phone visitor mid-journey gets onboarding', () => {
    expect(gate({ search: '', phone: true, storage: saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' }) })).toBe('onboarding');
  });
  it('a finished phone visitor gets the site', () => {
    expect(gate({ search: '', phone: true, storage: saved({ v: 1, domain: 'tea', scene: 0, status: 'done' }) })).toBe('site');
  });
  it('?onboarding=off skips it', () => {
    expect(gate({ search: '?onboarding=off', phone: true, storage: memory() })).toBe('site');
  });
  it('?onboarding=reset clears progress and starts again', () => {
    const s = saved({ v: 1, domain: 'tea', scene: 0, status: 'done' });
    expect(gate({ search: '?onboarding=reset', phone: true, storage: s })).toBe('onboarding');
    expect(KEY in s.data).toBe(false);
  });
  it('no storage means the site', () => {
    expect(gate({ search: '', phone: true, storage: null })).toBe('site');
  });
  it('storage that throws means the site', () => {
    expect(gate({ search: '', phone: true, storage: blocked })).toBe('site');
  });
});

describe('savedDomain', () => {
  it('returns the domain of a finished visit', () => {
    expect(savedDomain(saved({ v: 1, domain: 'tea', scene: 0, status: 'done' }))).toBe('tea');
  });
  it('is null for Other', () => {
    expect(savedDomain(saved({ v: 1, domain: null, scene: 0, status: 'done' }))).toBe(null);
  });
  it('is null mid-journey', () => {
    expect(savedDomain(saved({ v: 1, domain: 'tea', scene: 2, status: 'in-progress' }))).toBe(null);
  });
  it('is null without storage or when storage throws', () => {
    expect(savedDomain(null)).toBe(null);
    expect(savedDomain(blocked)).toBe(null);
  });
  it('savedDomain clears a domain that no longer exists', () => {
    const s = saved({ v: 1, domain: 'retail', scene: 0, status: 'done' });
    expect(savedDomain(s)).toBe(null);
    expect(KEY in s.data).toBe(false);
  });
});
```

- [ ] **Step 3: Run the tests to verify they fail**

Run: `npm test -- src/onboarding/state.test.js`
Expected: FAIL, "Failed to resolve import "./state.js"".

- [ ] **Step 4: Write the implementation**

Create `src/onboarding/state.js`:

```js
// Saved progress for the first-visit phone onboarding, shared by the gate (main.jsx), the journey and the tailored landing page.
// Functions take `storage` as an argument: localStorage in the browser, a plain object in tests.
export const KEY = 'echo.onboarding';
export const VERSION = 1;
export const SCENES = 5;
export const DOMAIN_IDS = ['apparel', 'tea', 'bank', 'hotel', 'arch', 'public'];

function valid(s) {
  return s?.v === VERSION
    && Number.isInteger(s.scene) && s.scene >= 0 && s.scene < SCENES
    && (s.status === 'done'
      ? s.domain === null || DOMAIN_IDS.includes(s.domain)
      : s.status === 'in-progress' && DOMAIN_IDS.includes(s.domain));
}

// The saved state, or null on a first visit. Anything unreadable is cleared, so the visitor starts again at the picker.
export function loadState(storage) {
  const raw = storage.getItem(KEY);
  if (raw === null) return null;
  let s = null;
  try { s = JSON.parse(raw); } catch {}
  if (valid(s)) return { v: s.v, domain: s.domain, scene: s.scene, status: s.status };
  storage.removeItem(KEY);
  return null;
}

export const clearState = storage => storage.removeItem(KEY);

// What the onboarding shows: { screen: 'picker' } | { screen: 'scene', domain, scene } | { screen: 'site', domain }
export const pick = id => (id === 'other' ? { screen: 'site', domain: null } : { screen: 'scene', domain: id, scene: 0 });
export const next = v => (v.scene + 1 < SCENES ? { ...v, scene: v.scene + 1 } : { screen: 'site', domain: v.domain });
export const back = v => (v.scene > 0 ? { ...v, scene: v.scene - 1 } : { screen: 'picker' });
export const skip = v => ({ screen: 'site', domain: v.domain });

export function fromSaved(s) {
  if (!s) return { screen: 'picker' };
  return s.status === 'done' ? { screen: 'site', domain: s.domain } : { screen: 'scene', domain: s.domain, scene: s.scene };
}

export function persist(storage, view) {
  if (view.screen === 'picker') return clearState(storage);
  const done = view.screen === 'site';
  storage.setItem(KEY, JSON.stringify({ v: VERSION, domain: view.domain, scene: done ? 0 : view.scene, status: done ? 'done' : 'in-progress' }));
}

// '#s3' → 2 (the scene index); anything else → -1
export function sceneFromHash(hash) {
  const m = /^#s([1-9])$/.exec(hash);
  const n = m ? Number(m[1]) - 1 : -1;
  return n < SCENES ? n : -1;
}

// localStorage, or null when the browser blocks it (some private modes)
export function safeStorage(win = globalThis) {
  try {
    const s = win.localStorage;
    s.getItem(KEY);
    return s;
  } catch {
    return null;
  }
}

export const isPhone = (win = globalThis) => Boolean(win.matchMedia?.('(max-width: 767px) and (pointer: coarse)').matches);

// 'onboarding' or 'site'. Never throws: without working storage the visitor always gets the site.
// ?onboarding=off skips it and ?onboarding=reset clears progress first (for QA).
export function gate({ search, phone, storage }) {
  if (!storage) return 'site';
  try {
    const flag = new URLSearchParams(search).get('onboarding');
    if (flag === 'off') return 'site';
    if (flag === 'reset') clearState(storage);
    if (!phone) return 'site';
    return loadState(storage)?.status === 'done' ? 'site' : 'onboarding';
  } catch {
    return 'site';
  }
}

// The domain a finished visitor picked, for the tailored landing page. Null for Other, mid-journey or unreadable state.
export function savedDomain(storage) {
  try {
    const s = storage && loadState(storage);
    return s?.status === 'done' ? s.domain : null;
  } catch {
    return null;
  }
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test -- src/onboarding/state.test.js`
Expected: PASS, all tests green.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json src/onboarding/state.js src/onboarding/state.test.js
git commit -m "Add onboarding saved state and gate

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Journey data, photos and the Architecture industry

**Files:**
- Create: `scripts/onboarding-images.sh`
- Create: `images/onboarding/{apparel,tea,bank,hotel,arch,public}.webp` and `…-thumb.webp` (generated)
- Create: `src/onboarding/journeys.js`
- Modify: `src/content.js` (imports at the top, `industries` array at about line 113)
- Test: `src/onboarding/journeys.test.js`

**Interfaces:**
- Consumes: `DOMAIN_IDS` from `src/onboarding/state.js`.
- Produces (named exports of `src/onboarding/journeys.js`):
  - `JOURNEYS`: array of 6 objects, in `DOMAIN_IDS` order, each:
    `{ id, label, short, icon, photo, thumb, photoAlt, accent, glow, hero, sub, risk: { title, body }, records: [string, string, string], ask: { company, question, answer, source: { title, meta, cited } } }`.
    `label` equals an industry `name` in `content.js`.
  - `OTHER = { id: 'other', label: 'Other' }`
  - `tailorIndustries(list, label) → list` (new array; the matching industry first with `featured: true, wide: false`, every other industry `featured: false`; returns `list` unchanged if `label` is null or not found)

- [ ] **Step 1: Write the image script**

Create `scripts/onboarding-images.sh`:

```bash
#!/usr/bin/env bash
# Portrait (640x1000) and thumbnail (360px wide) WebP crops of the landing photos, for the mobile onboarding.
# Needs macOS sips and cwebp (brew install webp). Run from landing/: bash scripts/onboarding-images.sh
set -euo pipefail
out=images/onboarding
tmp=$(mktemp -d)
mkdir -p "$out"
for pair in apparel:textile-factory tea:tea-plantation bank:colombo-clock-tower hotel:galle-fort arch:architectural-drawing public:palm-leaf-manuscripts; do
  id=${pair%%:*}
  src=images/${pair#*:}.jpg
  sips --resampleHeight 1000 "$src" --out "$tmp/$id.jpg" >/dev/null
  sips --cropToHeightWidth 1000 640 "$tmp/$id.jpg" >/dev/null
  cwebp -quiet -q 72 "$tmp/$id.jpg" -o "$out/$id.webp"
  cwebp -quiet -q 65 -resize 360 0 "$tmp/$id.jpg" -o "$out/$id-thumb.webp"
done
rm -rf "$tmp"
ls -l "$out"
```

- [ ] **Step 2: Generate the images and check their size**

Run: `bash scripts/onboarding-images.sh`
Expected: 12 files listed. Each `*.webp` is roughly 40–110 KB and each `*-thumb.webp` roughly 8–30 KB. If a full photo is over 120 KB, re-run that one with `-q 65` and note it in the commit message.

Open two of them (for example with the Read tool) and confirm the crop keeps the subject: the tea terraces, and the hands and plan in the architecture photo.

- [ ] **Step 3: Write the failing tests**

Create `src/onboarding/journeys.test.js`:

```js
import { describe, it, expect } from 'vitest';
import { JOURNEYS, OTHER, tailorIndustries } from './journeys.js';
import { DOMAIN_IDS } from './state.js';
import { industries } from '../content.js';

describe('JOURNEYS data', () => {
  it('has one journey per domain, in order', () => {
    expect(JOURNEYS.map(j => j.id)).toEqual(DOMAIN_IDS);
  });
  it('every label matches an industry on the landing page', () => {
    const names = industries.map(i => i.name);
    for (const j of JOURNEYS) expect(names).toContain(j.label);
  });
  it.each(JOURNEYS.map(j => [j.id, j]))('%s has complete content', (_, j) => {
    for (const k of ['label', 'short', 'photo', 'thumb', 'photoAlt', 'accent', 'glow', 'hero', 'sub']) expect(j[k], k).toBeTruthy();
    expect(j.icon).toBeTruthy();
    expect(j.risk.title && j.risk.body).toBeTruthy();
    expect(j.records).toHaveLength(3);
    const { company, question, answer, source } = j.ask;
    expect(company && question && answer && source.title && source.meta && source.cited).toBeTruthy();
    expect(j.accent).toMatch(/^#[0-9a-f]{6}$/i);
  });
  it('never claims a number of years for tea', () => {
    const tea = JOURNEYS.find(j => j.id === 'tea');
    expect(tea.hero).not.toMatch(/\d+\s+years/);
  });
  it('Other has no journey content', () => {
    expect(OTHER).toEqual({ id: 'other', label: 'Other' });
  });
});

describe('tailorIndustries', () => {
  const list = [
    { name: 'A', featured: true },
    { name: 'B' },
    { name: 'C', wide: true },
  ];
  it('moves the chosen industry first and features it', () => {
    expect(tailorIndustries(list, 'C')).toEqual([
      { name: 'C', featured: true, wide: false },
      { name: 'A', featured: false },
      { name: 'B' },
    ]);
  });
  it('leaves the list alone for Other or an unknown label', () => {
    expect(tailorIndustries(list, null)).toBe(list);
    expect(tailorIndustries(list, 'Z')).toBe(list);
  });
  it('does not change the original list', () => {
    const copy = structuredClone(list);
    tailorIndustries(list, 'B');
    expect(list).toEqual(copy);
  });
});
```

- [ ] **Step 4: Run the tests to verify they fail**

Run: `npm test -- src/onboarding/journeys.test.js`
Expected: FAIL, "Failed to resolve import "./journeys.js"".

- [ ] **Step 5: Add the Architecture and construction industry**

In `src/content.js`, add `HardHat` to the Phosphor import list (the line that starts `TShirt, Leaf, Bank, Buildings, Bed, Scroll,`), so it reads:

```js
  TShirt, Leaf, Bank, Buildings, Bed, Scroll, HardHat, Clock, Receipt, FileArrowUp, MapPin,
```

Add an image import after `import peradeniyaImg from '../images/peradeniya.jpg';`:

```js
import architectureImg from '../images/architectural-drawing.jpg';
```

In the `industries` array, insert this entry directly before the `Public sector and universities` entry:

```js
  { icon: HardHat, name: 'Architecture and construction', body: 'Drawings, revisions, approvals and site photos, linked by project, so you can always show which version was signed off.', wide: true, image: architectureImg, imageAlt: 'An architect drawing a building plan by hand' },
```

(It is `wide`, like the public sector entry, so the desktop grid keeps full rows: featured + 1, then 3, then two full-width rows.)

- [ ] **Step 6: Write `journeys.js`**

Create `src/onboarding/journeys.js`:

```js
import { TShirt, Leaf, Bank, Bed, HardHat, Scroll } from '@phosphor-icons/react';
// Portrait crops and picker thumbnails of the landing page photos, made by scripts/onboarding-images.sh
import apparelImg from '../../images/onboarding/apparel.webp';
import apparelThumb from '../../images/onboarding/apparel-thumb.webp';
import teaImg from '../../images/onboarding/tea.webp';
import teaThumb from '../../images/onboarding/tea-thumb.webp';
import bankImg from '../../images/onboarding/bank.webp';
import bankThumb from '../../images/onboarding/bank-thumb.webp';
import hotelImg from '../../images/onboarding/hotel.webp';
import hotelThumb from '../../images/onboarding/hotel-thumb.webp';
import archImg from '../../images/onboarding/arch.webp';
import archThumb from '../../images/onboarding/arch-thumb.webp';
import publicImg from '../../images/onboarding/public.webp';
import publicThumb from '../../images/onboarding/public-thumb.webp';

// One journey per domain in the mobile onboarding, in the order of DOMAIN_IDS (state.js).
// `label` must match an industry name in content.js. `accent` must keep 4.5:1 contrast on white.
// Every organisation, person and figure in `ask` is invented, like the chats on /ask.
export const JOURNEYS = [
  {
    id: 'apparel', label: 'Apparel and textiles', short: 'apparel', icon: TShirt,
    photo: apparelImg, thumb: apparelThumb, photoAlt: 'Machinists at work in a garment factory, with stacks of cut fabric beside them',
    accent: '#be185d', glow: 'rgb(236 72 153 / .3)',
    hero: 'Every garment, linked to its tech pack.',
    sub: 'Design archives, print and fabric libraries, and every garment linked to its tech pack, production run and buyer.',
    risk: { title: 'Scattered across inboxes', body: 'Prints, tech packs and buyer approvals sit in email threads and old drives. When a buyer asks, nobody can find the original.' },
    records: ['Tech pack SS24-118', 'Print library', 'Buyer PO 4471'],
    ask: {
      company: 'Corvane Apparel',
      question: 'Why did our product costs go up for EU orders?',
      answer: 'From the 2023 season, EU buyers asked for verified emissions data on every trim, which added audit costs to each garment.',
      source: { title: 'EU buyer letter: Supplier requirements', meta: '2022 · page 1', cited: 'verified emissions data for every trim and component' },
    },
  },
  {
    id: 'tea', label: 'Tea and plantations', short: 'tea', icon: Leaf,
    photo: teaImg, thumb: teaThumb, photoAlt: 'Terraced tea plantations on a hillside in Sri Lanka under a clear blue sky',
    accent: '#15803d', glow: 'rgb(34 197 94 / .3)',
    hero: 'Generations of estate records, one search away.',
    sub: 'Brand heritage, packaging history, estate records and export documents in one place.',
    risk: { title: 'Fading on paper', body: 'Estate ledgers, tin labels and export papers are fading in cupboards, and many exist as a single copy.' },
    records: ['Estate ledger 1921', 'Export permit', 'Tin label art'],
    ask: {
      company: 'Mistvale Tea',
      question: 'When did we first export to Russia?',
      answer: 'The first recorded shipment left Colombo in March 1958: 120 chests of BOP grade for a buyer in Moscow.',
      source: { title: 'Estate ledger, Mistvale Estate', meta: '1958 · page 42', cited: '120 chests BOP, shipped per SS Kelani for Moscow' },
    },
  },
  {
    id: 'bank', label: 'Banking and finance', short: 'banking', icon: Bank,
    photo: bankImg, thumb: bankThumb, photoAlt: "The clock tower in Colombo Fort, the city's historic financial district",
    accent: '#1e3a8a', glow: 'rgb(59 130 246 / .35)',
    hero: 'Records that stand up to the regulator.',
    sub: 'Tamper-proof records, full audit trails and deletion that stands up to regulators.',
    risk: { title: 'One deletion breaks the trail', body: 'A single file deleted without approval, and the audit trail no longer holds up with the regulator.' },
    records: ['Loan file 88-213', 'Board minutes', 'KYC archive'],
    ask: {
      company: 'Harbourline Bank',
      question: 'Who approved the 2019 write-off?',
      answer: 'The Board Credit Committee approved it on 14 November 2019, with two directors abstaining.',
      source: { title: 'Board Credit Committee minutes', meta: 'November 2019 · item 6', cited: 'approved the write-off of LKR 42.6M, with two directors abstaining' },
    },
  },
  {
    id: 'hotel', label: 'Hospitality and tourism', short: 'hospitality', icon: Bed,
    photo: hotelImg, thumb: hotelThumb, photoAlt: 'A cafe entrance on a colonial street inside Galle Fort',
    accent: '#0e7490', glow: 'rgb(34 211 238 / .32)',
    hero: "Your hotel's story, ready for every campaign.",
    sub: 'Hotel history, architecture and marketing photography, ready for every campaign.',
    risk: { title: 'Lost on an old laptop', body: 'Opening-day photos and old menus sit on retired laptops and in boxes, just when a campaign needs them.' },
    records: ['Opening photos 1972', 'Menu archive', 'Press clippings'],
    ask: {
      company: 'Saltwind Hotel, Galle',
      question: 'Which of our events gets the most press?',
      answer: 'The Sunday jazz nights: they featured in 21 of the 38 articles about our events since 2024.',
      source: { title: 'Press coverage log', meta: '2024–2026', cited: '21 featured the Sunday jazz nights' },
    },
  },
  {
    id: 'arch', label: 'Architecture and construction', short: 'architecture', icon: HardHat,
    photo: archImg, thumb: archThumb, photoAlt: 'An architect drawing a building plan by hand',
    accent: '#9a3412', glow: 'rgb(249 115 22 / .3)',
    hero: 'Every drawing, every revision, never lost.',
    sub: 'Drawings, revisions, approvals and site photos, linked by project.',
    risk: { title: 'Which revision was approved?', body: 'Drawings go through dozens of revisions. Years later, nobody can prove which one the council signed off.' },
    records: ['Drawing A-102 rev F', 'Approval letter', 'Site photos'],
    ask: {
      company: 'Lattice Architects',
      question: 'Which revision did the council approve?',
      answer: 'Revision F of drawing A-102, approved on 3 June 2024 with one condition on the eastern setback.',
      source: { title: 'Planning approval letter', meta: 'June 2024 · page 2', cited: 'Drawing A-102 revision F is approved, subject to condition 4 on the eastern setback' },
    },
  },
  {
    id: 'public', label: 'Public sector and universities', short: 'public sector', icon: Scroll,
    photo: publicImg, thumb: publicThumb, photoAlt: 'An open Sinhala palm-leaf manuscript bound with cord, its leaves etched with drawings and script',
    accent: '#6d28d9', glow: 'rgb(139 92 246 / .3)',
    hero: 'Manuscripts and records, kept for centuries.',
    sub: 'Records, manuscripts and research collections, kept to the modern standards the 2025 national archives policy encourages.',
    risk: { title: 'Formats that stop opening', body: 'Scans and records saved today may not open on the computers of 2045, unless someone checks them.' },
    records: ['Palm-leaf MS 0412', 'Senate minutes', 'Theses 1968'],
    ask: {
      company: 'Hillcrest University Library',
      question: 'Which manuscripts mention Kandy?',
      answer: '14 palm-leaf manuscripts mention Kandy. The oldest is a land grant from the 1790s.',
      source: { title: 'Catalogue entry, MS 0412', meta: 'Palm-leaf manuscript · leaf 3', cited: 'a grant of paddy land near Kandy, recorded on six leaves' },
    },
  },
];

export const OTHER = { id: 'other', label: 'Other' };

// The landing page's industries with the visitor's own industry first and featured
export function tailorIndustries(list, label) {
  const i = list.findIndex(x => x.name === label);
  if (i < 0) return list;
  const chosen = { ...list[i], featured: true, wide: false };
  return [chosen, ...list.filter((_, k) => k !== i).map(x => (x.featured ? { ...x, featured: false } : x))];
}
```

- [ ] **Step 7: Run all tests to verify they pass**

Run: `npm test`
Expected: PASS for `state.test.js` and `journeys.test.js`.

- [ ] **Step 8: Check the landing page still renders the industries**

Run `npm run build`. Expected: build succeeds. Then start the dev server through the browser pane (`preview_start`; if `.claude/launch.json` has no entry, create one: name `landing`, `runtimeExecutable` `npm`, `runtimeArgs` `["run","dev","--prefix","landing"]`, port `5173`). Open `/?onboarding=off#industries` on desktop: the new "Architecture and construction" card shows as a full-width row above "Public sector and universities", with the architect photo.

- [ ] **Step 9: Commit**

```bash
git add scripts/onboarding-images.sh images/onboarding src/onboarding/journeys.js src/onboarding/journeys.test.js
git add -p src/content.js   # stage only the HardHat import, the image import and the new industry entry
git commit -m "Add onboarding journey content, photos and the Architecture industry

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: Pixel swarm engine

**Files:**
- Create: `src/onboarding/PixelSwarm.js`
- Test: `src/onboarding/PixelSwarm.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces (named exports of `src/onboarding/PixelSwarm.js`):
  - `easeOut(t)`, `easeInOut(t)`: `[0,1] → [0,1]`
  - `particleBudget(nav) → 7000 | 3500`
  - `stepFor(width, height, budget) → integer ≥ 4`
  - `motionOK(win) → boolean`
  - `sampleImage(imageData, step) → [{ x, y, color: 'rgb(r,g,b)' }]`
  - `sampleMask(imageData, step, dx = 0, dy = 0) → [{ x, y }]` (pixels with alpha > 127)
  - `pointIn(rects, i, rand = Math.random) → { x, y }` (rects are `{ x, y, width, height }`, picked round-robin by `i`)
  - `grey(color: 'rgb(r,g,b)') → 'rgb(v,v,v)'`
  - `class PixelSwarm(canvas)`: fields `particles`, `size`, `width`, `height`, plus free fields `photo` and `step` that `motions.js` uses as a cache; methods `resize(width, height)`, `set(particles, size?)`, `draw()`, `animateTo(target(p, i) → { x, y, color? }, { duration, delay(p, i), size, ease }) → Promise<void>`, `snap()`

- [ ] **Step 1: Write the failing tests**

Create `src/onboarding/PixelSwarm.test.js`:

```js
import { describe, it, expect } from 'vitest';
import { easeOut, easeInOut, particleBudget, stepFor, motionOK, sampleImage, sampleMask, pointIn, grey } from './PixelSwarm.js';

// An ImageData-like object from a list of [r, g, b, a] pixels, row by row
const image = (width, height, pixels) => ({ width, height, data: Uint8ClampedArray.from(pixels.flat()) });

// A window stand-in for motionOK
function win({ reduce = false, saveData = false, effectiveType = '4g', canvas = true } = {}) {
  return {
    matchMedia: q => ({ matches: reduce && q === '(prefers-reduced-motion: reduce)' }),
    navigator: { connection: { saveData, effectiveType } },
    document: { createElement: () => ({ getContext: () => (canvas ? {} : null) }) },
  };
}

describe('easing', () => {
  it.each([easeOut, easeInOut])('%o starts at 0 and ends at 1', ease => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
  });
});

describe('particleBudget', () => {
  it('is 7000 on capable phones', () => {
    expect(particleBudget({ hardwareConcurrency: 8, deviceMemory: 8 })).toBe(7000);
  });
  it('is 7000 when the browser hides the numbers', () => {
    expect(particleBudget({})).toBe(7000);
  });
  it('is 3500 on 4 cores or fewer', () => {
    expect(particleBudget({ hardwareConcurrency: 4 })).toBe(3500);
  });
  it('is 3500 on 2 GB or less', () => {
    expect(particleBudget({ hardwareConcurrency: 8, deviceMemory: 2 })).toBe(3500);
  });
});

describe('stepFor', () => {
  it('fits a 280x600 area in 7000 particles with a 5px step', () => {
    expect(stepFor(280, 600, 7000)).toBe(5);
  });
  it('uses a 7px step on a 390x844 phone', () => {
    expect(stepFor(390, 844, 7000)).toBe(7);
  });
  it('never goes below 4px', () => {
    expect(stepFor(100, 100, 7000)).toBe(4);
  });
  it('keeps the particle count within budget', () => {
    const s = stepFor(430, 932, 3500);
    expect(Math.ceil(430 / s) * Math.ceil(932 / s)).toBeLessThanOrEqual(3500 * 1.1);
  });
});

describe('motionOK', () => {
  it('is true on a normal phone', () => expect(motionOK(win())).toBe(true));
  it('is false with reduced motion', () => expect(motionOK(win({ reduce: true }))).toBe(false));
  it('is false with Save-Data', () => expect(motionOK(win({ saveData: true }))).toBe(false));
  it('is false on 2G', () => expect(motionOK(win({ effectiveType: 'slow-2g' }))).toBe(false));
  it('is false without a canvas', () => expect(motionOK(win({ canvas: false }))).toBe(false));
  it('is true when the browser has no connection info', () => {
    const w = win();
    delete w.navigator.connection;
    expect(motionOK(w)).toBe(true);
  });
});

describe('sampleImage', () => {
  const px = image(2, 2, [[255, 0, 0, 255], [0, 255, 0, 255], [0, 0, 255, 255], [9, 9, 9, 255]]);
  it('makes one particle per pixel at step 1', () => {
    expect(sampleImage(px, 1)).toEqual([
      { x: 0, y: 0, color: 'rgb(255,0,0)' },
      { x: 1, y: 0, color: 'rgb(0,255,0)' },
      { x: 0, y: 1, color: 'rgb(0,0,255)' },
      { x: 1, y: 1, color: 'rgb(9,9,9)' },
    ]);
  });
  it('skips pixels between steps', () => {
    expect(sampleImage(px, 2)).toEqual([{ x: 0, y: 0, color: 'rgb(255,0,0)' }]);
  });
});

describe('sampleMask', () => {
  it('keeps opaque pixels and offsets them', () => {
    const m = image(2, 1, [[0, 0, 0, 255], [0, 0, 0, 0]]);
    expect(sampleMask(m, 1, 10, 20)).toEqual([{ x: 10, y: 20 }]);
  });
});

describe('pointIn', () => {
  const rects = [{ x: 0, y: 0, width: 10, height: 10 }, { x: 100, y: 100, width: 10, height: 10 }];
  it('spreads particles round-robin across rects', () => {
    expect(pointIn(rects, 0, () => 0)).toEqual({ x: 0, y: 0 });
    expect(pointIn(rects, 1, () => 0)).toEqual({ x: 100, y: 100 });
    expect(pointIn(rects, 2, () => 0)).toEqual({ x: 0, y: 0 });
  });
  it('stays inside the rect', () => {
    const p = pointIn(rects, 1, () => 0.999);
    expect(p.x).toBeGreaterThanOrEqual(100);
    expect(p.x).toBeLessThan(110);
  });
});

describe('grey', () => {
  it('turns a colour into its grey', () => {
    expect(grey('rgb(255,255,255)')).toBe('rgb(255,255,255)');
    expect(grey('rgb(100,100,100)')).toBe('rgb(100,100,100)');
    expect(grey('rgb(255,0,0)')).toBe('rgb(77,77,77)');
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/onboarding/PixelSwarm.test.js`
Expected: FAIL, "Failed to resolve import "./PixelSwarm.js"".

- [ ] **Step 3: Write the implementation**

Create `src/onboarding/PixelSwarm.js`:

```js
// The onboarding's "pixel swarm": thousands of coloured squares sampled from a photo, animated between layouts on one canvas.
// The pure helpers are exported for tests. PixelSwarm owns the canvas and the animation frame loop.

export const easeOut = t => 1 - (1 - t) ** 3;
export const easeInOut = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// Fewer particles on low-end phones (4 cores or fewer, or 2 GB of memory or less)
export const particleBudget = (nav = {}) => (nav.hardwareConcurrency <= 4 || nav.deviceMemory <= 2 ? 3500 : 7000);

// Grid spacing that keeps a width x height sample within the budget
export const stepFor = (width, height, budget) => Math.max(4, Math.ceil(Math.sqrt((width * height) / budget)));

// False when the visitor asked for less motion, is saving data, is on 2G, or the browser can't draw on a canvas
export function motionOK(win) {
  if (win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  const conn = win.navigator?.connection;
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? '')) return false;
  try {
    return Boolean(win.document.createElement('canvas').getContext('2d'));
  } catch {
    return false;
  }
}

// One particle every `step` pixels of an ImageData-like { data, width, height }
export function sampleImage({ data, width, height }, step) {
  const out = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const k = (y * width + x) * 4;
      out.push({ x, y, color: `rgb(${data[k]},${data[k + 1]},${data[k + 2]})` });
    }
  }
  return out;
}

// Points where an ImageData-like mask is opaque (alpha > 127), offset by dx, dy. Turns an icon into targets.
export function sampleMask({ data, width, height }, step, dx = 0, dy = 0) {
  const out = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[(y * width + x) * 4 + 3] > 127) out.push({ x: x + dx, y: y + dy });
    }
  }
  return out;
}

// A random point inside one of the rects, picked round-robin by index so particles spread evenly
export function pointIn(rects, i, rand = Math.random) {
  const r = rects[i % rects.length];
  return { x: r.x + rand() * r.width, y: r.y + rand() * r.height };
}

export function grey(color) {
  const [r, g, b] = color.match(/\d+/g).map(Number);
  const v = Math.round(r * 0.3 + g * 0.59 + b * 0.11);
  return `rgb(${v},${v},${v})`;
}

export class PixelSwarm {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.size = 4;
    this.width = 0;
    this.height = 0;
    this.raf = 0;
    this.finish = null;
  }

  resize(width, height) {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = width;
    this.height = height;
    this.draw();
  }

  set(particles, size) {
    this.snap();
    this.particles = particles;
    if (size) this.size = size;
    this.draw();
  }

  draw() {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.width, this.height);
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, this.size, this.size);
    }
  }

  // Move every particle to target(p, i) → { x, y, color? }. Resolves when all have arrived, or at once on snap().
  animateTo(target, { duration = 1000, delay = () => 0, size = this.size, ease = easeOut } = {}) {
    this.snap();
    const from = this.size;
    this.particles.forEach((p, i) => {
      const t = target(p, i);
      Object.assign(p, { fx: p.x, fy: p.y, tx: t.x, ty: t.y, fc: p.color, tc: t.color ?? p.color, d: delay(p, i) });
    });
    return new Promise(resolve => {
      const start = performance.now();
      let last = start;
      let slow = 0;
      this.finish = () => {
        cancelAnimationFrame(this.raf);
        this.finish = null;
        for (const p of this.particles) { p.x = p.tx; p.y = p.ty; p.color = p.tc; }
        this.size = size;
        this.draw();
        resolve();
      };
      const frame = now => {
        // Two slow frames in a row means the phone can't keep up, so jump to the end
        slow = now - last > 50 ? slow + 1 : 0;
        last = now;
        if (slow >= 2) return this.finish();
        const { ctx } = this;
        ctx.clearRect(0, 0, this.width, this.height);
        let done = true;
        for (const p of this.particles) {
          const k = Math.min(1, Math.max(0, (now - start - p.d) / duration));
          if (k < 1) done = false;
          const e = ease(k);
          const s = from + (size - from) * e;
          p.x = p.fx + (p.tx - p.fx) * e;
          p.y = p.fy + (p.ty - p.fy) * e;
          ctx.fillStyle = k < 0.5 ? p.fc : p.tc;
          ctx.fillRect(p.x, p.y, s, s);
        }
        if (done) this.finish();
        else this.raf = requestAnimationFrame(frame);
      };
      this.raf = requestAnimationFrame(frame);
    });
  }

  // Finish the running animation at once (used when the visitor taps on, or the scene changes)
  snap() {
    this.finish?.();
  }
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- src/onboarding/PixelSwarm.test.js`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/onboarding/PixelSwarm.js src/onboarding/PixelSwarm.test.js
git commit -m "Add the pixel swarm canvas engine for the onboarding

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Onboarding picker, journey shell and gate

The visitor can pick a domain, step through all 5 scenes with their final content, resume, use Back/Next/Skip, swipe, tap zones and the browser back button. Only scene 1 has its swarm here; scenes 2–5 show their final state until Task 5.

**Files:**
- Create: `src/onboarding/Onboarding.jsx`
- Create: `src/onboarding/onboarding.css`
- Create: `src/onboarding/motions.js` (scene 1 only)
- Modify: `src/main.jsx` (whole file)

**Interfaces:**
- Consumes: everything from `state.js` (Task 1), `JOURNEYS`, `OTHER` from `journeys.js` (Task 2), `PixelSwarm`, `motionOK`, `sampleImage`, `particleBudget`, `stepFor` from `PixelSwarm.js` (Task 3).
- Produces:
  - `default export Onboarding({ storage, onDone })`. Calls `onDone()` once the visitor finishes, skips or picks Other (the saved state is written first).
  - `playScene(n, { swarm, journey, stage, from, live }) → Promise<void>` in `motions.js`. `from` is the tapped tile's rect `{ x, y, width, height }` or `null`; `live()` returns false once the scene has changed. Task 5 fills in scenes 1–4.
  - DOM hooks that `motions.js` measures (Task 5): `[data-swarm-card]` (12 record cards, scene index 2), `[data-swarm-answer]` (answer card, scene index 3), `[data-swarm-icon] svg` (icon, scene index 4).
  - Stage attributes the CSS relies on: `data-scene` (0–4), `data-settled` (`true` once the scene's swarm has arrived; always `true` without motion), `data-motion`.

- [ ] **Step 1: Write `motions.js` with scene 1**

Create `src/onboarding/motions.js`:

```js
import { sampleImage, particleBudget, stepFor } from './PixelSwarm.js';

// Draw `url` like object-fit: cover into a width x height canvas and sample it into particles.
// If the photo fails to load, sample a gradient in the domain's colours, so the swarm still has something to show.
export async function photoParticles(url, width, height, step, colours) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const s = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
  } catch {
    const g = ctx.createLinearGradient(0, 0, width, height);
    colours.forEach((col, i) => g.addColorStop(i / (colours.length - 1), col));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }
  return sampleImage(ctx.getImageData(0, 0, width, height), step);
}

// Animate the shared swarm into scene n's layout. `stage` is the full-screen journey element.
// `live()` turns false once the visitor has moved on; any work after an await must stop then.
export async function playScene(n, { swarm, journey, stage, from, live }) {
  const box = stage.getBoundingClientRect();
  if (swarm.width !== box.width || swarm.height !== box.height) swarm.resize(box.width, box.height);

  // Every scene starts from the photo, so a visitor who resumes on a later scene still gets a full swarm
  if (swarm.photo !== journey.photo) {
    const step = stepFor(box.width, box.height, particleBudget(navigator));
    const ps = await photoParticles(journey.photo, Math.round(box.width), Math.round(box.height), step, ['#eef3fb', journey.accent]);
    if (!live()) return;
    for (const p of ps) { p.hx = p.x; p.hy = p.y; p.hc = p.color; }
    swarm.photo = journey.photo;
    swarm.step = step;
    swarm.set(ps, step);
  }
  const home = p => ({ x: p.hx, y: p.hy, color: p.hc });

  if (n === 0) {
    // Burst out of the tapped tile (or up from the bottom edge after Back or a resume) into the photo
    const r = from ?? { x: 0, y: box.height, width: box.width, height: 1 };
    for (const p of swarm.particles) { p.x = r.x + Math.random() * r.width; p.y = r.y + Math.random() * r.height; }
    return swarm.animateTo(home, {
      duration: 1000, size: swarm.step,
      delay: p => Math.random() * 350 + Math.hypot(p.hx - r.x, p.hy - r.y) * 0.9,
    });
  }
}
```

- [ ] **Step 2: Write `Onboarding.jsx`**

Create `src/onboarding/Onboarding.jsx`:

```jsx
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MagnifyingGlass } from '@phosphor-icons/react';
import { JOURNEYS, OTHER } from './journeys.js';
import { SCENES, loadState, persist, fromSaved, pick, next, back, skip, sceneFromHash } from './state.js';
import { PixelSwarm, motionOK } from './PixelSwarm.js';
import { playScene } from './motions.js';
import './onboarding.css';

const MOTION = motionOK(window);
const here = () => location.pathname + location.search;

// First-visit phone onboarding: pick a domain, then a 5-scene journey made for it, then the (tailored) landing page.
// See docs/superpowers/specs/2026-10-07-mobile-onboarding-journey-design.md
export default function Onboarding({ storage, onDone }) {
  const [initial] = useState(() => fromSaved(loadState(storage)));
  const [view, setView] = useState(initial);
  const from = useRef(null);

  // Save progress on every change. Finishing hands over to the site.
  useEffect(() => {
    try { persist(storage, view); } catch {}
    if (view.screen === 'site') {
      history.replaceState(null, '', here());
      onDone();
    }
  }, [view]);

  // Match the address bar to the starting screen (a shared #s3 link without saved progress shows the picker)
  useEffect(() => {
    history.replaceState(null, '', initial.screen === 'scene' ? `#s${initial.scene + 1}` : here());
  }, []);

  // The browser back button and the back gesture step through scenes
  useEffect(() => {
    const onPop = () => setView(v => {
      const n = sceneFromHash(location.hash);
      if (n < 0) return { screen: 'picker' };
      return v.domain ? { screen: 'scene', domain: v.domain, scene: n } : v;
    });
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  function go(v, forward) {
    if (v.screen === 'scene') history[forward ? 'pushState' : 'replaceState'](null, '', `#s${v.scene + 1}`);
    if (v.screen === 'picker') history.replaceState(null, '', here());
    setView(v);
  }

  if (view.screen === 'picker') {
    return <Picker onPick={(id, rect) => { from.current = rect; go(pick(id), true); }} />;
  }
  if (view.screen === 'site') return null;
  const journey = JOURNEYS.find(j => j.id === view.domain);
  return (
    <Journey
      key={journey.id} journey={journey} scene={view.scene} resumed={view === initial} from={from}
      onNext={() => go(next(view), true)} onBack={() => go(back(view), false)} onSkip={() => go(skip(view), true)}
    />
  );
}

function Picker({ onPick }) {
  return (
    <main className="ob ob-picker">
      <p className="eyebrow">Welcome to Echo Spaces</p>
      <h1>Which world are you from?</h1>
      <fieldset className="ob-tiles">
        <legend className="sr">Choose your industry</legend>
        {[...JOURNEYS, OTHER].map((d, i) => (
          <button
            key={d.id} type="button" className={`ob-tile${d.thumb ? '' : ' wide'}`}
            style={{ '--i': i, backgroundImage: d.thumb ? `url(${d.thumb})` : undefined }}
            onClick={e => {
              const r = e.currentTarget.getBoundingClientRect();
              onPick(d.id, { x: r.left, y: r.top, width: r.width, height: r.height });
            }}
          >
            <span>{d.label}</span>
          </button>
        ))}
      </fieldset>
    </main>
  );
}

function Journey({ journey: j, scene, resumed, from, onNext, onBack, onSkip }) {
  const stage = useRef(null);
  const canvas = useRef(null);
  const heading = useRef(null);
  const swarm = useRef(null);
  const swipe = useRef(null);
  const [settled, setSettled] = useState(!MOTION);
  const [note, setNote] = useState(resumed);
  const [photoOk, setPhotoOk] = useState(true);

  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(false), 1500);
    return () => clearTimeout(t);
  }, []);

  // One swarm for the whole journey, so particles carry over from scene to scene
  useEffect(() => {
    if (!MOTION) return;
    swarm.current = new PixelSwarm(canvas.current);
    let width = innerWidth;
    const onResize = () => {
      if (innerWidth === width) return; // ignore the address bar showing and hiding
      width = innerWidth;
      const sw = swarm.current;
      const b = stage.current.getBoundingClientRect();
      sw.snap();
      sw.photo = null;
      sw.set([]);
      sw.resize(b.width, b.height);
      setSettled(true);
    };
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); swarm.current.snap(); };
  }, []);

  // Each scene: focus its heading, then play its swarm. Moving on snaps the swarm to its end state.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    if (scene > 0) from.current = null;
    if (!MOTION) return;
    let live = true;
    setSettled(false);
    playScene(scene, { swarm: swarm.current, journey: j, stage: stage.current, from: scene === 0 ? from.current : null, live: () => live })
      .catch(() => {})
      .finally(() => { if (live) setSettled(true); });
    return () => { live = false; swarm.current?.snap(); };
  }, [scene]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onBack();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onNext, onBack]);

  // Swipe left or right; tap the left third to go back and the rest to go on
  const onPointerDown = e => { swipe.current = { x: e.clientX, y: e.clientY, moved: false }; };
  const onPointerUp = e => {
    const s = swipe.current;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      s.moved = true;
      if (dx < 0) onNext(); else onBack();
    }
  };
  const onClick = e => {
    if (swipe.current?.moved || e.target.closest('button, a')) return;
    if (e.clientX < innerWidth / 3) onBack(); else onNext();
  };

  return (
    <main
      className="ob ob-stage" ref={stage} style={{ '--accent': j.accent, '--glow': j.glow }}
      data-scene={scene} data-settled={settled} data-motion={MOTION}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp} onClick={onClick}
    >
      {photoOk && <img className="ob-photo" src={j.photo} alt={j.photoAlt} onError={() => setPhotoOk(false)} />}
      {MOTION && <canvas className="ob-canvas" ref={canvas} aria-hidden="true" />}
      <div className="ob-top">
        <div className="ob-progress" role="progressbar" aria-valuemin={1} aria-valuemax={SCENES} aria-valuenow={scene + 1} aria-valuetext={`Step ${scene + 1} of ${SCENES}`}>
          {Array.from({ length: SCENES }, (_, i) => <i key={i} className={i <= scene ? 'on' : ''} />)}
        </div>
        <button type="button" className="ob-skip" onClick={onSkip}>Skip</button>
      </div>
      {note && <p className="ob-note glass" role="status">Welcome back, picking up where you left off</p>}
      <Scene key={scene} n={scene} journey={j} heading={heading} onFinish={onNext} />
      <nav className="ob-nav" aria-label="Journey">
        <button type="button" className="ob-back" onClick={onBack}><ArrowLeft size={18} aria-hidden="true" />Back</button>
        {scene < SCENES - 1 && <button type="button" className="btn" onClick={onNext}>Next<ArrowRight size={18} aria-hidden="true" /></button>}
      </nav>
    </main>
  );
}

function Card({ eyebrow, title, heading, children }) {
  return (
    <div className="ob-card glass">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id="ob-h" ref={heading} tabIndex={-1}>{title}</h2>
      {children}
    </div>
  );
}

function Scene({ n, journey: j, heading, onFinish }) {
  if (n === 0) {
    return (
      <section className="ob-scene" aria-labelledby="ob-h">
        <Card eyebrow={j.label} title={j.hero} heading={heading}><p>{j.sub}</p></Card>
      </section>
    );
  }
  if (n === 1) {
    return (
      <section className="ob-scene" aria-labelledby="ob-h">
        <Card eyebrow="What goes wrong" title={j.risk.title} heading={heading}><p>{j.risk.body}</p></Card>
      </section>
    );
  }
  if (n === 2) {
    return (
      <section className="ob-scene" aria-labelledby="ob-h">
        <div className="ob-records" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="ob-record" data-swarm-card>{i % 4 === 0 && <span>{j.records[i / 4]}</span>}</div>
          ))}
        </div>
        <Card eyebrow="Kept safe" title="Every record checked, and linked to its story." heading={heading}>
          <p>Echo Spaces checks every file for silent damage, keeps every version, and needs two people to approve a deletion.</p>
        </Card>
      </section>
    );
  }
  if (n === 3) return <AskScene journey={j} heading={heading} />;
  const Icon = j.icon;
  return (
    <section className="ob-scene ob-final" aria-labelledby="ob-h">
      <div className="ob-icon" data-swarm-icon><Icon size={150} weight="fill" aria-hidden="true" /></div>
      <Card eyebrow="Made for you" title={`Made for ${j.label.toLowerCase()}.`} heading={heading}>
        <p>Your archive, kept safe and put to work.</p>
        <button type="button" className="btn" onClick={onFinish}>See Echo Spaces for {j.short}<ArrowRight size={18} aria-hidden="true" /></button>
      </Card>
    </section>
  );
}

// Types the question out letter by letter (all at once without motion)
function useTyping(text, on) {
  const [n, setN] = useState(on ? 0 : text.length);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setN(k => {
      if (k >= text.length) clearInterval(t);
      return Math.min(k + 1, text.length);
    }), 28);
    return () => clearInterval(t);
  }, [text, on]);
  return text.slice(0, n);
}

function AskScene({ journey: j, heading }) {
  const { company, question, answer, source } = j.ask;
  const typed = useTyping(question, MOTION);
  return (
    <section className="ob-scene ob-ask" aria-labelledby="ob-h">
      <Card eyebrow="Ask it" title="Ask it anything." heading={heading}>
        <p className="ob-search">
          <MagnifyingGlass size={18} aria-hidden="true" />
          <span className="sr">{question}</span>
          <span aria-hidden="true">{typed}</span>
        </p>
      </Card>
      <div className="ob-answer glass" data-swarm-answer>
        <p className="eyebrow">Example · {company}</p>
        <p>{answer}</p>
        <figure className="ob-source">
          <figcaption>{source.title} · {source.meta}</figcaption>
          <blockquote>“<mark>{source.cited}</mark>”</blockquote>
        </figure>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Write `onboarding.css`**

Create `src/onboarding/onboarding.css`:

```css
/* Mobile onboarding (src/onboarding). Builds on the tokens and .glass, .btn, .eyebrow and .sr in styles.css. */
.ob { position: fixed; inset: 0; height: 100dvh; overflow: hidden; color: var(--text); }
.ob h1, .ob h2 { outline: none; }

/* Picker */
.ob-picker { overflow-y: auto; padding: 56px 16px 24px; }
.ob-picker h1 { font-size: 2rem; margin-bottom: 20px; }
.ob-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 0; padding: 0; border: 0; }
.ob-tile {
  position: relative; min-height: 112px; padding: 0; border-radius: 18px; cursor: pointer; text-align: left;
  border: 1px solid var(--glass-border); background: var(--glass) center / cover; box-shadow: var(--glass-shadow);
  font: inherit; color: var(--text); touch-action: manipulation;
  opacity: 0; animation: ob-tile .5s cubic-bezier(.2, .8, .2, 1) forwards; animation-delay: calc(var(--i) * 60ms);
}
.ob-tile.wide { grid-column: span 2; min-height: 64px; }
.ob-tile span {
  position: absolute; inset: auto 8px 8px; padding: 6px 10px; border-radius: 12px;
  font-weight: 600; font-size: .875rem; line-height: 1.2;
  background: rgb(255 255 255 / .82); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
}
.ob-tile:active { scale: .97; }
.ob-tile:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
@keyframes ob-tile { from { opacity: 0; transform: scale(.92); } to { opacity: 1; transform: none; } }

/* Journey stage: photo, then canvas, then scene content, then the controls */
.ob-stage {
  background: radial-gradient(28rem 24rem at 20% 10%, var(--glow), transparent 70%), var(--bg);
  touch-action: pan-y pinch-zoom; user-select: none; -webkit-user-select: none;
}
.ob-photo, .ob-canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.ob-photo { object-fit: cover; transition: opacity .7s, filter 1s; }
.ob-canvas { pointer-events: none; transition: opacity .7s; }
[data-motion="true"][data-scene="0"][data-settled="false"] .ob-photo { opacity: 0; }
[data-scene="0"][data-settled="true"] .ob-canvas { opacity: 0; }
[data-scene="1"] .ob-photo { filter: grayscale(1) brightness(.85); }
[data-scene="2"] .ob-photo, [data-scene="3"] .ob-photo, [data-scene="4"] .ob-photo { filter: blur(18px) brightness(1.15) saturate(.8); }

.ob-top { position: absolute; inset: 12px 16px auto; z-index: 3; display: grid; gap: 10px; }
.ob-progress { display: flex; gap: 4px; }
.ob-progress i { flex: 1; height: 4px; border-radius: 2px; background: rgb(255 255 255 / .55); box-shadow: 0 0 0 1px rgb(15 23 42 / .12); }
.ob-progress i.on { background: var(--accent); }
.ob-skip, .ob-back {
  min-height: 44px; padding: 0 18px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--glass-border); background: rgb(255 255 255 / .8);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  font: 500 .9375rem var(--sans); color: var(--text);
}
.ob-skip { justify-self: end; min-width: 64px; }
.ob-note { position: absolute; inset: 76px 16px auto; z-index: 3; padding: 10px 14px; border-radius: 14px; font-size: .875rem; animation: ob-rise .4s both; }

.ob-scene {
  position: absolute; inset: 0; z-index: 2; display: flex; flex-direction: column; justify-content: flex-end; gap: 12px;
  padding: 120px 16px 92px; pointer-events: none;
}
.ob-scene button, .ob-scene a { pointer-events: auto; }
.ob-card { border-radius: 22px; padding: 20px; animation: ob-rise .6s cubic-bezier(.2, .9, .2, 1) both; }
.ob-card h2 { font-size: 1.5rem; line-height: 1.12; }
.ob-card > p:not(.eyebrow) { color: var(--muted); margin-top: 8px; }
.ob-card .btn { margin-top: 16px; width: 100%; }
@keyframes ob-rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }

/* Scene 3: record cards the particles fill */
.ob-records { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: auto; }
.ob-record {
  position: relative; height: 72px; border-radius: 12px; transition: opacity .4s;
  border: 1px solid rgb(255 255 255 / .9); background: rgb(255 255 255 / .25);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); box-shadow: 0 6px 16px rgb(37 99 235 / .12);
}
.ob-record span { position: absolute; inset: auto 6px 6px; padding: 3px 6px; border-radius: 6px; background: rgb(255 255 255 / .92); font: 500 .75rem/1.25 var(--sans); }
[data-settled="false"] .ob-record { opacity: 0; }

/* Scene 4: ask */
.ob-ask { justify-content: flex-start; }
/* p.ob-search beats ".ob-card > p:not(.eyebrow)" above (same specificity, later rule) */
.ob-card > p.ob-search {
  display: flex; align-items: center; gap: 10px; min-height: 52px; margin-top: 12px; padding: 12px 16px;
  border-radius: 16px; background: rgb(255 255 255 / .85); border: 1px solid var(--line); font-weight: 500; color: var(--text);
}
.ob-answer { display: grid; gap: 10px; min-height: 220px; padding: 18px; border-radius: 22px; }
.ob-answer > * { transition: opacity .5s; }
[data-settled="false"] .ob-answer > * { opacity: 0; }
.ob-source { margin: 0; padding: 12px; border-radius: 14px; background: rgb(255 255 255 / .75); font-size: .875rem; }
.ob-source figcaption { margin-bottom: 6px; font: 500 .75rem var(--mono); color: var(--muted); }
.ob-source blockquote { margin: 0; }
.ob-source mark { padding: 0 2px; border-radius: 3px; background: color-mix(in srgb, var(--accent) 18%, transparent); color: inherit; }

/* Scene 5: the domain icon the particles form */
.ob-final .ob-icon { margin: auto; width: 150px; height: 150px; color: var(--accent); }
[data-motion="true"] .ob-icon svg { visibility: hidden; }

.ob-nav { position: absolute; inset: auto 16px 16px; z-index: 3; display: flex; justify-content: space-between; gap: 12px; }
.ob-nav .ob-back, .ob-nav .btn { min-height: 48px; display: inline-flex; align-items: center; gap: 8px; }

@media (max-height: 700px) {
  .ob-scene { padding-top: 104px; }
  .ob-record { height: 52px; }
  .ob-answer { min-height: 180px; }
}
@media (orientation: landscape) {
  .ob-scene, .ob-picker { max-width: 480px; margin-inline: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .ob, .ob * { animation: none !important; }
  .ob-tile { opacity: 1; }
}
```

- [ ] **Step 4: Wire the gate into `main.jsx`**

Replace `src/main.jsx` with:

```jsx
import { StrictMode, Suspense, lazy, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/geist-sans/400.css';
import '@fontsource/geist-sans/500.css';
import '@fontsource/geist-sans/600.css';
import '@fontsource/geist-mono/400.css';
import './styles.css';
import App from './App.jsx';
import { gate, isPhone, safeStorage } from './onboarding/state.js';

// First-time phone visitors see the onboarding journey before the site. Everyone else never downloads it.
const Onboarding = lazy(() => import('./onboarding/Onboarding.jsx'));
const storage = safeStorage();

function Root() {
  const [onboarding, setOnboarding] = useState(() => gate({ search: location.search, phone: isPhone(), storage }) === 'onboarding');
  if (!onboarding) return <App />;
  return (
    <Suspense fallback={null}>
      <Onboarding storage={storage} onDone={() => { setOnboarding(false); scrollTo(0, 0); }} />
    </Suspense>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><Root /></StrictMode>);
```

- [ ] **Step 5: Run the unit tests and the build**

Run: `npm test && npm run build`
Expected: all tests PASS. The build output lists a separate `Onboarding-*.js` chunk (and `Onboarding-*.css`). Note the gzip size of the Onboarding chunk; it must be ≤ 20 KB. If it isn't, report the number rather than cutting features.

- [ ] **Step 6: Manual check: happy path**

Start the dev server in the browser pane (see Task 2, Step 8). Set the viewport with `resize_window` preset `mobile` and reload `/?onboarding=reset`.
Expected:
- The picker shows 6 photo tiles in pairs and a wide "Other" tile, staggering in.
- Tapping "Tea and plantations": pixels burst from that tile and assemble into the tea photo (about 1–2 s), then the glass card shows "Generations of estate records, one search away." The progress bar shows step 1 of 5.
- Next steps through scenes 2–5, each with its content (risk card; 12 record cards with 3 labels; "Ask it anything." with the typed question and the answer card; the leaf icon with "See Echo Spaces for tea").
- The last button lands on the landing page with the address bar back to `/`.
- Reloading now shows the landing page, not the picker.
- `read_console_messages` with `onlyErrors: true` shows nothing new.

- [ ] **Step 7: Manual check: navigation**

Still in the `mobile` viewport:
- `/?onboarding=reset`, pick Banking, go to scene 3, reload → it resumes on scene 3 with the "Welcome back" note, which disappears after about 1.5 s.
- Browser back (`navigate` with `url: "back"`) on scene 3 → scene 2. Back on scene 1 (the Back button) → picker.
- Swipe left and right (`left_click_drag` horizontally across the photo) → next and back. Tap the left third → back; tap the right side → next.
- `/?onboarding=reset`, then pick "Other" → straight to the landing page; reload → still the landing page.
- `/?onboarding=reset` then open `/#s3` → the picker shows and the address bar has no `#s3`.
- `resize_window` preset `desktop` and open `/?onboarding=reset` → the normal site, and `read_network_requests` with `urlPattern: "Onboarding"` shows no request.

- [ ] **Step 8: Commit**

```bash
git add src/main.jsx src/onboarding/Onboarding.jsx src/onboarding/onboarding.css src/onboarding/motions.js
git commit -m "Add the mobile onboarding picker and journey, shown to first-time phone visitors

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Swarm choreography for scenes 2–5

**Files:**
- Modify: `src/onboarding/motions.js` (whole file below)

**Interfaces:**
- Consumes: `playScene` contract and DOM hooks from Task 4; `sampleImage`, `sampleMask`, `pointIn`, `grey`, `easeInOut`, `particleBudget`, `stepFor` from Task 3.
- Produces: the same `playScene` and `photoParticles` exports, now animating every scene.

- [ ] **Step 1: Replace `motions.js`**

Replace `src/onboarding/motions.js` with:

```js
import { sampleImage, sampleMask, pointIn, grey, easeInOut, particleBudget, stepFor } from './PixelSwarm.js';

// Draw `url` like object-fit: cover into a width x height canvas and sample it into particles.
// If the photo fails to load, sample a gradient in the domain's colours, so the swarm still has something to show.
export async function photoParticles(url, width, height, step, colours) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const s = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
  } catch {
    const g = ctx.createLinearGradient(0, 0, width, height);
    colours.forEach((col, i) => g.addColorStop(i / (colours.length - 1), col));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }
  return sampleImage(ctx.getImageData(0, 0, width, height), step);
}

// Rasterise an on-page SVG icon and return points where it is filled, in stage coordinates
async function iconPoints(svg, box, step) {
  const r = svg.getBoundingClientRect();
  const w = Math.round(r.width), h = Math.round(r.height);
  const clone = svg.cloneNode(true);
  clone.setAttribute('width', w);
  clone.setAttribute('height', h);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    return sampleMask(ctx.getImageData(0, 0, w, h), step, r.left - box.left, r.top - box.top);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Animate the shared swarm into scene n's layout. `stage` is the full-screen journey element.
// `live()` turns false once the visitor has moved on; any work after an await must stop then.
export async function playScene(n, { swarm, journey, stage, from, live }) {
  const box = stage.getBoundingClientRect();
  if (swarm.width !== box.width || swarm.height !== box.height) swarm.resize(box.width, box.height);
  const rel = el => {
    const r = el.getBoundingClientRect();
    return { x: r.left - box.left, y: r.top - box.top, width: r.width, height: r.height };
  };

  // Every scene starts from the photo, so a visitor who resumes on a later scene still gets a full swarm
  if (swarm.photo !== journey.photo) {
    const step = stepFor(box.width, box.height, particleBudget(navigator));
    const ps = await photoParticles(journey.photo, Math.round(box.width), Math.round(box.height), step, ['#eef3fb', journey.accent]);
    if (!live()) return;
    for (const p of ps) { p.hx = p.x; p.hy = p.y; p.hc = p.color; }
    swarm.photo = journey.photo;
    swarm.step = step;
    swarm.set(ps, step);
  }
  const home = p => ({ x: p.hx, y: p.hy, color: p.hc });

  if (n === 0) {
    // Burst out of the tapped tile (or up from the bottom edge after Back or a resume) into the photo
    const r = from ?? { x: 0, y: box.height, width: box.width, height: 1 };
    for (const p of swarm.particles) { p.x = r.x + Math.random() * r.width; p.y = r.y + Math.random() * r.height; }
    return swarm.animateTo(home, {
      duration: 1000, size: swarm.step,
      delay: p => Math.random() * 350 + Math.hypot(p.hx - r.x, p.hy - r.y) * 0.9,
    });
  }

  if (n === 1) {
    // What goes wrong: patches of the photo turn grey and drift away
    const centres = Array.from({ length: 5 }, () => ({ x: Math.random() * box.width, y: Math.random() * box.height * 0.7 }));
    const hit = p => centres.some(c => Math.hypot(p.hx - c.x, p.hy - c.y) < box.width * 0.22);
    return swarm.animateTo(
      p => (hit(p) ? { x: p.hx + (Math.random() - 0.5) * 60, y: p.hy + 40 + Math.random() * 120, color: grey(p.hc) } : home(p)),
      { duration: 1400, size: swarm.step, ease: easeInOut, delay: () => Math.random() * 400 },
    );
  }

  if (n === 2) {
    // Kept safe: the pixels regroup into the 12 record cards
    const rects = [...stage.querySelectorAll('[data-swarm-card]')].map(rel);
    if (!rects.length) return;
    return swarm.animateTo((p, i) => ({ ...pointIn(rects, i), color: p.hc }), {
      duration: 1200, size: 3, ease: easeInOut, delay: () => Math.random() * 400,
    });
  }

  if (n === 3) {
    // Ask it: the pixels stream down into the answer card, top of the photo first
    const card = stage.querySelector('[data-swarm-answer]');
    if (!card) return;
    const r = rel(card);
    return swarm.animateTo((p, i) => ({ ...pointIn([r], i), color: p.hc }), {
      duration: 900, size: 2, delay: p => (p.hy / box.height) * 600,
    });
  }

  // Made for you: the pixels form the domain's icon
  const svg = stage.querySelector('[data-swarm-icon] svg');
  if (!svg) return;
  const points = await iconPoints(svg, box, 3);
  if (!live() || !points.length) return;
  return swarm.animateTo((p, i) => ({ ...points[i % points.length], color: p.hc }), {
    duration: 1200, size: 3, ease: easeInOut, delay: () => Math.random() * 300,
  });
}
```

- [ ] **Step 2: Run the unit tests and the build**

Run: `npm test && npm run build`
Expected: PASS, and the build succeeds. The Onboarding chunk is still ≤ 20 KB gzipped.

- [ ] **Step 3: Manual check: every scene animates**

In the browser pane, `mobile` viewport, `/?onboarding=reset`, pick Architecture and step through with a screenshot after each swarm settles (wait about 2 s):
- Scene 2: grey patches of pixels drift down over a greyed photo.
- Scene 3: pixels collect inside the 12 frosted record cards; the cards fade in after.
- Scene 4: the question types out; pixels stream into the answer card; the answer text fades in after.
- Scene 5: pixels form the hard-hat icon.

Repeat quickly for the other 5 domains (scene 1 and scene 5 at least) to catch a broken photo or icon.

- [ ] **Step 4: Manual check: interruptions**

- During any swarm, tap Next twice quickly → the journey advances exactly one scene per tap that lands after a re-render, and never skips two scenes on one double tap. The previous swarm snaps to its end layout (no particles frozen mid-flight).
- Mid-swarm, `resize_window` to `width: 812, height: 375` (landscape) and back to `mobile` → the canvas is resized with no stretched pixels, the scene's text and buttons stay usable, and the next scene's swarm rebuilds from the photo.
- Switch tabs mid-swarm (`tabs_create`, then `tabs_select` back) → the swarm either finishes or snaps; it is never stuck.

- [ ] **Step 5: Manual check: failures and reduced motion**

- Reduced motion: the browser pane cannot emulate `prefers-reduced-motion`, so temporarily change `const MOTION = motionOK(window);` in `Onboarding.jsx` to `const MOTION = false;`, reload `/?onboarding=reset`, check, and revert before committing (`git diff src/onboarding/Onboarding.jsx` must be empty). Expected: no canvas, and every scene shows its final state at once (photo, cards, answer, a visible icon). The picker's stagger is CSS-only and is covered by the `prefers-reduced-motion` media query in `onboarding.css`.
- Photo failure: in `journeys.js` temporarily point `tea`'s `photo` at `'/missing.webp'`, reload `/?onboarding=reset`, pick Tea → the stage keeps its green gradient background, the swarm uses green and pale-blue pixels, and you can finish the journey. Revert the change.

- [ ] **Step 6: Commit**

```bash
git add src/onboarding/motions.js
git commit -m "Animate the pixel swarm through every onboarding scene

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Tailored landing page

**Files:**
- Modify: `src/App.jsx` (imports at the top; `App()` state at the top of the function; hero JSX at about lines 74–86; industries map at about line 127)
- Modify: `src/styles.css` (append to the hero rules near line 104)

**Interfaces:**
- Consumes: `JOURNEYS`, `tailorIndustries` (Task 2); `savedDomain`, `clearState`, `safeStorage` (Task 1).
- Produces: nothing new for other tasks.

- [ ] **Step 1: Import the onboarding helpers in `App.jsx`**

After the line `import { DEMO_LIMITS, REQUEST_TYPES } from './options.js';`, add:

```js
import { JOURNEYS, tailorIndustries } from './onboarding/journeys.js';
import { savedDomain, clearState, safeStorage } from './onboarding/state.js';
```

- [ ] **Step 2: Read the saved domain**

At the top of `export default function App() {`, directly after `const { govern, acquire, discover, exit } = pillars;`, add:

```js
  // Phone visitors who finished the onboarding see the page tailored to their industry (null for Other and desktop)
  const [journey] = useState(() => JOURNEYS.find(j => j.id === savedDomain(safeStorage())) ?? null);
  function changeIndustry() {
    const s = safeStorage();
    if (s) clearState(s);
    location.reload();
  }
```

- [ ] **Step 3: Tailor the hero**

Replace the hero's `<h1>` line:

```jsx
              <h1>Your company's history, kept safe and <span>put to work.</span></h1>
```

with:

```jsx
              {journey && <button type="button" className="domain-chip" onClick={changeIndustry}>Not {journey.short}? Change</button>}
              <h1>{journey ? journey.hero : <>Your company's history, kept safe and <span>put to work.</span></>}</h1>
```

and replace:

```jsx
            <LoopVideo src={heroVideo} poster={heroPoster} />
```

with:

```jsx
            {journey
              ? <div className="hero-media"><img src={journey.photo} alt={journey.photoAlt} width="640" height="1000" decoding="async" fetchPriority="high" /></div>
              : <LoopVideo src={heroVideo} poster={heroPoster} />}
```

- [ ] **Step 4: Put their industry first**

In the industries section, replace `{industries.map(i => (` with:

```jsx
              {tailorIndustries(industries, journey?.label).map(i => (
```

- [ ] **Step 5: Add the styles**

In `src/styles.css`, after the line `.hero h1 span { color: var(--accent); }`, add:

```css
/* Tailored hero after the mobile onboarding: "Not tea? Change" and the industry photo in place of the video */
.domain-chip {
  display: inline-flex; align-items: center; min-height: 44px; margin-bottom: 16px; padding: 0 16px; border-radius: 999px; cursor: pointer;
  border: 1px solid var(--glass-border); background: var(--glass); box-shadow: var(--glass-shadow);
  font: 500 .875rem var(--sans); color: var(--text);
}
.hero-media img { display: block; width: 100%; aspect-ratio: 16 / 11; object-fit: cover; }
```

- [ ] **Step 6: Run the tests and the build**

Run: `npm test && npm run build`
Expected: PASS, and the build succeeds. Compare the main `index-*.js` gzip size with the size before this task (`git stash`, build, `git stash pop` if you need the number): it should grow by no more than about 5 KB gzipped.

- [ ] **Step 7: Manual check**

In the browser pane, `mobile` viewport:
- `/?onboarding=reset`, pick Tea, press Skip on scene 2 → the landing page shows the chip "Not tea? Change", the heading "Generations of estate records, one search away.", the tea photo instead of the video, and "Tea and plantations" first and featured in the industries section.
- Tap "Not tea? Change" → the picker shows again.
- Pick Other → today's landing page, unchanged (video, original heading, Apparel featured first).
- `resize_window` preset `desktop`, open `/` → today's page, unchanged.

- [ ] **Step 8: Commit**

```bash
git add -p src/App.jsx   # stage only the onboarding hunks, not unrelated copy edits
git add src/styles.css
git commit -m "Tailor the landing page to the industry picked in the onboarding

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 7: Final verification

**Files:** none changed unless a check fails (fix in the owning file and commit with a sentence describing the fix).

**Interfaces:** consumes the whole feature.

- [ ] **Step 1: Tests and build**

Run: `npm test && npm run build`
Expected: all tests PASS; the build succeeds. Record from the build output: the Onboarding chunk gzip size (must be ≤ 20 KB) and the main `index-*.js` gzip size.

- [ ] **Step 2: Contrast check**

In the browser pane (`mobile`), on scene 1 of Tea (the brightest sky) and scene 1 of Banking, run `javascript_tool`:

```js
[...document.querySelectorAll('.ob-card h2, .ob-card p, .ob-tile span, .ob-skip, .ob-back')].map(el => [el.className || el.tagName, getComputedStyle(el).color, getComputedStyle(el).backgroundColor])
```

Then take a zoomed screenshot (`computer` `zoom`) of the glass card. Text must read clearly; the glass cards are at least 72% white, so dark text (#0f172a) and muted text (#475569) on them stay above 4.5:1. If any text sits directly on a photo with no glass behind it, report it.

- [ ] **Step 3: Full QA run at 375 px**

`resize_window` `width: 375, height: 667`, then for each of the 6 domains: `/?onboarding=reset`, pick it, go through all 5 scenes to the tailored landing page. Then: Other; resume mid-journey; reduced motion (as in Task 5, Step 5); the browser back gesture; `?onboarding=off`. Expected: nothing overlaps on the 667 px tall screen (record cards, answer card and nav buttons all visible), and `read_console_messages` with `onlyErrors: true` stays empty.

- [ ] **Step 4: Reset the pane**

`resize_window` preset `desktop`.

- [ ] **Step 5: Report**

Summarise: test count, chunk sizes, and the QA results, with a screenshot of scene 1 and scene 5 for one domain. List anything that failed or was skipped.
