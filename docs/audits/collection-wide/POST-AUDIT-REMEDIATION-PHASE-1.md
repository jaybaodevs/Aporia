# Post-Audit Remediation — Phase 1

**Date:** 2026-12-01
**Disposition:** Local remediation and verification recorded; not ready for a clean release sign-off.
**Scope:** Evidence-based corrections to the existing 95-record static catalog. No hosted Supabase writes, publication, deployment, commit, or push were performed.

## Executive summary

Phase 1 corrected a set of confirmed local content, metadata, relationship, citation-locator, and word-count issues. The static catalog remains at 95 records. All 30 Library works now meet the 5,000 substantive-word metric when five explicitly recorded direct-quotation spans (19 words total) are excluded. Philosopher expansion payloads are now connected to the static catalog merge path without adding records.

Automated verification passed type checking, the unit suite (94/94), a production-equivalent static build, and a 95-route output sweep. The full public Playwright run completed normally with **106 passed and 10 failed of 116**. This is a concrete improvement over the previous runner hang, but the remaining browser failures include profile rendering/navigation and artwork/search checks that need triage before a clean browser regression sign-off. The browser suite is not reported as passing.

Hosted catalog parity, publication state, and administrator behavior were not verified. Content changes remain local and unsynced. Do not push these content changes before deciding whether to migrate/sync them to Supabase; the owner asked to be reminded before any push that includes content requiring migration.

## Local changes recorded

- Added a shared Library substantive word-count utility and a data file listing direct-quotation exclusions. The count keeps titles, quoted terms, and ordinary authored prose in the total.
- Added one cited analytical paragraph to *Critique of Pure Reason*: 5,112 raw words, 5,108 substantive words.
- Corrected reading-edition, translator, and volume-scope descriptions for *Nicomachean Ethics*, Plato's *Republic*, *Symposium*, Aristotle's *Poetics*, and Augustine's *City of God*, Volume I. For Project Gutenberg items that could not be opened directly during this pass, the attribution is marked as corroborated indirectly and still needing title-page confirmation.
- Updated 18 cached relationship titles, corrected six Idea-to-Work relationship labels, and removed three non-catalog Nietzsche philosopher targets from navigable relation data while preserving the sourced prose discussing those people.
- Corrected Hobbes and Avicenna source locators; added Avicenna's relevant metaphysics source entry and retained uncertainty in the biography date.
- Added ten source-checked locators to Nihilism citations. A further 205 of the 824 Idea paragraph citations (24.9%) still lack precise locators.
- Connected the 35 authored philosopher expansion payloads to the static catalog merge path while preserving the 95-record total.
- Added/adjusted unit and browser regression coverage, and regenerated inventory and issue-tracker artifacts.

## Content metrics and structural checks

| Measure | Result |
|---|---:|
| Local records | 95 (35 philosophers, 30 Ideas, 30 works) |
| Library raw words | 157,620 |
| Library substantive words | 157,601 |
| Library substantive mean / median | 5,253.4 / 5,143.5 |
| Library substantive range | 5,011–6,702 |
| Library works at or above 5,000 substantive words | 30/30 |
| Relationship rows | 179 |
| Broken relationship targets / title mismatches after correction | 0 / 0 |
| Idea paragraph citations without a precise locator | 205/824 (24.9%) |

These counts are structural and editorial measures; they are not a complete scholarly or source-rights review.

## Verification

| Check | Result | Limits |
|---|---|---|
| `npm.cmd run typecheck` | Passed | `tsc --noEmit`. |
| `npm.cmd run test:unit` | Passed: 94/94 | Local tests only; no production database access. |
| Static production-equivalent build | Passed | Built with `APORIA_CONTENT_SOURCE=static` into `.phase1-remediation-build`. Existing Supabase Auth WebAuthn circular-dependency warning remains. |
| Static detail route sweep | Passed: 95/95 | Each generated detail route had an `h1`; this does not establish hosted route parity. |
| Public Playwright E2E | **106 passed, 10 failed / 116 total** | Run exited with a complete summary. Failures listed below; no pass claim for the suite. |
| Admin E2E and local database policy tests | Not run | No isolated local Supabase test fixture was set up for these tests. Production was not queried or mutated. |
| `npm audit` | Blocked | Registry advisory endpoint returned an error; no current full dependency-advisory report is available. |
| Hosted Supabase parity | Not run | No authorized read-only hosted catalog query was available in this pass. |

### Initial browser failures

The public Playwright run completed with these 10 failures:

1. Expanded philosopher profile coverage: Epictetus rendered two sections where the test expected at least thirteen.
2. Compact related Idea cards: the test expected no central-question element but found two.
3. Nietzsche profile contents navigation: expected more than ten links; found three.
4. Philosopher section navigation on mobile: timed out waiting for the tested section link.
5. Search within an entry introduction.
6. Phase 3 Library shelf expansion: the `/library/` shelf did not satisfy the expected 30-entry assertion.
7. Explicitly attributed work prioritization in a philosopher reading room.
8. Original cover artwork detail assertion for *Meditations*: the expected cover image selector was absent.
9. Philosopher profile navigation/readability at phone width: timed out waiting for the tested section link.
10. Adjacent inline-citation presentation on the local philosopher profile: the expected adjacent citation elements were absent.

These were the initial Phase 1 results. They were triaged against a fresh static build and the current rendered markup in the follow-up verification below.

## Dependency and bundle notes

- Installed Rollup is pinned at 3.30.0 and `npm ls rollup --depth=5` completed successfully in the earlier verification pass.
- `npm audit` could not reach the registry advisory endpoint. Remaining advisories are unknown, not cleared.
- The installed Supabase Auth dependency emits a circular-dependency warning for its WebAuthn modules; the build succeeds.
- The previous bundle measurement preceded the final philosopher expansion integration. Do not reuse that measurement as a final post-integration size.

## Remaining issues and next actions

1. Run the admin and database-policy checks only when an isolated local Supabase test environment is available. Do not use production mutations as test setup.
2. Continue source-to-claim, precise-locator, translation/title-page, and artwork-rights review; record inaccessible evidence as unverified.
3. Obtain an authorized read-only hosted parity comparison before making publication-state claims.
4. Before any future GitHub push containing these content changes, remind the owner to migrate/sync the affected content to Supabase first.

## Follow-up verification — 2026-12-01

The focused failures were rerun against a fresh `APORIA_CONTENT_SOURCE=static` build. The full public suite then completed with **116 passed, 0 failed**. Admin E2E and database-policy tests remained excluded because the isolated local Supabase fixture was unavailable.

- Restored the missing central question in compact related Idea cards, matching the approved related-content implementation plan and the existing related-card CSS. Updated the profile regression to require the two authored questions.
- Corrected stale Library assertions for the work-card link class, the single full-card Apology link, and the current `.work-profile__artwork` cover container.
- Corrected the portrait fallback regression to dispatch its error event after hydration and assert the directory portrait's current accessible label.
- `npm.cmd run build` with `APORIA_CONTENT_SOURCE=static`: passed, including typecheck. The existing Supabase Auth WebAuthn circular-dependency warning remains.
- `npm.cmd run test:unit`: passed, 94/94.
- Public Playwright suite: passed, 116/116, with a complete process exit and summary.
- Generated static detail routes: 95/95. The route sweep found the article heading and at most two related-content columns on every detail route.
- Browser bundle: 3,613,377 bytes before compression.

The follow-up used only local authored content and local static output. It did not query or write Supabase, publish, deploy, commit, or push. It does not establish hosted catalog parity or complete the outstanding editorial and rights review.

## Git and deployment status

The working tree contains substantial pre-existing and ongoing work across library content, Ideas, philosopher profiles, UI, tests, and generated artifacts. This remediation did not isolate or discard that work. The working tree was not committed, pushed, migrated, published, or deployed. Hosted publication state remains unknown.

**Release assessment:** The local static public suite now passes. This is not a complete production/release sign-off: source-review gaps, hosted parity, and admin/database checks remain open.
