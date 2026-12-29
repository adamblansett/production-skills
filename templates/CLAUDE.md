# Production Guardrails (CLAUDE.md)

Follow these non-negotiable engineering rules on every edit:

1. **Supabase / PostgreSQL RLS:** Never create user/tenant tables without `ENABLE ROW LEVEL SECURITY`, never ship `USING (true)` on tenant tables, always pair `INSERT`/`UPDATE` policies with `WITH CHECK`, and never put `SUPABASE_SERVICE_ROLE_KEY` in client `NEXT_PUBLIC_*` or `VITE_*` variables.
2. **Stripe & Webhooks:** Always verify signatures from raw request bytes (`req.text()` / `express.raw`), persist processed `event.id` idempotently before mutating entitlements, and never grant paid plans purely from `/success` redirect parameters.
3. **Migrations:** Guard schema changes with `lock_timeout = '3s'`, use `CREATE INDEX CONCURRENTLY` on populated tables, and follow Expand -> Migrate -> Contract instead of single-deploy column renames.
4. **LLM & RAG Infra:** Size GPUs using **Weights + KV-Cache (context × concurrency) + ~12% overhead**, switch Ollama -> vLLM above 4 concurrent streams, and size `pgvector` HNSW index RAM at ~1.65x raw float32 size.
5. **Verification:** Before reporting work complete, run typecheck, lint, tests (with `.env` unset if CI has no DB), and build, and quote exact observed results. Install `npx github:adamblansett/vibe-audit` to automate static scanning.
6. **Kubernetes & Helm:** Enforce `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`, resource requests/limits, pinned image tags/digests (never `:latest`), default-deny `NetworkPolicy`, and `automountServiceAccountToken: false` (`K8S-001`–`K8S-006`).
7. **Laravel Migrations:** Set `$withinTransaction = false` for Postgres `CREATE INDEX CONCURRENTLY`, guard DDL with `lock_timeout = '3s'`, index foreign keys explicitly on Postgres, and split data backfills into throttled `chunkById` jobs (`LMIG-001`–`LMIG-008`).
8. **Flutter Offline Sync:** Write domain data and outbox queue rows in one Drift transaction, attach stable `Idempotency-Key` values, isolate retries/DLQ, use conditional exports (`dart.library.ffi` / `dart.library.js_interop` with `package:drift/wasm.dart`), and verify `flutter build web --release`.
