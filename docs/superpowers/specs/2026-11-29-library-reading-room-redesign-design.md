# Aporia Library Reading Room Redesign

**Date:** 29 November 2026

## Intent

Help readers enter existing philosophical works through a clear, accessible Library directory and a substantial, sourced editorial reading companion. Preserve the calm classical identity of Aporia and keep the original work easy to reach through lawful external editions.

## Goals

- Make each Library work card navigate from its cover, title, author/details, open card area, and visible Explore action with one primary keyboard stop.
- Reuse the current static routes and long-form reading components for a dedicated work page with verified bibliographic metadata, table of contents, active section, reading progress, inline citations, editions, and related records.
- Expand every one of the 30 existing works to at least 5,000 substantive original words, or track it as incomplete when source evidence is insufficient.
- Calculate editorial reading time from article prose at 250 words per minute.
- Keep expanded work records in typed project content and the existing private draft workflow. Preserve published versions and require a separate explicit editorial publish action.

## Non-goals and constraints

- Add no catalog records, public accounts, runtime public database reads, full-text hosting, new dependencies, or unnecessary database migrations.
- Do not change completed Philosopher or Ideas articles or the approved Directory, About, homepage, navigation, footer, and administration designs.
- Do not fabricate citations, editions, textual structures, interpretations, quotations, relationships, or rights statements.
- Preserve every current work slug, cover, attribution, source link, edition link, and existing Supabase version.
- Do not publish drafts or deploy the public site as part of this implementation.

## Approaches considered

1. **Extend the existing typed Library and shared reading architecture (selected).** Add focused work-editorial data keyed by the existing slugs; reuse the published-content build, EntryArtwork, ArticleContents, citation rendering, and directory controls. This keeps route and static-build behavior consistent while separating the large editorial payload from the catalog code.
2. **Create a separate page system for works.** This would duplicate route rendering, citations, TOC, and responsive behavior already used for Ideas and philosopher profiles, increasing regression risk.
3. **Move article content to runtime Supabase queries or add work-specific tables.** This conflicts with the static public architecture and the existing JSON payload model; the current payload already supports long prose, subsection structure, and citations without a database migration.

## Data and page design

Work prose remains plain text in typed JSON-backed records. Paragraph-level source references point to source IDs declared by each record. Work-specific structured metadata covers only fields supported by the existing entry or verified research: textual structure, edition/access information, reader guidance, editorial notes, and cited relations to existing works and ideas. Word count includes article prose only; it excludes bibliography, metadata, navigation, and direct quotation. Editorial reading time is `ceil(substantiveWords / 250)` minutes.

The new work detail template extends the current asymmetrical cover-and-copy hero. The article uses the existing sticky contents, section anchors, citations, and reading progress. Edition access, sources, author profile, and related ideas/works remain compact, clearly separated sections.

## Build and review choices

- Work cards use a single semantic primary anchor with a stretched hit area; artwork credit/source links sit above that hit area and remain independently usable.
- Private hosted draft sync uses the publishable key, owner login, `save_content_draft`, a preview/count summary, conflict checks, and an explicit confirmation phrase. It does not call `publish_content_version`.
- Content research is completed in documented batches. The tracker records per-work substantive words, source/edition/access checks, relationships, rendering, editorial review, and draft/publication status.
- Implementation stays in the current shared checkout so the owner can preview the same local project path. No Docker/WSL service is needed for authored static preview. Docker is only needed if a chosen verification command runs the local Supabase-backed suite.
