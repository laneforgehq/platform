// Idempotent seed for the first tenant, so apps/web has something to render in local dev.
// Run with: pnpm --filter @laneforge/payload exec payload run src/seed.ts
// The tenant's content (theme, pages, navigation) lives in tenants/bluemango as config-as-code.
import { bluemango } from '@laneforge/bluemango';
import { getPayload, type Where } from 'payload';

import config from './payload.config';

const { tenant, pages, navigation } = bluemango;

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

async function upsert(
  collection: 'pages' | 'navigation',
  where: Where,
  data: Record<string, unknown>,
): Promise<void> {
  const found = await payload.find({ collection, where, limit: 1 });
  const doc = found.docs[0];
  if (doc) {
    await payload.update({ collection, id: doc.id, data });
    payload.logger.info(`Updated ${collection} for '${tenant.slug}'`);
  } else {
    await payload.create({ collection, data });
    payload.logger.info(`Created ${collection} for '${tenant.slug}'`);
  }
}

for (const page of pages) {
  await upsert(
    'pages',
    { and: [{ tenantId: { equals: tenant.slug } }, { path: { equals: page.path } }] },
    { ...page },
  );
}
await upsert('navigation', { tenantId: { equals: tenant.slug } }, { ...navigation });

process.exit(0);
