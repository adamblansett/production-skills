# Changelog

All notable changes to `@adamblansett/production-skills` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-29

### Added

- **`k8s-helm-security-guard`** — Kubernetes/Helm workload hardening rules (`K8S-001`–`K8S-006`), default-deny `NetworkPolicy`, least-privilege RBAC, pinned digests, OPA/Kyverno enforcement, and SBOM/provenance supply-chain verification.
- **`laravel-zero-downtime-migrations`** — Lock-safe Laravel 11/12 migrations (`$withinTransaction = false`, `lock_timeout`, `CREATE INDEX CONCURRENTLY`, `NOT VALID` constraints, FK indexing, chunked backfills, and `laravel-migration-lock-check` pairing).
- **`flutter-offline-sync-guard`** — Offline-first Flutter/Drift/Riverpod durability rules (atomic local+outbox transactions, `Idempotency-Key`, DLQ + exponential backoff, deterministic conflict resolution, and conditional native/WASM web imports).
- **`.github/workflows/publish-npm.yml`** — Node 24 npm release publishing with OIDC Trusted Publishing (`id-token: write`, `npm >= 11.5.1` check), SLSA `--provenance`, idempotent version check, and optional `NPM_TOKEN` fallback.

### Changed

- Updated `README.md`, `templates/CLAUDE.md`, and `templates/.cursorrules` to cover all 10 production skills.
- Bumped package version from `1.1.0` to `2.0.0`.

## [1.1.0]

- Earlier release with 7 production guardrail skills (`auth-rbac-guard`, `supabase-rls-guard`, `stripe-webhook-guard`, `production-readiness-audit`, `zero-downtime-migrations`, `self-hosted-llm-sizing`, `evidence-before-done`).
