---
name: supabase-rls-guard
description: >-
  Audit and harden Supabase PostgreSQL migrations, policies, and Next.js/Vite
  client code against Row-Level Security leaks, USING (true) bypasses, missing
  WITH CHECK clauses, client-trusted org_id IDORs, and exposed service-role keys.
---

# Supabase RLS Security Guard

When reviewing or writing any Supabase PostgreSQL schema, migration, Edge Function, or frontend/backend client call, enforce every rule below before declaring the task complete.

## 1. Non-Negotiable Rules

1. **Every multi-tenant or user-owned table MUST enable RLS immediately after `CREATE TABLE`:**
   ```sql
   ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
   -- Add FORCE if table owner roles could ever query without bypassing intentionally:
   -- ALTER TABLE public.projects FORCE ROW LEVEL SECURITY;
   ```
2. **Never leave `USING (true)` or `WITH CHECK (true)` on user/tenant data tables** unless the table is strictly public catalog content.
3. **Never write `FOR INSERT` or `FOR UPDATE` policies with only `USING (...)`:**
   - `FOR SELECT` / `FOR DELETE` check `USING (...)`.
   - `FOR INSERT` MUST define `WITH CHECK (...)`.
   - `FOR UPDATE` MUST define both `USING (...)` (can read existing row) AND `WITH CHECK (...)` (new row still belongs to caller/tenant).
4. **Never trust client-supplied `organization_id`, `workspace_id`, or `user_id` without a server-side membership check (`auth.uid()`):**
   - Join against a membership table via `EXISTS (...)` inside the RLS policy and derive `user_id = auth.uid()` by default on insert.
5. **Never expose `SUPABASE_SERVICE_ROLE_KEY` (or raw `service_role` tokens) in `NEXT_PUBLIC_*`, `VITE_*`, `EXPO_PUBLIC_*`, or browser bundles.** `service_role` bypasses all RLS completely.
6. **Index every column referenced inside `EXISTS` RLS predicates**, e.g. `(organization_id, user_id)`, so RLS enforcement does not trigger sequential table scans under load.

## 2. Canonical Safe Policy Pattern (Multi-Tenant Org)

```sql
CREATE TABLE IF NOT EXISTS public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_org_members_org_user
  ON public.organization_members (org_id, user_id);

CREATE INDEX IF NOT EXISTS idx_documents_org_id
  ON public.documents (org_id);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "members_select_documents"
  ON public.documents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members m
      WHERE m.org_id = documents.org_id
        AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "members_insert_documents"
  ON public.documents FOR INSERT
  TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.organization_members m
      WHERE m.org_id = documents.org_id
        AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "members_update_documents"
  ON public.documents FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.organization_members m
      WHERE m.org_id = documents.org_id
        AND m.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.organization_members m
      WHERE m.org_id = documents.org_id
        AND m.user_id = auth.uid()
    )
  );
```

## 3. Mandatory Verification Before Completion

Verify RLS directly in SQL using two distinct JWT claims (never test only in the Supabase Dashboard SQL editor as `postgres`, which bypasses RLS):

```sql
BEGIN;
SET LOCAL role authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
-- Should only return Org A rows and fail cross-tenant insert into Org B:
SELECT count(*) FROM public.documents;
ROLLBACK;
```

Or run the automated static scanner:

```bash
npx github:adamblansett/vibe-audit
```

Full walkthrough & production rescue checklist: https://adamblansett.com/blog/supabase-rls-mistakes-in-lovable-apps/
