# 4-Pillar Production-Readiness Audit Rubric

Weighting in overall readiness score:
- **Security & Secret Governance (30%)**
- **Reliability & Resilience (30%)**
- **Architectural & Code Quality (20%)**
- **Observability & Operational Readiness (20%)**

## Pillar 1: Security & Secret Governance (30%)
- Zero hardcoded credentials, private keys, or committed `.env` files.
- Parameterized SQL queries and safe subprocess spawning (`execFile` / arg arrays, never template-interpolated shell strings).
- Auth and tenant/object-level authorization verified on every non-public route, RPC, and server action.
- Supabase RLS enabled on every multi-tenant table (`WITH CHECK` on writes, no `USING (true)` bypasses, no client-exposed `service_role` key).
- Strict CORS origin allowlists (no `*` with `credentials: true`), security headers, and rate limits on auth/compute endpoints.
- Clean lockfile dependency audit (`npm audit --audit-level=high`, `pip-audit`).

## Pillar 2: Reliability & Resilience (30%)
- Explicit timeouts (`AbortSignal.timeout` / `AbortController`) on all outbound HTTP, LLM, webhook, and RPC calls.
- Bounded retries with exponential backoff + jitter on idempotent operations only.
- Database transactions + idempotency keys on multi-step state mutations and Stripe/payment webhooks.
- No unbounded in-memory queries or `O(N)` N+1 query loops inside handlers/workers.
- Explicit error handling (no silent empty `catch {}` blocks) and graceful `SIGTERM`/`SIGINT` connection draining.

## Pillar 3: Architectural & Code Quality (20%)
- Clean separation between transport (HTTP/UI/CLI), domain rules, and persistence.
- Runtime input validation (`zod` / Pydantic / JSON Schema) at every external boundary.
- Strict static typing (`strict: true`, no `ignoreBuildErrors: true` / `ignoreDuringBuilds: true` bypasses).
- Modular files without mixed auth/UI/SQL monoliths and clear `.env.example` documentation.

## Pillar 4: Observability & Operational Readiness (20%)
- Structured JSON logs with redaction of authorization headers, tokens, and PII.
- Exception tracking + correlation IDs across async jobs and HTTP boundaries.
- Readiness endpoint verifying database/queue connectivity (not just `200 OK`).
- Non-root container `USER`, pinned base images, and CI gates running lint, typecheck, tests, and production build.
