# Static Digital Library — Phase 1 Implementation Plan

> **Execution:** Implement task by task in this workspace. Use test-driven development for behavior, systematic debugging for failures, and verification-before-completion before reporting.

**Goal:** Extend the existing React homepage into a small, read-only philosophy library that can be hosted as static files.

**Architecture:** Keep the current React, TypeScript, CSS, Node, and Rollup preview toolchain. Store editorial entries in typed project files and render each public route to HTML during the build; hydrate React only for catalog search and filtering. Ordinary links provide navigation, so deep links and reading work without a backend or JavaScript.

**Tech Stack:** Current pinned React 19.3.1, TypeScript 7.0.2, Rollup 3.29.5, Node.js 24, and Playwright 1.65.1. Add no dependency unless an acceptance test proves the current stack cannot meet the requirement.

**Spec:** docs/STATIC_LIBRARY_SPEC.md; visual reference docs/DESIGN.md; editorial reference docs/CONTENT_GUIDELINES.md.

## Global Constraints

- Current release is static and read-only: no Laravel, Inertia, PHP, database, server API, user accounts, CMS, or authentication.
- Keep Aporia's approved Classical Immersive Editorial tokens and Friedrich artwork attribution.
- Initial sample contains one sourced philosopher profile, one idea entry, and one work record.
- No fabricated quotations, unsourced claims, unsafe HTML injection, dead links, or hosted copyrighted book text.
- Respect keyboard access, reduced motion, responsive layouts, semantic HTML, and meaningful document metadata.
- Preserve existing user files and generated project dependencies; do not initialize Git or alter Windows security policy.

## Review Focus

- Direct loading and refresh of nested static URLs must work on a static host.
- Reading must remain visible with JavaScript disabled.
- Search must handle no matches, mixed case, whitespace, and category filters.
- Missing routes must show a real not-found page and HTTP 404 in the local preview.
- External source and full-text links must use HTTPS and identify the edition/rights caveat.

## Tasks

### Task 1: Reconcile the project documents

**Files:** Update AGENTS.md, README.md, START_CODEX.md, current scope/architecture/design/editorial/security/testing docs; mark the old CMS/database specs and Laravel foundation plan as deferred or superseded. Create docs/STATIC_LIBRARY_SPEC.md and this plan.

- [x] Record this approved static scope and its exclusions before changing application behavior.
- [x] Keep the prior foundation and homepage plans as historical records with a clear superseded/deferred notice.
- [x] Verify the new setup instructions match the existing package scripts and installed dependencies.

### Task 2: Specify static routes and reading behavior with browser tests

**Files:** Update playwright.config.ts and tests/e2e/homepage.spec.ts; create tests/e2e/library.spec.ts.

- [x] Write tests for homepage navigation, three collection pages, direct detail URLs, metadata/source links, catalog search/filter/empty state, no-JavaScript reading, and missing-route behavior.
- [x] Run the targeted tests against the unchanged preview and confirm failures identify missing routes/content rather than browser setup.

### Task 3: Add the file-authored library and static HTML generation

**Files:** Create resources/js/content/library.ts, resources/js/site.tsx, src/render-pages.tsx, and shared page components under resources/js/components/ and resources/js/pages/. Update src/main.tsx, index.html, scripts/build.mjs, and scripts/serve.mjs.

- [x] Add one cited sample each for philosopher, idea, and work; validate internal slugs and HTTPS source URLs during the build.
- [x] Generate HTML for /, /philosophers/, /philosophers/friedrich-nietzsche/, /ideas/, /ideas/nihilism/, /library/, /library/works/thus-spoke-zarathustra/, /search/, and /about/, plus 404.html.
- [x] Hydrate the same React route for client-side catalog search; keep all reading content in the generated HTML.
- [x] Serve directory index files, nested routes, static assets, and a custom 404 without weakening path traversal checks.

### Task 4: Implement the editorial library interface

**Files:** Update resources/js/pages/home.tsx and resources/css/home.css; add collection, detail, search, about, and not-found views/components.

- [x] Replace journal/learning-module placeholders with real links into the three collections.
- [x] Add browseable lists, searchable catalog, sourced long-form detail pages, rights-aware external reading link, breadcrumbs, and explicit empty/not-found states.
- [x] Preserve the existing art direction; use restrained CSS motion only, with reduced-motion support.

### Task 5: Verify, inspect, and record

**Files:** Update docs/TEST_PLAN.md, docs/IMPLEMENTATION_PLAN.md, docs/DECISIONS.md, README.md, and this plan's execution record.

- [x] Run TypeScript, production build, and the complete Playwright suite in Microsoft Edge.
- [x] Inspect desktop and mobile pages and browser errors using the available Playwright tooling.
- [x] Review keyboard navigation, no-JavaScript reading, deep links, accessibility basics, source and rights metadata, and generated output.
- [x] Record actual commands/results, limitations, and the next small phase.

## Execution note

The moved project contains no Git repository, so this approved phase will be implemented in place without commits or worktree isolation. No repository will be initialized as part of this phase.

## Execution record — 27 November 2026

- Completed in the moved project folder `C:\xampp\htdocs\aporia-context`; no Git repository was present, so work remained in place without commits or a new repository.
- Verified `C:\Users\johnp\AppData\Local\Python\pythoncore-3.15-64\python.exe --version` → Python 3.15.2. The UI/UX Pro Max search script ran successfully. Its broad system output was generic; the narrower `editorial reading literature classical serif` style search matched E-Ink/Paper and Editorial Grid. The React stack search returned Server Function form guidance, which does not apply to this static search page. No unsuitable palette or stack guidance was applied.
- `npm.cmd run build` → passed; its script also ran `npm run typecheck`.
- `npm.cmd run test:e2e -- --workers=1 --reporter=list` → 24 passed in Microsoft Edge (7.4 seconds), including responsive widths, reduced motion, no-JavaScript reading, deep links, search, rights metadata, stale-bundle prevention, and HTTP 404 behavior.
- The stale-bundle test first reproduced a 200 response for the old `homepage.js`; after the build began cleaning its verified `dist` output, the test passed with the current bundle at 200 and stale bundle at 404.
- Impeccable captured and visually inspected desktop (1440×900) and phone (390×844) views. The final UI detector returned `[]` for the changed interface files. No WCAG conformance claim is made from automated checks.
- The test run reports a non-failing Node warning that `NO_COLOR` is ignored when `FORCE_COLOR` is set.
- Next milestone: Phase 2, content collection and research.
### Python and UI/UX Pro Max command trace

- `& 'C:\Users\johnp\AppData\Local\Python\pythoncore-3.15-64\python.exe' --version` returned `Python 3.15.2`.
- `& 'C:\Users\johnp\AppData\Local\Python\pythoncore-3.15-64\python.exe' 'C:\Users\johnp\.agents\skills\ui-ux-pro-max\scripts\search.py' 'philosophy digital library classical editorial' --design-system -p 'Aporia'` exited successfully. Its generated palette and pattern were generic and not used.
- Retry: `& 'C:\Users\johnp\AppData\Local\Python\pythoncore-3.15-64\python.exe' 'C:\Users\johnp\.agents\skills\ui-ux-pro-max\scripts\search.py' 'editorial reading literature classical serif' --domain style -n 5` returned relevant E-Ink/Paper and Editorial Grid results.
- Stack check: `& 'C:\Users\johnp\AppData\Local\Python\pythoncore-3.15-64\python.exe' 'C:\Users\johnp\.agents\skills\ui-ux-pro-max\scripts\search.py' 'static site prerender client hydration' --stack react -n 5` returned a React form-action recommendation that does not apply to this static client-side search.
- All three search invocations exited successfully; Python and Windows Application Control did not block them.