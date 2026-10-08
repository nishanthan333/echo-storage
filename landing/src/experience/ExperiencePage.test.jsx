import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import ExperiencePage from './ExperiencePage.jsx';
import { STAGES } from './river/story.js';

// Vitest runs in node: there is no window, which is the same path as a visitor who gets the static story
describe('ExperiencePage without a window', () => {
  const html = renderToString(<ExperiencePage />);

  it('has one h1 and every stage heading', () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    for (const s of STAGES) expect(html).toContain(s.heading);
  });
  it('renders the static story, with no canvas', () => {
    expect(html).toContain('river-static');
    expect(html).not.toContain('<canvas');
  });
  it('ends with the demo request link', () => {
    expect(html).toContain('href="/?request=demo#request"');
  });
  it('no longer links to the removed models page', () => {
    expect(html).not.toContain('/models');
  });
});
