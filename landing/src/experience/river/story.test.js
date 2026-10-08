import { describe, it, expect } from 'vitest';
import {
  STAGES, ANSWER, stageAt, progressFrom, cameraAt, zoomFor, CAMERA_STOPS, riverAt,
  makeRecords, recordAt, effectsAt, PERSON_HEAD,
} from './story.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('copy', () => {
  it('has six stages, each with a chip, heading and body', () => {
    expect(STAGES).toHaveLength(6);
    for (const s of STAGES) expect(s.chip && s.heading && s.body).toBeTruthy();
  });
  it('has an example answer with its source', () => {
    expect(ANSWER.text).toContain('1958');
    expect(ANSWER.source).toContain('Estate ledger');
  });
  it('uses typographic quotes in Ask stage and Answer source', () => {
    expect(STAGES[4].body).toBe('“When did we first export to Russia?” The records that matter light up.');
    expect(ANSWER.source).toBe('Estate ledger, 1958 · page 42 — “120 chests BOP, shipped for Moscow”');
  });
});

describe('stageAt', () => {
  it.each([[-1, 0], [0, 0], [0.99, 0], [1, 1], [4.5, 4], [5.5, 5], [6, 5], [9, 5]])('p=%s is stage %s', (p, k) => {
    expect(stageAt(p)).toBe(k);
  });
});

describe('progressFrom', () => {
  it('is 0 at the top, 3 halfway and 6 at the end', () => {
    expect(progressFrom({ top: 0, height: 7000 }, 1000)).toBe(0);
    expect(progressFrom({ top: -3000, height: 7000 }, 1000)).toBe(3);
    expect(progressFrom({ top: -6000, height: 7000 }, 1000)).toBe(6);
  });
  it('clamps before and after the story', () => {
    expect(progressFrom({ top: 500, height: 7000 }, 1000)).toBe(0);
    expect(progressFrom({ top: -9999, height: 7000 }, 1000)).toBe(6);
  });
  it('stays finite when the story is no taller than the viewport', () => {
    expect(Number.isFinite(progressFrom({ top: -10, height: 800 }, 1000))).toBe(true);
    expect(Number.isFinite(progressFrom({ top: 0, height: 1000 }, 1000))).toBe(true);
  });
});

describe('cameraAt', () => {
  it('holds at a stage stop early in the stage', () => {
    const c = cameraAt(2.2, 16 / 9);
    CAMERA_STOPS[2].pos.forEach((v, i) => expect(c.pos[i]).toBeCloseTo(v));
    CAMERA_STOPS[2].look.forEach((v, i) => expect(c.look[i]).toBeCloseTo(v));
  });
  it('reaches the last stop at the end', () => {
    const end = cameraAt(6, 16 / 9);
    CAMERA_STOPS[6].pos.forEach((v, i) => expect(end.pos[i]).toBeCloseTo(v));
  });
  it('pulls back, never in, on a portrait screen', () => {
    const wide = cameraAt(3.1, 16 / 9), tall = cameraAt(3.1, 0.5);
    expect(tall.look).toEqual(wide.look);
    expect(dist(tall.pos, tall.look)).toBeGreaterThan(dist(wide.pos, wide.look));
  });
});

describe('zoomFor', () => {
  it('is 1 on wide screens and grows as the screen narrows', () => {
    expect(zoomFor(16 / 9)).toBe(1);
    expect(zoomFor(1.6)).toBe(1);
    expect(zoomFor(0.5)).toBeCloseTo(3.2);
  });
  it('keeps every look-at point less than halfway into the scaled fog on a phone', () => {
    const a = 390 / 844, z = zoomFor(a);
    for (const p of [0.2, 1.2, 2.2, 3.2, 4.2, 5.2, 6]) {
      const c = cameraAt(p, a);
      expect(dist(c.pos, c.look)).toBeLessThan(30 * z + (90 - 30) * z * 0.5);
    }
  });
});

describe('riverAt', () => {
  it('starts by the building, is flat at the bend and ends in the cloud', () => {
    expect(riverAt(0)).toEqual([-26, 0.05, 2]);
    riverAt(0.55).forEach((v, i) => expect(v).toBeCloseTo([-4, 0.05, 0][i]));
    expect(riverAt(1)[1]).toBeGreaterThan(8);
  });
});

describe('records', () => {
  const records = makeRecords(72);

  it('are the same every time (seeded)', () => {
    expect(makeRecords(72)).toEqual(records);
  });
  it('include matches at both quality levels', () => {
    expect(records.some(r => r.match)).toBe(true);
    expect(makeRecords(36).some(r => r.match)).toBe(true);
  });
  it('are a pure function of p, so scrolling back rewinds exactly', () => {
    const r = records[5];
    const before = recordAt(r, 2.3);
    recordAt(r, 5.1);
    recordAt(r, 0.4);
    expect(recordAt(r, 2.3)).toEqual(before);
  });
  it.each([1, 3, 4, 5])('do not jump at the stage boundary p=%s', p => {
    for (const r of records) expect(dist(recordAt(r, p - 1e-6).pos, recordAt(r, p).pos)).toBeLessThan(0.05);
  });
  it('sit in their cluster at the end of Index', () => {
    for (const r of records) expect(recordAt(r, 4).pos).toEqual(r.star);
  });
  it('only matches leave the cluster for the person in Insight', () => {
    for (const r of records) {
      const moved = dist(recordAt(r, 5.8).pos, r.star) > 0.01;
      expect(moved).toBe(r.match);
    }
    const lead = records.find(r => r.match);
    expect(dist(recordAt(lead, 6).pos, PERSON_HEAD)).toBeLessThan(dist(lead.star, PERSON_HEAD));
  });
  it('glow after the scanner and glow brighter when matched', () => {
    const r = records.find(x => x.match);
    expect(recordAt(r, 0.5).glow).toBe(0);
    expect(recordAt(r, 2.9).glow).toBeGreaterThan(0);
    expect(recordAt(r, 5).glow).toBeGreaterThan(recordAt(r, 4).glow);
  });
});

describe('effectsAt', () => {
  it('shows links in Ask, the beam in Insight and the answer near the end', () => {
    expect(effectsAt(4)).toEqual({ links: 0, beam: 0, answer: 0 });
    expect(effectsAt(4.8).links).toBeCloseTo(0.8);
    expect(effectsAt(5.7).beam).toBe(1);
    expect(effectsAt(5.4).answer).toBe(0);
    expect(effectsAt(6).answer).toBe(1);
  });
});
