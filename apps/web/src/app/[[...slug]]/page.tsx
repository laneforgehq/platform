// Config-driven renderer: resolve the tenant from the request host, load the page config at this
// path from Payload, and server-render its ordered blocks via the registry. A page is config
// (platform-architecture §4) — changing a page's block list changes this output with no code change.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { renderBlocks } from '@laneforge/blocks';

import { getCurrentTenant } from '@/lib/current-tenant';
import { loadPage } from '@/lib/page-source';

// Tenant is resolved per request from the host; on-demand revalidation + ISR cache keying lands
// with ticket 05. Dynamic keeps one tenant's cache from serving another's content.
export const dynamic = 'force-dynamic';

type Params = { slug?: string[] };

function pathFromSlug(slug: string[] | undefined): string {
  return `/${(slug ?? []).join('/')}`;
}

/** First public (non-loopback) hostname, for canonical/OG URLs. */
function publicOrigin(domains: string[]): string | undefined {
  const domain = domains.find((d) => !/^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(d));
  return domain ? `https://${domain}` : undefined;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const tenant = await getCurrentTenant();
  if (!tenant) return { title: 'LaneForge' };

  const path = pathFromSlug(slug);
  const page = await loadPage(tenant.tenantId, path);
  if (!page) return { title: tenant.name };

  const title = page.seo.metaTitle ?? page.title ?? tenant.name;
  const description = page.seo.metaDescription;
  const origin = publicOrigin(tenant.domains);
  const canonical = origin ? `${origin}${path}` : undefined;

  return {
    title,
    ...(description ? { description } : {}),
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      title,
      type: 'website',
      ...(description ? { description } : {}),
      ...(canonical ? { url: canonical } : {}),
    },
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const tenant = await getCurrentTenant();
  if (!tenant) notFound();

  const page = await loadPage(tenant.tenantId, pathFromSlug(slug));
  if (!page) notFound();

  return <main>{renderBlocks(page.blocks)}</main>;
}
