import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Hero } from './hero';

describe('Hero', () => {
  it('renders the title in an h1 and an optional subtitle', () => {
    const html = renderToStaticMarkup(<Hero title="Blue Mango" subtitle="Welcome." />);
    expect(html).toContain('<h1');
    expect(html).toContain('Blue Mango');
    expect(html).toContain('Welcome.');
  });

  it('renders a CTA link only when provided', () => {
    expect(renderToStaticMarkup(<Hero title="X" />)).not.toContain('<a');
    const withCta = renderToStaticMarkup(
      <Hero title="X" cta={{ label: 'Book now', href: '/book' }} />,
    );
    expect(withCta).toContain('href="/book"');
    expect(withCta).toContain('Book now');
  });
});
