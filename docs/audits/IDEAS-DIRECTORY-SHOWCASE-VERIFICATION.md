# Ideas Directory Showcase Verification

**Date:** 2026-11-29

**Scope:** Local Ideas directory refinement only. No content records or database schema were changed for this feature.

## Summary

The Ideas directory supports category filtering with category counts, searches category and question metadata, and presents each concept in a compact question-led card. All 30 cards retain their full summaries and artwork credits. Cards now use natural, per-row grid sizing: card borders, separators, and Explore actions align within each row, while different rows keep different heights. Related Idea cards on profiles retain their existing compact layout and profile-supplied relationship notes.

## Files changed for this work

- `resources/js/content/directory-content.ts` — category counts and metadata-aware Idea search.
- `resources/js/components/idea-directory.tsx` — category filter state and directory-only showcase card markup.
- `resources/css/home.css` — showcase card layout, natural card sizing, footer spacing, and responsive artwork sizes.
- `tests/e2e/library.spec.ts` — directory filter and responsive geometry coverage.
- `tests/e2e/idea-profile.spec.ts` — regression check for the existing related-card variant.
- `playwright.config.ts` — removed a stray leading `f` that prevented the Playwright configuration from parsing; retained the existing dynamic test-port configuration.
- `docs/superpowers/specs/2026-11-29-ideas-directory-showcase-design.md` and `docs/superpowers/plans/2026-11-29-ideas-directory-showcase.md` — approved design and implementation plan.

The working tree already contained other uncommitted content-expansion and Idea-profile changes. Those were preserved and are not part of this feature's change summary.

## Verification results

| Check | Result |
| --- | --- |
| `npm.cmd run typecheck` | Passed, exit 0. |
| `npm.cmd run test:unit` | Passed: 61 tests, 0 failures, 0 skipped. |
| `APORIA_CONTENT_SOURCE=static npm.cmd run build` | Passed, exit 0. This is a production-equivalent static build and does not require Docker, WSL, Supabase, or production data. |
| Focused Playwright Ideas directory and Idea profile checks | Passed: 9 tests, 0 failures, using port 4175. |
| `git diff --check` on the scoped implementation/test files | Passed, exit 0. Git printed only its existing LF-to-CRLF working-copy notices. |

The focused browser run covered category counts and filtering, URL restoration, search and pagination composition, card content and credits, the full-width footer, reduced-motion hover behavior, artwork fallback, empty state, related Idea cards and their profile-supplied relationship notes, and Idea profile routes/readability.

## Initial responsive inspection (superseded by final follow-up below)

The responsive Playwright test passed at all three requested viewport sizes:

| Viewport | Grid | Artwork | Result |
| --- | ---: | ---: | --- |
| 1440 × 900 | 3 columns | 112 px | No horizontal overflow; full credits; card footer follows content. |
| 1024 × 900 | 2 columns | 112 px | No horizontal overflow; full credits; card footer follows content. |
| 390 × 844 | 1 column | 88 px | No horizontal overflow; full credits; card footer follows content. |

Measured content-to-footer spacing was 16 px at each viewport. Footer bottom padding was 16 px. Card summaries and all 12 artwork credits at each viewport were not clamped. Reduced-motion mode disables the showcase image hover scale. Visual screenshots were captured at:

- `test-results/library-Ideas-cards-remain-compact-and-responsive/ideas-directory-1440px.png`
- `test-results/library-Ideas-cards-remain-compact-and-responsive/ideas-directory-1024px.png`
- `test-results/library-Ideas-cards-remain-compact-and-responsive/ideas-directory-390px.png`

These are transient Playwright artifacts rather than committed assets; a later Playwright invocation replaces the `test-results` directory.

## Broader browser-suite findings

The broader `library.spec.ts` and `idea-profile.spec.ts` run started 57 tests. Four existing philosopher/search checks failed outside this Ideas-directory change, and those same four failures reproduced when isolated:

1. `renders the editorial philosopher profile with its real sections, sources, and credited portrait` expects more than 10 contents links but finds 3 in the current expanded philosopher profile.
2. `searches within an entry introduction` expects a Friedrich Nietzsche result for its query, but none is found.
3. `keeps philosopher sections linked and reveals the compact contents control on mobile` times out waiting for the `The examined life and the care of the soul` link.
4. `keeps philosopher profiles navigable and readable at phone width` times out waiting for the `Criticisms, debates, and legacy` link.

These checks concern the already-in-progress philosopher content/profile changes and do not exercise the Ideas directory showcase. The focused Ideas-directory and Idea-profile run passed all 9 selected checks. They should be reconciled with the current philosopher profile content in their own scope.

## Review follow-up

A read-only review found that the showcase hover scale was not explicitly disabled under reduced-motion preferences. The reduced-motion rule now removes that scale, and the responsive Playwright check verifies the hovered image remains untransformed. The review also noted that the related-card variant renders an optional relationship note. The current Idea-profile implementation already supplies those notes; the compact related-card presentation and this profile context are preserved, and the Idea-profile regression test checks both.

## Warnings and limitations

- The build prints an existing circular-dependency warning from `@supabase/auth-js` between `webauthn.js` and `webauthn.errors.js`; the build exits successfully.
- Playwright prints a Node warning that `NO_COLOR` is ignored when `FORCE_COLOR` is set.
- No deployment, Git push, content migration, hosted Supabase mutation, or production data change was performed.
- This feature uses Idea metadata already present in the published collection; it does not require migration before a later deployment.

## Working tree

The checkout was already dirty with approved content-expansion and related work. No changes were staged or committed. This report records only the Ideas-directory showcase refinement and the verification above.

## Final follow-up: compact natural row sizing

This follow-up supersedes the initial responsive measurements above. The initial version still had excessive whitespace and per-row card misalignment.

### Root cause

Playwright measured the rendered 1440 x 900 layout. The shared `EntryArtwork` component gives list artwork the class `entry-artwork--list`; the shared rule sets `grid-row: 1 / span 5` for Library entries. The Ideas showcase has a one-row grid, but inherited that five-row span. This created four extra 16 px grid gaps inside each showcase main area: its measured height was 238.3 px while the tallest child measured 174.3 px, leaving 64 px of unused height.

Two more rules caused the visible edge and footer spacing issues. The Ideas grid used `align-items: start`, so cards of different content heights within a row did not stretch. The showcase article also inherited a 16 px gap from the shared card rule while the footer separator added a 12.8 px top margin; the tallest card therefore had a 28.8 px content-to-separator gap.

The correction resets artwork grid placement to `auto` for the showcase only, scopes stretch alignment to the Ideas directory, removes the inherited article gap, and pushes the footer down with an automatic margin. Each grid row remains `auto` sized by its natural content. The separator now sits 16 px below the tallest card's content and footer bottom padding remains 16 px. There are no fixed card heights, minimum heights, truncation, content edits, or typography changes. The profile related-card grid retains its previous alignment.

### Rendered dimensions

At the same 1440 x 900 viewport, outer card heights across the 30 ideas changed from 356.5-406.4 px to 279.7-329.6 px. The shorter entries now fall within the 250-290 px visual reference; longer content grows naturally. Before correction, card borders and footer positions differed by up to 49.9 px within a row. After correction, card heights, borders, separators, and action positions align within each row to within 1 px, while row heights vary by content. The 64 px artwork-span space and the extra 12.8 px footer gap are eliminated.

### Final verification

| Check | Result |
| --- | --- |
| `npm.cmd run typecheck` | Passed, exit 0. |
| `APORIA_CONTENT_SOURCE=static npm.cmd run build` | Passed, exit 0. Existing Supabase Auth circular-dependency warning remains. |
| Focused Playwright Ideas directory and Idea profile checks | Passed: 8 tests, 0 failures, using port 4175. |
| `git diff --check` on the modified stylesheet and test, plus the audit document | Passed with no whitespace errors; Git reported its existing LF-to-CRLF working-copy notices. |
| 1440 x 900 | 3 columns, all 30 ideas, 279.7-329.6 px outer card heights, no horizontal overflow. |
| 1024 x 900 | 2 columns, all 30 ideas, aligned row footers, no horizontal overflow. |
| 390 x 844 | 1 column, all 30 ideas, natural card sizing, no horizontal overflow. |
| Content and interactions | All summaries and credits present and unclamped; filter, search, sorting, pagination, hover, keyboard focus, and reduced-motion checks passed. |

The comparison screenshots were captured from the full Ideas grid using the same 1440 x 900 browser viewport:

- [Before](assets/ideas-directory-cards-before-1440x900.png)
- [After](assets/ideas-directory-cards-after-1440x900.png)

Tablet and mobile geometry was inspected in the same Playwright test; screenshots for those viewport sizes are transient test artifacts. Docker, WSL, database migration, Supabase changes, and deployment were not needed for this CSS-only correction. No changes were staged, committed, pushed, or deployed.
