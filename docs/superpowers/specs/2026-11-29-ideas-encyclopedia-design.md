# Aporia Ideas Encyclopedia Design

## Intent

Turn all 30 existing Ideas detail routes into a readable, source-led philosophical encyclopedia while preserving Aporia's editorial visual language, public static architecture, existing catalog, artwork, attribution, philosopher profiles, and Library entries. The work supports curious general readers by explaining each concept, its history, arguments, disagreements, and documented connections without presenting contested interpretations as settled fact.

## Goals

- Give Ideas entries a reusable editorial hero, central question, article contents, reading progress, citation links, sources, related philosophers, related concepts, and relevant Library reading where evidence and catalog records support them.
- Expand every existing concept with original, sourced prose at a depth appropriate to its scope.
- Keep the directory summaries concise and separate from expanded article sections.
- Keep all expanded records reviewable as drafts. Do not automatically publish.
- Preserve the current count of 30 Ideas records and all current routes and artwork.

## Non-goals and constraints

- No new Ideas, philosopher, or Library records in this phase.
- No production content publishing, deployment, or unrelated redesign.
- No runtime public database API, new database tables, migrations, or change to RLS.
- No fabricated quotations, sources, intellectual relationships, rights claims, or bibliographic details.
- Preserve all 35 expanded philosopher profiles and all existing Library records.

## Approaches considered

1. Keep the generic detail page and add more sections only. This is the smallest implementation, but cannot support the requested concept-specific question, relationships, distinctions, reading recommendations, or guided reading layout without accumulating conditionals in a generic page.
2. Add an Ideas-specific editorial profile that reuses shared reading navigation, citation rendering, artwork, philosopher cards, Idea cards, and work cards. Add optional typed idea metadata inside existing JSON payloads, with no database schema change. This keeps concept presentation clear, reuses proven reading behavior, and preserves existing content identities. **Selected** because it meets the brief with the least disruption to the philosopher, work, and shared static architecture.
3. Add normalized relationship tables and a larger CMS redesign. This would add schema and administrative migration work without being necessary for 30 curated records; it is excluded from this phase.

## Design decisions

- Use the current Nihilism artwork, route, and visual language as the benchmark; the shared component must render from record data and contain no Nihilism-specific copy or styling branches.
- Build a dedicated `IdeaProfile` reading page and extract only the shared reading primitives needed from the existing philosopher profile.
- Extend the existing `IdeaEntry`/payload shape with optional editorial question, terminology/category metadata, and cited relationships/recommendations as appropriate. Keep `sections`, `sources`, and existing slugs backward compatible. Store structured data in the existing `content_versions.payload` JSONB; do not add SQL migrations.
- Render only fields present in an entry. A concept may omit a distinction, debate panel, related section, or reading recommendation if the research does not support it.
- Write all 30 authored entries in version-controlled source files that can be validated, reviewed, and imported as drafts. Keep concise directory summaries unchanged.
- Build progressively in research batches of three to five concepts, but deliver one coherent expansion covering the complete existing catalog.
- Keep public pages generated at build time from published Supabase records; draft content stays private and out of public routes and search.

## Open implementation choices

The builder may choose component boundaries, responsive breakpoints, optional metadata field names, and source locator wording, provided they preserve these decisions, current accessibility behavior, source traceability, and no-migration constraint.
