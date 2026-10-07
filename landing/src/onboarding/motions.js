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
