// @laneforge/core — tenancy, config loading and shared domain logic. Phase 0 surface:
// domain→tenant resolution, tenant-context propagation, the manifest loader port, and the
// Postgres RLS mechanism that keeps every tenant's data isolated at the database.
export { resolveTenant, normaliseHost } from './tenancy/resolve-tenant';
export {
  runWithTenant,
  getTenantContext,
  requireTenant,
  type TenantContext,
} from './tenancy/tenant-context';
export { loadTenantManifest, type TenantManifestSource } from './tenancy/manifest-loader';
export {
  TENANT_ID_SETTING,
  enableTenantRlsSql,
  setTenantContext,
  withTenantTransaction,
} from './rls/rls';
export { AppError, UnknownTenantError, MissingTenantContextError } from './errors/app-error';
