// Tenant home page — server-rendered from the tenant's manifest, crawlable (real HTML in
// view-source) with a JSON-LD Organization stub. Dynamic because the tenant is resolved from
// the request host.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Hero, ServiceGrid } from '@laneforge/blocks';

import { getCurrentTenant } from '@/lib/current-tenant';

export const dynamic = 'force-dynamic';

/** First public hostname for canonical/JSON-LD URLs — never a loopback dev host. */
function publicUrl(domains: string[]): string | undefined {
  const domain = domains.find((d) => !/^(localhost|127\.0\.0\.1|\[::1\])(:|$)/.test(d));
  return domain ? `https://${domain}` : undefined;
}

export async function generateMetadata(): Promise<Metadata> {
  const tenant = await getCurrentTenant();
  if (!tenant) {
    return { title: 'LaneForge' };
  }
  return {
    title: tenant.name,
    description: `${tenant.name} — official site.`,
  };
}

export default async function HomePage() {
  const tenant = await getCurrentTenant();
  if (!tenant) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: tenant.name,
    url: publicUrl(tenant.domains),
  };
  // Escape `<` so tenant-controlled values (e.g. name) can't close the <script> and
  // inject markup when the JSON-LD is written via dangerouslySetInnerHTML.
  const jsonLdHtml = JSON.stringify(jsonLd).replace(/</g, '\\u003c');

  return (
    <main>
      <Hero title={tenant.name} subtitle={`Welcome to ${tenant.name}.`} />
      {tenant.enabledModules.length > 0 ? (
        <ServiceGrid
          heading="What we offer"
          items={tenant.enabledModules.map((module) => ({ title: module }))}
        />
      ) : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml }} />
    </main>
  );
}
