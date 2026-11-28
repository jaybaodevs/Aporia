# Aporia Library and Ideas Directory Redesign

## Goal

Give the Library and Ideas directories shorter, easier-to-browse layouts that share the Philosophers directory's search, URL state, result count, and pagination behavior while keeping each content type visually distinct.

## Existing architecture

The public website is statically generated from validated published Supabase records or an explicitly selected local catalog. Public pages do not query Supabase at runtime. `CollectionPage` currently renders all non-philosopher entries through `EntryList`; work records already include covers, author, composition date, translator, edition/source information, reading links, and rights notes. Idea records include original conceptual SVG artwork, title, summary, prose, and sources, but no category or alternate-term fields.

## Design

- Keep the Aporia masthead, footer, theme, and detail pages unchanged.
- Use the existing semantic color and type tokens, square editorial rules, and restrained motion.
- Library: an editorial reading-room header, a responsive bookshelf grid with the original 3:4 covers, and a compact bibliographic list mode. Cards show only concise work metadata and preserve the existing cover credit. Full descriptions, editions, citations, rights, and lawful reading links remain on the work detail pages.
- Ideas: a separate encyclopedia header and compact horizontal concept cards in a responsive grid. Original concept artwork is secondary to the title and short existing summary. Use a generic “Concept” eyebrow rather than inventing category data.
- Both directories render only the current page's entries, 12 by default, with shared URL-backed search, sorting, filters, result range, and pagination. Library's view choice is persisted in local storage and does not reset the shared criteria.
- Reuse a shared URL-state/pagination hook and controls across Philosophers, Library, and Ideas while retaining the current content-specific cards.

## Search and supported facets

- Works search existing title, author, translator, original title, composition date, summary, and source/edition labels.
- Works can filter by existing author and by cautious approximate period derived from `compositionDate`. A reading-link filter is omitted because the current schema requires an HTTPS reading link for every work. Language and tradition are omitted because the records have no such fields.
- Ideas search title, summary, authored prose, and source labels, including existing alternative names already present in text. No topic/category facet is added because idea records have no structured category or alternate-terms fields.
- Ideas provide curated and alphabetical sorting. Works provide curated, title, author, and chronological sorting.
- Unparseable or uncertain dates remain visible in the unfiltered collection and sort after dated entries in chronological order.

## Static pagination constraint

Static public routes have no runtime database connection or query endpoint. The browser receives the validated published catalog at build time; the directory slices/filter/sorts that local catalog and renders only the current page into the DOM. This avoids an API/architecture change and avoids rendering/hiding the whole collection in CSS. True database-side pagination is unavailable in the current public architecture and remains out of scope.

## Non-goals

- No database schema, content, migration, admin, security, hosting, or dependency changes.
- No invented category, language, tradition, reading-availability, or date metadata.
- No change to detail pages, navigation, footer, global theme, or authored records.
- No API or runtime Supabase reads.

## Acceptance

- Library and Ideas default to 12 rendered entries and support responsive layouts, search, supported filters, sorting, URL state, pagination, back/forward, and useful empty states.
- Library grid/list modes are both usable and the preference persists.
- Original artwork, accessible credits, links, and all detail content remain intact.
- Ideas cards preserve original-language characters and have concise, balanced summaries.
- Existing Philosophers, search, homepage, and detail routes continue to work.
- Typecheck, static build, and relevant Playwright checks pass; limitations are recorded.
