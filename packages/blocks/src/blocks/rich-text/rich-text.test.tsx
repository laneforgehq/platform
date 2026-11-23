import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RichText } from './rich-text';

describe('RichText', () => {
  it('renders each paragraph as a <p> and an optional heading', () => {
    const html = renderToStaticMarkup(
      <RichText heading="About us" paragraphs={['First line.', 'Second line.']} />,
    );
    expect(html).toContain('About us');
    expect((html.match(/<p/g) ?? []).length).toBe(2);
    expect(html).toContain('First line.');
  });

  it('escapes text rather than injecting markup', () => {
    const html = renderToStaticMarkup(<RichText paragraphs={['<script>alert(1)</script>']} />);
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
