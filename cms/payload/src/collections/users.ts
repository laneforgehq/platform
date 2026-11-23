import type { CollectionConfig } from 'payload';

// Auth-enabled users collection — backs admin login (payload.config admin.user).
export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: { useAsTitle: 'email' },
  fields: [{ name: 'name', type: 'text' }],
};
