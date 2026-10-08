# Mobile onboarding journey: design

Date: 2026-10-07 · Branch: `feat/mobile-ui-revamp-journey` · Status: approved in brainstorming, awaiting spec review

## Goal

First-time visitors on a phone pick the world they come from, then get a short, animated journey made for that world before arriving on the landing page. Desktop, tablet and returning visitors see today's site unchanged.

## Decisions (agreed)

| Topic | Decision |
|---|---|
| Who sees it | Phones only (`(max-width: 767px) and (pointer: coarse)`), first visit only |
| Domains | Apparel and textiles · Tea and plantations · Banking and finance · Hospitality and tourism · Architecture and construction · Public sector and universities · Other |
| Other | Skips the journey and goes straight to today's landing page, unchanged |
| Domain picked | 5-scene journey, then a **tailored** version of the landing page |
| Leaving mid-journey | Resumes on the same scene next visit |
| Interaction | Tap-through scenes (story style), progress bar, Back, Next, Skip, swipe. No auto-advance |
| Look | "Frosted Mosaic": today's light frosted-glass style, photo-tile picker |
| Signature effect | "Pixel Swarm": pixels burst out of the tapped tile and assemble into the domain photo, then regroup through the journey |
| Build approach | Native CSS + Web Animations API + one canvas particle engine. No animation library |

Reference mockup: `.superpowers/brainstorm/*/content/direction-c-swarm.html` (local only, not committed).

## 1. Architecture and flow

### Gate

`landing/src/main.jsx` decides what to render:

- Phone **and** saved status is not `done` → lazy-import `./onboarding/Onboarding.jsx` and render it full screen.
- Otherwise → `<App />` as today.
- If localStorage throws (private mode, blocked storage) → render `<App />`. Onboarding must never trap a visitor.
- `?onboarding=off` skips onboarding; `?onboarding=reset` clears saved state first (for QA).

Desktop, tablet and returning visitors never download the onboarding chunk.

### Saved state

One localStorage key, `echo.onboarding`:

```js
{ v: 1, domain: 'tea' | null, scene: 0..4, status: 'in-progress' | 'done' }
```

- Written on every pick and scene change.
- A missing key means a first visit → show the picker.
- Unknown `v`, unknown `domain`, out-of-range `scene` or invalid JSON → clear the key and show the picker.
- On resume, scene `scene` opens with a short "Welcome back, picking up where you left off" note (about 1.5 s, non-blocking).

### Flow

```
Picker ──Other──────────────────────► {status:done, domain:null} → today's landing page
   │
   └─domain──► Scene 1 … Scene 5 ──finish or Skip──► {status:done, domain} → tailored landing page
                 ▲ Back / swipe right / system back
```

- Back on scene 1 returns to the picker, so the domain can be changed.
- Each scene pushes `#s1`…`#s5` with `history.pushState`, so the browser back button and Android back gesture step back one scene. `popstate` drives the scene index.
- Finishing or skipping removes the hash, sets `status: 'done'` and renders `<App />` in place (no page reload).

### Tailored landing page

`App` reads `domain` from the same saved state (a small shared helper):

- `domain` set → the hero gets the domain's line and photo, that domain's industry card moves to first place and is featured, and a "Not {domain}? Change" chip appears near the top. The chip clears the saved state and shows the picker again.
- `domain` null (Other, desktop, no data) → today's page exactly as it is.

### Files

New, under `landing/src/onboarding/`:

| File | Purpose |
|---|---|
| `Onboarding.jsx` | Picker, scene runner, progress bar, Back/Next/Skip, resume, history handling |
| `PixelSwarm.js` | Canvas particle engine: sample an image into particles, animate between target layouts, budget and fallbacks |
| `journeys.js` | Per-domain data: label, icon, photo, accent colour, and the copy for all 5 scenes. Same style as `content.js` |
| `state.js` | Read/write/validate saved state, the phone check, the URL overrides. Shared with `App.jsx` |
| `onboarding.css` | Onboarding styles, built on the existing tokens in `styles.css` |

Edited:

- `main.jsx`: the gate (about 10 lines).
- `App.jsx`: the tailored hero, industry ordering and the "Change" chip.
- `content.js`: add an Architecture and construction entry to `industries` (photo: `architectural-drawing.jpg`).

New images: 720px WebP versions of the six domain photos in `landing/images/onboarding/`.

## 2. Journey content

### Shared 5-scene structure

| # | Scene | Pixel move | Purpose |
|---|---|---|---|
| 1 | Your world | Burst from the tapped tile, swarm into the domain photo, then a glass card slides up | "We get your world" |
| 2 | What goes wrong | The photo's pixels fade to grey and drift away in patches | The domain's main loss risk |
| 3 | Kept safe | Pixels return and regroup into 12 frosted record cards with domain labels | A connected, checked archive |
| 4 | Ask it | A question types into a glass search bar; pixels stream into an answer card with a cited source chip | The Ask your archive moment |
| 5 | Made for you | Pixels form the domain's Phosphor icon; one button: "See Echo Spaces for {domain}" | Hand-off to the tailored landing page |

### Per-domain content

| Domain | Photo | 1 · Line | 2 · What goes wrong | 3 · Record cards | 4 · Ask → cited answer |
|---|---|---|---|---|---|
| Apparel and textiles | `textile-factory.jpg` | Every garment, linked to its tech pack. | Prints and tech packs scattered across inboxes and old drives | Tech pack · Print library · Buyer PO | Reuse the existing EU buyer / buttons chat in `content.js` |
| Tea and plantations | `tea-plantation.jpg` | Generations of estate records, one search away. | Ledgers and labels fading on paper | Estate ledger 1921 · Export permit · Tin label art | "When did we first export to Russia?" → estate ledger page |
| Banking and finance | `colombo-clock-tower.jpg` | Records that stand up to the regulator. | One deleted file and the audit trail breaks | Loan file · Board minutes · KYC archive | "Who approved the 2019 write-off?" → board minutes, item 6 |
| Hospitality and tourism | `galle-fort.jpg` | Your hotel's story, ready for every campaign. | Opening-day photos lost on a retired laptop | Opening photos 1972 · Menus · Press clippings | Reuse the existing Saltwind jazz-nights chat |
| Architecture and construction | `architectural-drawing.jpg` | Every drawing, every revision, never lost. | Nobody knows which revision was approved | Drawing A-102 rev F · Approval letter · Site photos | "Which revision did the council approve?" → approval letter |
| Public sector and universities | `palm-leaf-manuscripts.jpg` | Manuscripts and records, kept for centuries. | Formats no computer will open in 20 years | Palm-leaf MS · Senate minutes · Theses | "Which manuscripts mention Kandy?" → catalogue entry; note the 2025 national policy |

Content rules:

- New scripted answers (tea, banking, architecture, public sector) use made-up organisations in the same style as the existing ones (Polvane Packaging, Saltwind) and are labelled "Example".
- Real-world claims are limited to ones already cited on the site (the 2025 national archives policy). The tea line says "generations", not a specific number of years.
- Final copy follows the plain-English tone of the current landing page.

### Domain colour

Each domain sets two tokens: the background glow tint and the accent (for example green for tea, deep navy for banking, terracotta for architecture). Everything else uses the existing light glass style.

## 3. Motion, accessibility, performance and errors

### Motion

- DOM animation uses only `transform`, `opacity`, `clip-path` and `filter`. All particle work happens on one `<canvas>`.
- Timing tokens: enter 600–700 ms, decelerating curve; exit about 65% of enter; swarm about 1 s; stagger 45–70 ms per item.
- Interruptible: Next or Back during an animation snaps that scene to its final state and moves on. Input is never blocked.
- No auto-advance. The progress bar shows position only.

### Reduced motion (`prefers-reduced-motion: reduce`)

No swarm: the photo cross-fades in (200 ms), and record cards and the answer card appear in place. Copy and the 5-scene structure are unchanged.

### Low-end phones and data

- Particle step 5px by default (about 6,700 particles on a 280×600 area); 7px (about 3,400) when `hardwareConcurrency <= 4` or `deviceMemory <= 2`.
- If two frames in a row take more than 50 ms, the current swarm completes instantly.
- `navigator.connection.saveData` or 2G → treat as reduced motion.
- Photos are preloaded only after a domain is picked: the current scene's and the next scene's.
- Budget: onboarding JS chunk ≤ 20 KB gzipped; each photo about 60–90 KB.

### Touch and navigation

- Tap the right two-thirds of the screen for Next, the left third for Back; horizontal swipe does the same. Visible Back and Next buttons are always present, never gesture-only.
- All targets are at least 44×44 px. Skip sits top right, clear of the notch, using `env(safe-area-inset-*)`.
- Layout uses `100dvh`. Landscape keeps the same layout, centred.

### Accessibility

- The picker is a `<fieldset>` with a `<legend>` and real `<button>`s.
- Each scene is a `<section aria-labelledby>` with its own heading. The canvas is `aria-hidden="true"`, and photos have alt text.
- On scene change, focus moves to the scene heading. The progress bar exposes "Step n of 5".
- Text on glass cards meets 4.5:1 contrast, checked against the brightest photo.

### Errors and fallbacks

| Case | Behaviour |
|---|---|
| Storage unavailable | Skip onboarding, show the normal site |
| Saved state invalid | Clear it, show the picker |
| Photo fails to load | Keep the gradient background; the swarm uses the domain's colours |
| Canvas unavailable | Same as reduced motion |

## Testing

- Add Vitest (the only new dev dependency) with unit tests for `state.js`: parsing and validation, versioning, resume, the gate decision (phone, done, blocked storage, URL overrides) and the domain → tailored landing page mapping.
- Manual checks in the browser pane at 375 px: all six journeys and Other, leaving mid-journey and resuming, reduced motion, the back gesture, and the tailored landing page for each domain.
- Production build passes and the main bundle does not grow by more than the gate code.

## Out of scope

- Accounts, server-side tracking or analytics of onboarding choices.
- Desktop or tablet onboarding.
- Sinhala and Tamil translations of the onboarding copy (follow-up, once the English copy is final).
- New photography (the six existing photos are reused).

## Amendment: who sees the onboarding (2026-10-07)

Replaces "first visit only" and resuming mid-journey, on phones and desktop alike:

- Visitors who pick **Other** are remembered in that browser (`{ domain: null, status: 'done' }`). Every later load shows the original landing page with no onboarding, plus a small "Choose your industry" link in the hero that forgets the choice and reloads into the picker.
- **Everyone else** gets the onboarding on every load, starting at the picker: first-time visitors, people who finished or skipped an industry journey, and people who left mid-way. Resuming on the same scene is removed.
- Unchanged: the landing page is tailored to the last industry journey; deep links (`?request=…`, a non-scene hash) skip the onboarding; the `?onboarding=` QA flags still work. "Skip to site" no longer adds `#main` to the address bar, so it doesn't count as a deep link on the next load.
