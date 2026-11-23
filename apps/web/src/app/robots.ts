// Per-tenant robots at /robots.txt. Allows crawling and points at the tenant's own sitemap.
import type { MetadataRoute } from 'next';

import { getCurrentTenant } from '@/lib/current-tenant';
import { publicOrigin } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const tenant = await getCurrentTenant();
  const origin = tenant ? publicOrigin(tenant.domains) : undefined;
  return {
    rules: { userAgent: '*', allow: '/' },
    ...(origin ? { sitemap: `${origin}/sitemap.xml`, host: origin } : {}),
  };
}
