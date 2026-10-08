import { sampleImage, sampleMask, pointIn, easeInOut, particleBudget, stepFor } from './PixelSwarm.js';

// Scene 2 timing (ms): decay spreads out from a few spots over `spread`; each pixel then takes `grey` to
// lose its colour and `fall` to crumble off the screen. `total` leaves the last pixels time to finish.
export const DECAY = { spread: 2200, jitter: 250, grey: 450, fall: 1000, total: 3900 };

// Where one pixel is in its decay at time t, given when it starts: null before it starts,
// otherwise how grey it is and how far it has fallen (both 0..1)
export function decayAt(start, t) {
  if (!(t >= start)) return null;
  const e = t - start;
  return { grey: Math.min(1, e / DECAY.grey), fall: Math.min(1, Math.max(0, (e - DECAY.grey) / DECAY.fall)) };
}

function drawCover(ctx, img, width, height) {
  const s = Math.max(width / img.naturalWidth, height / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
}

// Draw `url` like object-fit: cover into a width x height canvas and sample it into particles.
// If the photo fails to load, sample a gradient in the domain's colours, so the swarm still has something to show.
// dx, dy shift the particles, for sampling a picture into a box on the stage.
export async function photoParticles(url, width, height, step, colours, dx = 0, dy = 0) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    drawCover(ctx, img, width, height);
  } catch {
    const g = ctx.createLinearGradient(0, 0, width, height);
    colours.forEach((col, i) => g.addColorStop(i / (colours.length - 1), col));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }
  const data = ctx.getImageData(0, 0, width, height);
  c.width = c.height = 0;
  const ps = sampleImage(data, step);
  for (const p of ps) { p.x += dx; p.y += dy; }
  return ps;
}

// The photo a scene shows: the main photo for scenes 1–2, then each scene's own backdrop
export const scenePhoto = (journey, n) => (n < 2 ? journey.photo : journey.scenePhotos[n - 2]);

// 0..n-1 in random order, so a morph sends every pixel somewhere new
export function shuffled(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Rasterise an on-page SVG icon and return points where it is filled, in stage coordinates
export async function iconPoints(svg, box, step) {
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
    const data = ctx.getImageData(0, 0, w, h);
    c.width = c.height = 0;
    return sampleMask(data, step, r.left - box.left, r.top - box.top);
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

  // Every scene starts from its photo: scenes 1–2 use the main photo, scenes 3–5 their own backdrop. Moving on to a
  // new photo, the pixels fly across and rebuild it; a visitor who resumes on a later scene gets it straight away.
  const src = scenePhoto(journey, n);
  if (swarm.photo !== src) {
    const step = stepFor(box.width, box.height, particleBudget(navigator));
    const ps = await photoParticles(src, Math.round(box.width), Math.round(box.height), step, ['#eef3fb', journey.accent]);
    if (!live()) return;
    const morph = swarm.photo && swarm.particles.length === ps.length && step === swarm.step;
    swarm.photo = src;
    swarm.step = step;
    if (morph) {
      const order = shuffled(ps.length);
      await swarm.animateTo((p, i) => ps[order[i]], {
        duration: 900, size: step, ease: easeInOut, delay: () => Math.random() * 300,
      });
      if (!live()) return;
    } else {
      swarm.set(ps, step);
    }
    for (const p of swarm.particles) { p.hx = p.x; p.hy = p.y; p.hc = p.color; }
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
    // What goes wrong: decay starts at four spots, one in each quarter of the screen from top to bottom, and spreads
    // until the whole photo has turned grey. About a third of the pixels then crumble off the bottom, leaving dark gaps.
    const { ctx } = swarm;
    const s = swarm.step, W = box.width, H = box.height;
    const photo = stage.querySelector('.ob-photo');
    const sharp = photo?.complete && photo.naturalWidth > 0;
    const seeds = Array.from({ length: 4 }, (_, i) => ({ x: Math.random() * W, y: (i + Math.random()) * H / 4 }));
    const dist = p => Math.min(...seeds.map(c => Math.hypot(p.hx - c.x, p.hy - c.y)));
    const far = Math.max(1, ...swarm.particles.map(dist));
    for (const p of swarm.particles) {
      p.start = (dist(p) / far) * DECAY.spread + Math.random() * DECAY.jitter;
      p.drift = (Math.random() - 0.5) * 40;
      p.stays = Math.random() < 0.7; // stays put as a grey pixel, so the damage looks ragged rather than wiped out
      p.rgb ??= p.hc.match(/\d+/g).map(Number);
    }
    return swarm.play(t => {
      ctx.clearRect(0, 0, W, H);
      if (sharp) drawCover(ctx, photo, W, H);
      else for (const p of swarm.particles) { ctx.fillStyle = p.hc; ctx.fillRect(p.hx, p.hy, s, s); }
      // Two passes, so a falling pixel is never erased by a gap it passes over
      const moving = [];
      for (const p of swarm.particles) {
        const d = decayAt(p.start, t);
        if (!d) { p.x = p.hx; p.y = p.hy; p.color = p.hc; continue; }
        if (p.stays) d.fall = 0;
        const [r, g, b] = p.rgb, v = r * 0.3 + g * 0.59 + b * 0.11;
        const mix = c => Math.round(c + (v - c) * d.grey);
        p.color = `rgb(${mix(r)},${mix(g)},${mix(b)})`;
        p.x = p.hx + p.drift * d.fall;
        p.y = p.hy + d.fall * d.fall * (H + s - p.hy);
        if (d.fall > 0) ctx.clearRect(p.hx, p.hy, s, s);
        if (d.fall < 1) moving.push([p, d.fall]);
      }
      for (const [p, fall] of moving) {
        ctx.globalAlpha = 1 - fall * 0.8;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, s, s);
      }
      ctx.globalAlpha = 1;
    }, DECAY.total);
  }

  if (n === 2) {
    // Kept safe: the pixels file themselves into the record cards, rebuilding each card's own picture
    const files = [...stage.querySelectorAll('[data-swarm-card]')];
    if (!files.length) return;
    const pictures = await Promise.all(files.map((el, k) => {
      const r = rel(el);
      return photoParticles(journey.recordPhotos[k], Math.round(r.width), Math.round(r.height), 3, ['#eef3fb', journey.accent], r.x, r.y);
    }));
    if (!live()) return;
    return swarm.animateTo((p, i) => {
      const pic = pictures[i % pictures.length];
      return pic[Math.floor(i / pictures.length) % pic.length];
    }, { duration: 1200, size: 3, ease: easeInOut, delay: () => Math.random() * 400 });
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
