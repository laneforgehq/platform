import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { renderBlocks } from '../../render';
import { Gallery } from './gallery';
import { gallerySchema } from './schema';

describe('Gallery', () => {
  it('renders real img elements with src and alt', () => {
    const html = renderToStaticMarkup(
      <Gallery
        heading="Our work"
        images={[{ src: 'https://cdn.example.com/a.jpg', alt: 'A sunny shopfront' }]}
      />,
    );
    expect(html).toContain('<img');
    expect(html).toContain('src="https://cdn.example.com/a.jpg"');
    expect(html).toContain('alt="A sunny shopfront"');
  });

  it('accepts http(s) and relative sources', () => {
    for (const src of ['http://x.test/a.png', '/img/a.png', './a.png', '../a.png']) {
      expect(gallerySchema.safeParse({ images: [{ src, alt: '' }] }).success).toBe(true);
    }
  });

  it('rejects unsafe sources', () => {
    for (const src of [
      'javascript:alert(1)',
      'data:image/svg+xml;base64,AAAA',
      '//evil.test/a.png',
      'blob:abc',
    ]) {
      expect(gallerySchema.safeParse({ images: [{ src, alt: 'x' }] }).success).toBe(false);
    }
  });

  it('is skipped by the registry when a src is unsafe', () => {
    const nodes = renderBlocks(
      [{ type: 'gallery', props: { images: [{ src: 'javascript:alert(1)', alt: 'x' }] } }],
      { onSkip: () => undefined },
    );
    expect(nodes).toHaveLength(0);
  });
});
