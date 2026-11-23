// Gallery block — a responsive grid of real <img> elements with alt text (crawlable, image-SEO
// friendly). Lazy-loaded; `src` is validated to http(s)/relative in the schema.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import type { GalleryProps } from './schema';

const section: CSSProperties = {
  padding: `${token.spacing('lg')} ${token.spacing('lg')}`,
  color: token.color('foreground'),
  fontFamily: token.font('fontFamilyBody'),
};
const title: CSSProperties = { fontFamily: token.font('fontFamilyHeading') };
const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
  gap: token.spacing('md'),
};
const image: CSSProperties = {
  width: '100%',
  height: 'auto',
  borderRadius: token.radius('md'),
};

export function Gallery({ heading, images }: GalleryProps) {
  return (
    <section style={section}>
      {heading ? <h2 style={title}>{heading}</h2> : null}
      <div style={grid}>
        {images.map((img, i) => (
          <img key={i} src={img.src} alt={img.alt} loading="lazy" style={image} />
        ))}
      </div>
    </section>
  );
}
