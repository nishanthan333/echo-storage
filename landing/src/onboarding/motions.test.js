import { describe, it, expect } from 'vitest';
import { DECAY, decayAt, scenePhoto, shuffled } from './motions.js';

describe('decayAt', () => {
  it('is null before a pixel starts to decay', () => {
    expect(decayAt(500, 499)).toBe(null);
  });
  it('turns grey first, without falling', () => {
    expect(decayAt(500, 500 + DECAY.grey / 2)).toEqual({ grey: 0.5, fall: 0 });
  });
  it('then falls once fully grey', () => {
    expect(decayAt(500, 500 + DECAY.grey + DECAY.fall / 2)).toEqual({ grey: 1, fall: 0.5 });
  });
  it('has fully fallen by the end', () => {
    expect(decayAt(500, 500 + DECAY.grey + DECAY.fall + 1)).toEqual({ grey: 1, fall: 1 });
  });
  it('never starts for pixels out of reach', () => {
    expect(decayAt(Infinity, DECAY.total)).toBe(null);
  });
  it('lets the last pixels to start finish within the scene', () => {
    expect(DECAY.total).toBeGreaterThanOrEqual(DECAY.spread + DECAY.jitter + DECAY.grey + DECAY.fall);
  });
});

describe('scenePhoto', () => {
  const j = { photo: 'main', scenePhotos: ['s3', 's4', 's5'] };
  it('uses the main photo for scenes 1 and 2, then each scene its own backdrop', () => {
    expect([0, 1, 2, 3, 4].map(n => scenePhoto(j, n))).toEqual(['main', 'main', 's3', 's4', 's5']);
  });
});

describe('shuffled', () => {
  it('returns every index exactly once', () => {
    expect(shuffled(50).sort((a, b) => a - b)).toEqual(Array.from({ length: 50 }, (_, i) => i));
  });
});
