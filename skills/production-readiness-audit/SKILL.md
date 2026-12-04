---
name: production-readiness-audit
description: >-
  Audit any repository for production blockers across Security (30%), Reliability
  (30%), Architecture (20%), and Observability (20%) using verified file:line
  evidence and concrete remediation patches before shipping or acquiring code.
---

# Production-Readiness Audit (4-Pillar Rubric)

Run this workflow when evaluating an AI-generated MVP, inherited agency repository, or pre-launch service. Never report hypothetical risks without exact `filePath:line` evidence from inspected files.

## 1. Fast Static Pre-Scan (Optional)

If Node.js >= 20 is available, run the deterministic scanner first to surface high-confidence blockers in seconds:

```bash
npx github:adamblansett/vibe-audit . --markdown
```

## 2. Deep 4-Pillar Cross-File Inspection

Follow [the 4-Pillar Audit Rubric](./references/rubric.md) to catch multi-file architectural and security failures regex scanners cannot see:

1. **Security & Secret Governance (30% weight)**
   - Verify auth middleware and tenant/object-level authorization (IDOR) on every route handler and server action.
   - Check Supabase RLS (`supabase-rls-guard`), JWT TTLs/secrets, CORS allowlists, file upload validation, and shell/SQL parameterization.
2. **Reliability & Resilience (30% weight)**
   - Confirm explicit timeouts (`AbortSignal.timeout` / `AbortController`) on every external HTTP/LLM/RPC call.
   - Check webhook signature verification & idempotency (`stripe-webhook-guard`), N+1 query loops, transactional boundaries for multi-step writes, and unhandled `catch` blocks.
3. **Architectural & Code Quality (20% weight)**
   - Inspect transport vs. domain vs. DB separation, runtime schema validation (`zod` / Pydantic) at untrusted boundaries, `tsconfig` `strict: true`, and dead/duplicated modules.
4. **Observability & Operational Readiness (20% weight)**
   - Check structured logging with secret/PII redaction, health checks verifying DB/queue readiness, reversible migrations (`zero-downtime-migrations`), CI test gates, and graceful `SIGTERM` shutdown.

## 3. Evidence & Actionability Standard

Every High or Critical finding in your audit output MUST include:
1. **Verified location:** exact `filePath:startLine` you read directly.
2. **Production failure mode:** what breaks under real users, concurrency, or malicious input.
3. **Copy-paste remediation patch:** exact minimal diff or SQL/code fix, plus the command to verify it.

Score each pillar `0–100`, compute the weighted readiness score:
`Overall = 0.30 * Security + 0.30 * Reliability + 0.20 * Architecture + 0.20 * Observability`,
and classify `85+ Production-Ready`, `65–84 Needs Hardening`, `<65 High Risk — Hold Release`.

Need a human-led deep-dive? See [Adam Blansett's 48-Hour Codebase Audit ($2,500 fixed scope)](https://adamblansett.com/audit/) or [AI-Built App Rescue](https://adamblansett.com/rescue/).
