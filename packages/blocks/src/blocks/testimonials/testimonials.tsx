// Testimonials block — customer quotes as semantic HTML (figure/blockquote/figcaption).
// Deliberately NO schema.org Review JSON-LD: a Review needs an `itemReviewed` and a rating, and
// Google ignores/penalises self-serving reviews of the site's own business, so emitting it
// would be dishonest structured data. Revisit if reviews are sourced from a real platform.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import type { TestimonialsProps } from './schema';

const section: CSSProperties = {
  padding: `${token.spacing('lg')} ${token.spacing('lg')}`,
  color: token.color('foreground'),
  fontFamily: token.font('fontFamilyBody'),
};
const title: CSSProperties = { fontFamily: token.font('fontFamilyHeading') };
const figure: CSSProperties = { margin: `0 0 ${token.spacing('md')} 0` };

export function Testimonials({ heading, items }: TestimonialsProps) {
  return (
    <section style={section}>
      {heading ? <h2 style={title}>{heading}</h2> : null}
      {items.map((item, i) => (
        <figure key={i} style={figure}>
          <blockquote style={{ margin: 0 }}>
            <p>{item.quote}</p>
          </blockquote>
          <figcaption style={{ fontWeight: 600 }}>
            {item.author}
            {item.role ? <span style={{ fontWeight: 400 }}>, {item.role}</span> : null}
          </figcaption>
        </figure>
      ))}
    </section>
  );
}
