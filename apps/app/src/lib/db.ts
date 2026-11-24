// Lazily-created pg pool for the app plane's tenant lookup (host → tenant slug). Server-only.
import 'server-only';

import { Pool } from 'pg';

let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not set.');
    pool = new Pool({ connectionString });
  }
  return pool;
}
