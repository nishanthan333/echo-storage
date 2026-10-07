import { describe, it, expect } from 'vitest';
import { DECAY, decayAt } from './motions.js';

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
