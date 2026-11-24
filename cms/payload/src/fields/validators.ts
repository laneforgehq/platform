// Pure field validators shared by the tenant-scoped collections. Kept free of Payload types so
// they are unit-testable on their own; the collections wrap them as Payload `validate` functions.

const TENANT_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PAGE_PATH = /^\/[a-z0-9-]*(?:\/[a-z0-9-]+)*$/;
// http(s), root-relative, fragment, mailto or tel — rejects javascript:/data: and other schemes.
const SAFE_HREF = /^(https?:\/\/|\/|#|mailto:|tel:)/i;

export const isTenantSlug = (value: unknown): boolean =>
  typeof value === 'string' && TENANT_SLUG.test(value);

export const isPagePath = (value: unknown): boolean =>
  typeof value === 'string' && PAGE_PATH.test(value);

export const isSafeHref = (value: unknown): boolean =>
  typeof value === 'string' && SAFE_HREF.test(value);

// Payload `validate` returns `true` when valid, otherwise an error message string.
export const validateTenantSlug = (value: unknown): true | string =>
  isTenantSlug(value) ? true : 'Must be a kebab-case tenant slug (e.g. bluemango).';

export const validatePagePath = (value: unknown): true | string =>
  isPagePath(value)
    ? true
    : 'Must be a path starting with "/" (lowercase, hyphens), e.g. / or /about.';

export const validateNavHref = (value: unknown): true | string =>
  isSafeHref(value) ? true : 'Must be an http(s), root-relative, fragment, mailto or tel link.';

// Role keys are kebab-case identifiers, same shape as tenant slugs.
export const validateRoleKey = (value: unknown): true | string =>
  isTenantSlug(value) ? true : 'Must be a kebab-case role key (e.g. member, staff).';
