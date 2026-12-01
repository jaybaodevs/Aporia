# Technical QA Report

> **Baseline snapshot:** This report records the initial 2026-11-30 audit results. Its counts and Playwright status predate Post-Audit Remediation Phase 1 and are retained as baseline evidence. See [the Phase 1 remediation report](POST-AUDIT-REMEDIATION-PHASE-1.md) for the current results (including the completed 116-test run).

**Scope:** local static production-equivalent build, generated routes, checks, representative browser verification, source-level publishing/security review.
**Status:** type and unit checks pass; isolated static build and 95-route artifact sweep pass; Playwright suite completion, full responsive/accessibility review, live Supabase state, and full dependency audit remain unverified.

## Commands and results

| Check | Result | Evidence / limitation |
|---|---|---|
| `npm.cmd run typecheck` | **Passed** | `tsc --noEmit`, exit 0. |
| `npm.cmd run test:unit` | **Passed: 88/88** | Includes source, content, publishing-helper, migration-planning, and the three focused punctuation/quote-locator regression checks. This does not test production Supabase. |
| Production-equivalent static build | **Passed** | `APORIA_CONTENT_SOURCE=static`, output isolated at `.local-preview/collection-audit-final-build`; `npm.cmd run build`, exit 0. Build emitted a circular-dependency warning in Supabase Auth’s `webauthn.js` / `webauthn.errors.js`. |
| Generated route/artifact sweep | **Passed: 95/95 detail routes** | Each local record had a generated `index.html` with an `h1`. Build contained 169 files and 102 HTML index pages. |
| Build artifact secret-pattern scan | **No matches** | Checked generated HTML, JS, and JSON for `service_role` or `sb_secret_…` patterns; 0 files matched. This is a targeted scan, not a general secrets scanner or a hosted-deployment inspection. |
| `npm.cmd ls rollup --depth=5` | **Passed** | Installed Rollup is 3.30.0, deduplicated across the listed Rollup plugins. |
| `npm.cmd audit --json` | **Blocked** | npm’s registry advisory endpoint returned an error, so npm produced no advisory report. This audit cannot certify the dependency tree has no other vulnerabilities. |
| Playwright homepage and Library run | **Incomplete** | The run reported a strict-mode failure in the work byline assertion because two links matched. The assertion was narrowed to `.work-profile__author`; the targeted browser test then emitted `ok` (607 ms). The Playwright process did not exit afterward and was interrupted, so there is no complete suite summary. A separate homepage-only run enumerated all 17 tests but also failed to terminate; no pass total is claimed. |
| Admin browser regression / local database policy tests | **Not run** | No isolated local Supabase test database was prepared for this audit. No production database was queried or mutated. |

Build output measurements are raw on-disk sizes, not compressed transfer sizes: **9,374,641 bytes** across 169 files; browser bundle `assets/library.js` **3,131,445 bytes**; `home.css` **125,389 bytes**. No Lighthouse score, Core Web Vitals, image-network timing, or compressed-size result was collected.

## Interface, route, and accessibility coverage

- The fresh static build generated all 95 authored detail routes and each page had a top-level heading. That checks emitted files, not every route’s rendered content or a live external link.
- Playwright code includes checks for homepage navigation, image alternative text, reduced motion, keyboard skip-link order, search, directories, article content, image fallback, and responsive overflow. The current audit run did not finish with a suite summary; individual completed cases cannot be promoted to a suite-level pass.
- The audit brief calls for 1920px, but no current E2E test explicitly covers that width. Existing homepage/work/directory checks define 1440/1366, 1024, 768, 390, and 320px cases. This audit did not obtain a clean completed result across all of them.
- No manual keyboard walkthrough, screen-reader review, contrast measurement, or complete WCAG 2.2 AA assessment was performed. Do not claim accessibility conformance.
- The runner’s repeated shutdown hang is unresolved. The one confirmed test assertion defect was fixed narrowly to point at the work byline instead of matching both the byline and credited-author card.

## Content and rendering integrity

The inventory counts local authored content and the static build is configured explicitly to use `static` content. The build does not prove equality with the currently published Supabase catalog. All 95 generated record route files exist; citation correctness, live hosted content, and source availability are separate audit questions.

The new Idea punctuation and quote-locator corrections are present in the static source build. They were not migrated to Supabase, automatically published, or deployed as part of this audit.

## Security and publishing review

### Repository evidence reviewed

- Content tables enable row-level security. Policies allow anonymous/authenticated reads for items that have a published version and published versions; owner-only policies protect other writes and draft reads. A later migration restricts version writes to unpublished content and invokes the `public.is_content_owner()` check.
- Draft storage is private and policies limit owner access to paths in that owner’s draft folder. The published media bucket is intentionally public for public artwork reads.
- `publish-content` requires a bearer token, resolves the user with `auth.getUser`, checks the owner role from `app_metadata`, validates the requested version/action, and uses the service-role key inside the Edge Function. It uses the user-scoped client for publishing RPC calls. The configured function requires JWT verification.
- Static publishing code selects the published snapshot; unit tests assert that drafts and archived versions are omitted and private storage metadata is not copied into the public snapshot.
- The static build scan found no service-role or `sb_secret_` pattern in generated HTML, JS, or JSON. No secret values were printed during this audit.

### Not established

- These are repository/schema checks, not execution against the deployed project. Hosted RLS, Auth owner metadata, bucket policies, Edge Function secrets, Vercel environment variables, deployment protection, and current public bundle were not queried.
- The local database’s migration state and pgTAP security tests were not run. Production data and settings were not modified.
- The npm advisory endpoint was unavailable; all dependency risks beyond the installed Rollup version remain unknown from this run.
- A full private-draft leakage test against a hosted build and end-to-end owner-auth/publish test remain open.

## Warnings and release implications

- Build warning: circular dependency within the installed Supabase Auth WebAuthn modules. Build succeeded; this warning is not proof of a runtime failure.
- Playwright warning: `NO_COLOR` was ignored because `FORCE_COLOR` was set. It is a test-process environment warning, not an application error.
- npm audit: registry failure prevents a current dependency-advisory conclusion.
- The Library article *Critique of Pure Reason* is 4,998 substantive words, two below its required minimum.
- No hosted catalog parity check was made. The deployment is not certified by this local build.

## Disposition

Technical source and static build checks are useful but insufficient for a production-ready sign-off. Resolve the Library threshold issue, complete source and artwork review, run Playwright to a complete exit/summary, and verify hosted policy/publication parity before describing the whole collection or production deployment as fully audited. No production migration, publication, commit, push, or deployment occurred.
