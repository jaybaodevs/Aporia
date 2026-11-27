# Static library verification plan

## Admin dashboard verification — 27 November 2026

- `npm.cmd run typecheck` and a local Supabase-backed `npm.cmd run build` passed.
- `npm.cmd run test:e2e -- --workers=1` passed all 60 browser checks, including dashboard search and category filters and the existing admin workflows.
- Reviewed desktop (1440×900) and phone (390×844) dashboard screenshots; neither viewport had document-level horizontal overflow. This review does not establish accessibility conformance.

## Hosted schema verification — 27 November 2026

- Applied the eight owner-approved migrations to hosted `aporia`; `supabase migration list --remote` showed matching local and remote versions.
- Read-only database queries at the initial schema-only checkpoint confirmed RLS is enabled on both content tables, `content-drafts` is private, `content-published` is public, and the hosted catalog had zero items and versions.
- At that initial checkpoint, hosted Auth settings, owner access, content import, Edge Function deployment, and Vercel integration had not yet been verified.
- Hosted Auth configuration was subsequently checked: public signup was disabled with a targeted configuration change and verified by a second configuration diff. The public and authenticated roles have effective SELECT privileges on the two content tables; RLS governs rows.
- A validated, local-only import preview contained 35 philosophers, 30 ideas, 30 works, and one featured quote. No content was written to the hosted project during preview.
- A read-only hosted query confirmed exactly one confirmed account with trusted owner metadata after the owner account was created. Signing in through the hosted admin remains to be verified.
- Added a separate hosted catalog importer that accepts only the approved hosted project URL and a publishable key, verifies the signed-in owner's trusted claim, and uses the existing owner-scoped draft/publish RPCs. It requires an interactive masked password prompt and an explicit 96-record confirmation. The CLI's global credential store is outside this workspace's writable boundary, so project keys are not fetched by the agent.
- The hosted-import target guard passed as part of `npm.cmd run test:unit` (26 passed); `npm.cmd run typecheck` and `npm.cmd run build` passed. The build printed the existing non-failing Supabase Auth circular-dependency notice.
- The owner ran the hosted importer: 96 records published (35 philosophers, 30 ideas, 30 works, one featured quote), zero skipped. A subsequent build against the hosted URL and publishable key passed; generated route counts were 35/30/30 (95 detail routes).
- Hosted import now preflights all records and refuses any overwrite of a differing hosted publish or draft. Builds require explicit `APORIA_CONTENT_SOURCE=supabase` or complete Supabase settings; local source-catalog builds require explicit `APORIA_CONTENT_SOURCE=static`.
- Pre-push hardening verification: `npm.cmd run test:unit` — 30 passed; `npm.cmd run build` with `APORIA_CONTENT_SOURCE=static` — passed; `npm.cmd run typecheck` — passed. With all content-source variables unset, `npm.cmd run build` failed before clearing `dist/`, as intended. The local database suite could not run in the agent sandbox because Docker pipe access is denied and Supabase CLI attempts a telemetry write under the user profile outside the workspace.

## Unpublish verification — 27 November 2026

- `npm.cmd run build` passed, including typecheck; `npm.cmd run test:unit` passed 25 tests.
- `npm.cmd run test:db` passed 33 pgTAP checks, including non-owner denial, preservation of the archived snapshot, and anonymous visibility after unpublishing.
- `npm.cmd run test:publish-local` passed against local Supabase: the fixture was published and unpublished, anonymous reads returned no version, and an unconfigured build hook was reported as rejected. Previously published artwork remains available at its public URL.
- `npm.cmd run test:e2e -- --workers=1` passed 59 browser checks, including the unpublish confirmation and rejected-build notice.

## Recorded verification — Supabase content admin — 27 November 2026

- `npm.cmd run typecheck` — passed.
- `npm.cmd run test:unit` — 25 passed.
- `npm.cmd run build` — passed. Rollup printed a non-failing circular dependency notice from `@supabase/auth-js`.
- `npm.cmd run test:db` — passed: 27 pgTAP/RLS/Storage checks across three files against the local Supabase stack.
- `npm.cmd run test:publish-local` — passed against local Auth, Postgres, Storage, and the publish Edge Function. Publication succeeded; the unconfigured Deploy Hook was correctly reported as rejected; the promoted public image returned HTTP 200 and anonymous access to the private draft image returned HTTP 400.
- Published catalog parity matched 95 routes (35 philosophers, 30 ideas, 30 works) and the featured quote. The importer ran twice: the first imported 96 versions and the second skipped all 96 identical records.
- Full Playwright verification against local Supabase — 58 passed, including owner access, draft workflows, published-only public rendering, direct routes, search, and no-JavaScript reading.
- Generated output was scanned for secret-key values and `VERCEL_DEPLOY_HOOK`; no matches were found. The build contains only published content.
- Local services were used only. No hosted Supabase project was linked, no Vercel hook was configured, and nothing was deployed. Final Vercel build completion/failure tracking remains pending provider setup.
- Automated checks are not a WCAG conformance assessment; manual review of the admin's desktop/mobile and assistive-technology behavior remains a handoff item.

## Recorded verification — Supabase content admin — 27 November 2026

- `npm.cmd run typecheck` — passed.
- `npm.cmd run test:unit` — 25 passed.
- `npm.cmd run build` — passed. Rollup printed a non-failing circular dependency notice from `@supabase/auth-js`.
- `npm.cmd run test:db` — passed: 27 pgTAP/RLS/Storage checks across three files against the local Supabase stack.
- `npm.cmd run test:publish-local` — passed against local Auth, Postgres, Storage, and the publish Edge Function. Publication succeeded; the unconfigured Deploy Hook was correctly reported as rejected; the promoted public image returned HTTP 200 and anonymous access to the private draft image returned HTTP 400.
- Published catalog parity matched 95 routes (35 philosophers, 30 ideas, 30 works) and the featured quote. The importer ran twice: the first imported 96 versions and the second skipped all 96 identical records.
- Full Playwright verification against local Supabase — 58 passed, including owner access, draft workflows, published-only public rendering, direct routes, search, and no-JavaScript reading.
- Generated output was scanned for secret-key values and `VERCEL_DEPLOY_HOOK`; no matches were found. The build contains only published content.
- Local services were used only. No hosted Supabase project was linked, no Vercel hook was configured, and nothing was deployed. Final Vercel build completion/failure tracking remains pending provider setup.
- Automated checks are not a WCAG conformance assessment; manual review of the admin's desktop/mobile and assistive-technology behavior remains a handoff item.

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
