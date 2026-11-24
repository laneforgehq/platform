# Changelog

All notable changes to this project are documented here. The project follows a
**per-phase release cadence**: each roadmap phase (see `docs/platform-architecture.md`)
is tagged and cut as a GitHub Release when its epic closes. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); versions are `0.MINOR.PATCH` while
pre-1.0 (one minor per phase).

## [Unreleased]

_Nothing yet._

## [0.1.0] — Phase 1 — Core site

First SEO-native site live; proves config→SSR. Epic #17.

- **Block registry** (`@laneforge/blocks`): a `blockRegistry` + fail-safe `renderBlocks`, and
  SEO-aware blocks — Hero, RichText, ServiceGrid, FAQ, CTA, Testimonials, Gallery, Form (with a
  stub `FormSubmissionPort` in `@laneforge/adapters`). FAQ/ServiceGrid emit JSON-LD.
- **Pages & Navigation** collections in Payload: tenant-scoped config (ordered `{ type, props }`
  blocks + SEO), generated types, seeded content.
- **Config-driven renderer** (`apps/web`): host → tenant → page config → blocks → crawlable HTML
  - per-page SEO; unknown path 404s.
- **On-demand revalidation + caching**: tenant-tagged data cache busted by secured Payload hooks,
  so edits appear with no deploy.
- **bluemango** live as tenant #1: orange theme, five pages (home/services/about/faq/contact), a
  working contact form.
- **Tenant SEO surface**: per-tenant sitemap + robots, canonical/OG/Twitter, site-level
  Organization/WebSite JSON-LD.

## [0.0.0] — Phase 0 — Foundation

Platform spine: pnpm + Turborepo workspace, toolchain and quality gates, shared
`@laneforge/types` / `core` / `ui` packages, Payload CMS on Postgres with
Row-Level Security tenant isolation, tokenized theming, and the SSR tenant-home
app rendering a tenant from its manifest. Epic #1.
