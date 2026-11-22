# LaneForge — Multi-Tenant Portal Platform

This folder holds the design docs to start building a **software factory**: an AI-agent-driven system that produces SEO/AEO-friendly web + app portals for small-business customers, where each customer is a **tenant** composed spec-first from shared components.

## Stack (decided)

- **Frontend:** Next.js (App Router), TypeScript, server-rendered for SEO/AEO + a tokenized design system
- **Config store + backend:** Payload CMS (code-first, TypeScript, Next-native)
- **Database:** a single Postgres (relational + `JSONB`), tenant-isolated with Row-Level Security
- **Hosting (reference):** AWS — ECS Fargate + Aurora Serverless v2 + CloudFront
- **Dev workflow:** Plane ↔ GitHub ↔ AI agents; OpenTelemetry → SigNoz for observability
- **Repo:** pnpm + Turborepo monorepo, TypeScript end to end

## Documents (read in this order)

1. **docs/platform-architecture.md** — the logical design: tenancy model, config→SSR block model, stack, pluggable integrations + AI, security, repo layout, and the AI-agent spec workflow.
2. **docs/deployment-and-system-design.md** — the operational view on AWS: topology, request lifecycle, data/isolation, CI/CD (zero-downtime + deploy-dark + feature flags), scaling, security, and the dev-workflow + observability loops.
3. **docs/engineering-conventions.md** — the coding rulebook every dev and agent follows: language/formatting, naming (incl. where underscores are used), statuses & enums, architecture principles, module boundaries, errors/logging, testing, Git & agent rules.

## Still to create (the factory machinery)

- **Factory blueprint / operating model** — spec → agent → PR → review → deploy → observe; the human's supervise/approve role.
- **Spec system** — typed `platform-spec` and `tenant-spec` templates agents build from.
- **Repo scaffold + templates** — the Phase 0 monorepo plus block / adapter / tenant templates.
- **Agent roster + `AGENTS.md`** — scaffolder, block-builder, adapter-builder, reviewer, tenant-onboarder.
- **Backlog** — epics broken into agent-sized tasks, phased.
- **Definition of Done + review gates** — CI checks + review checklist.

## Note

The diagrams in these docs are written in Mermaid inside fenced code blocks; they render in any Mermaid-aware Markdown viewer (GitHub, VS Code with a Mermaid extension, etc.).
