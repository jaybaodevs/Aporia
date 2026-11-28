# Aporia Global Search Design

## Intent

Make search available from any public page without interrupting browsing. The overlay should feel like an editorial index, while continuing to search only the static published catalog.

## Approaches

- **Shared modal over the public catalog (chosen):** mount one accessible native dialog in `SiteLayout`, reuse the build-injected `libraryEntries`, and open it from the header, homepage actions, keyboard shortcuts, and the legacy `/search/` route. This preserves static hosting and keeps the directory searches separate.
- **Navigate to a dedicated full-screen search page:** simple to implement, but preserves the browsing interruption the brief is intended to remove.
- **Add a hosted or runtime search service:** enables server-side search but changes architecture and adds an unnecessary dependency for the current catalog.

The shared dialog is chosen because the public pages already share a layout and the catalog is available at build time. The admin is deliberately rendered outside that layout and will not receive the public search dialog or shortcuts.

## Behavior and presentation

- Replace the Search navigation link with a right-aligned search button; keep the five remaining navigation links centered.
- Show a centered, editorial dialog on desktop and a full-screen interface on phones. Use the existing palette, fonts, borders, and reduced-motion rules.
- The dialog has the specified label, heading, placeholder, clear and close controls, All/Philosophers/Ideas/Works filters, grouped compact results, per-group “show more”, and a curated empty-query discovery state based on real published entries.
- Query results include compact thumbnails from the existing entry artwork. Images load lazily and decode asynchronously; a kind icon remains as the failure fallback. The empty-query discovery state requests no thumbnails.
- Search synchronously across the current static public catalog. Normalize whitespace and case, fold Latin diacritics while preserving other scripts, and rank exact, prefix, partial title, alternate-title, then descriptive/metadata matches.
- Keep a short local recent-search history. Do not send queries to a service or include draft/admin data.
- Support Ctrl/Cmd+K outside editable controls, Escape, arrow selection, Enter, focus restoration, native modal focus containment, scroll lock, and reduced motion.
- Keep `/search/` as a backwards-compatible route: server-render the existing search page as a no-JavaScript fallback and open the global dialog after hydration, initializing supported `q` and `type` parameters.
- Homepage search actions open the dialog without changing route. Collection-level search controls remain scoped and unchanged.

## Constraints and non-goals

- Keep the static React/TypeScript build, public catalog, routes, database records, content, and publishing architecture.
- Do not add dependencies, APIs, remote providers, analytics, or public access to private/unpublished data.
- Do not redesign unrelated page layouts or change the owner admin experience.

## Verification

Add Playwright coverage for navigation, entry points, search ranking and matching, category filtering, result navigation, recent searches, keyboard and focus behavior, legacy route/query compatibility, admin isolation, reduced motion, and mobile overflow. Run typecheck, unit tests, static-source build, and relevant browser regression suites. Record any remaining limitations.
