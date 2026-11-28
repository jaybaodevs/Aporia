# Rollup Security Remediation Implementation Plan

> **For agentic workers:** Execute this plan task-by-task in the current checkout. Keep the reviewed dependency change narrow and do not deploy or push.

**Goal:** Replace vulnerable Rollup 3.29.5 with patched Rollup 3.30.0 and verify the existing Aporia application without changing its architecture or content.

**Architecture:** Update only the direct Rollup pin and the corresponding lockfile package records. Keep the existing Rollup 3 plugin line, rendering pipeline, content source, and Vercel configuration unchanged.

**Tech Stack:** Node 24, npm 11, Rollup 3, React, TypeScript, Playwright.

**Spec:** `docs/audits/V1.1-PRODUCTION-VERIFICATION.md`; project constraints in `AGENTS.md`.

## Global Constraints

- Use exact Rollup 3.30.0, the first same-major release that fixes GHSA-mw96-cpmx-2vgc.
- Preserve every unrelated dependency version and existing user change.
- Do not run `npm audit fix --force`, change application code without a demonstrated compatibility issue, or alter hosted Supabase/Vercel.
- Do not deploy or push.
- Use the typed static catalog as the safe production-equivalent build source; this avoids Supabase credentials and live data.

## Review Focus

- Rollup’s lockfile version and integrity must agree with the exact package pin; verify via npm lock/install output and `npm ls rollup`.
- Existing Rollup plugins must continue to accept Rollup 3.30.0; inspect peer ranges and run the actual build.
- Static routes, JavaScript search, and artwork must still be generated; run the Playwright public library suite.
- Admin browser checks may require Docker-backed Supabase and Microsoft Edge; report as blocked/skipped if unavailable, without using production data.
- Current advisories beyond the target Rollup finding must be reported from `npm audit` or identified as unavailable when registry access fails.

---

### Task 1: Update the Rollup dependency and lockfile

**Files:**
- Modify: `package.json` direct devDependency `rollup`.
- Modify: `package-lock.json` Rollup records only, unless npm proves a required transitive lock adjustment.
- Test: no new application test; existing verification covers the unchanged interfaces.

**Interfaces:** Rollup stays on major version 3; existing plugin peer ranges include `^3.0.0`.

- [x] Set the exact pin to `3.30.0`.
- [x] Update lock metadata using npm without running dependency audit or lifecycle scripts; preserve unrelated package versions.
- [x] Review the full package/lock diff and ensure no unrelated version movement.
- [x] Run `npm.cmd ls rollup` and confirm the installed top-level Rollup is 3.30.0 with no invalid peer dependencies.

### Task 2: Verify security and application behavior

**Files:**
- No application source changes expected.

- [x] Run `npm.cmd audit`; record registry/network failures honestly and independently check the target advisory.
- [x] Run `npm.cmd run typecheck` and `npm.cmd run test:unit`.
- [x] Run a production-equivalent build with `APORIA_CONTENT_SOURCE=static`.
- [x] Run public library Playwright regression tests (33 passed); admin tests were unavailable because Docker/local Supabase is not running.
- [x] Inspect generated route count (102 route HTML files) and Playwright coverage of representative HTML, search, direct route behavior, and artwork references.

### Task 3: Record results

**Files:**
- Create: `docs/audits/V1.1-STAGE-3A-SECURITY-REMEDIATION.md`.

- [x] Record package/advisory/compatibility evidence, exact diff, each check result, remaining audit findings, limitations, deployment readiness, rollback steps, and final working tree status.
- [x] Confirm no credentials, production data, or provider changes were involved.

**Completion gate:** Do not commit, push, or deploy. Return the report and wait for owner approval.
