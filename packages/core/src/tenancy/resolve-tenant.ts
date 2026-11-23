// Domain → tenant resolution. A visitor hits a tenant's domain; this maps the request
// host to the owning tenant (platform-architecture §3). Pure and framework-agnostic so it
// can back Next.js middleware (apps/web, #8) or any other entry point.
import type { TenantManifest } from '@laneforge/types';

/** Normalise a Host header for comparison: strip port, lowercase, trim. */
export function normaliseHost(host: string): string {
  return host.trim().toLowerCase().split(':')[0] ?? '';
}

/** The tenant whose manifest lists `host` among its domains, or null if none matches. */
export function resolveTenant(
  host: string,
  manifests: readonly TenantManifest[],
): TenantManifest | null {
  const target = normaliseHost(host);
  if (!target) return null;
  for (const manifest of manifests) {
    if (manifest.domains.some((domain) => normaliseHost(domain) === target)) {
      return manifest;
    }
  }
  return null;
}
