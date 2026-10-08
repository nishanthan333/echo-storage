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
