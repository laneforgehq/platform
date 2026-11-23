// ServiceGrid block — lists a tenant's enabled modules as cards. Presentation only, themed
// through tokens (conventions §5). Typed props contract; no business logic.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';

export interface ServiceGridProps {
  heading: string;
  items: string[];
}

const section: CSSProperties = {
  padding: `${token.spacing('lg')} ${token.spacing('lg')}`,
};

const title: CSSProperties = {
  fontFamily: token.font('fontFamilyHeading'),
  color: token.color('foreground'),
};

const grid: CSSProperties = {
  display: 'grid',
  gap: token.spacing('md'),
  gridTemplateColumns: 'repeat(auto-fill, minmax(12rem, 1fr))',
  listStyle: 'none',
  padding: 0,
};

const card: CSSProperties = {
  border: `1px solid ${token.color('muted')}`,
  borderRadius: token.radius('md'),
  padding: token.spacing('md'),
  fontFamily: token.font('fontFamilyBody'),
  color: token.color('foreground'),
};

export function ServiceGrid({ heading, items }: ServiceGridProps) {
  return (
    <section style={section}>
      <h2 style={title}>{heading}</h2>
      {items.length === 0 ? (
        <p style={{ color: token.color('muted') }}>No modules enabled yet.</p>
      ) : (
        <ul style={grid}>
          {items.map((item) => (
            <li key={item} style={card}>
              {item}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
