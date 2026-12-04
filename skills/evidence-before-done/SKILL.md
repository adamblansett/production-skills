---
name: evidence-before-done
description: >-
  Verification gate preventing AI coding agents from claiming fixes or tests pass
  without running typecheck, lint, test, and build after the final edit and
  reporting exact observed command outputs.
---

# Evidence Before Done

Never conclude a coding task based on intuition or pre-edit test results. Enforce this protocol after every code change.

## 1. Mandatory Post-Edit Gate

After your **final** edit to any source, config, migration, or lockfile:

1. **Run static checks:** typecheck (`tsc --noEmit` / `mypy`) and linter (`eslint` / `ruff`).
2. **Run tests in a CI-equivalent environment:**
   - Unset local `.env` overrides if CI runs without them (catch tests that mutate and leak `process.env` when variables were originally `undefined`).
   - Fix root causes instead of weakening assertions or skipping tests.
3. **Run the production build + link/schema check** (`next build`, `npm run verify`, `vite build`, etc.).
4. **Verify test cleanup:** every `try / finally` restoring `process.env.FOO` MUST `delete process.env.FOO` when `previous === undefined` (assigning `undefined` in JS stringifies to `"undefined"`!).

## 2. Clean Environment Restore Pattern

```ts
function restoreEnvVar(name: string, previousValue: string | undefined) {
  if (previousValue === undefined) {
    delete process.env[name];
  } else {
    process.env[name] = previousValue;
  }
}
```

## 3. Reporting Discipline

- Report only commands executed **after** your final edit.
- Quote exact counts (passed/failed/skipped) and commit SHA if pushed.
- Never claim manual verification passed for a UI or endpoint you did not actually hit or test.
