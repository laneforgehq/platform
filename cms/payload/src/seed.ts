// Idempotent seed for the first tenant, so apps/web has something to render in local dev.
// Run with: pnpm --filter @laneforge/payload exec payload run src/seed.ts
// (A proper per-tenant seed spec lives in tenants/<slug> in a later phase.)
import { getPayload } from 'payload';

import config from './payload.config';

const tenant = {
  name: 'Blue Mango',
  slug: 'bluemango',
  domains: [{ domain: 'localhost' }, { domain: 'bluemango.com' }],
  enabledModules: ['booking', 'courses', 'blog'],
  theme: {
    colors: {
      primary: '#1f6feb',
      secondary: '#0b3d91',
      accent: '#f5a623',
      background: '#ffffff',
      foreground: '#14181f',
      muted: '#5b6472',
    },
    typography: {
      fontFamilyHeading: "'Poppins', system-ui, sans-serif",
      fontFamilyBody: "'Inter', system-ui, sans-serif",
      baseFontSize: '16px',
    },
    spacing: { sm: '0.5rem', md: '1rem', lg: '2rem', xl: '4rem' },
    radius: { sm: '4px', md: '8px' },
  },
  integrations: {},
};

const payload = await getPayload({ config });
const existing = await payload.find({
  collection: 'tenants',
  where: { slug: { equals: tenant.slug } },
  limit: 1,
});

if (existing.docs[0]) {
  await payload.update({ collection: 'tenants', id: existing.docs[0].id, data: tenant });
  payload.logger.info(`Updated tenant '${tenant.slug}'`);
} else {
  await payload.create({ collection: 'tenants', data: tenant });
  payload.logger.info(`Created tenant '${tenant.slug}'`);
}

process.exit(0);
