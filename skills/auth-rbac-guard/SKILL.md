---
name: auth-rbac-guard
description: >-
  Audit and harden authentication, RBAC authorization, tenant-scoped queries,
  JWT verification, and horizontal/vertical IDOR boundaries across API routes
  and Next.js/FastAPI/Express services.
---

# Auth, RBAC & IDOR Verification Guard

Enforce every rule below before declaring any authenticated endpoint, Route Handler, or multi-tenant feature complete.

## 1. Non-Negotiable Rules

1. **Authenticate and authorize at the top of every mutating handler (`POST`, `PUT`, `PATCH`, `DELETE`) and every non-public `GET`.** Never rely on client-side route guards or UI hiding alone.
2. **Scope every database read/update/delete by the verified server-side `organization_id` / `user_id` claim**, never an unverified `orgId` / `userId` from query params, path params, or JSON bodies (prevents horizontal IDOR).
3. **Verify role permissions explicitly server-side** for admin/manager actions (prevents vertical privilege escalation).
4. **Pin JWT verification algorithms explicitly (`algorithms=["HS256"]` or `["RS256"]`)**, validate `exp`, `iss`, and `aud`, and never accept `alg: none`.
5. **Reject client-controlled outbound URLs inside server `fetch()` calls** unless validated against an explicit HTTPS host allowlist and non-RFC1918/link-local IP check (prevents SSRF).

## 2. Canonical Safe Handler Pattern (Next.js App Router)

```ts
export async function POST(req: Request) {
  const session = await requireSession(req);
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!["admin", "owner"].includes(session.role)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json();
  // Scope write strictly to session.orgId and session.userId (never body.orgId)
  return Response.json({ ok: true });
}
```

## 3. Verification Checklist

- Confirm unauthenticated requests to protected mutations return `401`.
- Confirm low-privilege users attempting admin mutations return `403`.
- Confirm Tenant A tokens requesting or modifying Tenant B IDs return `403` or `404`.
