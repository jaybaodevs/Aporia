# Aporia — Static Digital Library Specification

Approved 27 November 2026. This document is the current scope authority and supersedes conflicting Laravel, CMS, database, journal, and interactive-discovery plans for the present release. Those ideas may be reconsidered later only by explicit owner decision.

## Owner-approved amendment — 27 November 2026

The owner approved `docs/superpowers/specs/2026-11-27-supabase-content-admin-design.md` and its implementation plan. The public-facing product remains a static, read-only library, but content administration is now an approved extension: an invite-only owner editor stores versioned content in Supabase, private draft artwork is promoted on publication, and the build generates static public routes from published records. The original exclusions below remain as the release's history; the exclusions for owner administration, database publishing, and the related private owner authentication are superseded by this amendment. Public accounts, registration, and runtime public APIs remain excluded.

## Vision

Aporia — The Pursuit of Understanding is an independent, English-language philosophy library. It helps readers discover and read carefully sourced introductions to philosophers, ideas, and philosophical works. Coverage can grow across traditions and history, with Nietzsche and existential questions as an editorial emphasis rather than an exclusive subject.

## Current release scope

A read-only static website with:

- A public editorial homepage and About/editorial approach page.
- Browseable directories for philosophers, philosophical ideas/concepts, and works.
- A stable detail page for each published entry, including readable original prose and source links.
- A simple client-side search across the catalog with a type filter and a clear no-results state.
- Responsive navigation, breadcrumbs, accessible keyboard focus, semantic headings, reduced-motion behavior, and page title/description metadata.
- Rights-aware work records. Aporia may summarize a work and link to a lawful external edition; it will not host a full text unless the specific edition is confirmed as reusable.

The initial implementation is a small integration sample: one philosopher profile, one idea entry, and one work record. Content expansion is a separate editorial phase.

## Excluded from this release

Laravel, Inertia, PHP, MySQL, APIs, accounts, public registration, admin/CMS, database publishing, journal/reflection section, quotations browser, timeline, knowledge map, comparison tool, thought experiments, guided reading paths, local bookmarks, reading progress, personalization, subscriptions, payments, comments, forums, analytics, and deployment work. Do not add these while implementing the static library.

## Routes and behavior

- / — homepage linking into actual library pages.
- /philosophers/ and /philosophers/{slug}/ — directory and profile.
- /ideas/ and /ideas/{slug}/ — directory and idea entry.
- /library/ and /library/works/{slug}/ — works directory and bibliographic detail.
- /search/ — all entries with text search and type filtering.
- /about/ — project purpose and editorial approach.
- Unknown paths — a useful not-found page; the local preview responds with HTTP 404.

Build output contains a real index.html per route. Browsing and reading use normal links, so direct loads and refreshes work on static hosting and the page's prose remains available without JavaScript. JavaScript enhances catalog filtering only.

## Technical architecture

Use the existing React 19, TypeScript 7, CSS, Node 24, Rollup 3 and Playwright setup. Build-time React rendering emits route-specific HTML under dist/; a small client bundle hydrates the same route for catalog search. Keep editorial content in typed source files within the project. Add no parser, routing framework, backend, or new package unless verification establishes a concrete need.

Image-delivery decision approved during implementation: philosopher portraits use direct HTTPS thumbnail URLs from the Wikimedia image CDN; original idea illustrations remain bundled under public/images/ideas. Keep each portrait Commons source and rights metadata in typed content and show attribution on the page. Portrait delivery depends on Wikimedia availability.

Work entries use original Aporia SVG cover artwork stored under public/images/works. This avoids broken external cover links while keeping title and author art available on static hosting.

Render authored prose as plain text/React elements; never inject raw HTML. Keep source and reading URLs HTTPS. Validate route slugs, source URLs, and external-link protocols during the build. Do not put secrets or personal visitor data in the site.

## Editorial standards

Write in accessible English without flattening disagreement. Distinguish original works from interpretation. Attribute claims to credible primary texts or scholarship and show sources beside the relevant entry. Do not publish fabricated quotations or unsupported biographical claims. Record translation and edition for reading links. Rights vary by jurisdiction and translation; state that caveat when linking to externally hosted public-domain texts.

## Design and accessibility

**Owner-approved amendment — 28 November 2026:** The homepage may show a curated set of source-checked, contextualized philosopher quotes, selecting one by UTC minute so visitors share the same quote at the same time. The existing static markup remains a complete no-JavaScript fallback. The spotlight uses the approved two-column editorial composition and links to the relevant philosopher profile. A compact question-led section may link to existing idea entries. A quotation browser or independent quote collection remains out of scope.

Retain the approved Classical Immersive Editorial direction and existing palette, typography roles, and rights-checked Friedrich artwork. Make the library feel like a calm digital reading room, not a SaaS catalog. Use varied editorial composition, a clear reading column, restrained borders, legible typography, and purposeful image use. Keep navigation short and label categories in plain language.

Target WCAG 2.2 AA as a goal, verified rather than claimed. Support keyboard navigation, skip link, visible focus, semantic landmarks, form labels, accessible result counts, reduced motion, small phone through desktop widths, and no unintended horizontal overflow. Reading content must not depend on animation or JavaScript.

## Acceptance criteria

- Every visible internal navigation or content link resolves to a generated page.
- The three directories show their entries; detail pages show content, attribution, and relevant sources.
- Search matches entry title or summary/body, ignores case and surrounding whitespace, filters by type, and reports no matches clearly.
- Deep URLs load and refresh from the local preview and generated static files.
- A JavaScript-disabled browser can read detail prose.
- Unknown paths return an understandable not-found page and HTTP 404 in the preview server.
- TypeScript, build, and Playwright checks pass; desktop/mobile, keyboard, reduced-motion, and browser-console checks are recorded.
