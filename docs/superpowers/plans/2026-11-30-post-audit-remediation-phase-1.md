# Aporia Post-Audit Remediation Phase 1

> Execution is inline per the user's instruction to proceed directly. No commit, hosted write, publish, or deploy is authorized.

**Goal:** Correct confirmed audit defects with evidence, add regression coverage, and update the remediation record without changing the 95-record catalog or approved interfaces.

**Architecture:** Keep typed, static-source content and existing rendering architecture. Make narrowly scoped content/metadata/relationship corrections, add shared substantive word-count behavior for Library articles, diagnose the Playwright shutdown and bundle size from evidence, and document hosted-state checks as unavailable unless a safe read-only authorized path is present.

**Tech Stack:** TypeScript, React, Node.js tests, Playwright, Rollup, Supabase CLI/REST (read-only only).

**Spec:** User-provided Post-Audit Remediation Phase 1 brief; baseline reports in `docs/audits/collection-wide/`.

## Global Constraints

- Preserve all 95 records, IDs, slugs, approved UI, static public architecture, Supabase admin/version history, and security controls.
- Do not add records, introduce unverified content or relationships, run destructive DB operations, publish, migrate, deploy, commit, or push.
- Use evidence and tests for corrections; retain uncertainty and report blocked/unverified checks honestly.
- Before any later push, remind the owner that local content changes may require Supabase sync/migration.

## Review Focus

- Direct quotations vs. titles, technical terms, scare quotes, and original-language text in word counts — test count classes independently.
- Edition and translator metadata must describe the actual reading destination while preserving separately cited editions.
- Relationship title/type fixes must preserve stable slugs and not turn off-catalog names into graph edges.
- Playwright success requires process exit and a complete suite summary.
- Hosted parity and advisory results must never be inferred when credentials/services are unavailable.

## Tasks

1. Preflight: inspect dirty tree and all audit references; preserve unrelated work; record current baseline and environment without emitting secrets.
2. Library word-count utility: test direct quotation exclusion, ordinary quoted terms/title preservation, raw/substantive metrics, display convention, reading-time-at-250wpm; implement shared utility and report methodology.
3. LIB-01: independently recount Critique of Pure Reason, add one cited nonrepetitive analytical paragraph if sources support it, retest the 5,000 substantive-word threshold.
4. LIB-02/03/04: verify linked reading editions and title pages using primary source records; correct base metadata, reading actions/notes, composite translator, and volume scope as evidence allows.
5. PHI-HOBBES-LOCATOR and PHI-AVICENNA-SOURCE: validate target claims/locators and correct source records with minimal edits; preserve corrected Avicenna date.
6. REL-TITLES, PHI-REL-TARGETS, IDEA-EDGE-TYPE: enumerate all affected rows, canonicalize existing targets, remove non-catalog people from navigable relation arrays while preserving prose, and normalize only evidence-supported relation labels/direction. Add validation coverage.
7. IDEA-LOCATORS: process citations in batches, add only verified locators; track inaccessible or unsupported items as unverified. Record true completion count, not just attempted count.
8. Reconcile metrics and all 95 local correction statuses; update the audit index, collection reports, and issue tracker while preserving November 30 baseline.
9. Diagnose Playwright lifecycle and dependency audit/circular warning; run relevant suites to full process completion or document exact blockers.
10. Measure bundle composition/compressed transfer and route loading; write evidence-backed recommendations only, no architectural rewrite.
11. Attempt authorized read-only hosted parity only if safe credentials/tools are already available; otherwise document exact access limitation and synchronization plan, without printing secrets.
12. Run fresh typecheck, unit/content/relationship validation, static build, 95-route sweep, applicable Playwright tests; update reports with actual results and remaining issue IDs.

## Completion Gate

- No catalog identity/count changes; no hosted mutation or deployment.
- All fixes link to evidence; regressions are covered and observed red/green where behavior changes.
- Reports distinguish locally corrected, hosted-unsynced, published, and unresolved states.
- Any item not finished is listed with issue ID, next action, and blocker.

## Execution status — 2026-12-01

- Local corrections, regression coverage, generated inventory updates, typecheck, unit suite (94/94), static build, and 95-route sweep completed; details and the current release assessment are in `docs/audits/collection-wide/POST-AUDIT-REMEDIATION-PHASE-1.md`.
- Full public Playwright run exited normally: 106 passed, 10 failed of 116. The remaining failures are documented in the remediation report and require triage before browser verification is complete.
- Hosted parity, admin/database tests, npm advisory audit, and post-final-integration bundle measurement remain unverified or blocked as described in the remediation report.
- No Supabase migration/write, publish, deploy, commit, or push was performed.
