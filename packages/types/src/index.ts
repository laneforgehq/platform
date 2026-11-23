// @laneforge/types — shared, framework-agnostic TypeScript contracts for the platform.
// Type-only package: the public surface is types plus the `as const` status/provider
// vocabularies that are the single source for DB, API and UI (conventions §4). No logic.

export * from './statuses';
export * from './theme';
export * from './integrations';
export * from './tenant-manifest';

// Payload-generated collection types (Tenant, User, Config, …). Produced by
// `pnpm --filter @laneforge/payload generate:types`; do not edit by hand.
// Namespaced to avoid colliding generic names (Config/User/Auth) with hand-authored
// contracts: consume as `import { Payload } from '@laneforge/types'` → `Payload.Tenant`.
export * as Payload from './payload-types.generated';
