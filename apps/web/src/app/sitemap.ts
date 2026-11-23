// Per-tenant sitemap at /sitemap.xml. Resolves the tenant from the request host and lists that
// tenant's page URLs. Dynamic because tenancy is host-based; the page-path read is itself cached.
import type { MetadataRoute } from 'next';

import { getCurrentTenant } from '@/lib/current-tenant';
import { loadPagePaths } from '@/lib/page-source';
import { publicOrigin } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

const ROOT_PATH = '/';
const CHANGE_FREQUENCY = 'weekly' as const;
const HOME_PRIORITY = 1;
const PAGE_PRIORITY = 0.7;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tenant = await getCurrentTenant();
  if (!tenant) return [];

  const origin = publicOrigin(tenant.domains);
  if (!origin) return [];

  const paths = await loadPagePaths(tenant.tenantId);
  return paths.map((path) => ({
    url: `${origin}${path === ROOT_PATH ? '' : path}`,
    changeFrequency: CHANGE_FREQUENCY,
    priority: path === ROOT_PATH ? HOME_PRIORITY : PAGE_PRIORITY,
  }));
}
