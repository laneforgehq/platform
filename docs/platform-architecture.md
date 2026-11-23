# Platform Architecture — Multi-Tenant Portal Framework

A reusable platform for standing up SEO/AEO-friendly web + app portals for small-business customers, composed spec-first from shared components and built by AI agents. **bluemango.com is tenant #1.**

## 1. Overview & principles

The goal is one platform that stands up a SEO/AEO-friendly web + app portal for a new small-business customer mostly by **configuration**, not by a fresh build each time. Each customer is a **tenant**; `bluemango.com` is tenant #1 and the reference implementation.

Guiding principles:

- **Spec/config-first.** A customer's pages, menus, services and content are data composed from a library of fundamental components. Standing up or changing a customer is mostly editing config, not writing UI.
- **Server-rendered.** The public surface is rendered on the server so it is fully crawlable — the one thing Sambuq's client-rendered Flutter canvas could not do. Config-driven and SEO-friendly are independent axes; we keep the first and fix the second by rendering config on the server.
- **SOLID & reusable.** Fundamental blocks and integration adapters have single responsibilities and clean interfaces, so new features are _composed_, and new capabilities are _added once_ and reused by every tenant.
- **Hybrid multi-tenancy.** One shared codebase and platform core; per-tenant config + theme; a thin custom-module escape hatch for the ~10% a customer genuinely needs bespoke.
- **Agent-buildable.** The framework is defined tightly enough (typed schemas, conventions, tests) that AI agents can implement from a complete spec.

**Decided stack:** Payload CMS (config store + backend) on a single Postgres, Next.js (App Router) for the server-rendered frontend, a tokenized design system, per-tenant custom domains.

## 2. Architecture at a glance

A visitor hits a tenant's domain; middleware resolves which tenant that domain belongs to; the Next.js renderer pulls that tenant's config from Payload and server-renders the page. Everything — config, content, transactions — lives in one Postgres. Integrations and AI are pluggable adapters the platform calls through stable interfaces.

```mermaid
flowchart TB
  V(["Visitor / Google / AI engines"]) --> MW
  subgraph Edge [Next.js]
    MW["Middleware: domain -> tenant"] --> R["Renderer: config -> blocks (SSR/SSG)"]
    APP["Authenticated app (dashboard, learn, book)"]
  end
  R --> PL
  APP --> PL
  subgraph Core ["Payload (config + backend API, auth, RBAC)"]
    PL["Collections: tenants, pages, services, courses, bookings..."]
  end
  PL --> DB[(Postgres - one DB, tenant-isolated)]
  PL --> ADP["Adapter layer (ports and adapters)"]
  ADP --> MSG["Messaging: WhatsApp"]
  ADP --> PAY["Payments: Razorpay / Stripe"]
  ADP --> SOC["Social: Instagram"]
  ADP --> AI["AI: RAG chatbot + LLM"]
```

The public renderer and the authenticated app are two faces of the same Next.js layer; Payload is the shared brain; the adapter layer keeps every external service swappable.

## 3. Tenancy, custom domains & isolation

**Model (hybrid):** one shared codebase and platform core; each tenant is a row + its config, theme tokens and enabled capabilities; a thin custom-module escape hatch covers genuinely bespoke needs.

**Domain resolution:** every tenant runs on its own domain (required for their SEO). Next.js middleware reads the request host, looks up the tenant, and attaches `tenantId` to the request context; the renderer and all queries are scoped to it.

**Custom domains + TLS:** tenants point their domain at the platform; TLS is issued automatically (Vercel domains API if hosted there, or Caddy / cert-manager self-hosted). Onboarding a domain is a config + DNS step, not a deploy.

**Data isolation (one Postgres):**

- Every tenant-scoped table carries a `tenant_id`.
- **Postgres Row-Level Security (RLS)** enforces isolation at the database, not just in app code — a query can only see its tenant's rows even if application code slips. The tenant context is set per request/connection.
- Large or sensitive tenants can later be promoted to a dedicated schema or database without changing the app model.

This keeps small-business tenants cheap (shared infra) while making a hard isolation guarantee the default.

## 4. Config & component model

This is the heart of the platform and the answer to "how do I add a menu without a UI build."

**Block registry.** A library of fundamental, SEO-aware components — `Hero`, `ServiceGrid`, `CourseCatalogue`, `FAQ`, `Form`, `RichText`, `Testimonials`, etc. Each renders real HTML and emits the right schema.org markup. Each is a single-responsibility React component with a typed props contract.

**A page is config.** A page = an ordered list of `{ block, props }` plus SEO fields, stored per tenant. Navigation/menus are config too. So:

- **New menu item or page** = a config edit -> revalidate -> it appears as server-rendered, crawlable HTML. **No build, no deploy.**
- **A brand-new block type** (one the registry doesn't have) = code, written **once**, added to the shared library, then available to every tenant as config. That is the only thing that needs a deploy — and it is exactly the AI-agent job.

**Render flow:**

```mermaid
flowchart LR
  A["Request: tenant domain + path"] --> B["Load page config from Payload"]
  B --> C["Resolve each block -> registry component"]
  C --> D["Server-render to HTML + JSON-LD"]
  D --> E["Cache (SSG/ISR)"]
  F(["Config edit in Payload admin"]) -->|on-demand revalidate| E
```

**Freshness.** Pages are statically generated and cached (fast and cheap for small-business traffic); a config change fires on-demand revalidation for just the affected pages, so content updates go live without a redeploy.

**Public vs app.** The same block/config idea powers both planes, but only the public plane must be SSR for SEO; the authenticated app can render more dynamically since it's behind login.

## 5. Stack, data & design system

- **Payload CMS** — code-first collections (schema in TypeScript), Next.js-native, auto-generated admin panel + REST/GraphQL + typed APIs. It serves as both the **config store** (tenants, pages, nav, theme) and the **app backend** (services, courses, bookings, enrolments) with built-in auth, access control and hooks. Whether a separate service layer is also needed is an open decision (see §9).
- **Postgres (single DB)** — relational tables for transactional data (integrity where money changes hands) + `JSONB` columns for flexible page/block config. One engine, both shapes, one ops story.
- **Next.js (App Router)** — the SSR/SSG renderer for the public plane and the shell for the authenticated app; React Server Components keep pages light.
- **State** — React Query for server state, Zustand/Context for UI state on the app plane.
- **Design system** — one tokens source (colour, type, spacing, radius) → CSS variables / Tailwind theme, themed per tenant. The block library consumes tokens, so "pixel-perfect" and "reusable" stop fighting: same components, per-tenant skin. The bluemango orange system is the first theme.
- **Typed contracts everywhere** — generated types from Payload flow into blocks and adapters, which is what makes the codebase safe for agents to extend.

## 6. Pluggable capabilities: integrations & AI

Everything external is a **port (internal interface) + adapters (implementations)**. The platform codes against the port; each integration is a swappable module; tenants enable the ones they need and supply their own credentials. New capability = new adapter, nothing else changes — the SOLID core of the whole thing.

| Capability | Port            | Example adapters               | Notes                                                                |
| ---------- | --------------- | ------------------------------ | -------------------------------------------------------------------- |
| Messaging  | `MessagingPort` | WhatsApp Cloud API, SMS, email | Templated, webhook-driven delivery/receipts                          |
| Payments   | `PaymentPort`   | Razorpay, Stripe               | **Provider-hosted checkout only** — platform never touches card data |
| Social     | `SocialPort`    | Instagram Graph, YouTube       | Publish/fetch per tenant                                             |
| AI         | `AssistantPort` | OpenAI / Anthropic / Gemini    | Per-tenant chatbot                                                   |

**AI as a first-class capability.** Each tenant can enable a **RAG chatbot grounded in its own content** — its services, courses, FAQs, articles are embedded into a vector store; the assistant answers only from that tenant's corpus. This reuses the RAG-as-MCP pattern already built on Atlas Vector Search; here the vector store can be Postgres `pgvector` (keeps it in the one DB) or a managed vector service.

**Per-tenant config & secrets.** Which capabilities are on, and their credentials, live per tenant (secrets in a vault, never in config rows). A tenant with no payment provider simply has no `PaymentPort` adapter bound.

## 7. Security

- **Tenant isolation at the database**, not just in app code: Postgres RLS so a query can only ever see its tenant's rows (§3). App-layer scoping on top, defence in depth.
- **Per-tenant RBAC** via Payload access control — roles and field/collection/document-level rules; a tenant admin manages only their own tenant.
- **Secrets in a vault** (integration credentials, API keys), referenced by the tenant record, never stored in config rows or committed.
- **Auth:** OTP (email/phone), no passwords; a session cookie on the parent domain so it carries across `bluemango.com` ↔ `app.bluemango.com`; `HttpOnly` / `Secure` / `SameSite`.
- **Payments stay out of PCI scope** — provider-hosted checkout means card data never touches the platform; you handle only tokens and webhooks.
- **Standard platform hygiene:** rate limiting at the edge, input validation on every port, audit logging of admin and transactional actions, encrypted backups.

## 8. Building it: repo layout & agent workflow

**Monorepo (pnpm + Turborepo):**

```text
apps/
  web/        Next.js public renderer (SSR/SSG, middleware, block renderer)
  app/        authenticated app plane (dashboard, learn, booking)
cms/
  payload/    Payload config: collections, access control, hooks
packages/
  blocks/     the block registry (one folder per block + its props schema + tests)
  ui/         design-system primitives + tokens/theming
  adapters/   ports + adapters (messaging, payments, social, ai)
  core/       tenancy, auth/session, config loader, shared domain logic
  types/      generated + shared TypeScript types
tenants/
  bluemango/ tenant spec + seed config + theme (tenant #1)
```

**Two spec levels** — this is what makes it agent-buildable:

1. **Platform specs** extend the shared library: "add a `Testimonials` block", "add a Razorpay `PaymentPort` adapter". An agent implements against the existing conventions — props schema, the component, its SEO markup, tests — and it becomes available to all tenants.
2. **Tenant specs** compose an existing library into a customer: brand/theme, pages (block lists), services, courses, enabled capabilities. An agent (or an onboarding flow) turns a brief into the tenant's seed config. bluemango is the worked example.

**What makes agents reliable here:** a tight, typed spec schema; one-block-per-folder with a required props contract and tests; conventions enforced by lint/CI; and generated types so a mistake fails at compile time. This is the natural next step for the existing Codex feature-request / bug-fix skills — add a "new-block" and "new-adapter" scaffold skill, and a "new-tenant-from-brief" skill.

## 9. Roadmap & open decisions

| Phase | What                                                                                    | Outcome                                       |
| ----- | --------------------------------------------------------------------------------------- | --------------------------------------------- |
| 0     | Monorepo skeleton, Payload + Postgres, tenancy core (domain→tenant, RLS), design tokens | Platform spine stands up                      |
| 1     | Core block registry + renderer; build bluemango as tenant #1 (public site)              | First SEO-native site live; proves config→SSR |
| 2     | App plane: dashboard, course player, in-app booking; shared auth/session                | Tenant #1 full product                        |
| 3     | Adapter layer: payments, WhatsApp; per-tenant secrets                                   | Transactions + messaging                      |
| 4     | AI capability: per-tenant RAG chatbot (`pgvector`)                                      | AI features live                              |
| 5     | Agent scaffolds (new-block, new-adapter, new-tenant-from-brief); onboard tenant #2      | Replication proven                            |

**Open decisions:**

- **Payload-as-backend vs a separate service layer.** Start with Payload-as-backend (collections + hooks) and add a thin service only when custom domain logic (payment orchestration, complex workflows) demands it. Revisit at Phase 3.
- **Hosting:** Vercel (easiest Next + domains + TLS) vs self-host (Cloudflare/EC2 + Caddy) for cost/control. Small-biz cost model may favour self-host at scale.
- **Vector store:** `pgvector` (stay in one DB) vs a managed service — decide at Phase 4.
- **India-first specifics:** Razorpay as default payment adapter, WhatsApp Cloud API, and any data-residency expectations for customers.
