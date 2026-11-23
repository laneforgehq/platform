// Postgres-backed tenant data access. Reads the Payload `tenants` registry (and its domains
// array table) and maps rows to manifests. Lives here, not in @laneforge/core, because core
// must not depend on the CMS/DB layout (import boundaries §6). Server-only.
import 'server-only';

import { Pool } from 'pg';
import { AppError } from '@laneforge/core';
import type { TenantManifest } from '@laneforge/types';

import { toManifest, type TenantRow } from './tenant-mapping';

let pool: Pool | undefined;
function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new AppError('missing_database_url', 'DATABASE_URL is not set.', 500);
    }
    pool = new Pool({ connectionString });
  }
  return pool;
}

const SELECT_TENANTS = `
  SELECT t.slug, t.name, t.enabled_modules, t.theme, t.integrations,
    COALESCE(
      json_agg(d.domain ORDER BY d._order) FILTER (WHERE d.domain IS NOT NULL),
      '[]'
    ) AS domains
  FROM tenants t
  LEFT JOIN tenants_domains d ON d._parent_id = t.id
  GROUP BY t.id
`;

/** Every tenant's manifest, used by request-time domain→tenant resolution. */
export async function loadAllTenantManifests(): Promise<TenantManifest[]> {
  const { rows } = await getPool().query<TenantRow>(SELECT_TENANTS);
  return rows.map(toManifest);
}
