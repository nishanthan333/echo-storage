import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import StaticStory from './StaticStory.jsx';
import { STEPS, STOPS, ANSWER } from './story.js';

describe('StaticStory', () => {
  const html = renderToString(<StaticStory />);
  const inOrder = at => at.every(i => i >= 0) && at.every((v, i) => i === 0 || v > at[i - 1]);

  it('shows the six steps as h2, in order', () => {
    expect(inOrder(STEPS.map((name, s) => html.indexOf(`<h2>${s + 1} · ${name}</h2>`)))).toBe(true);
    expect(html.match(/<h2>/g)).toHaveLength(6);
  });
  it('lists all 13 stops as h3 under their steps, in order', () => {
    expect(inOrder(STOPS.map(s => html.indexOf(`<h3>${s.heading}</h3>`)))).toBe(true);
    expect(html.match(/<h3>/g)).toHaveLength(13);
  });
  it('has one decorative illustration per step', () => {
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)).toHaveLength(6);
  });
  it('labels the answer as an example', () => {
    expect(html).toContain('Example answer');
    expect(html).toContain('120 chests');
    expect(ANSWER.source).toContain('page 42');
  });
});
