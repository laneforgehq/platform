# Spec: Phase 0 — Foundation

## Goal
Stand up the LaneForge platform skeleton end-to-end: a working pnpm + Turborepo workspace, the base toolchain and quality gates, the shared type/core/ui packages, Payload + Postgres with tenant isolation (RLS), tokenized theming, and a first Next.js app that renders a tenant from its manifest via SSR.

**Done =** a crawlable tenant home page served from config, with lint / types / tests green in CI.

## Non-goals
- No real mukeshvats content or visual design build (that's a later tenant-onboarding phase).
- No live integrations (WhatsApp / payments / Instagram / AI) — ports stubbed only.
- No AWS deploy automation (separate infra track).

## Tickets (dependency-ordered — frontier first)

### 01 — Scaffold package workspaces  `[type:chore]`  (blocked by: none)
Create the tree the workspace globs already point at: `apps/{web,app}`, `cms/payload`, `packages/{types,core,ui,blocks,adapters}`, `tenants/mukeshvats`. Each package gets `package.json` (name `@laneforge/<x>`, private), a `tsconfig.json` extending `../../tsconfig.base.json`, and a `src/index.ts` stub. Wire Turbo so the root scripts traverse every package.
**Acceptance:** `pnpm install && pnpm turbo run build lint typecheck test` exits 0; `turbo run build --dry` lists all packages in the graph.

### 02 — Quality gates & shared config  `[type:chore]`  (blocked by: 01)
Shared config package: ESLint (typescript-eslint + import + boundaries), Prettier, tsconfig presets, Vitest config. Pre-commit via the `setup-pre-commit` skill (Husky + lint-staged: prettier + eslint + typecheck). Apply `git-guardrails`. CI workflow (`.github/workflows/ci.yml`) running lint + types + tests on every PR.
**Acceptance:** a bad-format / `any` / deep-import change is blocked both locally (pre-commit) and in CI; a clean change passes.

### 03 — `@laneforge/types`  `[type:feature]`  (blocked by: 01)
Shared types: `TenantManifest` (`tenantId`, `domains[]`, `enabledModules[]`, theme tokens, integrations config) and the status unions per conventions §4 (`BookingStatus`, `PaymentStatus`, …). No runtime logic.
**Acceptance:** types compile and are imported by `core` with no circular dependency.

### 04 — Payload + Postgres baseline  `[type:feature]`  (blocked by: 01, 03)
`cms/payload`: Payload config on a single Postgres (Drizzle adapter). Collections: `tenants`, `users`. Migrations set up expand-contract. Generated Payload types flow into `@laneforge/types`.
**Acceptance:** `payload migrate` runs against a local Postgres; admin boots; a tenant row can be created and read.

### 05 — Tenancy core (`@laneforge/core`)  `[type:feature]`  (blocked by: 03, 04)
Domain->tenant resolution (middleware), tenant-context propagation, Postgres Row-Level Security keyed on `tenant_id`, tenant-manifest loader. Every data access is tenant-scoped.
**Acceptance:** a request on tenant A's domain can only read tenant A's rows — proven by a cross-tenant test that fails to read B's data.

### 06 — Design tokens (`@laneforge/ui` foundation)  `[type:feature]`  (blocked by: 01, 03)
Tokenized theme system: CSS variables / theme object driven by a tenant's manifest theme. Minimal primitives only (color, type, spacing) — no full component library yet.
**Acceptance:** changing a tenant's theme tokens changes rendered output with no code change.

### 07 — `apps/web` tenant home (SSR)  `[type:feature]`  (blocked by: 04, 05, 06)
Next.js App Router app wired to tenant resolution; renders a tenant home from its manifest plus a couple of blocks, server-rendered and crawlable (real HTML in view-source, JSON-LD stub).
**Acceptance:** fetching the tenant domain returns server-rendered HTML containing tenant content; Lighthouse SEO basics pass.

## How to run this
From Claude Code in the repo: `to-spec` this file -> `to-tickets` -> `implement-spec`. Tracker + labels per `CLAUDE.md`.
