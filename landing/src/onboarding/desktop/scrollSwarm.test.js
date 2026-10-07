import { describe, it, expect } from 'vitest';
import {
  HOLD, segmentAt, sceneAt, restingLayout, shownScene, typedChars, desktopBudget,
  fromPoints, scatterLayout, decayLayout, ontoGroups, answerLayout, iconLayout, drawAt,
} from './scrollSwarm.js';

// A seeded random so layout tests are repeatable
function seeded(seed = 1) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const pts = n => Array.from({ length: n }, (_, i) => ({ x: i, y: i * 2, color: `rgb(${i},${i},${i})` }));

describe('segmentAt', () => {
  it('scenes 1 and 2 each move along one segment', () => {
    expect(segmentAt(0)).toEqual({ seg: 0, t: 0 });
    expect(segmentAt(1 + (1 - HOLD) / 2)).toEqual({ seg: 1, t: 0.5 });
  });
  it('holds still for the last quarter of each scene', () => {
    expect(segmentAt(0.8)).toEqual({ seg: 0, t: 1 });
    expect(segmentAt(0.99)).toEqual({ seg: 0, t: 1 });
  });
  it('scenes 3–5 move along two segments each', () => {
    expect(segmentAt(2 + (1 - HOLD) * 0.25)).toEqual({ seg: 2, t: 0.5 });
    expect(segmentAt(2 + (1 - HOLD) * 0.75)).toEqual({ seg: 3, t: 0.5 });
    expect(segmentAt(3.1).seg).toBe(4);
    expect(segmentAt(4.6).seg).toBe(7);
  });
  it('clamps anything outside 0–5', () => {
    expect(segmentAt(-3)).toEqual({ seg: 0, t: 0 });
    expect(segmentAt(9)).toEqual({ seg: 7, t: 1 });
    expect(segmentAt(5)).toEqual({ seg: 7, t: 1 });
  });
});

describe('sceneAt', () => {
  it('maps progress to scenes 0–4', () => {
    expect([0, 0.9, 1, 2.5, 4.99, 5, 7].map(sceneAt)).toEqual([0, 0, 1, 2, 4, 4, 4]);
  });
});

describe('restingLayout', () => {
  it('names the layout the scroll is resting on', () => {
    expect(restingLayout(0.9)).toBe(1);   // main photo, during scene 1's hold
    expect(restingLayout(1.9)).toBe(2);   // decayed
    expect(restingLayout(2.9)).toBe(4);   // record cards
    expect(restingLayout(4.9)).toBe(8);   // icon
  });
  it('is null while pixels are moving', () => {
    expect(restingLayout(0.4)).toBe(null);
  });
});

describe('typedChars', () => {
  it('types the question during the start of scene 4', () => {
    expect(typedChars(2.9, 40)).toBe(0);
    expect(typedChars(3.2, 40)).toBe(20);
    expect(typedChars(3.5, 40)).toBe(40);
    expect(typedChars(4.5, 40)).toBe(40);
  });
});

describe('desktopBudget', () => {
  it('is 20000 on capable machines and 10000 on weak ones', () => {
    expect(desktopBudget({ hardwareConcurrency: 8, deviceMemory: 8 })).toBe(20000);
    expect(desktopBudget({})).toBe(20000);
    expect(desktopBudget({ hardwareConcurrency: 4 })).toBe(10000);
    expect(desktopBudget({ deviceMemory: 2 })).toBe(10000);
  });
});

describe('layouts', () => {
  it('fromPoints copies positions and colours', () => {
    const l = fromPoints(pts(3), 8);
    expect([...l.x]).toEqual([0, 1, 2]);
    expect([...l.y]).toEqual([0, 2, 4]);
    expect(l.c).toEqual(['rgb(0,0,0)', 'rgb(1,1,1)', 'rgb(2,2,2)']);
    expect(l.size).toBe(8);
  });
  it('scatterLayout keeps every particle inside its rect', () => {
    const l = scatterLayout({ x: 10, y: -60, width: 100, height: 60 }, 50, 8, seeded());
    expect(l.x.length).toBe(50);
    for (let i = 0; i < 50; i++) {
      expect(l.x[i]).toBeGreaterThanOrEqual(10);
      expect(l.x[i]).toBeLessThan(110);
      expect(l.y[i]).toBeGreaterThanOrEqual(-60);
      expect(l.y[i]).toBeLessThan(0);
    }
  });
  it('decayLayout turns everything grey and drops about a third below the stage', () => {
    const photo = fromPoints(Array.from({ length: 900 }, (_, i) => ({ x: i % 30, y: Math.floor(i / 30), color: 'rgb(255,0,0)' })), 8);
    const l = decayLayout(photo, 100, seeded(7));
    expect(new Set(l.c)).toEqual(new Set(['rgb(77,77,77)']));
    const fallen = [...l.y].filter(y => y >= 100).length;
    expect(fallen).toBeGreaterThan(900 * 0.25);
    expect(fallen).toBeLessThan(900 * 0.42);
  });
  it('ontoGroups spreads particles across groups in turn', () => {
    const a = [{ x: 1, y: 1, color: 'a' }], b = [{ x: 2, y: 2, color: 'b' }], c = [{ x: 3, y: 3, color: 'c' }];
    const fallback = fromPoints([{ x: 0, y: 0, color: 'f' }], 3);
    const l = ontoGroups([a, b, c], 6, 3, fallback);
    expect(l.c).toEqual(['a', 'b', 'c', 'a', 'b', 'c']);
  });
  it('ontoGroups skips empty groups', () => {
    const a = [{ x: 1, y: 1, color: 'a' }], c = [{ x: 3, y: 3, color: 'c' }];
    const fallback = fromPoints([{ x: 0, y: 0, color: 'f' }], 3);
    const l = ontoGroups([a, [], c], 4, 3, fallback);
    expect(l.c).toEqual(['a', 'c', 'a', 'c']);
  });
  it('ontoGroups with no usable groups returns a copy of fallback', () => {
    const fallback = fromPoints([{ x: 10, y: 20, color: 'fb' }], 5);
    const l = ontoGroups([], 2, 3, fallback);
    expect([...l.x]).toEqual([10, 10]);
    expect([...l.y]).toEqual([20, 20]);
    expect(l.c).toEqual(['fb', 'fb']);
    expect(l.x).not.toBe(fallback.x);
    expect(l.y).not.toBe(fallback.y);
    expect(l.c).not.toBe(fallback.c);
  });
  it('answerLayout keeps particles inside the card, top of the photo first', () => {
    const photo = fromPoints([{ x: 0, y: 0, color: 'x' }, { x: 0, y: 90, color: 'y' }], 8);
    const l = answerLayout(photo, { x: 500, y: 100, width: 200, height: 100 }, 100, 2, seeded());
    expect(l.y[0]).toBeLessThan(l.y[1]);
    for (let i = 0; i < 2; i++) {
      expect(l.x[i]).toBeGreaterThanOrEqual(500);
      expect(l.x[i]).toBeLessThan(700);
      expect(l.y[i]).toBeGreaterThanOrEqual(100);
      expect(l.y[i]).toBeLessThan(200);
    }
    expect(l.c).toEqual(['x', 'y']);
  });
  it('iconLayout uses the icon shape and the photo colours', () => {
    const photo = fromPoints(pts(4), 8);
    const l = iconLayout([{ x: 50, y: 60 }, { x: 51, y: 61 }], photo, 3);
    expect([...l.x]).toEqual([50, 51, 50, 51]);
    expect(l.c).toEqual(photo.c);
  });
  it('iconLayout falls back to the photo when the icon has no points', () => {
    const photo = fromPoints(pts(2), 8);
    expect([...iconLayout([], photo, 3).x]).toEqual([...photo.x]);
  });
});

describe('drawAt', () => {
  it('draws every particle once per frame', () => {
    let rects = 0;
    const ctx = { clearRect() {}, fillRect() { rects++; }, fillStyle: '' };
    const layouts = Array.from({ length: 9 }, () => fromPoints(pts(5), 4));
    drawAt(ctx, layouts, 2.3, 100, 100);
    expect(rects).toBe(5);
  });
});

describe('shownScene', () => {
  it('follows the scene whose layout the pixels rest on', () => {
    const want = [[0.9, 0], [1.0, 0], [2.0, 1], [2.9, 2], [3.0, 2], [3.005, 2], [3.02, 3], [3.5, 3], [4.0, 3], [4.02, 4], [5, 4]];
    want.forEach(([p, s]) => expect([p, shownScene(p)]).toEqual([p, s]));
  });
});
