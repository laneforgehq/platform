// Coerce a role's stored `permissions` (jsonb, untyped) into a clean string[] of permission keys.
// Pure so it unit-tests without the DB.
export function toPermissionKeys(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((key): key is string => typeof key === 'string') : [];
}
