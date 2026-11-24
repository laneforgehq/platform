// Resolve the current tenant slug from the request host (stamped by middleware), used to keep
// login tenant-scoped: a customer may only sign in on their own tenant's app host. Server-only.
import 'server-only';

import { headers } from 'next/headers';

import { getPool } from './db';

export async function currentTenantSlug(): Promise<string | null> {
  const headerList = await headers();
  const host =
    (headerList.get('x-tenant-host') ?? headerList.get('host') ?? '').split(':')[0] ?? '';
  if (!host) return null;
  const { rows } = await getPool().query<{ slug: string }>(
    `SELECT t.slug FROM tenants t JOIN tenants_domains d ON d._parent_id = t.id WHERE d.domain = $1 LIMIT 1`,
    [host],
  );
  return rows[0]?.slug ?? null;
}
