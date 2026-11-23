/**
 * @laneforge/core — tenancy, config loading and shared domain logic.
 * Phase 0: consumes the shared contracts from @laneforge/types; the resolver,
 * RLS and manifest loader land in ticket #5.
 */
import type { TenantManifest } from '@laneforge/types';

/**
 * A resolved tenant plus the runtime context derived from it. The tenancy core (#5)
 * attaches this to each request after domain→tenant resolution.
 */
export interface TenantContext {
  manifest: TenantManifest;
}
