# Philosophers Directory Redesign Implementation Plan

> **For agentic workers:** Execute this plan task by task. Each task uses test-first changes and ends with an independent check.

**Goal:** Replace the long philosophers list with a responsive, searchable directory that preserves every existing profile and citation.

**Architecture:** Specialize the existing collection page for philosophers using a focused React directory component and keep Ideas and Library on the shared `EntryList`. Search, date-based period filtering, sorting, and pagination run against the existing static/build-injected philosopher records; URL query parameters own the shareable state. No database, API, or dependency changes.

**Tech Stack:** React, TypeScript, existing CSS tokens, static route renderer, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-28-philosophers-directory-redesign.md`

## Global Constraints

- Preserve all existing philosopher records, biographies, portraits, credits, citations, and profile routes.
- Keep the public site statically rendered; do not add a runtime database/API dependency.
- Do not invent school, tradition, topic, biography, date, or rights metadata.
- Preserve Aporia's Classical Immersive Editorial design and reduced-motion/accessibility behavior.
- Add no dependency; do not alter hosted Supabase or deploy.

## Review Focus

- Uncertain or century-only lifespans: keep ordering stable and avoid unsupported date precision; test the period filter with uncertain and dated entries.
- Query-string links and browser navigation: restore search, period, sort, page size, and page after reload/back/forward; cover in Playwright.
- Empty search and invalid/out-of-range page values: show a helpful empty state or normalize the page safely; cover in Playwright.
- Portrait load failures and attribution links: preserve meaningful alt text and visible source/license access; cover in Playwright.
- Narrow tablet/mobile widths: keep the two-column minimum where possible and avoid overflow; cover the directory at 1440, 768, 390, and 320 px.

### Task 1: Add directory behavior regression coverage

**Files:**
- Modify: `tests/e2e/library.spec.ts`

**Interfaces:** The `/philosophers/` page exposes labeled search, period, sort, and page-size controls, a result count, directory cards, and pagination controls with stable testable names.

- [ ] Write browser tests for the default twelve results, real-text search, an Ancient period filter, chronological/name sorting, page-size selection, and next/previous navigation.
- [ ] Add URL reload and browser back/forward checks, including page reset after search/filter changes.
- [ ] Add no-match/clear, credit-link, card-profile navigation, and viewport grid/overflow checks.
- [ ] Run the focused new tests and confirm they fail against the current list page for the expected missing directory behavior.

### Task 2: Implement query, period, sort, and pagination behavior

**Files:**
- Create: `resources/js/content/philosopher-directory.ts`
- Create: `resources/js/components/philosopher-directory.tsx`
- Modify: `resources/js/pages/collection.tsx`
- Test: `tests/e2e/library.spec.ts`

**Interfaces:** `PhilosopherDirectory` receives `PhilosopherEntry[]`; pure helpers expose a stable birth-year parser/period selector and the view applies URL-backed `q`, `period`, `sort`, `perPage`, and `page` state. The generic collection page renders this component only for philosopher entries.

- [ ] Build the search corpus from title, lifespan, summary, authored sections, and source labels; verify it finds existing school/topic terms without new data fields.
- [ ] Implement cautious lifespan parsing, approximate period bands, stable ordering for unparseable dates, and all requested sort orders.
- [ ] Implement page sizes 12/24/48, current result range, compact numbered controls with ellipses, and safe page clamping.
- [ ] Sync criteria to the URL, restore state on `popstate`, reset page on criteria changes, and scroll to the toolbar on user page navigation while respecting reduced motion.
- [ ] Run the focused browser tests and confirm all directory behavior passes.

### Task 3: Build the editorial portrait grid and responsive states

**Files:**
- Modify: `resources/js/components/philosopher-directory.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/library.spec.ts`

**Interfaces:** Render only the current page in a semantic list. A profile anchor makes each card's content discoverable/clickable without nesting the separate Commons/license attribution links.

- [ ] Add the brief's breadcrumb, “The Philosophers.” heading, description, understated toolbar, matching count, and empty states.
- [ ] Render a responsive 4/3/2/1 column 4:5 portrait grid with period/date/summary/profile link and preserved attribution.
- [ ] Add a tasteful image-error placeholder, lazy-loading, subtle restrained hover/reveal behavior, visible focus styles, and reduced-motion overrides.
- [ ] Verify grid counts, accessible control labels, keyboard focus, image credits, and no horizontal overflow at desktop/tablet/phone/narrow-phone widths.
- [ ] Run focused browser tests and refine any observed layout issues.

### Task 4: Regression verification and implementation record

**Files:**
- Verify: all files above; preserve unrelated working-tree changes.
- Modify: this plan with actual results.

- [x] Run `npm run typecheck`.
- [ ] Run relevant unit tests if shared search/content helpers changed.
- [x] Run `npm run build` with `APORIA_CONTENT_SOURCE=static`.
- [x] Run the full public `tests/e2e/library.spec.ts` and homepage regression spec.
- [x] Record actual results, warnings, and any unverified limitations here; do not commit, push, or deploy.

## Implementation and Verification Results (2026-11-28)

- Implemented the static philosopher directory with URL-backed search, approximate lifespan period filters, curated/name/date sorting, selectable page sizes, pagination, and responsive portrait cards.
- Kept the current content schema intact. Periods are approximate estimates from existing lifespan strings; entries with dates that cannot be parsed remain available under the unfiltered directory. Schools, traditions, and topics were not added as filters because the records do not currently contain structured metadata for them.
- Fixed date parsing to accept standard Unicode dash characters and the legacy dash encodings present in existing lifespan strings. The oldest-first order is verified against Confucius (551 BCE) preceding Socrates (c. 470 BCE).
- `npm run typecheck`: passed.
- `APORIA_CONTENT_SOURCE=static npm run build`: passed. Rollup printed the existing Supabase Auth `webauthn.js` circular-dependency warning.
- `npx playwright test tests/e2e/library.spec.ts --reporter=line`: 38 passed.
- `npx playwright test tests/e2e/homepage.spec.ts --reporter=line`: 17 passed.
- Unit tests were not run; the directory behavior and regressions are covered by the browser suites above, and no shared unit-tested content helper was changed.
- No database, hosted Supabase, dependency, deployment, or production content changes were made for this directory redesign. Existing unrelated worktree changes were preserved.

### Follow-up: Custom Historical Period Dropdown (2026-11-28)

- Replaced the native historical-period select with a themed popover menu; sort and page-size controls remain native selects.
- The menu supports pointer selection, Up/Down navigation, Home/End, Escape, checked state, and focus return after selection. Selection continues to update the period filter and query string.
- `npm run typecheck`: passed.
- `APORIA_CONTENT_SOURCE=static npm run build`: passed, with the existing Supabase Auth circular-dependency warning.
- `npx playwright test tests/e2e/library.spec.ts --workers=1 --reporter=line`: 39 passed, including the custom menu keyboard/filter regression.
- The existing homepage regression remains at 17 passed; this follow-up did not change homepage code.
