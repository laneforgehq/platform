# Engineering Conventions & Coding Standards

The single rulebook for the platform monorepo — followed by every developer and every AI agent. If a rule here isn't enforced by tooling, it's a wish, not a rule.

## 1. Overview & enforcement

This is the one rulebook for the monorepo, followed by every developer and every AI agent. Consistency is the whole point: when everything is named, structured and typed the same way, both humans and agents can navigate any part of the codebase and extend it safely.

**Rules are enforced by tooling, not goodwill:**

- **Prettier** owns formatting (no debates about spaces/quotes — the formatter decides).
- **ESLint** owns code rules (naming, imports, boundaries, no `any`, no `console.log`).
- **tsc `--strict`** owns type safety.
- **CI** blocks any merge that fails lint, types or tests.
- The same rules are mirrored into an **`AGENTS.md` / `CLAUDE.md`** at the repo root so AI agents read and obey them, and into the ESLint config so violations fail automatically.

Guiding line: **a rule that isn't enforced by tooling is a wish, not a rule.** Anything in this doc that matters should have a lint rule or CI check behind it.

**Pinned toolchain (one runtime — Node, everywhere):**

- **Node 22 LTS** — the only runtime, in dev, CI and production containers. Pinned via `.nvmrc` and `engines`. No Bun or Deno runtime: all-in-one runtimes are avoided so Payload/Next native modules (sharp, pg, bcrypt) never surprise us in production.
- **pnpm 12** via Corepack — package manager and workspace linker. Pinned exactly in `package.json` `packageManager`; run `corepack use pnpm@latest` to match. Never `npm` / `yarn` / `bun install` in this repo.
- **Turborepo 2** — task orchestration and caching across the workspace (`turbo run <task>`).
- **Vitest** — the test runner (not `bun test` / Jest), run under Node.
- **TypeScript (strict)**, **ESLint**, **Prettier** — as detailed below.

## 2. Language & formatting

- **TypeScript in `strict` mode** everywhere; no `any` (use `unknown` + narrowing); no non-null `!` assertions except with a justifying comment.
- **Prettier** is the single formatter — 2-space indent, single quotes, semicolons, trailing commas, ~100-char lines. Never hand-format; run on commit (lint-staged).
- **ESLint** (typescript-eslint + import + boundaries plugins) for everything beyond formatting.
- **No `console.log`** in committed code — use the shared logger (§7). ESLint fails on it.
- **Prefer `const`**; `let` only when reassigned; never `var`.
- **Named exports** by default; a default export only where a framework requires it (e.g. a Next.js page).
- **No magic numbers/strings** — lift to a named constant or enum.
- **`async/await`**, not raw `.then()` chains; always handle rejections.

## 3. Naming conventions

The casing is decided per context — not personal taste. This table is the source of truth.

| Context                                              | Convention                  | Example                               |
| ---------------------------------------------------- | --------------------------- | ------------------------------------- |
| Variables, functions                                 | camelCase                   | `tenantConfig`, `resolveTenant()`     |
| Types, interfaces, enums, classes                    | PascalCase                  | `TenantConfig`, `BookingStatus`       |
| React components                                     | PascalCase                  | `ServiceGrid`, `CourseCatalogue`      |
| React hooks                                          | camelCase, `use` prefix     | `useTenant()`                         |
| True constants / env vars                            | UPPER_SNAKE_CASE            | `MAX_UPLOAD_MB`, `DATABASE_URL`       |
| Files & folders                                      | kebab-case                  | `service-grid.tsx`, `payment-port.ts` |
| DB tables & columns                                  | snake_case                  | `tenant_id`, `booking_status`         |
| API / JSON fields                                    | camelCase                   | `{ "tenantId": "..." }`               |
| Identifiers (block types, module keys, tenant slugs) | kebab-case                  | `service-grid`, `bluemango`           |
| Booleans                                             | `is`/`has`/`can` prefix     | `isEnabled`, `hasAccess`              |
| Branches                                             | kebab-case with type prefix | `feat/booking-flow`                   |

**Where underscores are used — and only here:**

- **Database** tables and columns: `snake_case` (SQL convention). This is where underscores live.
- **Environment variables** and **true constants**: `UPPER_SNAKE_CASE`.

**Everywhere else, no underscores.** TypeScript code is camelCase/PascalCase; files and public identifiers are kebab-case. The ORM (Payload/Drizzle) maps the DB's `snake_case` columns to camelCase fields in code, so the boundary is clean: `snake_case` in the database, `camelCase` the moment it's in TypeScript. No leading-underscore "private" names (use real access modifiers / module scope).

## 4. Statuses & enums

Statuses are never free text. Every status is a **fixed set** coded as a TypeScript string-literal union (and the matching Payload `select` options), stored as a lowercase `snake_case` string.

Rules:

- One status type per domain object; define it once and import it — never re-type the strings.
- Values are lowercase `snake_case` (`in_progress`, not `In Progress` or `InProgress`).
- Human-readable labels live in the UI layer, not in the stored value.
- Document the allowed **transitions**; invalid transitions are rejected in code, not just hoped against.

```typescript
// packages/core/src/domain/booking.ts
export const BOOKING_STATUSES = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

// allowed transitions (enforced by a guard, not convention)
export const BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled', 'no_show'],
  completed: [],
  cancelled: [],
  no_show: [],
};
```

The same pattern applies to `PaymentStatus` (`created / paid / failed / refunded`), `EnrolmentStatus`, etc. Deriving the Payload `select` options from the same `as const` array keeps the DB, the API and the UI in lockstep from one definition.

## 5. Architecture principles

- **SOLID, in practice:** each block, adapter and service has one responsibility; depend on interfaces (ports), not concrete implementations; small, composable units over big ones.
- **Ports & adapters:** all external systems (payments, messaging, social, AI) sit behind a port interface in `packages/adapters`. Business code calls the port; swapping a provider never touches business code.
- **Dependency direction is one-way:** `apps/*` depend on `packages/*`, never the reverse; `packages/core` holds domain logic and depends on **no UI**; `ui`/`blocks` never import `core` internals, only its public types. Enforced by import-boundary lint rules.
- **Config over code:** prefer composing existing blocks/modules via tenant config to writing new code. New code is for genuinely new capabilities, added to the shared library.
- **Always tenant-scope:** every query and mutation is scoped by `tenantId`; there is no un-scoped data access. (RLS backs this at the DB, but code must still pass tenant context.)
- **No business logic in UI:** components render props and raise events; logic lives in hooks, services or the server. A block is presentation + a typed props contract, nothing more.
- **Typed contracts at every boundary:** props, API payloads, port interfaces and DB models are all typed; nothing crosses a boundary as `any` or an untyped object.
- **Feature flags for release:** new behaviour ships behind a flag and is activated per tenant (see deployment doc), never a big-bang switch.

## 6. Repo structure & module boundaries

- **One block per folder** in `packages/blocks`, self-contained:

```text
packages/blocks/service-grid/
  service-grid.tsx      component (presentation only)
  schema.ts             typed props + Zod/validation schema
  service-grid.test.ts  tests
  index.ts              public export + registry registration
```

- **One adapter per folder** in `packages/adapters/<capability>/<provider>/`, each implementing the capability's port interface and nothing outside it.
- **Barrel exports:** every package exposes a single `index.ts` public surface. Other packages import from the package root (`@laneforge/blocks`), never reach into deep internal paths — enforced by `eslint-plugin-boundaries` / `no-restricted-imports`.
- **Shared types** live in `packages/types` (and generated Payload types); never redefine a shared shape locally.
- **No circular dependencies** (lint-enforced).
- **Co-locate** a unit's test, styles and types with the unit; don't scatter them.
- **Path aliases** (`@laneforge/*`), never long relative `../../../` chains.

## 7. Errors, logging & observability

- **Structured JSON logging via one shared logger** (`packages/core/logger`). Never `console.log`. Every log line carries `tenantId` and the current `traceId` so a log links to its trace.
- **Typed error classes** (e.g. `AppError` with a `code`, HTTP status and safe message); throw those, not bare strings. Map them to consistent API error responses at the edge.
- **Never swallow errors** — no empty `catch {}`. Catch to add context and rethrow, or handle explicitly and log.
- **Validate at boundaries:** every external input (API body, webhook, form, config) is validated with a schema (Zod) before use; inside the boundary, types are trusted.
- **Trace IO with OpenTelemetry:** wrap outbound calls (DB, adapters, external APIs) in spans; the OTel SDK propagates context so one request is one trace end-to-end.
- **Never log secrets or PII:** no tokens, passwords, card data, full emails or birth details in logs. The logger redacts a known deny-list; don't defeat it.
- **Log levels mean something:** `error` = needs attention, `warn` = recoverable oddity, `info` = key lifecycle events, `debug` = dev only. No noisy `info` in hot paths.

## 8. Testing, Git & agent rules

**Testing**

- Tests run on **Vitest** under Node 22. Every block and adapter ships with tests; files are `*.test.ts(x)` co-located with the unit.
- Unit tests for logic, integration tests for adapters/DB, a few e2e tests for critical flows (booking, enrol, auth).
- CI enforces a coverage floor; a PR that drops coverage below it fails.
- Tests are deterministic — no real network, no time/randomness without control.

**Git & PRs**

- Branches: `feat/*`, `fix/*`, `chore/*`, `refactor/*` (kebab-case).
- **Conventional Commits** (`feat:`, `fix:`, `chore:` …) — drives changelogs and semver.
- Every PR links its **GitHub issue** (GitHub Issues is the tracker for now; Plane deferred until multi-tenant volume justifies self-hosting), stays small and focused, and must pass CI (lint + types + tests) with one review before merge.
- Squash-merge to keep `main` history clean.

**Agent rules (non-negotiable)**

- Agents follow this document and the root `AGENTS.md`; the conventions here are the contract.
- An agent's PR must pass the same gates as a human's — lint, types, tests, boundaries — before it can merge. No exceptions for generated code.
- Add capabilities via the defined recipes: a **new block** = the one-block-per-folder shape (§6) with props schema + test; a **new adapter** = implement the port interface + test; a **new tenant** = a tenant spec/config, no code.
- An agent never invents a status value, a name casing, or a cross-package deep import — it uses the conventions above. If a rule is missing, it stops and asks rather than guessing.
