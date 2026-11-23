import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { renderBlocks } from '../../render';
import { Testimonials } from './testimonials';

describe('Testimonials', () => {
  it('renders quote, author and role in semantic markup', () => {
    const html = renderToStaticMarkup(
      <Testimonials
        heading="Kind words"
        items={[{ quote: 'Great service.', author: 'Asha', role: 'Owner' }]}
      />,
    );
    expect(html).toContain('<h2');
    expect(html).toContain('<blockquote');
    expect(html).toContain('Great service.');
    expect(html).toContain('Asha');
    expect(html).toContain('Owner');
  });

  it('omits the role when absent and emits no JSON-LD', () => {
    const html = renderToStaticMarkup(<Testimonials items={[{ quote: 'Q', author: 'A' }]} />);
    expect(html).not.toContain('application/ld+json');
    expect(html).not.toContain('<h2');
  });

  it('resolves via the registry and skips empty items', () => {
    const ok = renderBlocks([
      { type: 'testimonials', props: { items: [{ quote: 'Q', author: 'A' }] } },
    ]);
    const bad = renderBlocks([{ type: 'testimonials', props: { items: [] } }], {
      onSkip: () => undefined,
    });
    expect(ok).toHaveLength(1);
    expect(bad).toHaveLength(0);
  });
});
