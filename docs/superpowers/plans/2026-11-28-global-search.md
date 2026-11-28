# Global Search Implementation Plan

> Implemented directly as requested; this plan records the approved attached brief and the work performed.

**Goal:** Replace the primary Search navigation destination with a global, keyboard-accessible search dialog that reuses the static public catalog.

**Architecture:** `SiteLayout` owns the public-only dialog and trigger. Search uses `libraryEntries` and `entrySearchText` (extended for metadata), with no runtime service. `/search/` remains a static fallback route and opens the same dialog after hydration.

**Constraints:** Do not change admin layout, published content, detail routes, directory searches, or static publishing. Add no dependency. No deployment or hosted Supabase changes.

## Review focus

- Modal remains hidden in server HTML until opened and works as a native modal after hydration.
- The global keyboard shortcut ignores inputs, textareas, selects, contenteditable regions, and admin paths.
- Search matching preserves non-Latin terms while supporting Latin diacritic folding.
- Result ordering is stable and uses title/name before metadata; categories and “show more” expose correct results.
- Search route and supported query parameters work without redirect loops; no-JavaScript route remains usable.
- Closing restores scroll and focus; opening prevents background scrolling and focus interaction.

## Tasks

### 1. [x] Add failing browser acceptance tests

Modify `tests/e2e/homepage.spec.ts`; create `tests/e2e/global-search.spec.ts`.

- Assert primary nav has the five public destinations, a named search button, and no Search link.
- Assert header trigger opens in place, focuses input, traps focus, locks scroll, and restores focus/scroll on close.
- Assert homepage actions open the same dialog; `/search/?q=...&type=...` opens with the query/category selected; JavaScript-disabled `/search/` keeps its functional fallback.
- Assert category filtering, result groups, show-more, rank ordering, normalized/diacritic search, original-language search, result navigation, recent search persistence/clear, Ctrl/Cmd+K, Escape, arrow keys, and Enter.
- Assert search is absent from the private admin and no horizontal overflow at phone width.
- Run new focused cases against current output and confirm expected failures.

### 2. [x] Implement reusable search matching

Create `resources/js/content/global-search.ts` and unit coverage in `tests/unit/global-search.test.mjs` only if the repository's test loader can import the typed module; otherwise cover behavior through Playwright. Extend `entrySearchText` in `resources/js/content/library.ts` to include available source and entry metadata. Rank exact/prefix/partial titles, alternate title fields, then body/metadata; preserve stable curated ordering on ties.

### 3. [x] Add public search dialog and header control

Create `resources/js/components/global-search.tsx`; modify `resources/js/components/site-layout.tsx` and `resources/css/home.css`.

- Keep the five-link navigation centered and position the icon trigger independently on its right edge.
- Implement a native `<dialog>` with desktop/mobile presentation, search header, clear/close controls, categories, discovery suggestions/recent terms, grouped compact result rows, and per-group reveal controls.
- Wire focus management, scroll lock, shortcut guards, selection keyboard handling, query persistence, result navigation, and reduced motion.
- Do not mount it in the private admin shell.

### 4. [x] Connect entry points and preserve route compatibility

Modify `resources/js/pages/home.tsx`, `resources/js/pages/search.tsx`, and `src/site.tsx` only as needed.

- Replace homepage search links with buttons that open the shared overlay without navigating.
- Auto-open the dialog when a public `/search/` URL loads; initialize supported `q` and `type` values while leaving the existing server-rendered page as the no-JavaScript fallback.
- Keep the route in the static route manifest and preserve normal detail-page navigation.

### 5. [x] Verify, refine, and document

Run typecheck, unit tests, static-source production build, full global-search Playwright suite, and affected homepage/library/admin regression tests. Inspect desktop and mobile output; check generated content includes no private records and that the overlay does not alter collection-scoped search. Record exact results and known constraints in this plan.

## Verification record

- `npm run typecheck`: passed.
- `npm run test:unit`: passed, 31 tests.
- `APORIA_CONTENT_SOURCE=static npm run build`: passed. Rollup reported the existing `@supabase/auth-js` WebAuthn circular dependency warning.
- `npx playwright test tests/e2e/global-search.spec.ts --workers=1`: passed, 14 tests. This includes route query compatibility, no-JavaScript fallback, admin isolation, mobile overflow, and reduced motion.
- Search result thumbnails use the existing artwork URLs, `loading="lazy"`, and `decoding="async"`; the search suite confirms none are rendered before a query and that result images use those deferred-loading attributes.
- Combined global-search, homepage, and library Playwright run: 72 passed, 1 failed. Search and homepage checks passed. The one failure is the pre-existing portrait placeholder test (`keeps the portrait grid responsive and shows a placeholder when artwork fails`); its external-image failure path did not display the expected placeholder. No artwork behavior was changed as part of this task.
- `git diff --check` on the search implementation, entry points, styles, related browser tests, and plan/spec: passed; Git printed only working-tree LF-to-CRLF notices.
- Static search only indexes the build-injected public catalog; no runtime search service, hosted database write, or deployment was used.
- Docker and WSL were not needed. Existing unrelated workspace changes were preserved.

## Files changed for this plan

- `resources/js/components/global-search.tsx`
- `resources/js/components/site-layout.tsx`
- `resources/js/content/global-search.ts`
- `resources/js/content/library.ts`
- `resources/js/pages/home.tsx`
- `resources/js/pages/not-found.tsx`
- `resources/js/pages/search.tsx`
- `resources/css/home.css`
- `tests/e2e/global-search.spec.ts`
- `tests/e2e/homepage.spec.ts`
- `tests/e2e/library.spec.ts`
- `docs/superpowers/specs/2026-11-28-global-search-design.md`
- `docs/superpowers/plans/2026-11-28-global-search.md`

No commit, push, or deployment was performed.
