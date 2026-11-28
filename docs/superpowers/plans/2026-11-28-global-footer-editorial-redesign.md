# Global Footer Editorial Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace Aporia's minimal shared footer with a responsive editorial conclusion that reuses the public catalog, search dialog, brand mark, and About page.

**Architecture:** Extract the footer from `SiteLayout` into a focused `SiteFooter` component used by all existing public routes. Derive collection totals from the same `libraryEntries` array used by directories and search; reuse `requestGlobalSearchOpen` for the archive link; add stable About section IDs and the existing scroll offset. Keep the admin outside the public shell.

**Tech Stack:** React 19, TypeScript, existing CSS, Playwright, Node test runner. No added dependencies or runtime content requests.

**Spec:** User-provided `Aporia — Global Footer Editorial Redesign` brief (2026-11-28).

## Global Constraints

- Preserve the current static build and invite-only admin architecture.
- Follow `docs/DESIGN.md` and `docs/CONTENT_GUIDELINES.md`; keep artwork credits accurate and attached to artwork use.
- Do not add dependencies, fabricated facts, rights claims, contact details, or nonfunctional links.
- Preserve existing user changes, including the README content-workflow edit and untracked `docs/updates/` files.
- Run typecheck, unit tests, production-equivalent static build, and relevant public Playwright checks before reporting completion.

## Approaches

- Expand the footer inline in `SiteLayout`: smallest edit, but mixes layout and footer composition in an already stateful shell.
- Extract a shared `SiteFooter`: keeps the shell focused, gives the global footer a clear boundary, and allows direct responsive/accessibility checks. **Selected** because every public route already renders through `SiteLayout`.
- Add runtime Supabase counts: always live, but violates the static read-only public architecture and duplicates a build-time dataset. Use published `libraryEntries` already injected at build time instead.

Use the existing shared search dialog event instead of a new search route or state. Relocate the Wanderer credit from the repeated footer to the homepage hero where the artwork appears; retain its existing source URL.

## Review Focus

- New published catalog entries must update visible counts automatically: compute from `libraryEntries` and compare against the shared search category totals.
- Search overlay opened from the footer must close back to the same page and scroll position: use the existing opener event and test restoration.
- About fragment headings must remain visible beneath adaptive navigation: add stable IDs and a scroll margin based on the current compact-header offset.
- Third-party artwork attribution must not be lost or repeated on unrelated pages: keep the existing Wikimedia source link beside the homepage hero artwork and remove the global repeat.
- Narrow layouts and reduced-motion preferences must remain usable: test viewport overflow and the root reduced-motion behavior.

---

### Task 1: Pin public footer behavior with browser tests

**Files:**
- Create: `tests/e2e/footer.spec.ts`
- Read: `playwright.config.ts`, `tests/e2e/homepage.spec.ts`, `tests/e2e/global-search.spec.ts`

**Interfaces:** Tests exercise the public shell, which is built from static catalog mode and served at `http://127.0.0.1:4174`.

- [x] Add failing checks for semantic footer landmarks, brand/navigation groups, live catalog counts, About fragment links, footer search opening the shared dialog, Back to top, homepage-only hero artwork credit, and footer consistency on representative public route types.
- [x] Add viewport checks at desktop, tablet, and phone widths for horizontal overflow and one/two/three-column navigation; verify keyboard focus and reduced-motion behavior.
- [x] Build the current app in explicit static mode and run `npx playwright test tests/e2e/footer.spec.ts`; six footer behavior checks failed against the old footer as expected.

### Task 2: Add the reusable footer and About anchors

**Files:**
- Create: `resources/js/components/site-footer.tsx`
- Modify: `resources/js/components/site-layout.tsx`
- Modify: `resources/js/pages/about.tsx`
- Modify: `resources/js/pages/home.tsx`
- Test: `tests/e2e/footer.spec.ts`

**Interfaces:** `SiteFooter` accepts `{ path: string }`; it consumes `libraryEntries` and `requestGlobalSearchOpen` already used by the public site.

- [x] Render an editorial closing treatment, reducing it on `/` and `/about/` to avoid repeating their existing closing statements; include the functional `#site-top` action.
- [x] Build the three-column identity, collection, and About navigation from the official existing wordmark structure and the exact footer copy/links in the spec; use a semantic `lang="grc"` Greek name.
- [x] Derive philosopher, idea, and work totals from `libraryEntries`; do not hardcode counts or include `featuredQuotes`.
- [x] Add the Search the archive link that prevents navigation to `/search/` and calls the existing `requestGlobalSearchOpen` with its clicked element as opener.
- [x] Add `identity`, `purpose`, `editorial-principles`, and `sources-methodology` About targets, with the existing compact-header scroll offset.
- [x] Keep generic artwork/methodology copy in the footer; move the existing Wanderer Commons source link into its homepage hero caption and remove the repeated global artwork credit.
- [x] Replace the inline footer in `SiteLayout`, set `id="site-top"` on the site header, and do not render the public footer on the admin route.
- [x] Run the focused footer Playwright tests and resolve failures.

### Task 3: Style, verify, and record the release

**Files:**
- Modify: `resources/css/home.css`
- Modify: `docs/updates/2026-11-28-Aporia-Design-revamp.md` or create a focused footer update note if the existing update structure does not fit
- Test: `tests/e2e/footer.spec.ts`

**Interfaces:** Use existing typography and layout tokens; footer colors follow the user brief's darker editorial palette while preserving AA contrast and the site's square-corner style.

- [x] Add responsive footer styles for three desktop columns, brand-first tablet layout, two/one mobile navigation columns, compact count row, and bottom bar; prevent overflow.
- [x] Add 200–350ms restrained link/arrow motion and visible focus; rely on the existing `prefers-reduced-motion` override.
- [x] Run `npm run typecheck`, `npm run test:unit`, and `npm run build` with `$env:APORIA_CONTENT_SOURCE = "static"`.
- [x] Run the footer Playwright spec plus existing homepage, adaptive-navigation, and global-search specs at the documented static preview URL.
- [x] Inspect the generated public routes and report actual checks, failures, and limitations in [the update note](../../updates/2026-11-28-global-footer-editorial-redesign.md). No hosted Supabase mutation or deployment was in scope.

## Execution notes

- **Ruling:** Work in the existing project checkout because the user explicitly asked to implement directly in the existing project; existing unrelated working-tree changes were preserved.
- Full selected regression result: 44 Playwright checks passed. Unit suite: 31 passed. Static production build: passed with the existing non-failing Supabase Auth WebAuthn circular dependency warning.
- The implementation adds a second Aporia home link in the footer. The existing global-search test now explicitly focuses the header brand to retain its original test intent.

