# Decision register

## Current approved release — 27 November 2026

- Product: Aporia — The Pursuit of Understanding, an independent English-language philosophy library.
- Scope: a static, read-only public library where readers browse philosophers, ideas, and works; open sourced introductions; and follow external reading links.
- Current catalog: 35 philosopher profiles, 30 philosophical ideas, and 30 works, all authored in typed source files and linked to generated static pages.
- Technology: the existing React 19.3.1, TypeScript 7.0.2, CSS, Node.js 24, Rollup 3.29.5, and Playwright 1.65.1 toolchain. Build route-specific HTML and enhance catalog search in the browser.
- Design: retain the approved Classical Immersive Editorial direction, Adaptive Immersive Experience principles, existing palette and typography roles, attributed Friedrich artwork, and one full-viewport sourced homepage quote spotlight.
- Editorial: English, plain language, credible sources, clearly identified translations and editions, no invented quotations, and no hosted full text without confirmed rights.
- Current exclusions: Laravel, Inertia, PHP, MySQL, APIs, database publishing, CMS/admin, accounts, learning modules, a quote browser, journal/reflection tools, comments, personalization, and deployment.

## Deferred proposals

- An earlier full-stack proposal specified Laravel, React, Inertia.js, MySQL, and a private CMS. The user later approved a reduced static-library release. The earlier architecture and database documents remain historical or deferred references; they do not authorize scaffolding or dependency installation for the current release.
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
- Any future backend, CMS, database, or accounts require a separate explicit scope decision.
## GitHub and Vercel handoff — 27 November 2026

- The user selected github.com/jaybaodevs/Aporia for source control and Vercel for the future static deployment.
- The repository was empty at handoff. Vercel build configuration uses npm run build and outputs dist/.
- No Vercel deployment or domain configuration is included in this handoff.
