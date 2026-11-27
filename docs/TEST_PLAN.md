# Static library verification plan

Run checks from the project root:

- `npm run typecheck`
- `npm run build`
- `npm run test:e2e`

The Playwright suite runs in Microsoft Edge. It covers homepage and navigation, collection and detail routes, search by title and body, case and whitespace handling, category filtering, no-results feedback, source and rights links, direct nested URL loads and refresh, JavaScript-disabled reading, stale build output, unknown-route HTTP 404, reduced motion, keyboard skip link, dark scheme, browser errors, and phone/tablet/desktop overflow.

Inspect generated `dist` output and actual desktop/mobile browser rendering. Verify source links use HTTPS. Do not claim WCAG conformance from automated checks alone.

## Recorded verification — 27 November 2026

- `npm.cmd run build` — passed. The build runs `npm run typecheck`, compiles the renderer, emits route HTML, and clears the generated `dist` directory before writing fresh output.
- `npm.cmd run test:e2e -- --workers=1 --reporter=list` — **24 passed** in Microsoft Edge (7.4 seconds).
- The suite verified direct refresh of the Nietzsche profile, JavaScript-disabled reading, text search including body prose, content-type filtering, reduced-motion behavior, the rights note and external edition link, the current browser bundle, and a real HTTP 404 for unknown routes.
- Impeccable screenshots of the homepage and representative work page were visually reviewed at 1440×900 and 390×844. The homepage screenshots are in `.impeccable/shots/`.
- `impeccable.cmd detect --json` over the changed interface files returned `[]`.
- The Node process emitted a non-failing environment warning: `NO_COLOR` is ignored because `FORCE_COLOR` is set. The build and browser suite both exited successfully.
- Automated checks are not a WCAG conformance assessment. Manual review covered the specified navigation, reading hierarchy, responsive layout, keyboard skip link, source display, and image/frame composition.

## Recorded verification — Phase 2 — 27 November 2026

- npm.cmd run typecheck — passed.
- npm.cmd run build — passed; the Confucius, Ren, and Analects generated routes were inspected for prose, source metadata, traditional attribution, Legge translation, rights note, and HTTPS links.
- Focused Phase 2 Playwright run — 9 passed in Microsoft Edge, including direct loads and refresh, search/type filtering, and JavaScript-disabled reading.
- Full Playwright suite — 33 passed (9.3 seconds). All 24 existing tests and all Phase 2 tests passed.
- The build and browser runner printed the existing non-failing Node warning that NO_COLOR is ignored because FORCE_COLOR is set.
- The work metadata distinguishes traditional attribution from authorship; automated checks do not settle scholarly interpretation or constitute a WCAG conformance assessment.
## Recorded verification — Phase 3 — 27 November 2026

- npm.cmd run typecheck — passed.
- npm.cmd run build — passed and regenerated the production static site in dist/.
- npm.cmd run test:e2e -- --workers=1 --reporter=list — 44 passed in Microsoft Edge.
- The collection checks verified at least 30 entries of every kind and issued successful HTTP requests for all 95 generated detail routes. Search, direct loading, and refresh were checked for new records.
- Homepage checks verified the Apology 38a/Jowett attribution, historical-context note, local Socrates portrait, photographer and license links, six-item featured list, one-viewport desktop section, and unclipped phone layout without horizontal overflow.
- Focused checks verified that Socrates’s related works begin with the Apology and that the feminist-philosophy and Buddhist no-self entries use the current SEP pages.
- The Impeccable detector returned [] for the changed interface files. Desktop and phone renders were visually reviewed.
- The only reported environment warning was Node’s non-failing notice that NO_COLOR is ignored while FORCE_COLOR is set. No hosting provider was selected and nothing was deployed.
