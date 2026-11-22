# LaneForge — Platform Monorepo

Read automatically by Claude Code / agents working in this repo. This is the operating contract. Full rules: `docs/engineering-conventions.md`. Architecture: `docs/platform-architecture.md`. Deploy/infra: `docs/deployment-and-system-design.md`.

## What this is
A multi-tenant platform ("software factory") for customer web + app portals: **one codebase, tenants as data** (not a repo per tenant). First tenant: `mukeshvats` (astrology/vastu). SEO/AEO-friendly via SSR/SSG.

## Toolchain (pinned — do not substitute)
- **Runtime:** Node 22 LTS only. **No Bun / Deno runtime.**
- **Package manager:** pnpm 12 via Corepack — `corepack use pnpm@latest`. Never `npm` / `yarn` / `bun install`.
- **Monorepo:** Turborepo 2 — `turbo run <task>`.
- **Language:** TypeScript (strict). **Tests:** Vitest.
- **Target stack:** Next.js (App Router) + Payload CMS + single Postgres (Row-Level Security by `tenant_id`).

## Conventions
Follow `docs/engineering-conventions.md` exactly — naming, statuses, ports-and-adapters, import boundaries, one-block-per-folder, always tenant-scope. An agent never invents a status value, a casing, or a cross-package deep import. If a rule is missing, stop and ask rather than guess.

## Agent pipeline (spec -> tickets -> implement)
**Tracker: GitHub Issues on `laneforgehq/platform`.** (Plane deferred until multi-tenant volume justifies self-hosting.)

Triage/label vocabulary:
- `ready-for-agent` — fully specified, agent-grabbable
- `blocked` — waiting on another ticket
- `in-progress`, `needs-review`, `human-needed`
- `type:feature`, `type:chore`, `type:fix`, `type:spike`

Flow:
1. **to-spec** — synthesize a spec from the design docs / conversation; publish as a GitHub issue labelled `ready-for-agent`.
2. **to-tickets** — break the spec into tracer-bullet sub-issues in dependency order; use GitHub native sub-issue / "Blocked by" links.
3. **implement-spec** — implement on one integration branch, frontier-first (unblocked tickets first); each ticket closed via its PR; run `code-review` before marking ready.

Every PR: links its GitHub issue, Conventional Commit title, passes lint + types + tests + boundaries, one review, squash-merge to `main`.

## Current state
Commit-zero is in: workspace shell (pnpm/turbo/tsconfig) + docs + vendored skills. The package tree (`apps/*`, `cms/*`, `packages/*`, `tenants/*`) does **not** exist yet — building it is Phase 0, ticket 01 (see `docs/specs/phase-0-foundation.md`).
