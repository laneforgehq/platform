// Hero block — presentation only, themed through the tenant's CSS variables (@laneforge/ui
// tokens). A typed props contract, no business logic (conventions §5). The full block
// registry (packages/blocks) is Phase 1; this is the minimal home-page slice for Phase 0.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';

export interface HeroProps {
  title: string;
  subtitle: string;
}

const section: CSSProperties = {
  background: token.color('primary'),
  color: token.color('background'),
  padding: `${token.spacing('xl')} ${token.spacing('lg')}`,
};

const heading: CSSProperties = {
  fontFamily: token.font('fontFamilyHeading'),
  fontSize: '2.5rem',
  margin: 0,
};

const sub: CSSProperties = {
  fontFamily: token.font('fontFamilyBody'),
  marginTop: token.spacing('sm'),
  opacity: 0.9,
};

export function Hero({ title, subtitle }: HeroProps) {
  return (
    <section style={section}>
      <h1 style={heading}>{title}</h1>
      <p style={sub}>{subtitle}</p>
    </section>
  );
}
