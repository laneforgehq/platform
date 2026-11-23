// Hero block — the page's lead section. Presentation only, themed through the tenant's CSS
// variables (@laneforge/ui tokens); a typed props contract, no business logic.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import type { HeroProps } from './schema';

const styles: Record<string, CSSProperties> = {
  section: {
    background: token.color('primary'),
    color: token.color('background'),
    padding: `${token.spacing('xl')} ${token.spacing('lg')}`,
  },
  heading: { fontFamily: token.font('fontFamilyHeading'), fontSize: '2.5rem', margin: 0 },
  subtitle: {
    fontFamily: token.font('fontFamilyBody'),
    marginTop: token.spacing('sm'),
    opacity: 0.9,
  },
  ctaLink: {
    display: 'inline-block',
    marginTop: token.spacing('md'),
    padding: `${token.spacing('sm')} ${token.spacing('md')}`,
    background: token.color('background'),
    color: token.color('primary'),
    borderRadius: token.radius('md'),
    textDecoration: 'none',
    fontFamily: token.font('fontFamilyBody'),
  },
};

export function Hero({ title, subtitle, cta }: HeroProps) {
  return (
    <section style={styles.section}>
      <h1 style={styles.heading}>{title}</h1>
      {subtitle ? <p style={styles.subtitle}>{subtitle}</p> : null}
      {cta ? (
        <a style={styles.ctaLink} href={cta.href}>
          {cta.label}
        </a>
      ) : null}
    </section>
  );
}
