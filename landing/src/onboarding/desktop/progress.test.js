import { describe, it, expect } from 'vitest';
import { sceneAt } from './progress.js';

describe('sceneAt', () => {
  it('maps progress to scenes 0–4', () => {
    expect([0, 0.9, 1, 2.5, 4.99, 5, 7].map(sceneAt)).toEqual([0, 0, 1, 2, 4, 4, 4]);
  });
});
