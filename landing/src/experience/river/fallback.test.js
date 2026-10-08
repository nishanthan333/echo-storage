import { describe, it, expect } from 'vitest';
import { prefersStatic, qualityFor, QUALITY } from './fallback.js';

// A window stand-in, the same shape the onboarding tests use
function win({ reduce = false, saveData = false, effectiveType = '4g', canvas = true, phone = false, cores = 8 } = {}) {
  return {
    matchMedia: q => ({ matches: (reduce && q === '(prefers-reduced-motion: reduce)') || (phone && q.includes('max-width: 767px')) }),
    navigator: { connection: { saveData, effectiveType }, hardwareConcurrency: cores },
    document: { createElement: () => ({ getContext: () => (canvas ? {} : null) }) },
  };
}

describe('prefersStatic', () => {
  it('is false on a normal desktop', () => expect(prefersStatic(win())).toBe(false));
  it.each([
    ['reduced motion', { reduce: true }],
    ['Save-Data', { saveData: true }],
    ['2G', { effectiveType: '2g' }],
    ['no canvas', { canvas: false }],
  ])('is true with %s', (_, opts) => expect(prefersStatic(win(opts))).toBe(true));
});

describe('qualityFor', () => {
  it('is full on a desktop with plenty of cores', () => expect(qualityFor(win())).toBe('full'));
  it('is lite on a phone', () => expect(qualityFor(win({ phone: true }))).toBe('lite'));
  it('is lite with 4 cores or fewer', () => expect(qualityFor(win({ cores: 4 }))).toBe('lite'));
});

describe('QUALITY', () => {
  it('halves the scene for lite and drops the fireflies', () => {
    expect(QUALITY.full).toEqual({ records: 48, stars: 900, trees: 70, fireflies: 120, pixelRatio: 2 });
    expect(QUALITY.lite).toEqual({ records: 24, stars: 450, trees: 35, fireflies: 0, pixelRatio: 1.5 });
  });
});
