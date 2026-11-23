// Config-driven renderer: resolve the tenant from the request host, load the page config at this
// path from Payload, and server-render its ordered blocks via the registry. A page is config
// (platform-architecture §4) — changing a page's block list changes this output with no code change.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { renderBlocks } from '@laneforge/blocks';

import { getCurrentTenant } from '@/lib/current-tenant';
import { loadPage } from '@/lib/page-source';
import { publicOrigin } from '@/lib/site-url';

// Tenant is resolved per request from the host, which forces dynamic rendering; the page/nav reads
// are cached and tag-revalidated at the data layer (see page-source + /api/revalidate).
export const dynamic = 'force-dynamic';

type Params = { slug?: string[] };

function pathFromSlug(slug: string[] | undefined): string {
  return `/${(slug ?? []).join('/')}`;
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
    twitter: {
      card: 'summary',
      title,
      ...(description ? { description } : {}),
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
