# Aporia Project Handoff

**Updated:** 2026-12-02
**Repository:** `C:\xampp\htdocs\aporia-context`
**State:** Active local work; working tree has many uncommitted changes.

## Project at a glance

Aporia is an editorial philosophy library built with React, TypeScript, CSS, Node.js, Rollup, and Playwright. The public site is generated as static pages from typed local content. The project also has an owner-only content studio backed by Supabase, with versioned drafts and publishing. Vercel serves the deployed static site.

There is a documentation mismatch to resolve: the supplied `AGENTS.md` describes a static, read-only site and prohibits a CMS unless scope is approved, while the existing application and prior owner-approved work include the Supabase content studio. Preserve the implemented system and reconcile the project instructions with the owner's approved current scope before future work.

## Design and content principles

- Follow the classical immersive editorial direction in `docs/DESIGN.md`.
- Follow sourcing, quotation, and image-credit rules in `docs/CONTENT_GUIDELINES.md`.
- Keep content typed and authored; do not invent quotations, facts, sources, or rights claims.
- Preserve the current 95-record catalog unless the owner explicitly approves a catalog change.
- Keep local content, hosted drafts, hosted published versions, and the deployed static site distinct when describing status.

## Current content and application work

Recent work includes homepage and adaptive-navigation redesigns, philosopher directory/profile expansion, Ideas directory and profile improvements, Library reading-room expansion, global search, related-content navigation, work editorial pages, content-studio work, and a collection-wide content/technical audit.

The latest remediation work is documented in:

- `docs/audits/collection-wide/POST-AUDIT-REMEDIATION-PHASE-1.md`
- `docs/superpowers/plans/2026-11-30-post-audit-remediation-phase-1.md`
- Baseline audit reports under `docs/audits/collection-wide/`

Phase 1 locally corrected selected Library metadata and word-count issues, some philosopher citations, Idea locators, relationship labels/titles, and static philosopher expansion integration. It did not change hosted Supabase data or deploy.

## Latest verification snapshot

- Typecheck: passed.
- Unit tests: 94/94 passed.
- Production-equivalent static build: passed with `APORIA_CONTENT_SOURCE=static`, output in `.phase1-remediation-build`.
- Generated detail routes: 95/95 had an `h1`.
- Public Playwright: **106 passed, 10 failed of 116**. The suite exited normally. Failures include philosopher expansion/navigation, related Idea card assumptions, entry-introduction search, Library shelf/work artwork assertions, and citation presentation. See the remediation report for the failure list. Do not describe the browser suite as passing.
- `npm audit`: blocked by registry advisory endpoint failure; other advisories are unknown.
- Admin E2E and database policy tests: not run; isolated local Supabase fixture was unavailable.
- Hosted catalog parity and publication state: not checked.
- Build warning: existing Supabase Auth WebAuthn circular dependency.

## Immediate next actions

1. Inspect Playwright traces and current generated markup for each of the 10 failures. Start with Epictetus expansion selection, Nietzsche section navigation, and the missing *Meditations* cover selector; distinguish application defects from stale assertions before editing.
2. Re-run focused browser tests, then the complete public E2E suite to a full process exit and summary.
3. Re-run typecheck, unit tests, static build, 95-route sweep, and measure the bundle after the final code state.
4. Run admin and database-policy tests only against an isolated local Supabase environment. Docker/WSL are needed for the local Supabase stack; they are not needed for the static-only build and preview.
5. Continue source-to-claim, citation-locator, translation/title-page, and artwork-rights review. Record inaccessible evidence as unverified.
6. Obtain a safe, authorized read-only Supabase parity check before claiming hosted content matches local content.
7. Reconcile `AGENTS.md` and other architecture documentation with the already-approved static-public-site plus Supabase-admin architecture.

## Supabase, GitHub, and deployment rules

- Do not run a production migration, publish, or deploy as part of audit work without an explicit task authorizing it.
- Local content edits do not automatically update Supabase or Vercel.
- To publish the current authored content changes before a GitHub push, run `npm.cmd run publish:authored:hosted` in an owner-authenticated PowerShell session. It is restricted to the 52 identities in `resources/content/hosted-publish-manifest.json`; review the listed plan and exact confirmation. It publishes changed payloads and verifies Published status without leaving drafts on success. It does not deploy. See `docs/DATABASE.md`.
- **Before any future GitHub push containing content changes that need migration/sync, remind the owner and complete the authorized Supabase sync first.** This standing preference covers content and any other change requiring migration.
- No commit, push, migration, publication, or deployment was performed for Phase 1.
- Never place passwords, secret keys, or service-role credentials in this handoff. Use local environment variables and Vercel/Supabase secret stores.

## Working tree and environment

The repository contains numerous modified and untracked files from ongoing site/content work, audit reports, tests, scripts, and build-output directories. Do not reset, clean, or discard files to make the tree appear tidy. Inspect `git status --short` and preserve all existing work before editing.

The last audit pass could not continue after the Windows process launcher returned `CreateProcessWithLogonW` error 1909. Recheck command execution before starting the next verification run. Local preview has previously been served with `node scripts/serve.mjs`; the port is configurable through `PORT`. Use the project's scripts rather than stopping unknown processes by port alone.
