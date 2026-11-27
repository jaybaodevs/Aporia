# Phase 2 — Content Collection Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Add a balanced, sourced Confucian trio: Confucius, *ren* (仁), and *The Analects*.

**Architecture:** Add typed records to `resources/js/content/library.ts`. The current build derives shelf cards, detail pages, search results, and static routes from that catalog.

**Tech Stack:** React 19.3.1, TypeScript 7.0.2, CSS, Node 24, Rollup 3.29.5, Playwright 1.65.1.

**Spec:** `docs/STATIC_LIBRARY_SPEC.md`, `docs/CONTENT_GUIDELINES.md`, Phase 2 in `docs/IMPLEMENTATION_PLAN.md`.

## Global Constraints

- “A read-only static website with a public editorial homepage and About/editorial approach page; browseable directories for philosophers, philosophical ideas/concepts, and works; a stable detail page for each published entry, including readable original prose and source links; a simple client-side search across the catalog with a type filter and a clear no-results state; responsive navigation, breadcrumbs, accessible keyboard focus, semantic headings, reduced-motion behavior, and page title/description metadata; rights-aware work records.”
- “Excluded from this release: Laravel, Inertia, PHP, MySQL, APIs, accounts, public registration, admin/CMS, database publishing, journal/reflection section, quotations browser, timeline, knowledge map, comparison tool, thought experiments, guided reading paths, local bookmarks, reading progress, personalization, subscriptions, payments, comments, forums, analytics, and deployment work. Do not add these while implementing the static library.”
- “Use the existing React 19, TypeScript 7, CSS, Node 24, Rollup 3 and Playwright setup.”
- “Add no parser, routing framework, backend, or new package unless verification establishes a concrete need.”
- “Render authored prose as plain text/React elements; never inject raw HTML.” Keep source and reading URLs HTTPS.
- “Write in accessible English without flattening disagreement. Distinguish original works from interpretation. Attribute claims to credible primary texts or scholarship and show sources beside the relevant entry.”
- “Public-domain status varies by jurisdiction and edition; identify the translation and show the host's rights caveat.”
- Preserve the approved design; this phase adds content only.
- The C: project has no Git repository. Do not initialize Git or create commits.

## Review Focus

- **Shelf coverage and routes:** each new card appears on the correct shelf and direct detail route survives refresh. Test directory links and routes in Task 1.
- **Biography stated as fact:** mark 551–479 BCE as traditional dates and link SEP. Assert on the Confucius page.
- **Authorship oversimplified:** describe the Analects as traditionally associated with Confucius and compiled over time. Assert context and SEP source.
- **Translation flattened:** explain *ren* as a virtue often rendered “benevolence,” with contextual meaning. Assert entry content, source, search, and type filter.
- **Rights overclaimed:** identify James Legge, link Gutenberg ebook 3330, and state its public-domain status is U.S.-specific. Assert translation, link, and caveat.

---

### Task 1: Define the new catalog behavior with failing browser tests

**Files:** Modify `tests/e2e/library.spec.ts`.

**Interfaces:** Existing directories are `/philosophers/`, `/ideas/`, and `/library/`; search uses the labeled “Search the library” box and “Content type” select.

- [x] **Step 1: Test the shelves.** Assert the philosopher shelf links Nietzsche and Confucius; ideas links Nihilism and Ren (仁); works links Thus Spoke Zarathustra and The Analects.
- [x] **Step 2: Test deep pages.** Direct-load and refresh `/philosophers/confucius/`, `/ideas/ren/`, and `/library/works/analects/`; assert HTTP 200 and the expected h1.
- [x] **Step 3: Test sourced editorial details.** Assert traditional-date wording and SEP on Confucius; the common benevolence gloss, contextual meaning, and SEP on Ren; traditional attribution metadata, original title `Lunyu (論語)`, compiled-over-time context, James Legge, SEP, Gutenberg ebook URL, and jurisdiction caveat on The Analects.
- [x] **Step 4: Test search and static reading.** Search `ren` and assert Ren appears. Then search `Confucius`, filter to `work`, assert The Analects appears, and assert Confucius and Ren do not appear. With JavaScript disabled, assert The Analects heading and prose remain visible.
- [x] **Step 5: Run the focused tests before adding content.**

Run: `npm.cmd run test:e2e -- --workers=1 --reporter=list --grep "Phase 2"`

Expected: new content assertions fail because the records are absent; existing build/type checks succeed.

### Task 2: Add the three researched catalog records

**Files:** Modify `resources/js/content/library.ts` and `resources/js/pages/entry.tsx`.

**Interfaces:** Use existing `PhilosopherEntry`, `IdeaEntry`, and `WorkEntry` types; existing helpers generate routes, collection cards, and search text.

- [x] **Step 1: Add Confucius.** Slug `confucius`; title `Confucius`; lifespan `trad. 551–479 BCE`. Write original prose on early Chinese thought, ethical cultivation, ritual, and social/political concerns. Explain that the Analects is a historically layered source rather than straightforward sole authorship. Cite SEP.
- [x] **Step 2: Add Ren (仁).** Slug `ren`; title `Ren (仁)`. Explain the concept as a virtue in Analects discussions, use “benevolence” as a common rendering, and preserve its contextual, non-one-word meaning. Distinguish later developments from claims about Confucius. Cite SEP.
- [x] **Step 3: Add The Analects.** Slug `analects`; author `Confucius`; display “Attribution: Traditionally associated with Confucius”; original title `Lunyu (論語)`; translator `James Legge`; composition `Compiled over time; textual fixing by the 2nd century BCE`. Describe the text as traditionally associated with Confucius and historically layered; cite SEP. Link to `https://www.gutenberg.org/ebooks/3330` as James Legge’s English translation. State Gutenberg identifies the ebook as public domain in the U.S. and that rights vary by jurisdiction and edition. Cite SEP and the Gutenberg record.
- [x] **Step 4: Keep prose original and factual.** No fabricated dates or quotations and no copied reference prose. The catalog validator must accept every HTTPS source and reading URL.

### Task 3: Verify Phase 2 output

**Files:** Generated `dist/philosophers/confucius/index.html`, `dist/ideas/ren/index.html`, and `dist/library/works/analects/index.html` (never hand-edit generated files).

- [x] **Step 1: Run focused tests.**

Run: `npm.cmd run test:e2e -- --workers=1 --reporter=list --grep "Phase 2"`

Expected: all matching tests pass, including refresh and no-JavaScript reading.

- [x] **Step 2: Run typecheck and build.**

Run: `npm.cmd run typecheck`

Expected: success.

Run: `npm.cmd run build`

Expected: success and all three route HTML files emitted.

- [x] **Step 3: Run the full browser suite.**

Run: `npm.cmd run test:e2e -- --workers=1 --reporter=list`

Expected: all current and new Edge Playwright tests pass.

- [x] **Step 4: Inspect generated pages.** Confirm headings, prose, sources, edition metadata, rights note, HTTPS URLs, and record results in the Phase 2 implementation record.

## Research sources

- Stanford Encyclopedia of Philosophy, [Confucius](https://plato.stanford.edu/entries/confucius/) — traditional dates, historical questions around sources and Analects compilation, and *ren* as a virtue discussed contextually as benevolence.
- Project Gutenberg, [The Analects of Confucius, ebook 3330](https://www.gutenberg.org/ebooks/3330) — James Legge translation and U.S.-specific rights statement.
- Chinese Text Project, [The Analects](https://ctext.org/analects/) — optional cross-check of the digital text and translation record.

## Execution record — 27 November 2026

- The focused Phase 2 browser group was observed red before catalog implementation (9 expected missing-entry failures), then green (9 passed). The expanded work-attribution assertion was observed red before the renderer change and green after it.
- Standalone typecheck and build passed. The full Edge browser suite passed 33/33 tests.
- All three generated route files contain the expected content and HTTPS source/reading links. Reading The Analects remains available with JavaScript disabled.
- No dependency was added. Phase 3 responsive reading and editorial/accessibility review remains next.
