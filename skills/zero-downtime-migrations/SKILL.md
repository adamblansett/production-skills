---
name: zero-downtime-migrations
description: >-
  Write and review PostgreSQL / Prisma / Supabase SQL migrations without table
  locks or production outages. Covers expand-and-contract patterns, lock_timeout,
  CONCURRENTLY index creation, and safe NOT NULL / column rename rollouts.
---

# Zero-Downtime SQL & Prisma Migrations

Running naive `ALTER TABLE` or blocking `CREATE INDEX` statements against active PostgreSQL tables acquires `ACCESS EXCLUSIVE` locks that stall all reads and writes behind queued transactions. Follow these rules on every schema migration.

## 1. Mandatory Lock-Safety Rules

1. **Always set `lock_timeout` and `statement_timeout` at the top of custom SQL migrations:**
   ```sql
   SET lock_timeout = '3s';
   SET statement_timeout = '30s';
   ```
   A fast abort + retry is always safer than stalling live traffic for minutes.
2. **Use `CREATE INDEX CONCURRENTLY` (never blocking `CREATE INDEX`) on populated tables:**
   - Note: PostgreSQL requires `CONCURRENTLY` to run *outside* an explicit `BEGIN ... COMMIT` transaction block (use Prisma/Flyway/Supabase non-transactional migration flags when needed).
   - Also run `DROP INDEX CONCURRENTLY IF EXISTS ...` when removing old indexes.
3. **Never add `NOT NULL` directly with a volatile default on huge legacy tables without checking table size/lock behavior; for backfilled columns use `NOT VALID` constraints first:**
   ```sql
   ALTER TABLE public.orders
     ADD COLUMN IF NOT EXISTS org_id uuid;

   ALTER TABLE public.orders
     ADD CONSTRAINT orders_org_id_not_null CHECK (org_id IS NOT NULL) NOT VALID;
   -- After backfilling batches in application/worker code:
   ALTER TABLE public.orders VALIDATE CONSTRAINT orders_org_id_not_null;
   ```
4. **Never rename or drop live columns in a single deploy (Expand -> Migrate -> Contract):**
   - **Deploy 1 (Expand):** Add nullable new column + dual-write in app code + backfill existing rows in batches (`1,000–5,000` rows per commit).
   - **Deploy 2 (Switch reads):** Switch readers to new column while keeping fallback until stable.
   - **Deploy 3 (Contract):** Stop writing old column; drop old column only in a subsequent migration after confirming zero remaining readers.
5. **Verify `supabase db diff` / `prisma migrate status` and pair destructive changes with explicit rollback notes.**
