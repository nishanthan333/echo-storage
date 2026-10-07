import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { easeOut, easeInOut, particleBudget, stepFor, motionOK, sampleImage, sampleMask, pointIn, grey, PixelSwarm } from './PixelSwarm.js';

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

describe('PixelSwarm', () => {
  // Stub globals for animation testing
  const savedRaf = globalThis.requestAnimationFrame;
  const savedCaf = globalThis.cancelAnimationFrame;
  let rafCallback;

  afterEach(() => {
    globalThis.requestAnimationFrame = savedRaf;
    globalThis.cancelAnimationFrame = savedCaf;
  });

  it('uses final size when animateTo is interrupted mid-flight', async () => {
    // Mock canvas
    const canvas = {
      width: 0,
      height: 0,
      getContext: () => ({
        setTransform() {},
        clearRect() {},
        fillRect() {},
        fillStyle: ''
      })
    };

    // Stub requestAnimationFrame to capture callback without calling it
    globalThis.requestAnimationFrame = (callback) => {
      rafCallback = callback;
      return 1;
    };
    globalThis.cancelAnimationFrame = () => {};

    const sw = new PixelSwarm(canvas);
    sw.set([{ x: 0, y: 0, color: 'rgb(0,0,0)' }], 4);

    // Start first animation: size 4 → 8
    const first = sw.animateTo(() => ({ x: 10, y: 10 }), { size: 8 });

    // Start second animation without size (should default to 8, not mid-flight size)
    const second = sw.animateTo(() => ({ x: 20, y: 20 }));

    // Await first (should resolve immediately via snap)
    await first;

    // After snap, size should be 8 from first animation
    expect(sw.size).toBe(8);

    // Snap the second animation
    sw.snap();
    await second;

    // Verify second animation ended with size 8 and correct position
    expect(sw.size).toBe(8);
    expect(sw.particles[0].x).toBe(20);
    expect(sw.particles[0].y).toBe(20);
  });
});

describe('PixelSwarm.play', () => {
  const savedRaf = globalThis.requestAnimationFrame;
  const savedCaf = globalThis.cancelAnimationFrame;
  const savedNow = performance.now;
  let frames, clock;
  const canvas = { width: 0, height: 0, getContext: () => ({ setTransform() {}, clearRect() {}, fillRect() {}, fillStyle: '' }) };
  // Drive requestAnimationFrame by hand: tick(ms) advances the clock and runs the pending frame
  const tick = ms => { clock += ms; const f = frames.shift(); f?.(clock); };

  beforeEach(() => {
    frames = [];
    clock = 0;
    performance.now = () => clock;
    globalThis.requestAnimationFrame = cb => { frames.push(cb); return frames.length; };
    globalThis.cancelAnimationFrame = () => { frames = []; };
  });
  afterEach(() => {
    globalThis.requestAnimationFrame = savedRaf;
    globalThis.cancelAnimationFrame = savedCaf;
    performance.now = savedNow;
  });

  it('renders each frame with the elapsed time and ends on the final frame', async () => {
    const seen = [];
    const done = new PixelSwarm(canvas).play(t => seen.push(t), 100);
    tick(40);
    tick(40);
    tick(40);
    await done;
    expect(seen).toEqual([40, 80, 100]);
  });

  it('snap() jumps straight to the final frame and resolves', async () => {
    const seen = [];
    const sw = new PixelSwarm(canvas);
    const done = sw.play(t => seen.push(t), 1000);
    tick(30);
    sw.snap();
    await done;
    expect(seen).toEqual([30, 1000]);
  });

  it('finishes at once after two slow frames in a row', async () => {
    const seen = [];
    const done = new PixelSwarm(canvas).play(t => seen.push(t), 5000);
    tick(60);
    tick(60);
    await done;
    expect(seen).toEqual([60, 5000]);
  });
});
