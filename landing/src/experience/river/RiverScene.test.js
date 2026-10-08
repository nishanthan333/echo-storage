import { describe, it, expect } from 'vitest';
import { buildWorld, createRiverScene } from './RiverScene.js';
import { recordAt } from './story.js';
import { disposeScene } from '../disposeScene.js';

describe('buildWorld', () => {
  it('has 72 records at full quality and 36 at lite', () => {
    expect(buildWorld('full').records).toHaveLength(72);
    expect(buildWorld('lite').records).toHaveLength(36);
  });
  it('drops the fireflies at lite quality', () => {
    expect(buildWorld('full').fireflies).not.toBeNull();
    expect(buildWorld('lite').fireflies).toBeNull();
  });
  it('poses each record where story.js says', () => {
    const world = buildWorld('lite');
    world.pose(4.5);
    for (const { mesh, data } of world.records) {
      const want = recordAt(data, 4.5);
      mesh.position.toArray().forEach((v, i) => expect(v).toBeCloseTo(want.pos[i]));
      expect(mesh.material.emissiveIntensity).toBeCloseTo(want.glow);
    }
  });
  it('keeps the ambient motion going without throwing', () => {
    const world = buildWorld('full');
    expect(() => { world.tick(0); world.tick(12.5); }).not.toThrow();
  });
  it('can be freed', () => {
    expect(() => disposeScene(buildWorld('lite').scene)).not.toThrow();
  });
});

describe('createRiverScene', () => {
  it('throws when the browser has no WebGL, so the page can fall back', () => {
    const canvas = { getContext: () => null, addEventListener() {}, removeEventListener() {}, style: {} };
    expect(() => createRiverScene(canvas, 'lite')).toThrow();
  });
});
