# Philosopher Content Expansion: Existing Model Audit

Date: 28 November 2026

## Current model

- Public philosopher entries are typed in `resources/js/content/library.ts` and `resources/js/content/philosophers.ts` as a title, summary, ordered sections, paragraphs, source label/URL pairs, lifespan, and credited portrait.
- The redesigned profile renders an automatically derived table of contents from top-level section headings, a reading-progress indicator, bibliography links, related works, and idea discovery. Existing content is concise and has no nested subheadings, paragraph-level references, timeline, editorial reading guide, or explicit intellectual-relationship records.
- The owner editor stores complete content payloads in versioned `content_versions.payload` JSONB. `save_content_draft` creates an unpublished version; a separate publish RPC/function performs publication. The public build requests only published versions.
- The admin editor edits flat section headings and paragraphs plus source labels and URLs. It does not currently provide controls for detailed scholarly metadata or optional profile extras. Draft artwork and access control are separate from these content fields.

## Capability assessment

| Capability | Current state | Finding |
|---|---|---|
| Long-form prose | Supported through arrays of paragraphs | No word-count quota or storage limit in the application model was found. |
| Variable sections | Supported | The existing contents list follows actual top-level sections. |
| Nested headings | Not modeled or rendered | Add optional nested subsections without changing old payloads. |
| Paragraph citations | Bibliography only | Add source IDs and optional paragraph-level locators; render as links to the bibliography. |
| Detailed references | Label and HTTPS URL | Add optional bibliographic display text; keep old records valid. |
| Timeline | Not modeled | Add optional, sourced events with explicit date precision. |
| Reading guide | Related works only | Add optional audience-specific recommendations, linking only when a work exists. |
| Intellectual relationships | Inferred from prose/record matching | Add typed, sourced relations; render a link only for a matching catalog record. |
| Supabase version history | Generic JSONB | These additions fit existing versions; no SQL migration is required. |
| Local profile override | No local authored-data override existed | Add a validated build-only override for the existing Nietzsche slug; keep the public deployed build unchanged. |

## Backward compatibility and release boundary

New fields are optional and validated only when present. Existing static records and Supabase-published payloads retain their current shape and rendering. The Nietzsche profile source is `resources/content/friedrich-nietzsche-profile.json`. A local-only build replaces the existing Nietzsche profile at its normal route and writes to ignored `.local-preview/dist`; it does not create an admin CMS draft, modify Supabase, or alter the normal production output.

## Research approach

The pilot uses the Stanford Encyclopedia of Philosophy, the Internet Encyclopedia of Philosophy, University of Basel institutional history, and Nietzsche Source's Colli–Montinari digital critical edition. Interpretive passages identify disagreement rather than claiming consensus. Primary work references use standard work/section locators. The article avoids long quotations and does not treat a posthumous notebook compilation as a book Nietzsche completed.

## Limits found

- The brief’s depth ranges are editorial guidance; the first draft should be thorough without padding. It is not a comprehensive scholarly monograph.
- The local profile view can be built without Docker or Supabase. Local Supabase and Docker/WSL are needed only for authenticated admin database regression checks.
- Current Library coverage has only *Beyond Good and Evil* by Nietzsche. Other recommended titles should be clearly marked as proposed additions until records exist.
