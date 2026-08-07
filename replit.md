# ML Model Monitor

A production monitoring platform for tracking drift, latency, feature health, and alerts for machine learning models in production.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/api-server/` — Express API server
- `artifacts/ml-monitor/` — React dashboard
- `lib/db/` — Drizzle schema (source of truth in `src/schema/`)
- `lib/api-spec/` — OpenAPI spec and codegen config
- `scripts/` — utility and seed scripts

## Product

- Real-time model health dashboard with health scores
- Drift detection (PSI, KS statistic, Chi-square) per feature
- Latency monitoring (P50/P95/P99) with SLA breach alerts
- Feature drift analysis (null rate, schema mismatch, drift scoring)
- Alert system for drift, latency, null rate, and schema mismatches
- AI suggestions for model issues
- REST API for metric ingestion from inference containers
