import type { Field } from 'payload';

import { validateTenantSlug } from './validators';

// The tenant-scope key shared by every tenant-owned collection: a kebab-case slug (not an FK),
// matching the RLS column convention in @laneforge/core (tenant_id = the slug). One definition so
// pages, navigation and future collections scope identically.
export const tenantIdField: Field = {
  name: 'tenantId',
  type: 'text',
  required: true,
  index: true,
  validate: validateTenantSlug,
  admin: { description: 'Kebab-case tenant slug this record belongs to.' },
};
