import type { CollectionConfig } from 'payload';

import { adminOnly } from '../access';
import { tenantIdField } from '../fields/tenant-id';

// Tenant-scoped end-user accounts for the authenticated app plane (apps/app). Auth-enabled so
// Payload owns password hashing + login/me; apps/app authenticates against Payload's API. CRUD is
// admin-only (operators manage customers); `login` and `me` are auth operations and work for the
// customer regardless of these. `role` is a kebab role key — the per-tenant `roles` collection
// (ticket 03) defines what each key grants.
export const Customers: CollectionConfig = {
  slug: 'customers',
  auth: true,
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'tenantId', 'role'] },
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  fields: [
    tenantIdField,
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'text',
      required: true,
      defaultValue: 'member',
      admin: { description: 'Role key (kebab-case); defined per tenant in `roles` (ticket 03).' },
    },
  ],
};
