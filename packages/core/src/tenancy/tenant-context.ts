// Tenant-context propagation. Once middleware resolves the tenant for a request, the
// context is carried implicitly through async work via AsyncLocalStorage, so tenant-scoped
// code can read it without threading it through every call (conventions §5 "always tenant-scope").
import { AsyncLocalStorage } from 'node:async_hooks';

import type { TenantManifest } from '@laneforge/types';

import { MissingTenantContextError } from '../errors/app-error';

/** A resolved tenant plus the runtime context derived from it. */
export interface TenantContext {
  tenantId: string;
  manifest: TenantManifest;
}

const storage = new AsyncLocalStorage<TenantContext>();

/** Run `fn` (and everything it awaits) with `context` as the active tenant. */
export function runWithTenant<T>(context: TenantContext, fn: () => T): T {
  return storage.run(context, fn);
}

/** The active tenant context, or undefined outside any tenant scope. */
export function getTenantContext(): TenantContext | undefined {
  return storage.getStore();
}

/** The active tenant context, or throw — use before any tenant-scoped data access. */
export function requireTenant(): TenantContext {
  const context = storage.getStore();
  if (!context) {
    throw new MissingTenantContextError();
  }
  return context;
}
