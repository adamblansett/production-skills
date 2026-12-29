---
name: laravel-zero-downtime-migrations
description: >-
  Write and review Laravel 11/12 database migrations without table locks, failed
  deployments, or production downtime. Covers lock_timeout, concurrent indexes,
  NOT VALID constraints, indexed foreign keys, and chunked expand-contract backfills.
---

# Laravel Zero-Downtime Migrations Guard

Naive Laravel migrations (`Schema::table(...)`) frequently trigger `ACCESS EXCLUSIVE` locks, full-table rewrites, or stalled PHP-FPM queues during deploys. Enforce every rule below on every migration file.

## 1. Mandatory Lock-Safety Rules

1. **Disable wrapping transactions when creating concurrent indexes (PostgreSQL):**
   ```php
   public $withinTransaction = false;

   public function up(): void
   {
       DB::statement("SET lock_timeout = '3s'");
       DB::statement("SET statement_timeout = '30s'");
       DB::statement('CREATE INDEX CONCURRENTLY IF NOT EXISTS orders_org_id_idx ON orders (org_id)');
   }
   ```
   A fast timeout failure and retry is always safer than blocking live reads and writes behind a stalled DDL queue.
2. **Never add `NOT NULL` directly or alter column types in-place on large populated tables:**
   - **Expand:** Add the new column as `->nullable()` first.
   - **Dual-write & backfill:** Update models/jobs to write both columns, then backfill historical rows in a queued command using `chunkById(1000)` with throttling — never inside `up()` on big tables.
   - **Validate:** Add PostgreSQL `CHECK (... IS NOT NULL) NOT VALID`, then run `VALIDATE CONSTRAINT` separately before switching readers and later dropping the old column (**Contract**).
3. **Always index foreign keys and check cascade behavior:** Adding `foreignId()->constrained()` creates an index in MySQL automatically but **does not** create an index in PostgreSQL unless `->index()` or a concurrent index is added.
4. **Never combine schema DDL and heavy data backfills inside one migration:** Heavy `Model::all()->each(...)` or `DB::table()->update(...)` loops hold row locks and exhaust memory/timeouts.
5. **Avoid unsafe single-deploy renames or drops (`renameColumn`, `dropColumn`):** Old queue workers and rolling web containers still reference the previous column name during deployment.

## 2. Companion Static Verification

Pair manual review with **`adamblansett/laravel-migration-lock-check`** (`LMIG-001`–`LMIG-008`, SARIF 2.1.0):

```bash
composer require --dev adamblansett/laravel-migration-lock-check
php artisan migrations:check-locks --after=database/migrations/2026_01_01_000000_baseline.php
```

## 3. Verification Gate

- Verify syntax (`php -l`), run migrations cleanly up **and** down on an isolated SQLite/PostgreSQL test DB, and run `vendor/bin/phpunit`.
- Document rollback steps explicitly for destructive **Contract** migrations and verify no live code or queued job payloads still reference dropped columns.
