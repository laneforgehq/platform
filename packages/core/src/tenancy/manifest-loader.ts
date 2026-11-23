// Tenant-manifest loader. Business code loads a manifest through a port, so the source
// (Payload/Postgres, a cache, or a test fake) can be swapped without touching callers
// (conventions §5 ports & adapters).
import type { TenantManifest } from '@laneforge/types';

import { UnknownTenantError } from '../errors/app-error';

/** Port: fetch a tenant's manifest by its id. Returns null when the tenant is unknown. */
export interface TenantManifestSource {
  load(tenantId: string): Promise<TenantManifest | null>;
}

/** Load a manifest, throwing a clear error when the tenant does not exist. */
export async function loadTenantManifest(
  tenantId: string,
  source: TenantManifestSource,
): Promise<TenantManifest> {
  const manifest = await source.load(tenantId);
  if (!manifest) {
    throw new UnknownTenantError(tenantId);
  }
  return manifest;
}
