# Library and Ideas Directory Redesign Implementation Plan

> **For agentic workers:** Execute the plan task by task. Use test-first changes and verify each deliverable. This plan is being implemented in the current session.

**Goal:** Redesign the Library and Ideas pages as concise, searchable, paginated directories with distinct editorial layouts.

**Architecture:** Extract URL-backed directory state and pagination into shared utilities used by Philosophers, Library, and Ideas. Keep the public site static and render only the selected page from the build-injected catalog; keep content-specific cards and existing detail routes separate.

**Tech Stack:** React, TypeScript, existing CSS tokens, static route renderer, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-28-library-ideas-redesign.md`

## Global Constraints

- Preserve the static public-site architecture and do not add a runtime API.
- Preserve every record, route, source, translation/edition, rights note, artwork credit, and lawful reading link.
- Do not invent missing category, language, tradition, or reading-status fields.
- Add no dependency; do not deploy or alter hosted Supabase.
- Keep the Philosophers directory behavior and visual treatment intact while reusing its URL state and pagination.

## Review Focus

- Search, filters, sort, page size, and page must survive reload/back/forward and filter changes must reset page to one.
- Uncertain composition dates must not be assigned a fabricated chronological position.
- Grid/list preference must persist without affecting search or route criteria.
- Long titles, translator names, original scripts, missing artwork, empty results, and narrow viewports must remain usable.
- Credits and links must not be nested inside conflicting interactive card links.

### Task 1: Add regression tests for the new directories

**Files:**
- Modify: `tests/e2e/library.spec.ts`

- [x] Test default 12-item pages, current result ranges, search, real author/date filters, and sorting for both collections.
- [x] Test URL reload/history, page reset on criteria changes, next/previous/numbered pagination, and safe page-size changes.
- [x] Test Library grid/list switching and persistence; test original covers/credits, Idea artwork/Unicode, empty states, profile/work/concept links, and responsive overflow.
- [x] Run new focused tests and confirm they fail against the current long-list pages.

### Task 2: Extract shared directory state and pagination

**Files:**
- Create: `resources/js/components/directory-controls.tsx`
- Create: `resources/js/hooks/use-directory-state.ts`
- Modify: `resources/js/components/philosopher-directory.tsx`
- Test: `tests/e2e/library.spec.ts`

- [x] Move URL parsing/writing, browser history restoration, page clamping, and pagination controls into shared interfaces without changing philosopher behavior.
- [x] Verify existing philosopher search/filter/sort/page tests and the new shared-control cases.

### Task 3: Build the Library reading room

**Files:**
- Create: `resources/js/components/work-directory.tsx`
- Modify: `resources/js/pages/collection.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/library.spec.ts`

- [x] Add editorial Library heading and responsive four/three/two/two-column 3:4 original-cover bookshelf.
- [x] Add a compact bibliographic list mode, persisted view choice, supported search/author/approximate-period controls, and curated/title/author/date sorting.
- [x] Keep only current-page records in the DOM, default to 12, and retain all detail-page metadata and navigation.
- [x] Verify artwork credit, URL behavior, grid/list consistency, empty states, and responsive widths.

### Task 4: Build the Ideas encyclopedia

**Files:**
- Create: `resources/js/components/idea-directory.tsx`
- Modify: `resources/js/pages/collection.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/library.spec.ts`

- [x] Add the specified Ideas header and distinct horizontal concept cards in a responsive three/two/two/one-column grid.
- [x] Add search over existing terms and prose, curated/alphabetical sorting, URL-backed pagination, concise summaries, and empty states.
- [x] Preserve original illustrations, credits, Unicode, and detail routes without inventing category metadata.
- [x] Verify responsive behavior, source/entry links, and current-page-only rendering.

### Task 5: Verify and record results

**Files:**
- Modify: this plan with actual results.

- [x] Run typecheck and unit tests where shared helpers are covered.
- [x] Run a static-source production-equivalent build.
- [x] Run full library and homepage Playwright regression suites and inspect desktop/mobile screenshots.
- [x] Record passed, skipped, or blocked checks and the static-pagination limitation; preserve unrelated worktree changes.

## Verification Results (2026-11-28)

- `npm.cmd run typecheck` — passed.
- `npm.cmd run test:unit` — passed, 31 tests.
- `$env:APORIA_CONTENT_SOURCE='static'; npm.cmd run build` — passed. Build emits the existing Supabase Auth `webauthn.js` circular dependency warning; it does not fail the build and is outside this UI scope.
- `npx.cmd playwright test tests/e2e/library.spec.ts tests/e2e/homepage.spec.ts --workers=1 --reporter=line` — passed, 59 tests, including directory routes, philosopher behaviors, homepage, detail pages, image attribution, no-JavaScript content, and phone-width checks.
- Inspected desktop screenshots for bookshelf mode, bibliography list mode, and Ideas cards, plus 390px mobile screenshots for both directories after scrolling to load deferred artwork.
- No tests were skipped or blocked in these runs.
- Static pagination limitation: filtering and pagination use the catalog injected at build time, as documented above; no runtime database/API was introduced.
- No production data, hosted Supabase settings, deployment, or remote repository was changed. Existing unrelated working-tree edits were preserved.
