// Resolve a customer's effective permission keys: look up their role (per tenant) and return the
// permission keys it grants. The dashboard builds the access context from this. Server-only.
import 'server-only';

import { getPool } from './db';
import { toPermissionKeys } from './permission-keys';

export async function resolvePermissionKeys(tenantId: string, roleKey: string): Promise<string[]> {
  const { rows } = await getPool().query<{ permissions: unknown }>(
    `SELECT permissions FROM roles WHERE tenant_id = $1 AND "key" = $2 LIMIT 1`,
    [tenantId, roleKey],
  );
  return toPermissionKeys(rows[0]?.permissions);
}
