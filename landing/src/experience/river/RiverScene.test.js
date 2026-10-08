import { describe, it, expect } from 'vitest';
import { buildWorld, createRiverScene } from './RiverScene.js';
import { recordAt } from './story.js';
import { disposeScene } from '../disposeScene.js';

describe('buildWorld', () => {
  it('has 48 records at full quality and 24 at lite', () => {
    expect(buildWorld('full').records).toHaveLength(48);
    expect(buildWorld('lite').records).toHaveLength(24);
  });
  it('drops the fireflies at lite quality', () => {
    expect(buildWorld('full').fireflies).not.toBeNull();
    expect(buildWorld('lite').fireflies).toBeNull();
  });
  it('places the six landmarks in the scene', () => {
    const { scene } = buildWorld('lite');
    for (const name of ['office', 'dock', 'mill', 'cloud', 'kiosk', 'pavilion']) expect(scene.getObjectByName(name)).toBeTruthy();
  });
  it.each([0.5, 3.4, 6.1, 9, 12.6])('poses each record where story.js says at p=%s', p => {
    const world = buildWorld('lite');
    world.pose(p);
    for (const { mesh, tags, data } of world.records) {
      const want = recordAt(data, p);
      mesh.position.toArray().forEach((v, i) => expect(v).toBeCloseTo(want.pos[i]));
      expect(mesh.scale.x).toBeCloseTo(want.scale);
      expect(mesh.material.emissiveIntensity).toBeCloseTo(want.glow);
      expect(tags.filter(t => t.visible)).toHaveLength(want.tags);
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
