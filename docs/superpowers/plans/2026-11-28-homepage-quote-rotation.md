f# Homepage Quote Rotation and Spotlight Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add synchronized minute-based homepage quote rotation, reshape the quote spotlight to the approved editorial grid, and add question links to existing idea entries.

**Architecture:** Extend the existing static content contract to carry multiple published quotes and their philosopher profile destination. Select one deterministically from a stable quote ordering using the UTC minute bucket, while retaining a complete static fallback for no-JavaScript readers. Keep the public site build-time rendered, and change only homepage composition and quote-related admin/build behavior.

**Tech Stack:** React 19, TypeScript 7, CSS, Node.js test runner, Playwright, existing Supabase build-time content pipeline.

**Spec:** `docs/superpowers/specs/2026-11-28-homepage-quote-rotation-design.md`

## Global Constraints

- Preserve the static, read-only public library and build-time content architecture.
- Preserve Aporia’s Classical Immersive Editorial visual direction, content sourcing/rights rules, and accessibility requirements.
- Keep all quote sources HTTPS and artwork credited; include only validated published quotes.
- Do not add dependencies, runtime public APIs, accounts, analytics, personalized rotation, or unrelated redesign.
- Do not modify hosted Supabase settings, production content, or deploy.
- Preserve unrelated working-tree changes; do not commit or push without explicit approval.

## Review Focus

- Empty or single-quote catalogs: omit the spotlight or show the sole quote without falsely implying rotation.
- UTC minute boundary and stable ordering: identical quote set and minute must select the same record; next minute advances selection.
- Quote association integrity: image, speaker, profile URL, citation, and context must always come from the selected record.
- JavaScript disabled or delayed: initial HTML remains complete and sourced, and client enhancement does not flash unrelated data.
- Narrow viewport and long quote/context: grid collapses in reading order without clipping credits, source, or CTA.

---

## File Structure

- `resources/js/content/library.ts`: public quote type, authored content injection contract, static fallback, and quote collection export.
- `resources/js/published-content.d.ts`: build-injected public content declaration.
- `scripts/published-content.mjs`: validate and return multiple published quote records; reject invalid/missing profile destinations.
- `scripts/static-content-export.mjs`, `scripts/build.mjs`, and `scripts/build-content-source.mjs`: pass the quote collection through existing static build source paths.
- `scripts/migrate-content-core.mjs`, `scripts/migrate-content.mjs`, `scripts/migrate-content-hosted.mjs`, `scripts/verify-content-parity.mjs`: preserve multiple quote records in migration/parity flows without changing unrelated record handling.
- `resources/js/content/admin-content.ts` and `resources/js/admin/entries/admin-entries.tsx`: retain quote editing and permit multiple quote slugs in the existing admin workflow.
- `resources/js/pages/home.tsx`: provide the initial quote and existing-entry question prompts.
- `resources/js/components/quote-spotlight.tsx`: deterministic UTC-minute selection and associated accessible markup.
- `resources/css/home.css`: desktop two-column quote layout and narrow-screen stacking.
- `docs/STATIC_LIBRARY_SPEC.md`: record the approved homepage scope amendment and updated quote behavior.
- `tests/unit/published-content.test.mjs`, `tests/unit/migrate-content.test.mjs`, `tests/unit/build-content-source.test.mjs`, `tests/e2e/homepage.spec.ts`: pin the data contract, migration/build flow, rotation, question links, and responsive behavior.

## Tasks

### Task 1: Extend the published quote contract to a collection

**Files:**
- Modify: `resources/js/content/library.ts`
- Modify: `resources/js/published-content.d.ts`
- Modify: `scripts/published-content.mjs`
- Modify: `scripts/static-content-export.mjs`
- Modify: `scripts/build.mjs`
- Modify: `scripts/build-content-source.mjs`
- Test: `tests/unit/published-content.test.mjs`
- Test: `tests/unit/build-content-source.test.mjs`

**Interfaces:** `PublishedContentInjection` exposes `featuredQuotes: FeaturedQuoteContent[]`; each quote includes stable `slug` and `philosopherHref` fields in addition to the existing sourced quote payload. Build injection exposes the same array. Authored fallback quote collection uses the same public type.

- [ ] Add unit cases for zero, one, and multiple published quotes, asserting all valid quotes are returned in stable slug order and duplicate/invalid records fail validation.
- [ ] Run the focused unit tests and confirm the new multi-quote expectations fail against the single-quote implementation.
- [ ] Replace `featuredQuote` with `featuredQuotes` through the public build injection contract and static export/build source; validate each published quote and its local philosopher profile destination.
- [ ] Run `node --test tests/unit/published-content.test.mjs tests/unit/build-content-source.test.mjs` and confirm both pass.

### Task 2: Preserve multiple quote records in import and parity tooling

**Files:**
- Modify: `scripts/migrate-content-core.mjs`
- Modify: `scripts/migrate-content.mjs`
- Modify: `scripts/migrate-content-hosted.mjs`
- Modify: `scripts/verify-content-parity.mjs`
- Modify: `resources/js/content/admin-content.ts`
- Modify: `resources/js/admin/entries/admin-entries.tsx`
- Test: `tests/unit/migrate-content.test.mjs`
- Test: `tests/unit/content-validation.test.mjs`

**Interfaces:** Migration normalization accepts an array of featured quote records and emits one content record per quote using each quote’s stable slug. Admin quote payload validation requires `philosopherHref` to be a safe same-site philosopher route.

- [ ] Add tests for importing two sourced quotes with distinct slugs, rejecting duplicates, and retaining profile destinations through parity normalization.
- [ ] Run focused tests and confirm the new multi-quote cases fail before implementation.
- [ ] Update migration/export/parity paths and admin form validation to use quote slugs and profile destinations; preserve all other content kinds and validation rules.
- [ ] Run `node --test tests/unit/migrate-content.test.mjs tests/unit/content-validation.test.mjs` and confirm both pass.

### Task 3: Add deterministic quote rotation and homepage question links

**Files:**
- Modify: `resources/js/components/quote-spotlight.tsx`
- Modify: `resources/js/pages/home.tsx`
- Modify: `tests/e2e/homepage.spec.ts`

**Interfaces:** `QuoteSpotlight` receives `{ quotes: FeaturedQuoteContent[], initialQuote: FeaturedQuoteContent }`. A pure selector accepts `(quotes, epochMilliseconds)` and returns the quote at `floor(epochMilliseconds / 60000) % quotes.length`, using the already stable slug order. The component updates at the next UTC minute boundary and then every minute; no timer is required for empty or one-item lists.

- [ ] Add browser assertions that quote fields update together for two fixed quote fixtures when time advances across a minute boundary, and that the same minute selection is reproducible.
- [ ] Add browser assertions that question prompts link to real generated idea routes and no-JavaScript HTML includes the initial quote, citation, and CTA.
- [ ] Run the focused homepage Playwright spec and confirm the new behavior assertions fail before implementation.
- [ ] Implement the pure selector and minute-boundary timer; render a complete initial quote in server output and update after hydration. Add a compact “Begin with a question” section whose prompts map to existing idea slugs.
- [ ] Run the homepage Playwright spec and confirm it passes.

### Task 4: Apply the approved quote layout and update the scope document

**Files:**
- Modify: `resources/js/components/quote-spotlight.tsx`
- Modify: `resources/css/home.css`
- Modify: `docs/STATIC_LIBRARY_SPEC.md`
- Test: `tests/e2e/homepage.spec.ts`

- [ ] Add browser checks for desktop two-column placement, mobile single-column reading order, visible artwork credit/source/profile link, and no horizontal overflow at phone width.
- [ ] Run the focused browser spec and confirm the layout checks fail against the existing layout.
- [ ] Implement the supplied sketch: narrow left image/details column; wide right quote/context column; “Learn more” aligned at the lower right on desktop; stacked image, quote, details, context/source, and CTA on narrow screens. Preserve the existing palette, typography, and restrained treatment.
- [ ] Update `docs/STATIC_LIBRARY_SPEC.md` to supersede the single-quote limitation with the approved multi-quote rotation and question-link amendment; keep unrelated exclusions unchanged.
- [ ] Run the focused browser spec and confirm the layout and scope behavior pass.

### Task 5: Full local verification and regression review

**Files:**
- Verify all files above; no additional application changes unless a specific regression is demonstrated.

- [ ] Run `npm run typecheck` and confirm exit code 0.
- [ ] Run `npm run test:unit` and confirm all listed tests pass.
- [ ] Run `npm run build` with a safe documented content source and confirm static generation succeeds.
- [ ] Run `npm run test:e2e` and confirm public homepage/library regression checks pass; report admin-test environment limitations accurately.
- [ ] Inspect generated homepage output to confirm static fallback, quote URLs, image references, and question links resolve; compare unrelated routes/content and verify the working-tree diff contains no unrelated changes.
- [ ] Record actual check results and any blocked checks in the final handoff; do not deploy, commit, or push.

### Follow-up: compact featured-quote layout correction

- Constrained the featured portrait to a fixed 16rem by 21rem frame and kept it beside the quote on desktop; phone widths retain the stacked reading order.
- Reserved enough vertical room for the longest authored featured quote at desktop and phone widths so the author and context do not move or overlap.
- Added browser regression checks for portrait dimensions and for long-quote clearance from the author line.
- Verification: `npm run build` with `APORIA_CONTENT_SOURCE=static` passed (typecheck and static build included). The full homepage Playwright spec passed, 17/17 tests. Rollup emitted the existing Supabase Auth circular-dependency warning.
- Follow-up after local review: restored full-width section alignment and the original `--surface` background while keeping the current image/text layout and single lower divider. The layout regression checks cover section width and surface color. Build passed and the full homepage Playwright spec passed, 17/17 tests.
- Follow-up to match the latest reference: kept the full-width surface, centered the existing two-column content within a 76%-width frame capped at 88rem, and increased the section minimum height with vertical centering. The quote stability regression now also checks tablet width. Build passed and the full homepage Playwright spec passed, 17/17 tests.
