import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ServiceGrid } from './service-grid';

describe('ServiceGrid', () => {
  it('renders each item as a list entry', () => {
    const html = renderToStaticMarkup(
      <ServiceGrid
        heading="What we offer"
        items={[{ title: 'Consulting' }, { title: 'Training', description: 'On-site.' }]}
      />,
    );
    expect(html).toContain('What we offer');
    expect((html.match(/<li/g) ?? []).length).toBe(2);
    expect(html).toContain('Consulting');
    expect(html).toContain('On-site.');
  });

  it('emits an ItemList JSON-LD with positions', () => {
    const html = renderToStaticMarkup(
      <ServiceGrid heading="Services" items={[{ title: 'A' }, { title: 'B' }]} />,
    );
    expect(html).toContain('application/ld+json');
    expect(html).toContain('ItemList');
    expect(html).toContain('"position":1');
    expect(html).toContain('"position":2');
  });
});
