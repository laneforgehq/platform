// Root layout — server-rendered. Injects the active tenant's theme as CSS custom properties
// (from @laneforge/ui), so the same markup renders in each tenant's skin with no code change.
import type { CSSProperties, ReactNode } from 'react';
import { JsonLd, SCHEMA_ORG } from '@laneforge/blocks';
import { themeStyle } from '@laneforge/ui';

import { SiteNav } from '@/components/site-nav';
import { getCurrentTenant } from '@/lib/current-tenant';
import { loadNavigation } from '@/lib/page-source';
import { publicOrigin } from '@/lib/site-url';

const bodyStyle: CSSProperties = {
  margin: 0,
  background: 'var(--color-background)',
  color: 'var(--color-foreground)',
  fontFamily: 'var(--font-family-body)',
  fontSize: 'var(--base-font-size)',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const tenant = await getCurrentTenant();
  const themeCss = tenant ? themeStyle(tenant.theme) : '';
  const navItems = tenant ? await loadNavigation(tenant.tenantId) : [];

  // Site-level structured data (Organization + WebSite), on every page for the tenant's brand.
  const origin = tenant ? publicOrigin(tenant.domains) : undefined;
  const siteJsonLd = tenant
    ? {
        '@context': SCHEMA_ORG,
        '@graph': [
          { '@type': 'Organization', name: tenant.name, ...(origin ? { url: origin } : {}) },
          { '@type': 'WebSite', name: tenant.name, ...(origin ? { url: origin } : {}) },
        ],
      }
    : null;

  return (
    <html lang="en">
      <head>
        {themeCss ? <style dangerouslySetInnerHTML={{ __html: themeCss }} /> : null}
        {siteJsonLd ? <JsonLd data={siteJsonLd} /> : null}
      </head>
      <body style={bodyStyle}>
        <SiteNav items={navItems} />
        {children}
      </body>
    </html>
  );
}
