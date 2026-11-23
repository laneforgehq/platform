// RichText block — a headed prose section. Renders text as paragraphs (no raw HTML), themed
// through tokens. Single responsibility: body copy.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import type { RichTextProps } from './schema';

const section: CSSProperties = {
  padding: `${token.spacing('lg')} ${token.spacing('lg')}`,
  color: token.color('foreground'),
  fontFamily: token.font('fontFamilyBody'),
};

const heading: CSSProperties = {
  fontFamily: token.font('fontFamilyHeading'),
  color: token.color('foreground'),
};

export function RichText({ heading: title, paragraphs }: RichTextProps) {
  return (
    <section style={section}>
      {title ? <h2 style={heading}>{title}</h2> : null}
      {paragraphs.map((text, i) => (
        <p key={i}>{text}</p>
      ))}
    </section>
  );
}
