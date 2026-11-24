# Spec: Phase 2 — App plane (customer auth + role-based access framework)

**Roadmap:** platform-architecture.md §9, Phase 2 — "App plane: dashboard … shared auth/session." **Reframed (brainstorm):** not bluemango-specific features (course player/booking dropped as too vertical), but the **generic machinery for what happens after a gate** — login, **role** (the primary axis), entitlement (post-payment), and integration. **Outcome:** a config-driven authenticated plane where a single gate primitive governs access to modules, menus, sections, fields, and actions.

## Goal

Stand up the authenticated plane (`apps/app`) and the generic access framework behind it:

- **Post-login:** tenant-scoped customer accounts (Payload auth); a protected dashboard.
- **Role-driven access (primary):** a customer has a **role**; a role grants a set of **permission keys**. Any UI element — a module, a menu item, a section, a **field**, or an **action/functionality** — declares what it `requires`, and is shown / hidden / disabled accordingly. One primitive (`can(permission)` / `<Gate requires={…}>`) used at every granularity.
- **Post-payment:** an **entitlement** model — a customer "has access to `<key>`." A **stubbed** unlock grants one (real payments are Phase 3); the entitlement records + unlock-on-grant flow are real.
- **Post-integration:** an element activates only when the tenant has that integration/module enabled (reuses `tenant.enabledModules`).

**Done =** a seeded customer signs in to bluemango's app host and sees a members dashboard where role gates fields/menus/actions (e.g. a `staff` menu item + a sensitive field hidden from a `member`) and an entitlement gate still unlocks a premium section — all config-driven, no code change; lint / types / tests green in CI.

## Decisions (locked, from brainstorm)

- **Auth:** a tenant-scoped `customers` **Payload auth collection**; `apps/app` authenticates via **Payload's auth API** (Payload-as-backend for the logged-in plane), not a reimplemented password flow. Session via `apps/app`'s cookie.
- **Access is role-driven and fine-grained:** roles grant permission keys; **fields and functionalities** (not just modules) gate on them, via one evaluation core and one `<Gate>`/`can()` primitive.
- **Roles are per-tenant config** — each tenant defines its own roles and the permission keys each grants (consistent with "tenants as data").
- **Payments stubbed:** a stub "unlock" grants an entitlement; real payment adapters are Phase 3.
- **Gating is app-plane only** — the public site (`apps/web`) is untouched.

## Non-goals

- No real payment, messaging, or AI integrations (Phase 3/4) — only the stub that grants entitlements and the flags that gate on integrations.
- No course player / booking or other vertical features.
- No gating or auth on the public `apps/web` plane.
- No custom-domain/TLS or deploy automation (separate track).

## Architecture notes

- **`apps/app`** (fills the Phase 0 stub): standalone Next App Router app, tenant-resolved from the host like `apps/web`. Holds login/logout, session, and the dashboard. Reads/writes auth, roles and entitlements through Payload's API; may read tenant config as `apps/web` does.
- **Access model (four axes, one core):** an element's `requires` may combine `auth` (logged in), `permission: <key>` (role-granted — the primary axis), `entitlement: <key>` (post-payment unlock), `integration: <key>` (tenant-enabled). A **pure** `evaluateAccess(requires, context)` → `{ status: 'allowed' | 'hidden' | 'locked' | 'unavailable', reason }`, where context = `{ customer, permissionKeys, entitlementKeys, enabledIntegrations }`. A `<Gate requires={…}>` component / `can(…)` helper wraps anything — module, menu item, section, field, or action — so the same check works at every granularity (hidden/disabled for a missing permission, locked for a missing entitlement).
- **`packages/modules`** (new, mirrors `packages/blocks`): the `moduleRegistry` of app-plane modules (manifest with `requires` + component + test) and the pure access core above.
- **Payload collections (tenant-scoped, RLS-aligned, generated types):**
  - `roles` — per tenant: a role `key`/name and the `permissions` (string keys) it grants.
  - `customers` — auth; `tenantId`; a `role` relationship.
  - `entitlements` — `tenantId`, `customerId`, `key`, `source: 'manual' | 'purchase-stub'`.
- Permission-key convention: `<area>:<action>` (e.g. `billing:view`, `payouts:edit`), `menu:<name>`, `field:<name>:<view|edit>`. The element author declares the key; the tenant's roles decide who holds it. Payments (Phase 3) later just become another way to grant an entitlement.

## Tickets (dependency-ordered — frontier first)

- **01 — Customer auth + `apps/app` shell** (blocked by: none) — **frontier**
  `customers` Payload auth collection (tenant-scoped, with a `role` relationship) + migration + types; `apps/app` as a Next app with login/logout, session via Payload's auth API, tenant-by-host, and a protected dashboard shell (unauthenticated → login).
  **Acceptance:** a seeded customer logs in at the tenant's app host and reaches the dashboard; logout works; an unauthenticated request is redirected to login.

- **02 — Access core + gate primitive + module registry** (blocked by: none) — **frontier**
  `packages/modules`: a pure `evaluateAccess(requires, context)` spanning `auth`/`permission`/`entitlement`/`integration`; a `<Gate requires={…}>` / `can(…)` primitive usable on a module, menu, section, field, or action; the `moduleRegistry` (one folder per module = manifest + component + test) and 1–2 sample modules. No IO.
  **Acceptance:** `evaluateAccess` returns the right status for every `requires` combination and granularity against a context; `<Gate>` renders/hides/disables accordingly; unit tests per case; the registry resolves modules by key.

- **03 — Roles & permissions** (blocked by: 01)
  `roles` Payload collection (per tenant: role key + granted permission keys) + migration + types; the `customers` `role` relationship wired; a way to resolve a customer's effective permission keys (tenant-scoped).
  **Acceptance:** a tenant's roles + their permissions persist and read back tenant-scoped; a customer resolves to their role's permission keys; types generate; seed can create roles.

- **04 — Entitlements + stub unlock** (blocked by: 01)
  `entitlements` Payload collection (tenant + customer scoped) + migration + types; a secured "unlock" action/route that grants an entitlement for the current customer (simulating a completed payment).
  **Acceptance:** unlock for a customer + key creates an entitlement; a customer's entitlement keys read back tenant-scoped; unauthorized unlock is rejected.

- **05 — Gated dashboard + bluemango demo** (blocked by: 02, 03, 04)
  `apps/app`: build the access context (customer, their role's permission keys, entitlement keys, tenant's enabled integrations) and render the tenant's enabled modules — with `<Gate>` applied down to menus, fields and actions. Seed bluemango: two roles (`member`, `staff`), a demo customer of each, an auth-only module, a role-gated menu item + field + action (staff-only), and an entitlement-gated premium section (unlock).
  **Acceptance:** the bluemango app host serves the members dashboard; a `staff` customer sees the staff menu/field/action and a `member` does not; the premium section is locked until the stub unlock, then renders — all with no code change.

## How to run this

From Claude Code in the repo: `to-tickets` this file → `implement-spec` frontier-first (01 ∥ 02, then 03 ∥ 04, then 05). Tracker + labels per `CLAUDE.md`. Run `code-review` (two-axis) before marking each ticket ready.
