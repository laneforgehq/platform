import type { CollectionConfig } from 'payload';

// The tenants registry — one row per tenant, mirroring the TenantManifest shape
// (@laneforge/types). This table is the platform-level registry and is NOT tenant-scoped;
// per-tenant data isolation (RLS by tenant_id) lands with the tenancy core (#6).
export const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: { useAsTitle: 'name' },
  fields: [
    { name: 'name', type: 'text', required: true },
    // Kebab-case tenant slug; the stable identifier used everywhere as tenantId.
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (value: unknown) =>
        typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
          ? true
          : 'Slug must be kebab-case: lowercase letters/numbers separated by single hyphens.',
    },
    {
      name: 'domains',
      type: 'array',
      fields: [{ name: 'domain', type: 'text', required: true }],
    },
    // Config blocks stored as JSON for now; typed via @laneforge/types in app code.
    { name: 'enabledModules', type: 'json' },
    { name: 'theme', type: 'json' },
    { name: 'integrations', type: 'json' },
  ],
};
