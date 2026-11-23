// Cache tags for the renderer's data cache. Every tag is namespaced by tenant so one tenant's
// revalidation never busts another's cache (no cross-tenant bleed). Shared by page-source (which
// tags its cached reads) and the revalidate route (which busts them).
export function pageTag(tenantId: string, path: string): string {
  return `page:${tenantId}:${path}`;
}

export function navTag(tenantId: string): string {
  return `nav:${tenantId}`;
}

/** Tags the tenant's page-list (its set of paths), busted when any page is added/removed/renamed —
 * so the sitemap picks up changes. */
export function tenantPagesTag(tenantId: string): string {
  return `pages:${tenantId}`;
}
