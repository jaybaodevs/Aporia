# Shared Editorial Reading Experience

**Date:** 2 December 2026
**Status:** Owner-directed by the supplied implementation brief
**Scope:** Public Philosopher, Idea, and Library detail pages

## Intent

Make long-form reading across the existing 95 profiles and articles feel like one considered digital journal. Improve use of desktop space, article rhythm, table-of-contents navigation, and reading progress while preserving content, routes, citations, page heroes, related material, and Aporia's Classical Immersive Editorial design.

## Approaches considered

1. **Shared editorial system (selected):** refine the existing `ArticleContents`, outline, citation, and progress helpers; add a shared numbered section heading; align the three templates through shared layout tokens and selectors. Keep context-specific structures optional and sourced from the existing typed fields. This best fits the current common markup and avoids three separate reading systems.
2. **Separate collection templates:** make independent Philosopher, Idea, and Work reading layouts. This would allow more local variation but duplicate navigation, progress, and typography behavior and drift across 95 pages.
3. **CSS-only restyle:** widen columns and change type without adjusting outline or progress behavior. This would leave the inaccurate progress endpoint and missing contents controls unresolved.

## Design

- Use a centered responsive reading frame, up to roughly 82rem, containing a 14–15rem contents rail, a 42–48rem prose column, and a 3.5–5rem gap. At narrower widths, reduce the rail and gap, then move contents above the article on mobile.
- Preserve EB Garamond reading text, Cormorant Garamond headings, existing semantic palette tokens, and current contrast behavior. Keep body copy around 18–20px with 1.7–1.85 line height, paragraphs 20–24px apart, and major sections 48–64px apart.
- Add a shared section heading presentation that can show a sequence number derived from actual primary section order and an optional label already present in typed content. Do not invent categories or alter prose.
- Reuse existing structured, cited data for Philosopher timelines and relationships, Idea distinctions and debates, and Work structure and reader-companion material. Keep normal prose when these fields are absent. Do not duplicate prose or count interface labels/callouts toward work metrics.
- Refine the contents rail with the current article title, progress bar and value, numbered primary links, nested subsections that can be collapsed accessibly, source/related navigation already present in the outline, and a back-to-introduction link to the page hero. Preserve mobile expansion, active-link tracking, focus visibility, and independent list scrolling.
- Calculate progress from the prose's document start through the point its end reaches the viewport, excluding hero, related content, and footer. Recalculate on scroll, history/restoration, resize, and content resizing. Transform-only scroll reveals must not affect its geometry.
- Keep one reveal target per meaningful article section. Avoid an additional per-section entrance animation or nested reveal target. Reveal prose early enough that tall sections remain readable without waiting for their end.

## Constraints and non-goals

- Do not edit the 95 records, fabricate or rewrite editorial claims, alter citations/source IDs/links, change work word-count rules, or introduce dependencies.
- Do not redesign directories, heroes, global navigation, related-card designs, footer, admin interface, publishing architecture, or knowledge-network features.
- Retain semantic landmarks, keyboard navigation, stable anchors, reduced-motion support, and content availability without JavaScript.

## Implementation calls left to the builder

Keep the current React/TypeScript components and static build. Reuse the shared layout wherever the three detail templates already converge; only add narrow collection-specific components where the structured content genuinely differs.
