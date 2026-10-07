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
