import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Cta } from './cta';

describe('Cta', () => {
  it('renders heading, optional body, and the action link', () => {
    const html = renderToStaticMarkup(
      <Cta
        heading="Ready?"
        body="Get started today."
        action={{ label: 'Contact', href: '/contact' }}
      />,
    );
    expect(html).toContain('Ready?');
    expect(html).toContain('Get started today.');
    expect(html).toContain('href="/contact"');
    expect(html).toContain('Contact');
  });
});
