# Aporia Product Update — Global Editorial Footer

**Date:** 28 November 2026  
**Scope:** Public website footer only; no deployment or hosted Supabase changes.

## What changed

- Replaced the minimal inline footer with a reusable editorial footer shared across public routes. The standalone private `/admin/` route remains outside the public shell.
- Added a restrained closing statement, Aporia wordmark and Greek name, collection and About navigation, published collection totals, artwork-methodology note, dynamic copyright year, and Back to top action.
- Reduced the closing statement on the homepage and About page, which already have their own large editorial endings.
- Connected “Search the archive” to the existing global search dialog. Closing the dialog restores the page and scroll position.
- Added stable About anchors for identity, purpose, editorial principles, and sources/methodology, with space for the adaptive compact navigation.
- Derived the philosopher, idea, and work counts from the same build-time `libraryEntries` data used by the directories and search. Drafts and unpublished content are therefore excluded, with no runtime database request.
- Moved the existing Wanderer above the Sea of Fog Commons source link beside the homepage artwork instead of repeating its credit in every footer.
- Added responsive styles, visible focus styling, restrained link and arrow motion, and reduced-motion support. Footer palette contrast measured 6.70:1 or higher for secondary/gold text, and 14.89:1 for primary text against the footer surfaces.

## Verification

- `npm run typecheck` — passed as part of the production build.
- `npm run test:unit` — 31 passed, 0 failed.
- `$env:APORIA_CONTENT_SOURCE = 'static'; npm run build` — passed. The build printed the existing non-failing circular dependency warning in `@supabase/auth-js` WebAuthn modules.
- `npx playwright test tests/e2e/footer.spec.ts tests/e2e/homepage.spec.ts tests/e2e/adaptive-navigation.spec.ts tests/e2e/global-search.spec.ts --workers=1` — 44 passed, 0 failed, including footer hover contrast and keyboard-visible focus in light mode.
- Browser checks covered the homepage, all three directories, Search, About, philosopher/idea/work details, not-found, and the standalone admin route; desktop/tablet/mobile widths included 1440, 1024, 768, 390, and 320 pixels.
- Inspected rendered footer screenshots at desktop and phone sizes. The phone layout uses two navigation columns at 390 pixels and one column at 320 pixels.
- Admin authentication and database suites were not run; no admin behavior or database code changed. No Docker or WSL services were needed.
- No deployment or hosted data mutation was performed.

## Files

- Created `resources/js/components/site-footer.tsx` and `tests/e2e/footer.spec.ts`.
- Updated the public shell, About anchors, homepage artwork caption, footer styles, and one global-search test selector so it targets the header brand after the footer adds a second home link.
- Added the execution plan at `docs/superpowers/plans/2026-11-28-global-footer-editorial-redesign.md`.
