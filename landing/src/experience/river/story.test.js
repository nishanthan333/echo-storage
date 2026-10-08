import { describe, it, expect } from 'vitest';
import {
  STEPS, STOPS, STOP_COUNT, ANSWER, stopAt, stepAt, firstStopOf, kickerFor, progressFrom, cameraAt, zoomFor,
  CAMERA_STOPS, riverAt, makeRecords, keyAt, recordAt, effectsAt,
} from './story.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('route', () => {
  it('has six steps and 13 stops, with two or three stops per step', () => {
    expect(STEPS).toEqual(['Create', 'Add', 'Catalogue', 'Index', 'Ask', 'Insight']);
    expect(STOPS).toHaveLength(13);
    expect(STOP_COUNT).toBe(13);
    STEPS.forEach((_, s) => {
      const n = STOPS.filter(x => x.step === s).length;
      expect(n >= 2 && n <= 3).toBe(true);
    });
    for (const s of STOPS) expect(s.heading && s.body).toBeTruthy();
  });
  it('visits the steps in order', () => {
    const steps = STOPS.map(s => s.step);
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
  });
  it('keeps the exact question and answer-source copy', () => {
    expect(STOPS[9].body).toBe('“When did we first export to Russia?”');
    expect(ANSWER.source).toBe('Estate ledger, 1958 · page 42 — “120 chests BOP, shipped for Moscow”');
  });
  it.each([[-1, 0, 0], [0, 0, 0], [1.5, 1, 0], [2, 2, 1], [4.9, 4, 1], [5, 5, 2], [7, 7, 3], [9, 9, 4], [11, 11, 5], [12.9, 12, 5], [13, 12, 5], [20, 12, 5]])(
    'p=%s is stop %s in step %s', (p, k, s) => {
      expect(stopAt(p)).toBe(k);
      expect(stepAt(p)).toBe(s);
    });
  it('finds the first stop of every step', () => {
    expect(STEPS.map((_, s) => firstStopOf(s))).toEqual([0, 2, 5, 7, 9, 11]);
  });
  it('writes the caption kicker', () => {
    expect(kickerFor(0)).toBe('1 · Create · 1 of 2');
    expect(kickerFor(3)).toBe('2 · Add · 2 of 3');
    expect(kickerFor(12)).toBe('6 · Insight · 2 of 2');
  });
});

describe('progressFrom', () => {
  it('is 0 at the top, 6.5 halfway and 13 at the end', () => {
    expect(progressFrom({ top: 0, height: 14000 }, 1000)).toBe(0);
    expect(progressFrom({ top: -6500, height: 14000 }, 1000)).toBe(6.5);
    expect(progressFrom({ top: -13000, height: 14000 }, 1000)).toBe(13);
  });
  it('clamps before and after the story', () => {
    expect(progressFrom({ top: 500, height: 14000 }, 1000)).toBe(0);
    expect(progressFrom({ top: -99999, height: 14000 }, 1000)).toBe(13);
  });
  it('stays finite when the story is no taller than the viewport', () => {
    expect(Number.isFinite(progressFrom({ top: -10, height: 800 }, 1000))).toBe(true);
    expect(Number.isFinite(progressFrom({ top: 0, height: 1000 }, 1000))).toBe(true);
  });
});

describe('camera', () => {
  it('has one stop per caption plus a resting stop', () => {
    expect(CAMERA_STOPS).toHaveLength(14);
  });
  it('holds at a stop early in it', () => {
    const c = cameraAt(5.2, 16 / 9);
    CAMERA_STOPS[5].pos.forEach((v, i) => expect(c.pos[i]).toBeCloseTo(v));
    CAMERA_STOPS[5].look.forEach((v, i) => expect(c.look[i]).toBeCloseTo(v));
  });
  it('reaches the resting stop at the end', () => {
    const c = cameraAt(13, 16 / 9);
    CAMERA_STOPS[13].pos.forEach((v, i) => expect(c.pos[i]).toBeCloseTo(v));
  });
  it('pulls back, never in, on a portrait screen', () => {
    const wide = cameraAt(3.1, 16 / 9), tall = cameraAt(3.1, 0.5);
    expect(tall.look).toEqual(wide.look);
    expect(dist(tall.pos, tall.look)).toBeGreaterThan(dist(wide.pos, wide.look));
  });
  it('zoomFor is 1 on wide screens and grows as the screen narrows', () => {
    expect(zoomFor(16 / 9)).toBe(1);
    expect(zoomFor(1.6)).toBe(1);
    expect(zoomFor(0.5)).toBeCloseTo(3.2);
  });
  it('keeps every look-at point less than halfway into the scaled fog on a phone, at all 14 stops', () => {
    const a = 390 / 844, z = zoomFor(a);
    for (let k = 0; k < 14; k++) {
      const c = cameraAt(k === 13 ? 13 : k + 0.2, a);
      expect(dist(c.pos, c.look)).toBeLessThan(30 * z + (90 - 30) * z * 0.5);
    }
  });
});

describe('riverAt', () => {
  it('runs flat from the office to x = 0, then rises into the cloud', () => {
    expect(riverAt(0)).toEqual([-70, 0.05, 4.5]);
    riverAt(0.8).forEach((v, i) => expect(v).toBeCloseTo([0, 0.05, 4.5][i]));
    riverAt(1).forEach((v, i) => expect(v).toBeCloseTo([8, 11.5, 2][i]));
  });
});

describe('records', () => {
  const records = makeRecords(48);

  it('are the same every time (seeded)', () => {
    expect(makeRecords(48)).toEqual(records);
  });
  it('include matches at both quality levels', () => {
    expect(records.some(r => r.match)).toBe(true);
    expect(makeRecords(24).some(r => r.match)).toBe(true);
  });
  it('have a finite resting place at every stop boundary', () => {
    for (const r of records) for (let k = 0; k <= 13; k++) expect(keyAt(r, k).every(Number.isFinite)).toBe(true);
  });
  it('are a pure function of p, so scrolling back rewinds exactly', () => {
    const r = records[5];
    const before = recordAt(r, 6.3);
    recordAt(r, 11.1);
    recordAt(r, 0.4);
    expect(recordAt(r, 6.3)).toEqual(before);
  });
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])('do not jump at the stop boundary p=%s', p => {
    for (const r of records) expect(dist(recordAt(r, p - 1e-6).pos, recordAt(r, p).pos)).toBeLessThan(0.05);
  });
  it('sit in their cluster while the question is asked', () => {
    for (const r of records) expect(recordAt(r, 9).pos).toEqual(r.star);
  });
  it('send only the matches to the ledger, which then shrink away', () => {
    for (const r of records) expect(recordAt(r, 12.5).pos).toEqual(r.match ? r.end : r.star);
    for (const r of records.filter(x => x.match)) expect(recordAt(r, 12.2).scale).toBeLessThan(0.01);
  });
  it('grow from nothing in the office', () => {
    expect(recordAt(records[0], 0).scale).toBeLessThan(0.01);
    expect(recordAt(records[0], 1).scale).toBe(1);
  });
  it('glow after the scanner, and brighter when matched', () => {
    const r = records.find(x => x.match);
    expect(recordAt(r, 0.5).glow).toBe(0);
    expect(recordAt(r, 4).glow).toBeGreaterThan(0);
    expect(recordAt(r, 10.8).glow).toBeGreaterThan(recordAt(r, 9).glow);
  });
  it('ramps its glow smoothly across the gate', () => {
    for (let p = 3; p < 4 - 1e-9; p += 0.01) {
      const a = recordAt(records[0], p).glow, b = recordAt(records[0], p + 0.01).glow;
      expect(Math.abs(b - a)).toBeLessThan(0.2);
    }
  });
  it('carry their tag chips only around the mill', () => {
    const r = records[0];
    expect(recordAt(r, 4).tags).toBe(0);
    expect(recordAt(r, 6).tags).toBe(3);
    expect(recordAt(r, 9).tags).toBe(0);
  });
});

describe('effectsAt', () => {
  it('times the vault, question, links, beam, answer and ledger', () => {
    expect(effectsAt(4).vault).toBe(0);
    expect(effectsAt(4.5).vault).toBe(1);
    expect(effectsAt(9).question).toBe(0);
    expect(effectsAt(9.5).question).toBe(1);
    expect(effectsAt(11.5).question).toBe(0);
    expect(effectsAt(11.6).question).toBe(0);
    expect(effectsAt(11.6).links).toBe(0);
    expect(effectsAt(9).links).toBe(0);
    expect(effectsAt(10.7).links).toBeCloseTo(0.8);
    expect(effectsAt(11.8).beam).toBe(1);
    expect(effectsAt(11.3).answer).toBe(0);
    expect(effectsAt(11.7).answer).toBe(1);
    expect(effectsAt(12.5).page).toBe(1);
  });
});
