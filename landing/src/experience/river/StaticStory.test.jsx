import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import StaticStory from './StaticStory.jsx';
import { STAGES, ANSWER } from './story.js';

describe('StaticStory', () => {
  const html = renderToString(<StaticStory />);

  it('shows all six stages as headings, in order', () => {
    const at = STAGES.map(s => html.indexOf(`<h2>${s.heading}</h2>`));
    expect(at.every(i => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
  it('has one decorative illustration per stage', () => {
    expect(html.match(/<svg[^>]*aria-hidden="true"/g)).toHaveLength(6);
  });
  it('labels the answer as an example', () => {
    expect(html).toContain('Example answer');
    expect(html).toContain('120 chests');
    expect(ANSWER.source).toContain('page 42');
  });
});
