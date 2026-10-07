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
  animateTo(target, { duration = 1000, delay = () => 0, size, ease = easeOut } = {}) {
    this.snap();
    size ??= this.size;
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

  // Run a custom timed animation: render(elapsedMs) draws each frame, and render(duration) is the end state.
  // Resolves at the end, or at once on snap(), with the same slow-frame bail-out as animateTo.
  play(render, duration) {
    this.snap();
    return new Promise(resolve => {
      const start = performance.now();
      let last = start;
      let slow = 0;
      this.finish = () => {
        cancelAnimationFrame(this.raf);
        this.finish = null;
        render(duration);
        resolve();
      };
      const frame = now => {
        slow = now - last > 50 ? slow + 1 : 0;
        last = now;
        const t = now - start;
        if (slow >= 2 || t >= duration) return this.finish();
        render(t);
        this.raf = requestAnimationFrame(frame);
      };
      this.raf = requestAnimationFrame(frame);
    });
  }

  // Finish the running animation at once (used when the visitor taps on, or the scene changes)
  snap() {
    this.finish?.();
  }
}
