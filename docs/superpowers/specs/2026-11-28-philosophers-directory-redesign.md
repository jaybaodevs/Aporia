# Philosophers Directory Redesign

Source: owner-provided Philosophers Directory Redesign brief, 28 November 2026.

## Goal

Turn `/philosophers/` from a long vertical list into a searchable, filterable, paginated editorial portrait directory while preserving the existing static library, authored biographies, profile routes, artwork, credits, and rights information.

## Design

- Keep the Aporia dark walnut, ivory, muted gold, serif, and restrained-rule visual language.
- Use a compact left-aligned breadcrumb and title block, followed by a quiet toolbar and a responsive portrait grid.
- Show twelve profiles by default, with 12, 24, and 48 page sizes; keep the result range and compact pagination below the grid.
- Use four columns on wide desktop, three on standard desktop, two on tablets and phones, and one only at very narrow widths.
- Keep each portrait at 4:5, lazy-load it, preserve its existing alternative text and credit links, and show an explicit placeholder if it fails to load.
- Keep a single profile link for each card, with artwork attribution links as separate, accessible controls.

## Data and interaction decisions

- Continue using the existing build-time `libraryEntries` source. The public site has no directory API or queryable runtime database, so search, sort, filters, and paging run locally over those records; only the current page is rendered as cards.
- Search case-insensitively across each philosopher's title, lifespan, summary, authored section headings and prose, and source labels. No network debounce is needed for this small local search.
- Derive the period facet from an explicit or approximate birth date already present in `lifespan`. Use these approximate directory timeline bands: Ancient before 250 CE; Late Antiquity 250–749 CE; Medieval 750–1449 CE; Early Modern 1450–1799 CE; Modern 1800–1899 CE; Contemporary 1900 onward. These are approximate browse groupings, not claims of universally agreed period boundaries. BCE dates sort before CE dates. If a lifespan cannot provide a usable date, leave it unclassified and display “Dates uncertain”; do not infer a school or tradition.
- School, tradition, and area-of-study filters are omitted until content records provide reviewed structured values. Search still finds those terms when they occur in authored prose.
- Store `q`, `period`, `sort`, `perPage`, and `page` in the URL. Search and filter changes reset the page; page-size changes reset to page one; page navigation retains the other criteria. Browser back/forward restores the URL state.
- Smoothly bring the directory toolbar into view on user-initiated page changes, except when reduced motion is requested.
- Do not change Supabase schema, hosted content, or public runtime data access.

## Empty and failure states

- Distinguish an empty collection from a search/filter with no matches.
- For no matches, show “No philosophers found.” and a working clear-filters action.
- Missing portraits retain their credit details and use a designed text placeholder.

## Verification

Use focused Playwright coverage for search, period filtering, sorting, page size, pagination, URL state and browser navigation, empty states, portrait credits, and responsive grid dimensions. Run typecheck, the production-equivalent static build, and the relevant public browser regression specs. No Docker, WSL, XAMPP, dependency, or database changes are needed.
