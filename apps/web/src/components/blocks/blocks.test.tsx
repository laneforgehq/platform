import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Hero } from './hero';
import { ServiceGrid } from './service-grid';

// The Phase 0 spec wants real, crawlable HTML in view-source. These assert the blocks
// render the tenant's content to static markup (no client runtime needed).
describe('Hero', () => {
  it('renders the tenant title and subtitle as HTML', () => {
    const html = renderToStaticMarkup(
      createElement(Hero, { title: 'Blue Mango', subtitle: 'Welcome to Blue Mango.' }),
    );
    expect(html).toContain('<h1');
    expect(html).toContain('Blue Mango');
    expect(html).toContain('Welcome to Blue Mango.');
  });
});

describe('ServiceGrid', () => {
  it('renders each enabled module as a list item', () => {
    const html = renderToStaticMarkup(
      createElement(ServiceGrid, { heading: 'What we offer', items: ['booking', 'courses'] }),
    );
    expect(html).toContain('What we offer');
    expect(html).toContain('booking');
    expect(html).toContain('courses');
    expect((html.match(/<li/g) ?? []).length).toBe(2);
  });

  it('shows an empty state when no modules are enabled', () => {
    const html = renderToStaticMarkup(
      createElement(ServiceGrid, { heading: 'What we offer', items: [] }),
    );
    expect(html).not.toContain('<li');
    expect(html).toContain('No modules enabled yet.');
  });
});
