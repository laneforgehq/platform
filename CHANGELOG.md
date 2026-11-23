# Changelog

All notable changes to this project are documented here. The project follows a
**per-phase release cadence**: each roadmap phase (see `docs/platform-architecture.md`)
is tagged and cut as a GitHub Release when its epic closes. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); versions are `0.MINOR.PATCH` while
pre-1.0 (one minor per phase).

## [Unreleased]

### Phase 1 — Core site (in progress)

Block registry, config→SSR renderer, and bluemango as the first live tenant.
Tracked by milestone "Phase 1 — Core site" (epic #17).

## [0.0.0] — Phase 0 — Foundation

Platform spine: pnpm + Turborepo workspace, toolchain and quality gates, shared
`@laneforge/types` / `core` / `ui` packages, Payload CMS on Postgres with
Row-Level Security tenant isolation, tokenized theming, and the SSR tenant-home
app rendering a tenant from its manifest. Epic #1.
