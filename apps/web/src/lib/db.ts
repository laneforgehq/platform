// Shared, lazily-created pg pool for the app's tenant-scoped reads (tenants registry + page
// config). Server-only. Lives here so tenant-source and page-source share one pool.
import 'server-only';

import { Pool } from 'pg';
import { AppError } from '@laneforge/core';

let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new AppError('missing_database_url', 'DATABASE_URL is not set.', 500);
    }
    pool = new Pool({ connectionString });
  }
  return pool;
}
