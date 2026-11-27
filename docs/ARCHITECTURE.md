# Static library architecture

## Current decision
Aporia is a read-only static website using React, TypeScript, CSS, JavaScript, Node, and the existing Rollup build. No runtime application server, PHP, Laravel, Inertia, database, API, login, or CMS is used in this phase.

## Build and routes
- Author entries in typed source files under resources/js/content/.
- Build-time React rendering produces route-specific HTML files under dist/, with a small client bundle for search/filter enhancement.
- Use normal links and trailing-slash routes, not a client-side router. Direct navigation and refresh must work on static hosting.
- Keep prose and source metadata in the generated HTML. The site remains readable when JavaScript is unavailable.
- The local preview server serves directory index files, static assets, and a useful 404 response. It binds to loopback only and guards against path traversal.

## Content boundaries
Each entry has a stable type, slug, title, summary, readable sections, and source metadata. Work entries additionally identify edition/translator and rights caveat where relevant. Render prose as escaped React text; never inject authored HTML.

## Deferred
Laravel, Inertia, MySQL, server APIs, authentication, administrator tools, content publishing workflows, and dynamic hosting are outside this release. Revisit only after an explicit owner decision.
