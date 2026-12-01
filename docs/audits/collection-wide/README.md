# Collection-Wide Audit Index

**Audit baseline:** local authored source as of 30 November 2026.
**Overall status:** inventory, structural checks, local corrections, type/unit checks, and isolated static build are complete. Full academic/source verification, live publication parity, worldwide rights confirmation, and complete browser/accessibility testing are not complete. Do not describe the 95-entry collection as academically verified.

## Seven audit deliverables

1. [Collection Inventory](collection-inventory.md) — 95 local records, independently counted words, sections, sources, relationships, artwork metadata, and publication-state limitations.
2. [Editorial and Academic Audit](editorial-and-academic-audit.md) — depth, citations, source-to-claim status, quotation checks, originality/rights limits, and local corrections.
3. [Relationship Integrity Report](relationship-integrity.md) ? all 179 local relationship rows; endpoint/title structure, local label corrections, and claim-verification limits.
4. [Library Edition and Reading Access Audit](library.md) — 30 works, substantive word counts, edition/translator conflicts, reading-link scope, and rights qualifications.
5. [Technical QA Report](technical-qa.md) — current checks, generated build, route sweep, artifact sizes, static security review, and incomplete browser/dependency checks.
6. [Issue and Resolution Tracker](issue-resolution-tracker.md) — severity, priority, evidence, resolution and verification status, and a row for each of the 95 records.
7. [Knowledge Network Readiness Assessment](knowledge-network-readiness.md) — current data model and a **Not ready** decision for graph implementation.

## Corrections included in this audit

- Restored punctuation in ten Ideas; the focused regression test passes. Added verified precise locators to 10 Nihilism citations; 205 of 824 Idea citations still lack a precise locator.
- Corrected two Avicenna biography paragraphs to describe the uncertain birth year accurately; a regression test confirmed the old wording failed and passes after correction.
- Corrected local homepage quote passage metadata for Aristotle (*Nicomachean Ethics* IX.9) and Marcus Aurelius (*Meditations* III.10), preserving their existing slugs; focused regression tests pass.
- Kept Aristotle’s philosopher-to-work relation on the existing canonical work slug; a unit regression test passes.
- Corrected the Library byline assertion to target `.work-profile__author`; the earlier targeted test emitted a pass but did not exit cleanly. A fresh run is in progress before claiming suite success.

Local corrections also include the Library count, translator/edition descriptions, Hobbes and Avicenna source locators, and relationship labels/titles. They remain unsynced. No hosted Supabase publication, migration, deploy, commit, or push was performed. Before pushing, sync/migrate any changed content as required by the project release workflow.

## Known blockers to an audit-complete or production-ready sign-off

- Source-to-claim review is incomplete across all 95 records; citations are not all independently validated.
- Source-to-claim review is incomplete across all 95 records; citations are not all independently validated.
- Relationship structure is locally clean: 179 rows, no broken targets, no mismatched cached titles. Relationship truth and direction are still unverified.
- Library display/metadata conflicts were corrected locally; direct primary-source verification is still pending for PG #8438, #1497, and #45304.
- Hosted drafts, publication state, UUIDs, revision history, deployed RLS/Storage policies, and local-to-hosted parity were not queried.
- `npm audit` could not reach the registry advisory endpoint.
- Playwright did not exit cleanly after browser checks; representative and full responsive, accessibility, and Admin regression runs are not complete.
- Artwork chain-of-title and rights across jurisdictions remain unverified.
