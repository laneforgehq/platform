import type { Access } from 'payload';

// Access policy for tenant content. The public renderer must READ pages/navigation (it server-
// renders them), so reads are open; only authenticated admins may write. Per-tenant isolation of
// reads is enforced at query time by the `tenantId` filter and, for the public app's non-superuser
// connection, by the RLS policies in @laneforge/core (see packages/core/src/rls/rls.ts).
export const anyone: Access = () => true;
export const adminOnly: Access = ({ req }) => Boolean(req.user);

// Public content, administered by signed-in operators: anyone reads (the renderer must), only
// authenticated admins write. Shared by the tenant-scoped content collections.
export const tenantContentAccess = {
  read: anyone,
  create: adminOnly,
  update: adminOnly,
  delete: adminOnly,
};
