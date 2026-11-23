// Site navigation — presentation only, themed through tokens. Rendered in the layout from the
// tenant's `navigation` config.
import type { CSSProperties } from 'react';
import { token } from '@laneforge/ui';
import type { NavItem } from '@/lib/page-mapping';

const bar: CSSProperties = {
  display: 'flex',
  gap: token.spacing('md'),
  padding: `${token.spacing('md')} ${token.spacing('lg')}`,
  borderBottom: `1px solid ${token.color('muted')}`,
  fontFamily: token.font('fontFamilyBody'),
  listStyle: 'none',
  margin: 0,
};

const link: CSSProperties = { color: token.color('foreground'), textDecoration: 'none' };

export function SiteNav({ items }: { items: NavItem[] }) {
  if (items.length === 0) return null;
  return (
    <nav aria-label="Primary">
      <ul style={bar}>
        {items.map((item) => (
          <li key={item.href}>
            <a style={link} href={item.href}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
