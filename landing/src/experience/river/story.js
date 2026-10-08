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

// How far the camera pulls back on narrow screens (1 on wide ones); the fog and far plane scale by the same factor
export const zoomFor = aspect => Math.max(1, 1.6 / aspect);

// Holds at a stage's stop for the first 45% of it, then eases to the next. Narrow screens pull back so the scene fits.
export function cameraAt(p, aspect) {
  const k = stageAt(p), t = ease(clamp((p - k - 0.45) / 0.55));
  const a = CAMERA_STOPS[k], b = CAMERA_STOPS[k + 1];
  const look = mix(a.look, b.look, t), pos = mix(a.pos, b.pos, t);
  const zoom = zoomFor(aspect);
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
