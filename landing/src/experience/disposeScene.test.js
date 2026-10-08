import { describe, it, expect } from 'vitest';
import { disposeScene } from './disposeScene.js';

// Stand-ins for three.js objects: anything with dispose() records the call
const disposable = () => ({ disposed: 0, dispose() { this.disposed++; } });
const scene = children => ({ traverse(fn) { fn(this); children.forEach(c => fn(c)); } });

describe('disposeScene', () => {
  it('disposes every geometry, material and texture in the scene', () => {
    const geo = disposable(), mat = disposable(), map = { ...disposable(), isTexture: true };
    mat.map = map;
    disposeScene(scene([{ geometry: geo, material: mat }]));
    expect([geo.disposed, mat.disposed, map.disposed]).toEqual([1, 1, 1]);
  });
  it('handles meshes with several materials', () => {
    const a = disposable(), b = disposable();
    disposeScene(scene([{ geometry: disposable(), material: [a, b] }]));
    expect([a.disposed, b.disposed]).toEqual([1, 1]);
  });
  it('disposes shared geometry and materials only once', () => {
    const geo = disposable(), mat = disposable();
    disposeScene(scene([{ geometry: geo, material: mat }, { geometry: geo, material: mat }]));
    expect([geo.disposed, mat.disposed]).toEqual([1, 1]);
  });
  it('skips objects with nothing to dispose', () => {
    expect(() => disposeScene(scene([{}, { geometry: null, material: undefined }]))).not.toThrow();
  });
});
