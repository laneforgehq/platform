# Deployment & System Design — Portal Framework on AWS

The operational view of the multi-tenant portal platform: how it runs, deploys and scales on AWS. Pairs with the platform architecture doc (logical design). bluemango is tenant #1.

## 1. Overview & scope

This is the operational view of the platform — how it runs, deploys and scales on AWS. It pairs with the platform architecture doc (the logical design); here we answer the three questions that matter at scale:

- **One deployment for many tenants** — ~50 to start, the same shape at 500. Tenants share infrastructure; cost grows sub-linearly per tenant.
- **Deploys are zero-downtime** — a global code deploy never takes any tenant offline.
- **Deploy is decoupled from release** — new features ship dark and are activated per tenant via the manifest, so "deploy globally" never means "release to everyone at once."

The reference deployment below uses AWS-native services (ECS Fargate + Aurora + CloudFront). The same design runs on Vercel for the Next.js layer if you later want lower ops; the principles don't change.

## 2. Architecture at a glance

One multi-tenant stack. CloudFront serves most public traffic from the edge; only cache misses and the authenticated app reach compute; everything persists in one Aurora Postgres.

```mermaid
flowchart TB
  U(["Visitors / all tenant domains"]) --> R53["Route 53 DNS"]
  R53 --> CF["CloudFront CDN + WAF"]
  CF -->|cache miss| ALB
  subgraph VPC["AWS VPC"]
    subgraph PUB["Public subnet"]
      ALB["ALB + ACM TLS"]
    end
    subgraph PRIV["Private subnets"]
      ECS["ECS Fargate: Next.js + Payload (auto-scaled)"]
      WRK["Workers: SQS consumers"]
    end
    DB[("Aurora Serverless v2 - Postgres + pgvector")]
  end
  ALB --> ECS
  ECS --> DB
  WRK --> DB
  ECS --> Q["SQS queue"] --> WRK
  ECS --> SM["Secrets Manager"]
  ECS --> S3[("S3 assets + uploads")]
  CF --> S3
  ECS --> CW["CloudWatch logs/metrics"]
  ECR["ECR image registry"] -.deploy.-> ECS
  ECS --> EXT["External APIs: WhatsApp / Razorpay / Instagram / LLM"]
  WRK --> EXT
```

Everything inside the VPC is private except the ALB; the database is never public; external integrations are reached outbound through the adapter layer.

## 3. Runtime components

| Concern          | AWS service                           | Role                                                                             |
| ---------------- | ------------------------------------- | -------------------------------------------------------------------------------- |
| DNS              | Route 53                              | Resolves every tenant domain to CloudFront                                       |
| CDN / edge       | CloudFront + WAF                      | Caches SSG/ISR public pages per host+path; absorbs most reads; WAF filters abuse |
| TLS / routing    | ALB + ACM                             | Terminates TLS (certs per custom domain), routes to compute                      |
| Compute          | ECS Fargate                           | Runs the Next.js + Payload container; auto-scales on load                        |
| Database         | Aurora Serverless v2 (Postgres)       | Config + transactional data in one DB; scales with load; `pgvector` for RAG      |
| Assets / uploads | S3 (+ CloudFront)                     | Media, tenant logos, course files                                                |
| Secrets          | Secrets Manager                       | Per-tenant integration credentials and API keys                                  |
| Async work       | SQS + Lambda / Fargate workers        | Payment webhooks, content embedding, notifications                               |
| Image registry   | ECR                                   | Built container images for deploys                                               |
| Observability    | CloudWatch                            | Logs, metrics and alarms, tagged by `tenantId`                                   |
| CI/CD            | CodePipeline / CodeBuild / CodeDeploy | Build, test, blue/green rollout                                                  |

## 4. Request lifecycle & domain→tenant

A public page request resolves its tenant from the domain, renders from that tenant's config, and is cached at the edge. Most requests never reach compute.

```mermaid
sequenceDiagram
  participant U as Visitor
  participant CF as CloudFront
  participant MW as Next middleware (ECS)
  participant PL as Payload
  participant DB as Aurora
  U->>CF: GET tenant-domain/path
  alt cache hit
    CF-->>U: cached HTML from edge
  else cache miss
    CF->>MW: forward (Host header)
    MW->>MW: resolve Host to tenantId
    MW->>PL: load tenant config + page blocks
    PL->>DB: query scoped by tenant_id (RLS)
    DB-->>PL: rows
    PL-->>MW: config
    MW->>MW: render blocks to HTML + JSON-LD (SSR)
    MW-->>CF: HTML + cache headers
    CF-->>U: HTML and store in cache
  end
  Note over PL,CF: Config edit triggers on-demand revalidate, refreshing the edge cache
```

**Authenticated app path:** requests to the app plane skip the CDN cache — the session is verified, the tenant is resolved the same way, and data is read/written live (scoped by tenant). SEO is irrelevant here, so these pages can render dynamically.

## 5. Data, tenancy & isolation

- **One Aurora Postgres** holds every tenant's config and transactional data. Each tenant-scoped table carries a `tenant_id`.
- **Row-Level Security (RLS)** enforces isolation in the database: the tenant context is set on the connection per request, and a query can only ever see its tenant's rows — even if application code has a bug. Application-layer scoping sits on top (defence in depth).
- **Connection management:** a pooler (RDS Proxy / PgBouncer) keeps connections bounded as Fargate tasks scale; the tenant context is set per checked-out connection.
- **pgvector** lives in the same database for the per-tenant RAG chatbots, so there's no separate vector store to operate at this scale.
- **Backups / DR:** Aurora continuous backup + point-in-time recovery; automated snapshots; multi-AZ for failover.
- **Eject path:** a very large or noisy tenant can be moved to its own schema, its own Aurora instance, or its own ECS service — without changing the application model, because everything is already tenant-scoped. This stays the rare exception, not the norm.

## 6. CI/CD & release model

This is the answer to "won't a global deploy take everyone down?" — no. The deploy is zero-downtime, and the _release_ of a feature is separate from the deploy.

```mermaid
flowchart LR
  C["Commit / PR"] --> CI["CI: lint + tests + typecheck"]
  CI --> B["Build container image"]
  B --> ECR["Push to ECR"]
  ECR --> CD["CodeDeploy blue/green"]
  CD --> CAN["Canary: shift small % of traffic"]
  CAN --> HC{"Health + alarms OK?"}
  HC -->|yes| FULL["Shift 100%, drain old version"]
  HC -->|no| RB["Auto-rollback to previous"]
  FULL --> FLAG["Feature flags: activate per tenant"]
```

**Zero-downtime:** blue/green brings the new version up beside the old, health-checks it, shifts traffic, then drains the old — no tenant goes offline. A failed canary rolls back automatically before most traffic ever sees it.

**Deploy ≠ release (deploy-dark + flags):** a new feature is merged and deployed **disabled**. It sits dormant in production until you turn it on — first for one tenant via the manifest/flag, validate, then roll out. So a global deploy never forces a feature on all 50 tenants at once; activation is per tenant and reversible.

**Database changes** follow expand-contract (add new, backfill, switch, remove old) so schema migrations are also backward-compatible and non-blocking.

Net: one pipeline, global artifact, **controlled per-tenant release** — the opposite of 50 separate deploys to coordinate.

## 7. Scaling, cost & observability

**How 50 → 500 tenants behaves:** the architecture doesn't change — you turn knobs.

- **CloudFront absorbs most public traffic**, so the public sites stay fast and cheap no matter how many tenants; compute only handles cache misses, the app plane and writes.
- **ECS Fargate scales horizontally** on CPU/request metrics — add tasks as load rises, scale in when quiet.
- **Aurora Serverless v2 scales capacity** up under load and down toward idle, which suits bursty small-business traffic.
- **Cost is sub-linear per tenant** because tenants share the CDN, compute and DB — this is the whole economic case versus 50 separate stacks.

**Observability:** CloudWatch logs and metrics **tagged by `tenantId`**, so you can see per-tenant traffic, errors and latency, not just a global blur; dashboards per environment; alarms on error rate / latency / saturation that also drive the canary auto-rollback.

**Capacity guardrails:** per-tenant rate limiting at the edge, connection pooling to protect Aurora, and SQS to flatten spikes in async work (webhooks, embeddings).

## 8. Security & environments

**Security posture:**

- **Network:** everything in a VPC; only the ALB is public; ECS, workers and Aurora sit in private subnets; the database is never internet-reachable.
- **WAF** on CloudFront for common attacks and per-tenant rate limiting.
- **Secrets Manager** for integration credentials and keys; **least-privilege IAM** roles per service; no long-lived keys in code.
- **Tenant isolation** enforced at the DB via RLS (§5), not just app code.
- **Payments out of PCI scope** — provider-hosted checkout means card data never touches the platform; you handle tokens and webhooks only.
- **Auth:** OTP (no passwords); session cookie on the parent domain for cross-subdomain SSO; `HttpOnly` / `Secure` / `SameSite`.
- **Audit + encryption:** audit logs for admin and transactional actions; encryption at rest (Aurora, S3) and in transit (TLS everywhere).

**Environments:** `dev` → `staging` → `prod`, each its own isolated stack (separate VPC/DB). Pull requests get **preview deploys** for review. Promotion is image-based — the same artifact tested in staging is what ships to prod, so there are no "works in staging" surprises.

## 9. Dev workflow & observability

Two loops: how work gets built, and how the running system is watched.

**Build loop — Plane ↔ GitHub ↔ agents:**

```mermaid
flowchart LR
  SPEC["Spec / issue in Plane"] --> GH["GitHub issue (two-way sync)"]
  GH --> AG["AI agent implements on a branch"]
  AG --> PR["Pull request"]
  PR --> CI["CI: lint + typecheck + tests"]
  CI --> MERGE["Review + merge"]
  MERGE --> DEP["Deploy dark (blue/green)"]
  DEP --> FLAG["Activate per tenant (flags)"]
  FLAG --> OBS["Telemetry to SigNoz"]
  OBS -.feedback.-> SPEC
```

- Specs and issues live in **Plane** (self-hosted), two-way synced with **GitHub Issues**.
- Each issue carries a complete spec — a platform spec (new block/adapter) or a tenant spec.
- An **AI agent** (Codex / Claude Code) picks up an assigned issue, implements on a branch, opens a PR that links back to the issue.
- CI gates every PR (lint + types + tests); on merge the CI/CD pipeline (§6) deploys dark and features activate per tenant.

**Observability loop — OpenTelemetry → SigNoz:**

- Instrument every service (Next.js, Payload, workers) with the **OpenTelemetry Node SDK** — traces, metrics and logs from one standard.
- **Tag every span and log with `tenantId`** (and the `traceId`), so telemetry is filterable and correlatable per tenant, not a global blur.
- Export to self-hosted **SigNoz** for logs + traces + metrics in one place; alerts there drive the canary auto-rollback from §6.
- **Structured JSON logging only** (no `console.log`); every log carries its `traceId` so a log line links straight to its trace.
