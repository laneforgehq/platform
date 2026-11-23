// ServiceGrid block — a tenant's services/offerings as cards. Presentation only, themed
// through tokens, and SEO-aware: emits an ItemList JSON-LD alongside the HTML.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import { JsonLd, SCHEMA_ORG } from '../../json-ld';
import type { ServiceGridProps } from './schema';

const section: CSSProperties = { padding: `${token.spacing('lg')} ${token.spacing('lg')}` };
const title: CSSProperties = {
  fontFamily: token.font('fontFamilyHeading'),
  color: token.color('foreground'),
};
const grid: CSSProperties = {
  display: 'grid',
  gap: token.spacing('md'),
  gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))',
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
  const jsonLd = {
    '@context': SCHEMA_ORG,
    '@type': 'ItemList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.title,
      ...(item.description ? { description: item.description } : {}),
    })),
  };

  return (
    <section style={section}>
      <h2 style={title}>{heading}</h2>
      <ul style={grid}>
        {items.map((item, i) => (
          <li key={i} style={card}>
            <h3 style={{ margin: 0 }}>{item.title}</h3>
            {item.description ? <p>{item.description}</p> : null}
          </li>
        ))}
      </ul>
      <JsonLd data={jsonLd} />
    </section>
  );
}
