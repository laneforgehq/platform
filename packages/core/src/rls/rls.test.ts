// The acceptance test for tenancy isolation: a request bound to tenant A can only ever read
// tenant A's rows — reading B's returns nothing — enforced by Postgres RLS, not app filters.
//
// RLS is bypassed by superusers and BYPASSRLS roles, so the assertions run under a dedicated
// non-privileged role (`SET LOCAL ROLE app_user`) — exactly how the app connects in production
// (migrations run as the owner; the app runtime connects as a role subject to RLS).
//
// Needs a real Postgres. Skipped when DATABASE_URL is unset so the unit suite still runs
// anywhere; CI provides a postgres service, and locally the docker-compose database satisfies it.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';

import { enableTenantRlsSql, setTenantContext, withTenantTransaction } from './rls';

const connectionString = process.env.DATABASE_URL;

describe.skipIf(!connectionString)('tenant RLS isolation', () => {
  const pool = new Pool({ connectionString });

  beforeAll(async () => {
    const client = await pool.connect();
    try {
      await client.query('DROP TABLE IF EXISTS rls_demo');
      await client.query(
        'CREATE TABLE rls_demo (id serial PRIMARY KEY, tenant_id text NOT NULL, note text)',
      );
      await client.query(enableTenantRlsSql('rls_demo'));

      // A non-superuser role that is subject to RLS (the production app connects as one).
      await client.query(
        "DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'app_user') THEN CREATE ROLE app_user; END IF; END $$;",
      );
      await client.query('GRANT USAGE ON SCHEMA public TO app_user');
      await client.query('GRANT SELECT ON rls_demo TO app_user');

      // Seed as the superuser (bypasses RLS) so both tenants' rows exist.
      await client.query(
        "INSERT INTO rls_demo (tenant_id, note) VALUES ('tenant-a','a1'),('tenant-a','a2'),('tenant-b','b1')",
      );
    } finally {
      client.release();
    }
  });

  afterAll(async () => {
    await pool.query('DROP TABLE IF EXISTS rls_demo');
    await pool.end();
  });

  /** Read under a given tenant as the RLS-subject role, tx-scoped so the pool stays clean. */
  async function readAs<T extends object>(tenantId: string, sql: string): Promise<T[]> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SET LOCAL ROLE app_user');
      await setTenantContext(client, tenantId);
      const result = await client.query<T>(sql);
      await client.query('COMMIT');
      return result.rows;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  it('sees only the active tenant rows', async () => {
    const rows = await readAs<{ tenant_id: string }>('tenant-a', 'SELECT tenant_id FROM rls_demo');
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.tenant_id === 'tenant-a')).toBe(true);
  });

  it('cannot read another tenant rows even when querying for them directly', async () => {
    const rows = await readAs('tenant-a', "SELECT * FROM rls_demo WHERE tenant_id = 'tenant-b'");
    expect(rows).toHaveLength(0);
  });

  it('isolates the other tenant symmetrically', async () => {
    const rows = await readAs<{ note: string }>('tenant-b', 'SELECT note FROM rls_demo');
    expect(rows).toHaveLength(1);
    expect(rows[0]?.note).toBe('b1');
  });

  it('with no tenant set, the policy fails closed (sees nothing)', async () => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SET LOCAL ROLE app_user');
      const rows = (await client.query('SELECT * FROM rls_demo')).rows;
      await client.query('COMMIT');
      expect(rows).toHaveLength(0);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  });

  it('withTenantTransaction binds the tenant for the callback', async () => {
    const setting = await withTenantTransaction(pool, 'tenant-x', async (client) => {
      const result = await client.query<{ value: string | null }>(
        "SELECT current_setting('app.current_tenant_id', true) AS value",
      );
      return result.rows[0]?.value ?? null;
    });
    expect(setting).toBe('tenant-x');
  });
});
