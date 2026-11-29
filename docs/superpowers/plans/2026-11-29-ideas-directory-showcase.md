# Ideas Directory Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refine `/ideas/` into a compact question-led directory with natural card heights and category filtering that composes with existing search, sorting, pagination, and URL state.

**Architecture:** Add a category-count helper alongside the existing directory search helpers, then use the current `DirectorySelect` and `useDirectoryState` patterns for a shareable category filter. Render a directory-only editorial card variant so the related Idea cards on philosopher and Idea profiles keep their existing presentation; scope all new card styling to the directory.

**Tech Stack:** React 19, TypeScript, existing `DirectorySelect` and `useDirectoryState`, CSS, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-29-ideas-directory-showcase-design.md`

## Global Constraints

- “No changes to Idea article copy, citations, artwork files, or Supabase content.”
- “No changes to the homepage, philosopher pages, Works directory, search overlay, admin, or publishing workflow.”
- “No new dependencies, schema changes, or runtime database requests.”
- Preserve the existing Aporia editorial design, detail routes, citations, relationships, and full artwork attribution.
- Do not push or deploy. Before any later push, check whether a changed data source needs migration; this UI-only change is not expected to require one.

## Review Focus

- An unknown category in a shared URL: fall back to “All categories” and keep the full collection browsable; cover with a direct `?category=not-a-category` load in Task 1.
- Category names containing spaces or punctuation: keep the selected category in URL state and restore it on reload; cover in Task 1.
- Category combined with search and a later page: filter both criteria and reset to page 1; cover in Task 1.
- Search terms with Unicode characters: preserve the existing search behavior while adding metadata fields; retain the current Ren search assertion in Task 1.
- Long questions and full artwork credits on narrow screens: wrap without clipping or horizontal overflow; cover at desktop, tablet, and mobile widths in Task 3.

---

### Task 1: Add category discovery and metadata search

**Files:**
- Modify: `resources/js/content/directory-content.ts`
- Modify: `resources/js/components/idea-directory.tsx`
- Test: `tests/e2e/library.spec.ts`

**Interfaces:**
- Add `ideaCategoryOptions(entries: IdeaEntry[]): Array<{ value: string; count: number }>` in `directory-content.ts`. It returns each non-empty category once, counted across entries and sorted by category label using English locale ordering.
- Keep `DirectorySelect` and `DirectoryState` interfaces unchanged. Store the selected value under the existing `filters.category` state key, using `'all'` for the default.

- [x] **Step 1: Add a failing Ideas-directory Playwright test**

Rename the current Ideas directory test to `Ideas directory supports filtering, question search, and shareable pagination`. Assert that the Category menu has an “All categories” choice and category choices with counts. Add coverage that selecting “Meaning and value” filters to matching ideas, writes `category=Meaning+and+value` to the URL, survives reload, and resets `page` when applied from page 2. Search for the Nihilism central question and confirm it returns Nihilism; keep the existing Unicode Ren search assertion. Load `?category=not-a-category` and confirm that all 30 ideas remain browsable. Clear filters and confirm the default 30 ideas return.

- [x] **Step 2: Build the current static site and confirm the new assertions fail**

Run in PowerShell:

```powershell
$env:APORIA_CONTENT_SOURCE = 'static'
npm.cmd run build
Remove-Item Env:APORIA_CONTENT_SOURCE
$env:APORIA_TEST_PORT = '4175'
npx.cmd playwright test tests/e2e/library.spec.ts --grep 'Ideas directory'
Remove-Item Env:APORIA_TEST_PORT
```

Expected: the focused test fails because `/ideas/` has no Category control and the category/question metadata is not part of the card or search behavior.

- [x] **Step 3: Implement category counts and metadata-aware search**

In `directory-content.ts`, implement `ideaCategoryOptions` and add `category`, `centralQuestion`, and every `inquiryAreas` value to `ideaSearchText`. In `idea-directory.tsx`, derive the category filter values and counted menu labels from the provided entries; add the category filter to `ideaDirectoryConfig`; filter by category and query together; reset pagination when either changes; include active category in `hasCriteria`; and restore category to `'all'` in `clearFilters`.

- [x] **Step 4: Run the focused Ideas directory test**

Run: `npx.cmd playwright test tests/e2e/library.spec.ts --grep 'Ideas directory'` with `APORIA_TEST_PORT=4175` after rebuilding with `APORIA_CONTENT_SOURCE=static`.

Expected: PASS for category counts and filtering, URL reload, page reset, central-question search, Unicode search, and clearing criteria.

### Task 2: Build the compact question-led card variant

**Files:**
- Modify: `resources/js/components/idea-directory.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/library.spec.ts`
- Test: `tests/e2e/idea-profile.spec.ts`

**Interfaces:**
- Add `variant?: 'directory' | 'related'` to `IdeaCard` props. Default to `'related'`; pass `'directory'` only from `IdeaDirectory`.
- The directory variant exposes `.idea-directory__item--showcase`, `.idea-directory__showcase-main`, `.idea-directory__central-question`, and `.idea-directory__footer` hooks. Keep related cards in their compact treatment and preserve the relationship note supplied by Idea profile records.

- [x] **Step 1: Add failing card assertions**

Update the Ideas-directory Playwright test to assert that a card shows its category, central question, full summary, artwork credit, and a full-width footer containing “Explore concept”. Assert that the old fixed minimum height and summary clamp are absent. Add or extend an Idea-profile test to confirm related Idea links still render without the directory-only question-led card treatment.

- [x] **Step 2: Run the focused tests to confirm they fail**

Run: `npx.cmd playwright test tests/e2e/library.spec.ts tests/e2e/idea-profile.spec.ts --grep 'Ideas directory|related Idea'` against the current static build.

Expected: the directory assertions fail because category/question/footer hooks are missing; the related-card assertion remains passing.

- [x] **Step 3: Implement the directory-only card markup**

In `idea-directory.tsx`, keep the current compact related card presentation and its optional profile relationship note. For `variant="directory"`, render the artwork and complete credit beside category, title, optional italic central question, and the existing summary. Place the rule and Explore link in a separate footer spanning the card width. Do not shorten or clamp the summary or attribution.

- [x] **Step 4: Apply content-driven card sizing in `home.css`**

Scope styles to the showcase modifier. Remove the `15.5rem` minimum height, `height: 100%` copy/card constraints, summary minimum height, and credit line clamp for directory cards. Keep the three-column desktop, two-column tablet, and one-column mobile grid. Use a 112px square illustration on desktop and 88px on mobile with `object-fit: contain`; let grid rows size to their own content and align cards only within that row. Give the footer a full-width separator and 16–20px of bottom padding. Allow long metadata, questions, summaries, and credits to wrap.

- [x] **Step 5: Run the focused card tests**

Run: `npx.cmd playwright test tests/e2e/library.spec.ts tests/e2e/idea-profile.spec.ts --grep 'Ideas directory|related Idea'` against a rebuilt static site on test port 4175.

Expected: PASS for editorial card content and footer; related Idea cards retain their existing presentation.

### Task 3: Verify responsive layout and record results

**Files:**
- Modify: `tests/e2e/library.spec.ts`
- Create: `docs/audits/IDEAS-DIRECTORY-SHOWCASE-VERIFICATION.md`

- [x] **Step 1: Add responsive layout coverage**

Add a Playwright test that visits `/ideas/` at 1440×900, 1024×900, and 390×844. Assert 3, 2, and 1 grid columns respectively; no horizontal document overflow; complete visible artwork credits; no fixed item minimum height; and footer padding of at least 16px. Capture full-page screenshots at those sizes for visual review.

- [x] **Step 2: Run the responsive test and inspect its screenshots**

Run: `npx.cmd playwright test tests/e2e/library.spec.ts --grep 'Ideas cards remain compact and responsive'` after building with `APORIA_CONTENT_SOURCE=static` and setting `APORIA_TEST_PORT=4175`.

Expected: PASS at all three widths. Inspect the captured images for compact, row-aligned cards, correctly scaled art, readable untruncated copy, complete credits, and no awkward wrapping or overflow.

- [x] **Step 3: Run project verification**

Run `npm.cmd run typecheck`, `npm.cmd run test:unit`, `npm.cmd run build` with `APORIA_CONTENT_SOURCE=static`, and the relevant Ideas-directory and Idea-profile Playwright tests on port 4175.

Expected: all commands exit successfully. Playwright uses the static local content source and does not require Docker, WSL, Supabase, or production data changes.

- [x] **Step 4: Record actual outcomes**

Create `docs/audits/IDEAS-DIRECTORY-SHOWCASE-VERIFICATION.md` with the implementation summary, files changed, exact command results, responsive viewport results, screenshot artifact locations, and explicit notes for any skipped or blocked check. State that no migration, push, or deployment was performed.

---
