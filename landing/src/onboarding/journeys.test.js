import { describe, it, expect } from 'vitest';
import { JOURNEYS, OTHER, tailorIndustries, scenePhoto } from './journeys.js';
import { DOMAIN_IDS } from './state.js';
import { industries } from '../content.js';

const lin = c => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrastOnWhite = hex => 1.05 / (luminance(hex) + 0.05);

describe('JOURNEYS data', () => {
  it.each(JOURNEYS.map(j => [j.id, j.accent]))('%s accent keeps 5.3:1 on white (4.5:1 on 92% glass)', (_, accent) => {
    expect(contrastOnWhite(accent)).toBeGreaterThanOrEqual(5.3);
  });
  it('has one journey per domain, in order', () => {
    expect(JOURNEYS.map(j => j.id)).toEqual(DOMAIN_IDS);
  });
  it('every label matches an industry on the landing page', () => {
    const names = industries.map(i => i.name);
    for (const j of JOURNEYS) expect(names).toContain(j.label);
  });
  it.each(JOURNEYS.map(j => [j.id, j]))('%s has complete content', (_, j) => {
    for (const k of ['label', 'short', 'photo', 'thumb', 'photoAlt', 'accent', 'glow', 'hero', 'sub']) expect(j[k], k).toBeTruthy();
    expect(j.icon).toBeTruthy();
    expect(j.risk.title && j.risk.body).toBeTruthy();
    expect(j.records).toHaveLength(3);
    const { company, question, answer, source } = j.ask;
    expect(company && question && answer && source.title && source.meta && source.cited).toBeTruthy();
    expect(j.accent).toMatch(/^#[0-9a-f]{6}$/i);
  });
  it.each(JOURNEYS.map(j => [j.id, j]))('%s has a photo for every scene and record card', (_, j) => {
    expect(j.scenePhotos).toHaveLength(3);
    expect(j.recordPhotos).toHaveLength(j.records.length);
    for (const url of [j.photo, j.thumb, ...j.scenePhotos, ...j.recordPhotos]) expect(url).toMatch(/\.webp/);
  });
  it('never claims a number of years for tea', () => {
    const tea = JOURNEYS.find(j => j.id === 'tea');
    expect(tea.hero).not.toMatch(/\d+\s+years/);
  });
  it('Other has no journey content', () => {
    expect(OTHER).toEqual({ id: 'other', label: 'Other' });
  });
});

describe('tailorIndustries', () => {
  const list = [
    { name: 'A', featured: true },
    { name: 'B' },
    { name: 'C', wide: true },
  ];
  it('moves the chosen industry first and features it', () => {
    expect(tailorIndustries(list, 'C')).toEqual([
      { name: 'C', featured: true, wide: false },
      { name: 'A', featured: false },
      { name: 'B' },
    ]);
  });
  it('leaves the list alone for Other or an unknown label', () => {
    expect(tailorIndustries(list, null)).toBe(list);
    expect(tailorIndustries(list, 'Z')).toBe(list);
  });
  it('does not change the original list', () => {
    const copy = structuredClone(list);
    tailorIndustries(list, 'B');
    expect(list).toEqual(copy);
  });
});

describe('scenePhoto', () => {
  const j = { photo: 'main', scenePhotos: ['s3', 's4', 's5'] };
  it('uses the main photo for scenes 1 and 2, then each scene its own backdrop', () => {
    expect([0, 1, 2, 3, 4].map(n => scenePhoto(j, n))).toEqual(['main', 'main', 's3', 's4', 's5']);
  });
});
