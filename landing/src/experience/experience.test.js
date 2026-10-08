import { describe, it, expect } from 'vitest';
import { FLOORS } from './ArchiveBuilding3D.jsx';
import { BUILDING_OPTIONS } from './models/BuildingMeshGenerators.js';

describe('Experience Skyscraper Floors & Telemetry', () => {
  it('defines 5 vertical floors leading to the clouds', () => {
    expect(FLOORS.length).toBe(5);
  });

  it('ensures floors ascend monotonically along the Y axis', () => {
    for (let i = 1; i < FLOORS.length; i++) {
      expect(FLOORS[i].y).toBeGreaterThan(FLOORS[i - 1].y);
    }
  });

  it('ensures each floor has complete room details and telemetry', () => {
    FLOORS.forEach((floor, idx) => {
      expect(floor.floorNumber).toBe(idx + 1);
      expect(floor.id).toBeTruthy();
      expect(floor.name).toBeTruthy();
      expect(floor.role).toBeTruthy();
      expect(floor.altitude).toBeTruthy();
      expect(floor.cameraPos.length).toBe(3);
      expect(floor.lookAt.length).toBe(3);
      expect(Object.keys(floor.telemetry).length).toBeGreaterThanOrEqual(3);
      expect(floor.actionLabel).toBeTruthy();
    });
  });

  it('culminates at the Cloud Pinnacle', () => {
    const pinnacle = FLOORS[FLOORS.length - 1];
    expect(pinnacle.id).toBe('cloud-pinnacle');
    expect(pinnacle.altitude).toContain('Stratosphere');
  });
});

describe('Building Models Comparison Options', () => {
  it('offers 5 distinct 3D architectural building models', () => {
    expect(BUILDING_OPTIONS.length).toBe(5);
  });

  it('ensures each model has complete descriptive metadata and strengths', () => {
    const ids = new Set();
    BUILDING_OPTIONS.forEach((m) => {
      expect(m.id).toBeTruthy();
      expect(ids.has(m.id)).toBe(false);
      ids.add(m.id);
      expect(m.name).toBeTruthy();
      expect(m.tagline).toBeTruthy();
      expect(m.philosophy).toBeTruthy();
      expect(m.strengths.length).toBeGreaterThanOrEqual(3);
      expect(m.materials).toBeTruthy();
      expect(m.cloudStyle).toBeTruthy();
    });
  });

  it('includes Ziggurat, Hex Hive, Diamond Monolith, Levitating Rings, and DNA Helix', () => {
    const modelIds = BUILDING_OPTIONS.map((m) => m.id);
    expect(modelIds).toContain('ziggurat');
    expect(modelIds).toContain('hex-hive');
    expect(modelIds).toContain('crystal-monolith');
    expect(modelIds).toContain('floating-citadel');
    expect(modelIds).toContain('dna-helix');
  });
});
