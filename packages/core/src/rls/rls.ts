// Postgres Row-Level Security keyed on tenant_id (platform-architecture §3: isolation at
// the database, not just in app code). A table opts in with `enableTenantRlsSql`; each
// request/transaction declares its tenant with `setTenantContext`, and the policy then makes
// a query see only that tenant's rows — even if application code forgets to filter.
//
// NB: Postgres superusers and BYPASSRLS roles are never subject to RLS. Run migrations as the
// owner, but have the app runtime connect as an ordinary (non-superuser) role so policies bind.
import type { ClientBase, Pool, PoolClient } from 'pg';

import { AppError } from '../errors/app-error';

/** Postgres GUC (runtime setting) that carries the current tenant for RLS policies. */
export const TENANT_ID_SETTING = 'app.current_tenant_id';

/** Reject anything that is not a plain SQL identifier, before interpolating it into DDL. */
function assertIdentifier(name: string): string {
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) {
    throw new AppError('unsafe_sql_identifier', `Unsafe SQL identifier: ${name}`, 500);
  }
  return name;
}

/**
 * DDL that enables tenant isolation on a table with a text `tenant_id` column.
 * FORCE ROW LEVEL SECURITY applies the policy to the table owner too, so no connection
 * (not even the migration role) can bypass it. A missing tenant setting resolves to NULL,
 * which matches no row — isolation fails closed.
 */
export function enableTenantRlsSql(table: string): string {
  const safeTable = assertIdentifier(table);
  return [
    `ALTER TABLE ${safeTable} ENABLE ROW LEVEL SECURITY;`,
    `ALTER TABLE ${safeTable} FORCE ROW LEVEL SECURITY;`,
    `DROP POLICY IF EXISTS tenant_isolation ON ${safeTable};`,
    `CREATE POLICY tenant_isolation ON ${safeTable}`,
    `  USING (tenant_id = current_setting('${TENANT_ID_SETTING}', true))`,
    `  WITH CHECK (tenant_id = current_setting('${TENANT_ID_SETTING}', true));`,
  ].join('\n');
}

/**
 * Bind the current tenant for the active transaction. `set_config(..., true)` scopes the
 * setting to the transaction, so a pooled connection never leaks one request's tenant into
 * the next. Must be called inside a transaction (BEGIN) before touching tenant-scoped tables.
 */
export async function setTenantContext(client: ClientBase, tenantId: string): Promise<void> {
  await client.query('SELECT set_config($1, $2, true)', [TENANT_ID_SETTING, tenantId]);
}

/**
 * Run `fn` inside a transaction bound to `tenantId`: open a transaction, set the tenant
 * context, hand the callback a client whose every query is RLS-scoped to that tenant, then
 * commit (or roll back and rethrow on error). This is the connection-level glue between a
 * resolved tenant and the database — the intended way to do tenant-scoped data access.
 */
export async function withTenantTransaction<T>(
  pool: Pool,
  tenantId: string,
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await setTenantContext(client, tenantId);
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
