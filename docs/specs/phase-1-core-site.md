# Spec: Phase 1 — Core site (block registry, config→SSR renderer, bluemango live)

**Roadmap:** platform-architecture.md §4 roadmap, Phase 1 — "Core block registry + renderer; build bluemango as tenant #1 (public site)." **Outcome:** first SEO-native site live; proves config→SSR.

## Goal

Turn the Phase 0 spine (tenancy, RLS, tokens, SSR shell) into a working config-driven site: a **block registry** of SEO-aware components, **pages stored as config in Payload** (ordered `{ block, props }` + SEO fields), a **renderer** that resolves config → blocks → crawlable HTML + schema.org, **on-demand revalidation** so a config edit appears with no deploy, and **bluemango** wired up as the first live tenant.

**Done =** editing a bluemango page in Payload admin revalidates and changes the server-rendered, crawlable HTML with no deploy; bluemango's representative pages (home, services, about, FAQ, contact) are live, themed with the orange system, and pass Lighthouse SEO basics; lint / types / tests green in CI.

## Decisions (locked)

- **Page source:** Payload `pages` collection (JSONB ordered blocks + SEO), edited in admin, with on-demand revalidate — not config-as-code.
- **Block set (fuller):** `Hero`, `RichText`, `ServiceGrid`, `FAQ`, `CTA`, `Testimonials`, `Gallery`, `Form`. `Form` renders and posts to a **stubbed messaging/forms adapter port** (no live delivery this phase).
- **bluemango content:** representative (plausible placeholder) copy/images across home, services, about, FAQ, contact — enough to be live and crawlable. Polished real content + visual-design build stay in the later tenant-onboarding phase.

## Non-goals

- No authenticated app plane (`apps/app` stays a stub) — public renderer only.
- No live integrations: `Form` uses a stub adapter; no payments / WhatsApp / AI.
- No custom-domain TLS automation or hosting/deploy automation (separate infra track).
- No visual-design polish or final bluemango brand content (tenant-onboarding phase).

## Architecture notes

- **A page is config** (§4): `page = { path, seo, blocks: [{ type, props }] }`, tenant-scoped, stored in Payload with blocks as JSONB. Navigation/menus are config too.
- **Registry** (`packages/blocks`): one folder per block = typed props schema (Zod) + single-responsibility React component emitting real HTML + schema.org. A `blockRegistry` maps `type → { component, schema }`; unknown/invalid blocks fail safe (skipped + reported), never crash the page.
- **Render flow** (§4): request → load page config from Payload (tenant-scoped) → resolve each block via registry → server-render HTML + JSON-LD → ISR; a config edit fires an afterChange hook → on-demand revalidate the tenant path.
- Blocks consume `@laneforge/ui` tokens; nothing deep-imports across package boundaries (conventions §6). Generated Payload types route through `@laneforge/types`.

## Tickets (dependency-ordered — frontier first)

Tracked as native sub-issues of the Phase 1 epic. Dependency order:

- **01 — Block registry + core blocks** (blocked by: none) — **frontier**
  `packages/blocks`: the registry pattern (one folder per block, Zod props schema, component, test) + `Hero`, `RichText`, `ServiceGrid`, `FAQ`, `CTA`. Migrate the two inline blocks out of `apps/web`. Each emits real HTML + appropriate schema.org; `blockRegistry` resolves `type → { component, schema }`; invalid props fail safe.
  **Acceptance:** rendering a block by `{ type, props }` through the registry produces the expected static HTML + schema.org; invalid/unknown types are skipped, not thrown; unit tests per block.

- **02 — Remaining blocks + forms port** (blocked by: 01)
  `Testimonials`, `Gallery`, and `Form`. Add a `FormSubmissionPort` to `packages/adapters` with a stub (logs/no-ops) implementation; `Form` posts to it via a server action/route. All registered in `blockRegistry`.
  **Acceptance:** the three blocks render via the registry; submitting a `Form` calls the stub port and returns a success state; unit tests per block + port.

- **03 — Pages & Navigation collections** (blocked by: 01)
  `cms/payload`: tenant-scoped `pages` (path, title, SEO fields, ordered `blocks` JSONB using the registry's `type` vocabulary) and `navigation` (ordered menu items). Tenant-scoped access control (RLS-aligned); generated types into `@laneforge/types`.
  **Acceptance:** a `pages` row with an ordered block list and a `navigation` row persist and read back tenant-scoped; types generate; seed can create one.

- **04 — Config-driven renderer** (blocked by: 02, 03)
  `apps/web`: resolve tenant + path → load the page from Payload (tenant-scoped) → render its ordered blocks via the registry → per-page SEO (title/description/canonical/OG) + per-block JSON-LD; render nav from `navigation`; unknown path → 404. Renders `force-dynamic` for now — ISR + per-tenant cache keying moves to ticket 05, since the tenant is resolved from the host and correct caching needs a host-scoped cache key (the same keying revalidation busts).
  **Acceptance:** visiting a seeded tenant path returns server-rendered HTML containing the composed blocks + JSON-LD (real HTML in view-source); unknown path 404s; changing a page's block list changes output.

- **05 — On-demand revalidation + caching** (blocked by: 04)
  Cache the renderer's tenant-scoped reads in Next's data cache, tagged per tenant (so no cross-tenant bleed). (Page-level static ISR isn't viable here: the tenant is resolved from the host, which forces dynamic rendering — so caching is at the data layer, keyed/tagged by tenant.) Then Payload `afterChange`/`afterDelete` hooks on `pages`/`navigation` → call a secured revalidate route in `apps/web` → bust the affected tenant's tag so content refreshes with no deploy.
  **Acceptance:** a seeded path is served from the data cache (DB not re-queried every request) without cross-tenant bleed; editing a page in admin (or via API) revalidates and the next request returns the updated content, with no rebuild; the revalidate route rejects unauthorized calls.

- **06 — bluemango tenant: theme, nav & pages** (blocked by: 04)
  `tenants/bluemango` + seed: the orange theme tokens, a navigation menu, and representative pages (home, services, about, FAQ, contact) composed from the block set, seeded for the bluemango tenant.
  **Acceptance:** the bluemango domain serves all five pages server-rendered, themed with the orange system, navigable; content is representative placeholder, coherent as a site.

- **07 — Tenant SEO surface** (blocked by: 04, 06)
  `apps/web`: per-tenant `sitemap.xml` + `robots.txt`, canonical + Open Graph/Twitter tags, and the Organization/WebSite JSON-LD at the site level.
  **Acceptance:** bluemango exposes a valid tenant-scoped sitemap and robots; Lighthouse SEO basics pass on the home page.

## How to run this

From Claude Code in the repo: `to-tickets` this file → `implement-spec` frontier-first. Tracker + labels per `CLAUDE.md`. Run `code-review` (two-axis) before marking each ticket ready.
