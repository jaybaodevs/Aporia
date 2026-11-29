# Ideas Directory Showcase Refinement

## Intent

Make the Ideas directory feel compact, editorial, and easier to explore. The current cards leave large blank areas because CSS reserves a minimum card height, stretches card content, and reserves three lines for every summary. Add useful context by showing the existing classification and central question, and let readers filter the collection by category.

## Goals

- Remove unused vertical space without shrinking or truncating meaningful content.
- Keep the existing three-column desktop, two-column tablet, and one-column mobile layout.
- Give the conceptual artwork more presence while preserving its proportions and complete attribution.
- Use the already-published `category`, `centralQuestion`, and `inquiryAreas` fields on Idea records.
- Make category filtering work with search, sorting, page size, pagination, and shareable URL state.
- Preserve the current Aporia editorial design system, Idea routes, detail articles, citations, and relationships.

## Non-goals and anti-goals

- No changes to Idea article copy, citations, artwork files, or Supabase content.
- No changes to the homepage, philosopher pages, Works directory, search overlay, admin, or publishing workflow.
- No new dependencies, schema changes, or runtime database requests.
- No fixed height shared across the entire directory, filler text, decorative whitespace, clipped attribution, or ornamental motion that distracts from browsing.

## Approaches considered

1. **Compact cards only:** remove the height reservations, enlarge artwork, and move Explore into a full-width footer while leaving the current metadata and filters in place. This is the smallest visual change, but leaves the Ideas directory without a useful way to browse by its existing subject classifications.
2. **Question-led directory (selected):** make the same compact card changes, show each Idea's existing classification and central question, and add a category dropdown with counts. This better supports discovery and gives the release a reader-facing improvement. It adds one filter control and slightly more meaningful card content, but avoids new authored data or migration.

## Selected design

Each card remains a square-cornered editorial panel. Its upper area pairs a larger square concept illustration and its complete credit with the category label, title, italic central question, and concise existing definition. A thin rule separates this content from a footer that spans the card width and contains the Explore link. Use the existing semantic surface, line, gold, type, focus, and reduced-motion tokens.

```text
┌──────────────┬──────────────────────────┐
│ artwork      │ CLASSIFICATION           │
│ + full credit│ Concept title            │
│              │ “Central question?”      │
│              │ Existing definition      │
├──────────────┴──────────────────────────┤
│ Explore concept ↗                       │
└─────────────────────────────────────────┘
```

Remove the `15.5rem` item minimum height, the card/copy `height: 100%`, and the summary minimum height. Let CSS Grid size rows from their actual content: cards may align to the tallest card in their own row, while different rows may have different heights. The footer remains at the bottom of its row without adding a fixed card height. Use approximately 100–120px artwork on desktop, scale it down on narrow screens, preserve image proportions with `object-fit: contain`, and allow credits and definitions to wrap fully. Maintain 16–20px below the footer action.

Add a custom accessible `Category` dropdown because the published collection contains 22 categories. Include `All categories` and each category with its matching count. Store the selected category in the existing directory URL state. Combine it with the existing search, curated/name sorting, and page-size state; reset pagination when search or category changes. Search should also match the displayed category, central question, and inquiry areas. Clearing filters restores the default category and page.

Keep the showcase presentation scoped to `/ideas/`; retain the compact treatment of Idea cards reused as related links on profile pages, including the relationship notes already supplied by Idea profile records. Existing category and question values are already published in Supabase, so this design requires no content migration.

## Verification targets

- Check card height, footer alignment, complete credits, and no horizontal overflow at desktop, tablet, and mobile sizes.
- Verify the dropdown's keyboard/focus behavior, counts, URL restoration, clear action, and composition with search, sorting, and pagination.
- Confirm Ideas still link to their existing detail pages and that detail content is unchanged.
- Run typecheck, unit tests, the relevant Ideas directory and profile Playwright checks, and a production-equivalent build after implementation.
