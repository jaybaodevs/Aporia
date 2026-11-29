# Ideas Encyclopedia Redesign and Expansion Plan

> **For implementation:** follow the approved design in `docs/superpowers/specs/2026-11-29-ideas-encyclopedia-design.md`. Keep public content unpublished until the owner reviews the complete draft set.
>
> **Execution status (29 November 2026):** All 30 local Idea payloads and the reusable page implementation are present. Typecheck, unit tests, and the isolated static build passed. Playwright showed Idea-page and shared profile failures; the complete report could not be recovered after the Windows command runner began returning error 1909. Hosted draft sync, editorial approval, and publishing are not complete. See `docs/audits/IDEAS-ENCYCLOPEDIA-EXPANSION.md`.

## Reconnaissance and inventory

- [ ] Record all current Idea slugs, titles, summaries, sections, sources, artwork, and word counts in `docs/content/IDEAS-EXPANSION-TRACKER.md`.
- [ ] Review current content guidelines, source links, artwork attribution, Admin payload validation, published build input, and Ideas directory/search behavior.
- [ ] Preserve a baseline of 30 entries, existing routes, and current summary text for regression checks.

## Shared Ideas reading experience

- [ ] Add a failing unit/render test proving an Idea page displays a concept hero, central question, generated contents, cited prose, and only supported related material.
- [ ] Extract the smallest shared reading-navigation and citation-rendering primitives from `philosopher-profile.tsx`; keep the 35 philosopher pages semantically and visually stable.
- [ ] Create `idea-profile.tsx` and route Idea records through it from `entry.tsx`.
- [ ] Implement the responsive 65:35 hero with artwork attribution, topic label, title, optional terminology/subtitle, concise definition, inquiry areas, reading time, and explore action.
- [ ] Add optional central-question treatment, article TOC/progress, source-aware citations, selective distinctions/debate/editorial notes, relationship content, existing-catalog recommendations, and bibliography. Omit unsupported blocks.
- [ ] Apply Aporia tokens, readable measures, keyboard and anchor behavior, reduced-motion handling, and tablet/phone layouts.
- [ ] Run focused tests after each component change; retain philosopher profile regression coverage.

## Idea payload model and validation

- [ ] Write failing tests for optional idea metadata, cited idea sections, supported relationship target kinds, and backward compatibility with existing records.
- [ ] Define a typed optional Idea editorial payload using JSONB-compatible fields; do not add a database migration or new content kind.
- [ ] Extend client validation and the shared publish validator consistently, with references required for substantive editorial claims and all citation IDs resolving to bibliography source IDs.
- [ ] Preserve unknown existing record IDs/slugs, existing published versions, drafts, artwork fields, and source licenses in import/export paths.
- [ ] Verify search still uses concise summaries and article text without leaking draft records.

## Research and content batches

- [ ] Expand Nihilism as the editorial benchmark, with verified distinctions and argument/objection treatments.
- [ ] Research and write each remaining Idea in batches of three to five, using primary texts and scholarly references. Track research, citations, relationships, render, and editorial review per slug.
- [ ] Retain each existing directory summary and symbolic artwork/credit; expand only the article payload.
- [ ] Cite key claims with stable source IDs and useful locators; distinguish primary claims, later readings, and Aporia explanation.
- [ ] Add only evidenced philosopher, concept, and Library relationships. Link only existing routes; put absent books in the future backlog.
- [ ] Validate all source URLs and payloads. Document items with unavailable/insufficient research rather than inventing details.

## Draft workflow and documentation

- [ ] Store each expanded Idea as an authored, reviewable draft source; provide an explicit draft-only sync path that never publishes or replaces published versions.
- [ ] Confirm all 30 source records map one-to-one to existing kind/slug identities and that public builds continue reading only published rows.
- [ ] Complete the Ideas expansion tracker with per-entry word counts and research, citation, relationship, rendering, and review status.
- [ ] Update the audit and implementation documentation with files changed, source notes, draft state, test results, and blockers.

## Verification

- [ ] Run content validation and unit tests, including validation of all 30 Ideas payloads.
- [ ] Run typecheck and the production-equivalent static build using a safe local content source.
- [ ] Run Playwright coverage for all 30 detail routes, citation anchors, central questions, TOC/progress, relationship links, source links, artwork credits, search compatibility, and no-JavaScript reading.
- [ ] Verify responsive behavior at desktop, tablet, 390px, and 320px; check for horizontal overflow and reduced-motion behavior.
- [ ] Re-run the existing philosopher, Library, homepage, search, adaptive navigation, and footer regression tests.
- [ ] Report exact executed/passed/skipped checks. Do not publish, push, or deploy as part of this plan.
