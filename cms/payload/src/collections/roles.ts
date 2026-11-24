import type { CollectionConfig } from 'payload';

import { adminOnly } from '../access';
import { tenantIdField } from '../fields/tenant-id';
import { validateRoleKey } from '../fields/validators';

// Per-tenant roles: a role `key` and the permission keys it grants. A customer's `role` (a text key
// on the customers collection) points at one of these by `key`. The app plane resolves a customer →
// their role's permissions and gates fields/menus/actions on them. Admin-managed; the app reads via
// its own pg connection (like the public renderer).
export const Roles: CollectionConfig = {
  slug: 'roles',
  admin: { useAsTitle: 'key', defaultColumns: ['key', 'name', 'tenantId'] },
  access: { read: adminOnly, create: adminOnly, update: adminOnly, delete: adminOnly },
  // Role key is unique per tenant — declared here (not just in the migration) so the schema
  // snapshot owns it and a later migrate:create can't drop it.
  indexes: [{ unique: true, fields: ['tenantId', 'key'] }],
  fields: [
    tenantIdField,
    {
      name: 'key',
      type: 'text',
      required: true,
      validate: validateRoleKey,
      admin: { description: 'Role key (kebab-case), e.g. member, staff. Unique per tenant.' },
    },
    { name: 'name', type: 'text' },
    {
      name: 'permissions',
      type: 'json',
      admin: {
        description:
          'Permission keys this role grants, as a JSON array — e.g. ["menu:team","field:client-notes:view","clients:export"].',
      },
    },
  ],
};
