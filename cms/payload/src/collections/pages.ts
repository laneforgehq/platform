import type { CollectionConfig } from 'payload';

import { tenantContentAccess } from '../access';
import { tenantIdField } from '../fields/tenant-id';
import { validatePagePath } from '../fields/validators';
import { pageRevalidateHooks } from '../hooks/revalidate';

// A page is config (platform-architecture §4): a tenant-scoped path with SEO fields and an
// ordered list of blocks (`{ type, props }`). `type` is the registry vocabulary from
// @laneforge/blocks; `props` is validated at render time by that block's schema (fail-safe),
// so the CMS layer stays decoupled from the presentation layer and stores blocks as JSON.
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'path', 'tenantId'] },
  access: tenantContentAccess,
  hooks: {
    afterChange: [pageRevalidateHooks.afterChange],
    afterDelete: [pageRevalidateHooks.afterDelete],
  },
  fields: [
    tenantIdField,
    {
      name: 'path',
      type: 'text',
      required: true,
      index: true,
      validate: validatePagePath,
      admin: { description: 'URL path, e.g. / or /about. Unique per tenant.' },
    },
    { name: 'title', type: 'text', required: true },
    {
      name: 'seo',
      type: 'group',
      fields: [
        { name: 'metaTitle', type: 'text' },
        { name: 'metaDescription', type: 'textarea' },
      ],
    },
    {
      name: 'blocks',
      type: 'array',
      label: 'Blocks',
      labels: { singular: 'Block', plural: 'Blocks' },
      fields: [
        {
          name: 'type',
          type: 'text',
          required: true,
          admin: {
            description:
              'A block type from the @laneforge/blocks registry (e.g. hero). Validated at render time.',
          },
        },
        { name: 'props', type: 'json' },
      ],
    },
  ],
};
