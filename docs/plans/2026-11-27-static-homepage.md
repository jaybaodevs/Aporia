**Status: Historical.** This plan is retained as an execution record. The current approved scope is docs/STATIC_LIBRARY_SPEC.md; do not execute the former Laravel plan or treat future Laravel integration as active.

# Static Homepage Implementation Plan

Goal: Build a static React homepage preview for Aporia that can later be mounted as a Laravel Inertia page.

Architecture: Keep the typed page at resources/js/pages/home.tsx. A small local preview harness compiles TypeScript, bundles React with Rollup, and serves static output. The page has no backend data or fake controls; navigation uses real anchors to sections on the same page. Laravel/Inertia integration remains part of the foundation phase.

Tech stack: React 19.3.1, TypeScript 7.0.2, Rollup 3.29.5 (preview harness only), CSS custom properties, and Playwright 1.65.1 using Microsoft Edge.

Temporary tooling decision: Vite 8 was initially selected, but its Rolldown .node binding was denied by Windows Application Control (Code Integrity events 3077/3033). The published WASI fallback is tagged for wasm32, which npm rejected on this x64 system. The preview therefore uses reviewed JavaScript-only Rollup packages. Do not change Windows security policy. Revisit the Laravel starter's Vite toolchain during Phase 1; the preview bundler is not a product architecture decision.

Specs: docs/PROJECT_SPECIFICATION.md, docs/REQUIREMENTS.md, docs/DESIGN.md, docs/ARCHITECTURE.md, docs/CONTENT_GUIDELINES.md, and docs/DECISIONS.md.

## Constraints

- Preserve the approved product scope and Classical Immersive Editorial direction.
- Use no fabricated philosopher quotations, unsupported biographical claims, or dead-end links.
- Mark the future library and journal as in preparation.
- Store and credit the rights-checked Friedrich artwork locally.
- Keep the page independent of data fetching, animation libraries, and UI kits.
- Respect keyboard access, visible focus, reduced motion, dark color scheme, and mobile layouts.

## Implementation and acceptance record

### 1. Static preview harness â€” complete

- [x] Pin React, TypeScript, Rollup, and Playwright dependencies; generate package-lock.json.
- [x] Configure npm run dev, npm run build, npm run typecheck, and npm run test:e2e.
- [x] Keep generated files in ignored .build/ and dist/ directories.
- [x] Bind the preview server only to 127.0.0.1:4173.

### 2. Browser acceptance checks â€” complete

- [x] Confirm the test-first red run failed on missing page content.
- [x] Check the document title, heading, skip link, and named navigation.
- [x] Check that navigation links resolve to unique sections.
- [x] Check local artwork, descriptive alt text, and successful image loading.
- [x] Check keyboard skip-link access, system dark mode, and uncaught page errors.
- [x] Check horizontal overflow at 1440, 1024, 768, and 390 pixels.

### 3. Static homepage â€” complete

- [x] Implement the typed React page, semantic landmarks, same-page navigation, and responsive editorial sections.
- [x] Use the approved ivory, parchment, ink, walnut, bronze, and oxblood palette with system font fallbacks.
- [x] Add the locally stored Wanderer above the Sea of Fog with descriptive alt text and attribution.
- [x] Mark the library and journal as being prepared; add no unfinished content controls.
- [x] Add visible :focus-visible styling, reduced-motion behavior, and a system dark color scheme.

### 4. Verification and documentation â€” complete

- [x] Run npm run typecheck.
- [x] Run npm run build.
- [x] Run npm run test:e2e -- --workers=1 --reporter=list.
- [x] Inspect the desktop and mobile page in Edge and check browser errors.
- [x] Update the README and decision register; record Laravel/Inertia as pending.

## Verification record

On 27 November 2026, the moved project at C:\xampp\htdocs\aporia-context passed the TypeScript check and the build performed by the browser-test command. Playwright reported 10 passed in Microsoft Edge. The tests also verify the local image's naturalWidth; no browser page errors were reported.

The user confirmed that npm run dev builds successfully and serves the preview at http://127.0.0.1:4173 from the moved folder. Desktop and mobile screenshots were inspected. The homepage source has no database or Laravel dependency.

## Remaining work

The static homepage is ready for the next approved phase. Laravel/Inertia scaffolding is still pending: the active CLI PHP is 8.2.12, below Laravel 13's PHP 8.3 minimum. See docs/plans/2026-11-27-phase-1-project-foundation.md.
