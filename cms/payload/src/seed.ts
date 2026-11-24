// Idempotent seed for the first tenant, so apps/web has something to render in local dev.
// Run with: pnpm --filter @laneforge/payload exec payload run src/seed.ts
// The tenant's content (theme, pages, navigation) lives in tenants/bluemango as config-as-code.
import { bluemango } from '@laneforge/bluemango';
import { getPayload, type Where } from 'payload';

import config from './payload.config';

const { tenant, pages, navigation, roles } = bluemango;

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
  collection: 'pages' | 'navigation' | 'roles',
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

for (const role of roles) {
  await upsert(
    'roles',
    { and: [{ tenantId: { equals: tenant.slug } }, { key: { equals: role.key } }] },
    { ...role },
  );
}

// A demo customer so the app plane (apps/app) has someone to sign in as. (Roles/entitlements and
// more demo customers land in Phase 2 tickets 03/05.)
const demoCustomer = {
  email: 'asha@bluemango.example',
  password: 'demo-password-123',
  name: 'Asha Member',
  tenantId: tenant.slug,
  role: 'member',
};
const foundCustomer = await payload.find({
  collection: 'customers',
  where: { email: { equals: demoCustomer.email } },
  limit: 1,
});
if (foundCustomer.docs[0]) {
  await payload.update({
    collection: 'customers',
    id: foundCustomer.docs[0].id,
    data: demoCustomer,
  });
  payload.logger.info(`Updated customer '${demoCustomer.email}'`);
} else {
  await payload.create({ collection: 'customers', data: demoCustomer });
  payload.logger.info(`Created customer '${demoCustomer.email}'`);
}

process.exit(0);
