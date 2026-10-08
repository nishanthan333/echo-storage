import { easeInOut, grey, stepFor } from '../PixelSwarm.js';
import { photoParticles, iconPoints } from '../motions.js';

// The desktop story is one scroll timeline, p from 0 to 5 (one unit per scene). The canvas draws the particles
// between nine layouts, chained into eight segments:
// 0 scattered · 1 main photo · 2 decayed · 3 scene-3 photo · 4 record cards · 5 scene-4 photo · 6 answer card ·
// 7 scene-5 photo · 8 icon. Scenes 1–2 move along one segment each; scenes 3–5 along two (morph, then gather).
export const HOLD = 0.25; // the last quarter of each scene's scroll holds still, so its text can be read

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

// The scene whose layout the pixels are resting on; lags sceneAt by the rest window at scene starts
const OWNER = { 1: 0, 2: 1, 4: 2, 6: 3, 8: 4 };
export const shownScene = p => OWNER[restingLayout(p)] ?? sceneAt(p);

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
export function ontoGroups(groups, n, size, fallback) {
  // Filter out empty groups
  const usable = groups.filter(g => g.length > 0);
  // If no usable groups, replicate fallback particles cycling through them
  if (!usable.length) {
    const l = layout(n, size);
    for (let i = 0; i < n; i++) {
      const idx = i % fallback.x.length;
      l.x[i] = fallback.x[idx];
      l.y[i] = fallback.y[idx];
      l.c[i] = fallback.c[idx];
    }
    return l;
  }
  const l = layout(n, size);
  for (let i = 0; i < n; i++) {
    const g = usable[i % usable.length];
    const q = g[Math.floor(i / usable.length) % g.length];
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
  // Filter out cards with zero or near-zero size to prevent IndexSizeError in canvas, keeping original indices
  const cardInfo = files.map((el, k) => ({ r: rel(el), k })).filter(({ r }) => r.width >= 1 && r.height >= 1);
  const pictures = await Promise.all(cardInfo.map(({ r, k }) => {
    return photoParticles(journey.recordPhotos[k], Math.round(r.width), Math.round(r.height), 3, fallback, r.x, r.y);
  }));
  const svg = stage.querySelector('[data-swarm-icon] svg');
  const icon = svg ? await iconPoints(svg, box, 4) : [];
  if (!live()) return null;
  const n = main.length;
  const L1 = fromPoints(main, step), L3 = fromPoints(s3, step), L5 = fromPoints(s4, step), L7 = fromPoints(s5, step);
  // Handle missing answer placeholder: use right half of stage as fallback
  const answerEl = stage.querySelector('[data-swarm-answer]');
  const answerRect = answerEl ? rel(answerEl) : { x: width * 0.55, y: height * 0.2, width: width * 0.4, height: height * 0.4 };
  const layouts = [
    scatterLayout({ x: 0, y: -80, width, height: 80 }, n, step),
    L1,
    decayLayout(L1, height),
    L3,
    ontoGroups(pictures, n, 3, L3),
    L5,
    answerLayout(L5, answerRect, height, 2),
    L7,
    iconLayout(icon, L7, 3),
  ];
  // Validate all layouts have the same particle count as n
  if (layouts.some(l => l.x.length !== n)) return null;
  return { layouts, width, height, step };
}
