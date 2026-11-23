// Postgres-backed page/navigation reads for the public renderer. Tenant-scoped by the `tenant_id`
// slug. Reads the Payload `pages`/`navigation` tables (and their ordered child tables) directly,
// mirroring tenant-source — data access lives here, not in @laneforge/core (import boundaries §6).
// Server-only. Wrapped in React cache() so metadata + page share one query per request.
import 'server-only';

import { cache } from 'react';

import { getPool } from './db';
import {
  toNavItems,
  toPageContent,
  type NavItem,
  type PageContent,
  type PageRow,
} from './page-mapping';

const SELECT_PAGE = `
  SELECT p.title, p.seo_meta_title, p.seo_meta_description,
    COALESCE(
      json_agg(json_build_object('type', b.type, 'props', b.props) ORDER BY b._order)
        FILTER (WHERE b.id IS NOT NULL),
      '[]'
    ) AS blocks
  FROM pages p
  LEFT JOIN pages_blocks b ON b._parent_id = p.id
  WHERE p.tenant_id = $1 AND p.path = $2
  GROUP BY p.id
  LIMIT 1
`;

const SELECT_NAV = `
  SELECT COALESCE(
      json_agg(json_build_object('label', i.label, 'href', i.href) ORDER BY i._order)
        FILTER (WHERE i.id IS NOT NULL),
      '[]'
    ) AS items
  FROM navigation n
  LEFT JOIN navigation_items i ON i._parent_id = n.id
  WHERE n.tenant_id = $1
  GROUP BY n.id
  LIMIT 1
`;

/** Load one tenant's page at `path`, or null if there is none. */
export const loadPage = cache(
  async (tenantId: string, path: string): Promise<PageContent | null> => {
    const { rows } = await getPool().query<PageRow>(SELECT_PAGE, [tenantId, path]);
    return rows[0] ? toPageContent(rows[0]) : null;
  },
);

/** Load one tenant's navigation items (empty if no menu is configured). */
export const loadNavigation = cache(async (tenantId: string): Promise<NavItem[]> => {
  const { rows } = await getPool().query<{ items: unknown }>(SELECT_NAV, [tenantId]);
  return rows[0] ? toNavItems(rows[0].items) : [];
});
