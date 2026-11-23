// CTA block — a call to action with a single link. Presentation only, themed through tokens.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import type { CtaProps } from './schema';

const styles: Record<string, CSSProperties> = {
  section: {
    padding: `${token.spacing('xl')} ${token.spacing('lg')}`,
    background: token.color('secondary'),
    color: token.color('background'),
    textAlign: 'center',
  },
  heading: { fontFamily: token.font('fontFamilyHeading'), margin: 0 },
  body: { fontFamily: token.font('fontFamilyBody'), marginTop: token.spacing('sm'), opacity: 0.9 },
  action: {
    display: 'inline-block',
    marginTop: token.spacing('md'),
    padding: `${token.spacing('sm')} ${token.spacing('lg')}`,
    background: token.color('accent'),
    color: token.color('foreground'),
    borderRadius: token.radius('md'),
    textDecoration: 'none',
    fontFamily: token.font('fontFamilyBody'),
  },
};

export function Cta({ heading, body, action }: CtaProps) {
  return (
    <section style={styles.section}>
      <h2 style={styles.heading}>{heading}</h2>
      {body ? <p style={styles.body}>{body}</p> : null}
      <a style={styles.action} href={action.href}>
        {action.label}
      </a>
    </section>
  );
}
