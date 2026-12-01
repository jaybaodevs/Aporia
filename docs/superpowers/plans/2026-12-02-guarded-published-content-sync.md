# Guarded Published Content Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Publish the 52 explicitly manifested changed profiles, Ideas, and Library works to Supabase through one owner-confirmed command, leaving no drafts on successful completion.

**Architecture:** Extend the existing hosted importer with a mode that reads an explicit kind/slug manifest, previews only those changed authored expansions, then uses the current owner-checked save-and-publish RPC flow. Verify payload equality and Published status after writes. The command does not deploy or push.

**Tech Stack:** Node.js ESM, TypeScript content export, Supabase JS, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-02-guarded-published-content-sync-design.md`

## Global Constraints

- Use the existing allowlisted hosted project and publishable key; reject service-role and secret keys.
- Require an authenticated owner and exact confirmation after displaying the scope.
- Abort before writes if any selected record has a conflicting, differing draft.
- Publish only the 52 identities in `resources/content/hosted-publish-manifest.json` (4 profiles, 18 Ideas, and 30 works); skip identical published payloads.
- Do not change database schema, public-site architecture, deploy, or push.

## Review Focus

- Missing or duplicate expansion slugs must abort before sign-in or writes. Task 1 tests rejection of missing and duplicate identities.
- A differing owner draft must stop the entire batch before writes. Task 2 tests planner conflict behavior even when published replacement is enabled.
- Identical published content must not create a new version. Task 2 tests that the planner returns `skip`.
- A successful batch must verify the current payload is Published and no draft remains. Task 2 tests current, stale, missing, and draft-only versions.
- A wrong hosted URL or secret key must be rejected before authentication. Task 2 runs the existing `tests/unit/hosted-import-guard.test.mjs` checks with the full unit suite.

---

### Task 1: Select authored expansion records

**Files:**
- Create: `resources/content/hosted-publish-manifest.json`
- Modify: `scripts/migrate-content-core.mjs`
- Test: `tests/unit/migrate-content.test.mjs`

**Interfaces:**
- Produces `selectAuthoredExpansionRecords({ profiles, ideas, works, manifest })`, returning only manifest identities in manifest order and rejecting duplicate or missing identities.

- [x] **Step 1: Write failing tests** for manifest filtering, preserving order, and rejecting duplicate, missing, or empty identities/groups.
- [x] **Step 2: Run** `node --test tests/unit/migrate-content.test.mjs`; confirm the new helper is missing.
- [x] **Step 3: Implement** the minimal selector and identity validation.
- [x] **Step 4: Re-run** the focused unit test file and confirm it passes.

### Task 2: Add the guarded publish command

**Files:**
- Modify: `scripts/migrate-content-hosted.mjs`
- Modify: `package.json`
- Test: `tests/unit/migrate-content.test.mjs`

**Interfaces:**
- Adds `planAuthoredExpansionPublish(payload, versions)`, which prioritizes draft conflicts before current-published skips and returns `save_new_draft`, `publish_existing_draft`, `skip`, or `conflict`.
- Adds `verifyPublishedPayload(payload, versions)`, returning true only when a matching published version exists and no draft version remains.
- Adds `npm run publish:authored:hosted`, which selects manifest entries from the three authored expansion sets, uses the authored-publication planner with differing-draft protection, prints every `kind:slug` and planned action, requires one exact owner confirmation, publishes changed records, and verifies the full selected set.
- Reads `resources/content/hosted-publish-manifest.json`; the current manifest lists exactly 52 changed records (4 profiles, 18 Ideas, 30 works).

- [x] **Step 1: Write failing tests** for authored publication planner actions, refusal of differing drafts, and `verifyPublishedPayload` with current, stale, missing, duplicate-published, and draft-only version lists.
- [x] **Step 2: Run** the focused test file; confirm failures match the missing behavior.
- [x] **Step 3: Implement** the command with an exact record-count confirmation, existing host allowlist, no secret-key acceptance, and a full post-publish status/payload check.
- [x] **Step 4: Re-run** the focused unit tests and confirm they pass.
- [x] **Step 5: Run** `npm.cmd run typecheck` and `npm.cmd run test:unit`, including the existing hosted-import guard tests.

### Task 3: Document the publish-before-push workflow

**Files:**
- Modify: `docs/DATABASE.md`
- Modify: `docs/PROJECT-HANDOFF.md`

**Interfaces:**
- Document `npm run publish:authored:hosted` as the owner-confirmed publication path and distinguish Published Supabase content from a production Vercel build.

- [x] **Step 1: Update** the two documents with the command, its exact scope, and the fact that it does not deploy.
- [x] **Step 2: Run** `npm.cmd run build` with `APORIA_CONTENT_SOURCE=static` and verify the output is successful.
- [x] **Step 3: Review** the final diff and run `git diff --check`.

## Execution Notes

- Hosted credentials are not available to the implementer shell. Do not run the publishing command here. The owner will run it in an authenticated PowerShell session and review the command's record list and exact confirmation before any Supabase write.
- Do not push until the guarded command reports all selected records verified as Published. The GitHub push remains a separate action.
