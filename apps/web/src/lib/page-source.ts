// Postgres-backed page/navigation reads for the public renderer. Tenant-scoped by the `tenant_id`
// slug. Reads the Payload `pages`/`navigation` tables (and their ordered child tables) directly,
// mirroring tenant-source — data access lives here, not in @laneforge/core (import boundaries §6).
// Server-only.
//
// Caching: the tenant is resolved from the host, so the page itself renders dynamically; the
// expensive DB reads are cached in Next's data cache, tagged per tenant (pageTag/navTag) so an
// edit busts only that tenant's entry (no cross-tenant bleed). The revalidate route (triggered by
// Payload hooks) revalidates those tags on demand; otherwise entries refresh after CACHE_TTL.
import 'server-only';

import { unstable_cache } from 'next/cache';

import { navTag, pageTag, tenantPagesTag } from './cache-tags';
import { getPool } from './db';
import {
  toNavItems,
  toPageContent,
  type NavItem,
  type PageContent,
  type PageRow,
} from './page-mapping';

const CACHE_TTL_SECONDS = 3600;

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

async function queryPage(tenantId: string, path: string): Promise<PageContent | null> {
  const { rows } = await getPool().query<PageRow>(SELECT_PAGE, [tenantId, path]);
  return rows[0] ? toPageContent(rows[0]) : null;
}

async function queryNavigation(tenantId: string): Promise<NavItem[]> {
  const { rows } = await getPool().query<{ items: unknown }>(SELECT_NAV, [tenantId]);
  return rows[0] ? toNavItems(rows[0].items) : [];
}

/** Load one tenant's page at `path` (cached, tag `page:<tenant>:<path>`), or null if none. */
export function loadPage(tenantId: string, path: string): Promise<PageContent | null> {
  return unstable_cache(() => queryPage(tenantId, path), ['page', tenantId, path], {
    tags: [pageTag(tenantId, path)],
    revalidate: CACHE_TTL_SECONDS,
  })();
}

/** Load one tenant's navigation items (cached, tag `nav:<tenant>`; empty if no menu). */
export function loadNavigation(tenantId: string): Promise<NavItem[]> {
  return unstable_cache(() => queryNavigation(tenantId), ['nav', tenantId], {
    tags: [navTag(tenantId)],
    revalidate: CACHE_TTL_SECONDS,
  })();
}

async function queryPagePaths(tenantId: string): Promise<string[]> {
  const { rows } = await getPool().query<{ path: string }>(
    'SELECT path FROM pages WHERE tenant_id = $1 ORDER BY path',
    [tenantId],
  );
  return rows.map((row) => row.path);
}

/** Load the tenant's page paths for the sitemap (cached, tag `pages:<tenant>`). */
export function loadPagePaths(tenantId: string): Promise<string[]> {
  return unstable_cache(() => queryPagePaths(tenantId), ['paths', tenantId], {
    tags: [tenantPagesTag(tenantId)],
    revalidate: CACHE_TTL_SECONDS,
  })();
}
