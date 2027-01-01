![production-skills banner](assets/banner.png)

# production-skills

**Drop-in Agent Skills and rule packs that stop AI coding agents from shipping broken Supabase RLS, unverified Stripe webhooks, table-locking SQL migrations, and unverified PRs.**

Works with **Claude Code**, **Cursor**, **OpenAI Codex CLI**, **Antigravity / Gemini CLI**, and any agent that reads `SKILL.md`, `CLAUDE.md`, or `.cursorrules`.

> **Important Agent Skills Disclaimer (Review All AI-Generated Code):**
> `production-skills` provides guardrail prompts and agent skills **"as is"**, without warranty of any kind, under the MIT License. These skills **do not guarantee complete vulnerability detection, regulatory compliance, zero-downtime safety, or production readiness**; independently review and test all AI-generated code, RLS policies, webhooks, and migrations before production deployment.
> **AI & Automated Output Notice:** AI models and automated tools can make mistakes—outputs may be inaccurate, incomplete, outdated, or hallucinated and do not constitute financial, investment, accounting, tax, legal, or other professional advice. Always verify results independently with a qualified professional before acting or relying on them.
> **No Liability (Use at Your Own Risk):** Neither the author nor any contributors shall be held liable for any direct, indirect, incidental, consequential, financial, or other damages, losses, penalties, or decisions arising from the use of or reliance on this software or its outputs.

---

## Install in 5 Seconds

### Agent Skills CLI (Claude Code, Codex, Antigravity, Gemini CLI)

```bash
npx skills add adamblansett/production-skills
```

### Copy Directly Into Your Project

```bash
git clone --depth 1 https://github.com/adamblansett/production-skills.git /tmp/production-skills
mkdir -p .agents/skills
cp -R /tmp/production-skills/skills/* .agents/skills/
```

For drop-in project rules, copy [`templates/CLAUDE.md`](templates/CLAUDE.md) or [`templates/.cursorrules`](templates/.cursorrules) into your repository root.

---

## Included Skills (10) — v2.0.0

| Skill | What It Prevents | Link |
| :--- | :--- | :--- |
| **`auth-rbac-guard`** | Unauthenticated Route Handlers, tenant-crossing IDORs, missing server-side RBAC checks, unpinned JWT verification, and SSRF fetches | [SKILL.md](skills/auth-rbac-guard/SKILL.md) |
| **`supabase-rls-guard`** | Tables missing `ENABLE ROW LEVEL SECURITY`, `USING (true)` policies, missing `WITH CHECK` clauses, client-trusted `org_id` IDORs, exposed `service_role` keys | [SKILL.md](skills/supabase-rls-guard/SKILL.md) |
| **`stripe-webhook-guard`** | Unverified webhook signatures, `await req.json()` instead of raw bytes, duplicate webhook double-credits, granting Pro plans inside `/success` redirects | [SKILL.md](skills/stripe-webhook-guard/SKILL.md) |
| **`production-readiness-audit`** | Evidence-backed 4-pillar review (Security 30%, Reliability 30%, Architecture 20%, Observability 20%) requiring `filePath:line` proof & copy-paste patches | [SKILL.md](skills/production-readiness-audit/SKILL.md) |
| **`zero-downtime-migrations`** | `ACCESS EXCLUSIVE` table locks, blocking `CREATE INDEX` statements, missing `lock_timeout`, unsafe column renames | [SKILL.md](skills/zero-downtime-migrations/SKILL.md) |
| **`self-hosted-llm-sizing`** | OOM GPU provisioning (weights + KV-cache under concurrency + 12% overhead), Ollama vs. vLLM break-even, `pgvector` HNSW index RAM | [SKILL.md](skills/self-hosted-llm-sizing/SKILL.md) |
| **`evidence-before-done`** | Agents claiming "tests pass" without running post-edit checks, env-var leaks in `try / finally`, or relaxed assertions | [SKILL.md](skills/evidence-before-done/SKILL.md) |
| **`k8s-helm-security-guard`** | Privileged/root containers, writable rootfs, missing `NetworkPolicy` or resource limits, `:latest` tags, overbroad RBAC, and unattested images (`K8S-001`–`K8S-006`) | [SKILL.md](skills/k8s-helm-security-guard/SKILL.md) |
| **`laravel-zero-downtime-migrations`** | Blocking Laravel DDL inside transactions, missing `lock_timeout`, unindexed Postgres FKs, in-migration bulk backfills, and unsafe column drops (`LMIG-001`–`LMIG-008`) | [SKILL.md](skills/laravel-zero-downtime-migrations/SKILL.md) |
| **`flutter-offline-sync-guard`** | Lost offline edits, duplicate retries without `Idempotency-Key`, silent sync failures, uncalibrated clock conflicts, and broken WASM web builds | [SKILL.md](skills/flutter-offline-sync-guard/SKILL.md) |

---

## Companion CLI & MCP Tools

- **[`vibe-audit`](https://github.com/adamblansett/vibe-audit)** — Zero-dependency CLI + MCP server that scans Next.js / Vite / Supabase / Stripe repos across 18 deterministic checks in `< 2s` (`npx github:adamblansett/vibe-audit`).
- **[`llm-infra-calc`](https://github.com/adamblansett/llm-infra-calc)** — Open pricing/GPU registry + CLI + MCP server for LLM VRAM/KV-cache, API break-even, and `pgvector` HNSW sizing.

---

## Validation

```bash
npm test
```

Runs `scripts/validate-skills.mjs` to enforce YAML frontmatter structure, matching folder names, non-empty descriptions, and zero broken local references.

---

## Production Help & Resources

Need a human senior engineer to stabilize a stalled Lovable / Cursor / Bolt MVP or design private VPC AI?

- **48-Hour Codebase Audit ($2,500 fixed scope):** [adamblansett.com/audit](https://adamblansett.com/audit/)
- **AI-Built App Rescue Hub:** [adamblansett.com/rescue](https://adamblansett.com/rescue/)
- **Free Interactive Calculators:** [LLM GPU Sizer](https://adamblansett.com/tools/llm-gpu-calculator/) · [App Rescue Estimator](https://adamblansett.com/tools/app-rescue-estimator/) · [RAG Cost Calculator](https://adamblansett.com/tools/rag-cost-calculator/)

MIT © 2026 [Adam Blansett](https://adamblansett.com)
