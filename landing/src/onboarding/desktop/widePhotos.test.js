import { describe, it, expect } from 'vitest';
import { WIDE_PHOTOS, widePhoto } from './widePhotos.js';
import { DOMAIN_IDS } from '../state.js';

describe('WIDE_PHOTOS', () => {
  it('has four landscape originals for every industry', () => {
    expect(Object.keys(WIDE_PHOTOS)).toEqual(DOMAIN_IDS);
    for (const id of DOMAIN_IDS) {
      expect(WIDE_PHOTOS[id]).toHaveLength(4);
      for (const url of WIDE_PHOTOS[id]) expect(url).toMatch(/\.jpg/);
    }
  });
  it('uses the main photo for scenes 1–2, then one photo per later scene', () => {
    const [main, s3, s4, s5] = WIDE_PHOTOS.tea;
    expect([0, 1, 2, 3, 4].map(n => widePhoto('tea', n))).toEqual([main, main, s3, s4, s5]);
  });
});
