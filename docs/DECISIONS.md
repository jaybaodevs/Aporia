# Decision register

## Current approved release — 27 November 2026

The owner-approved Supabase content admin plan amends the earlier static-only release decision. The public site remains static and read-only; an invite-only owner editor, Supabase content storage, versioned publishing, and build-time static generation are now in scope. This amendment supersedes only the earlier exclusions for admin, database publishing, and private owner authentication. It does not authorize public accounts, interactive learning, or deployment.

- Product: Aporia — The Pursuit of Understanding, an independent English-language philosophy library.
- Scope: a static, read-only public library where readers browse philosophers, ideas, and works; plus an invite-only admin that publishes versioned content into Supabase for static builds.
- Current catalog: 35 philosopher profiles, 30 philosophical ideas, and 30 works, all authored in typed source files and linked to generated static pages.
- Technology: the existing React 19.3.1, TypeScript 7.0.2, CSS, Node.js 24, Rollup 3.29.5, and Playwright 1.65.1 toolchain. Build route-specific HTML and enhance catalog search in the browser.
- Design: retain the approved Classical Immersive Editorial direction, Adaptive Immersive Experience principles, existing palette and typography roles, attributed Friedrich artwork, and one full-viewport sourced homepage quote spotlight.
- Editorial: English, plain language, credible sources, clearly identified translations and editions, no invented quotations, and no hosted full text without confirmed rights.
- Current exclusions: Laravel, Inertia, PHP, MySQL, public APIs/accounts, public registration, learning modules, a quote browser, journal/reflection tools, comments, personalization, and production deployment. The earlier exclusion of an invite-only owner admin and database-backed publishing is superseded by the owner-approved amendment above.

## Deferred proposals

- An earlier full-stack proposal specified Laravel, React, Inertia.js, MySQL, and a private CMS. That proposal remains deferred. The approved content editor uses Supabase Auth, Postgres, Storage, and an Edge Function while keeping the public site static.
- Prior local PHP, Composer, and database observations were specific to the earlier full-stack proposal. Recheck them only if the owner later approves a backend phase.

## Implementation record — 27 November 2026

- Implemented the approved static library in the moved project at `C:\xampp\htdocs\aporia-context`.
- Generated static routes for Home, About, Philosophers, Ideas, Library, Search, and the three sample entries, plus a custom 404 page. Reading remains available with JavaScript disabled.
- Search covers titles, summaries, and entry prose; type filtering is client-side. Source and reading links use HTTPS, and the work page identifies the translation and jurisdiction caveat.
- The build now clears its verified `dist` output directory before generating new files, preventing old bundles from remaining publicly available.
- No dependencies were added and no Windows security settings were changed. The moved folder has no Git repository, so changes were made in place without commits.
- The provided Python executable was verified as Python 3.15.2. UI/UX Pro Max searches completed; only the relevant paper-reading/editorial guidance was retained, and the generic design-system palette was not applied over the approved design.

- Phase 2 expanded the catalog to two philosophers, two ideas, and two works by adding Confucius, Ren (仁), and The Analects. The Analects page identifies Confucius as its traditional attribution and links the James Legge translation at Project Gutenberg ebook 3330 with a jurisdiction caveat.
## Phase 3 implementation record

- Expanded the catalog to 35 philosophers, 30 ideas, and 30 works. Each entry has a generated route and source links; works include edition details and jurisdiction-aware rights notes.
- Added one full-viewport Socrates quotation spotlight: Plato, Apology 38a, translated by Benjamin Jowett. The copy identifies Socrates as represented by Plato and distinguishes the dialogue from a verified trial transcript.
- The portrait is served locally with visible photographer credit and direct Wikimedia Commons and CC BY 4.0 links.
- At the end of Phase 3, the production artifact was built into dist/ and the 44-check Edge run verified route and asset availability. Vercel was selected in the subsequent GitHub handoff; no deployment has been published.

## Future decisions

- Content coverage, research and review capacity, and contributor workflows.
- Vercel is the selected static host; configure the project/domain and verify production routes after the owner deploys.
- Additional backend, CMS, database, or account capabilities beyond the approved single-owner admin require a separate explicit scope decision.
## GitHub and Vercel handoff — 27 November 2026

- The user selected github.com/jaybaodevs/Aporia for source control and Vercel for the future static deployment.
- The repository was empty at handoff. Vercel build configuration uses npm run build and outputs dist/.
- No Vercel deployment or domain configuration is included in this handoff.

## Supabase admin implementation record — 27 November 2026

- Implemented the invite-only owner admin with versioned drafts, restore/archive, private media upload, owner-gated publishing, and a public static build that reads published Supabase versions at build time.
- Imported and verified the local catalog: 35 philosophers, 30 ideas, 30 works, and one featured quote. A repeat import skipped all 96 matching records.
- Local verification passed: typecheck; 25 unit tests; build; 27 pgTAP/RLS/Storage checks; real publish/media smoke; parity across all 95 routes; and 58 Playwright checks against local Supabase.
- No hosted Supabase project was linked, no Deploy Hook was configured, and no production deployment occurred. The local smoke test confirms the UI/function reports the hook as rejected when it is not configured. Final Vercel deployment status tracking and manual admin accessibility review remain pending.
