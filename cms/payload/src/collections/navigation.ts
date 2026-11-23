import type { CollectionConfig } from 'payload';

import { tenantContentAccess } from '../access';
import { tenantIdField } from '../fields/tenant-id';
import { validateNavHref } from '../fields/validators';
import { navRevalidateHooks } from '../hooks/revalidate';

// A tenant's navigation menu — config, like pages. One document per tenant holds the ordered
// menu items the renderer turns into a nav.
export const Navigation: CollectionConfig = {
  slug: 'navigation',
  admin: { useAsTitle: 'tenantId', defaultColumns: ['tenantId'] },
  access: tenantContentAccess,
  hooks: {
    afterChange: [navRevalidateHooks.afterChange],
    afterDelete: [navRevalidateHooks.afterDelete],
  },
  fields: [
    tenantIdField,
    {
      name: 'items',
      type: 'array',
      labels: { singular: 'Item', plural: 'Items' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true, validate: validateNavHref },
      ],
    },
  ],
};
