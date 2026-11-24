import path from 'path';
import { fileURLToPath } from 'url';

import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { buildConfig } from 'payload';
import sharp from 'sharp';

import { Customers } from './collections/customers';
import { Navigation } from './collections/navigation';
import { Pages } from './collections/pages';
import { Roles } from './collections/roles';
import { Tenants } from './collections/tenants';
import { Users } from './collections/users';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Users, Customers, Roles, Tenants, Pages, Navigation],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  sharp,
  typescript: {
    // Generated Payload types flow into @laneforge/types as plain interfaces.
    // `declare: false` omits the `declare module 'payload'` augmentation so the types
    // package stays a leaf (no dependency back on payload → no circular dependency).
    declare: false,
    outputFile: path.resolve(dirname, '../../../packages/types/src/payload-types.generated.ts'),
  },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Local dev depends on committed migrations (expand-contract), not Drizzle push.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
});
