import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { buildLandmarks, makeLabel, KINDS } from './landmarks.js';
import { disposeScene } from '../disposeScene.js';

describe('buildLandmarks', () => {
  const marks = buildLandmarks();
  const find = name => marks.find(m => m.name === name);

  it('builds the six landmarks in route order', () => {
    expect(marks.map(m => m.name)).toEqual(['office', 'dock', 'mill', 'cloud', 'kiosk', 'pavilion']);
    for (const m of marks) expect(m.group.name).toBe(m.name);
  });
  it('gives every landmark real 3D objects', () => {
    for (const m of marks) {
      let meshes = 0;
      m.group.traverse(o => { if (o.isMesh) meshes++; });
      expect(meshes).toBeGreaterThanOrEqual(8);
    }
  });
  it('poses and ticks across the whole route without throwing', () => {
    expect(() => {
      for (let p = 0; p <= 13; p += 0.25) for (const m of marks) { m.pose?.(p); m.tick?.(p * 2); }
    }).not.toThrow();
  });
  it('lights the vault ring at the safe-copy stop', () => {
    const dock = find('dock'), ring = dock.group.getObjectByName('vault-ring');
    dock.pose(3.5);
    const before = ring.material.emissiveIntensity;
    dock.pose(4.6);
    expect(ring.material.emissiveIntensity).toBeGreaterThan(before);
  });
  it('turns the mill wheel over time', () => {
    const mill = find('mill'), wheel = mill.group.getObjectByName('mill-wheel');
    mill.tick(0);
    const at0 = wheel.rotation.z;
    mill.tick(2);
    expect(wheel.rotation.z).not.toBe(at0);
  });
  it('puts the ledger page on the lectern', () => {
    expect(find('pavilion').group.getObjectByName('ledger-page')).toBeTruthy();
  });
  it('skips canvas labels when there is no document', () => {
    expect(makeLabel('Records office')).toBeNull();
    let sprites = 0;
    for (const m of marks) m.group.traverse(o => { if (o.isSprite) sprites++; });
    expect(sprites).toBe(0);
  });
  it('shares the record colours', () => {
    expect(KINDS).toEqual([0xffffff, 0xf59e0b, 0x22c55e]);
  });
  it('can be freed', () => {
    const scene = new THREE.Scene();
    for (const m of marks) scene.add(m.group);
    expect(() => disposeScene(scene)).not.toThrow();
  });
});
