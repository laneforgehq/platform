// Resolve the tenant for the current request: read the host (stamped by middleware, with a
// fallback), load the known manifests, and match via @laneforge/core's resolver. Wrapped in
// React cache() so layout, metadata and page share one DB round-trip per request.
import 'server-only';

import { cache } from 'react';
import { headers } from 'next/headers';
import { resolveTenant } from '@laneforge/core';
import type { TenantManifest } from '@laneforge/types';

import { loadAllTenantManifests } from './tenant-source';

export const getCurrentTenant = cache(async (): Promise<TenantManifest | null> => {
  const headerList = await headers();
  const host =
    headerList.get('x-tenant-host') ??
    headerList.get('x-forwarded-host') ??
    headerList.get('host') ??
    '';
  const manifests = await loadAllTenantManifests();
  return resolveTenant(host, manifests);
});
