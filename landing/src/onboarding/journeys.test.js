import { describe, it, expect } from 'vitest';
import { JOURNEYS, OTHER, tailorIndustries } from './journeys.js';
import { DOMAIN_IDS } from './state.js';
import { industries } from '../content.js';

describe('JOURNEYS data', () => {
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
