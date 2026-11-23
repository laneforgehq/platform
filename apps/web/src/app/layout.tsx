// Root layout — server-rendered. Injects the active tenant's theme as CSS custom properties
// (from @laneforge/ui), so the same markup renders in each tenant's skin with no code change.
import type { CSSProperties, ReactNode } from 'react';
import { themeStyle } from '@laneforge/ui';

import { SiteNav } from '@/components/site-nav';
import { getCurrentTenant } from '@/lib/current-tenant';
import { loadNavigation } from '@/lib/page-source';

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

  return (
    <html lang="en">
      <head>{themeCss ? <style dangerouslySetInnerHTML={{ __html: themeCss }} /> : null}</head>
      <body style={bodyStyle}>
        <SiteNav items={navItems} />
        {children}
      </body>
    </html>
  );
}
