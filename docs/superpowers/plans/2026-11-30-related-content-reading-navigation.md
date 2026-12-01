# Related Content Layout and Reading Navigation Refinement — Implementation Plan

## Scope

Apply the approved refinement brief to the 30 work detail pages, 35 philosopher profiles, and 30 idea pages. Preserve directory cards, long-form article prose, all content and sources, artwork, attribution, routes, and publishing data. Do not sync Supabase, commit, push, or deploy.

## Findings before implementation

- `WorkProfile` renders full philosopher directory cards, related-idea cards, and work directory cards in a prose column about 680px wide. At 1366×900, the related philosopher grid is two 328px columns with cards around 862–894px tall; work cards exceed 900px.
- Related idea lists use fixed two-column or three-column grids. A single card therefore occupies only part of its available section. Existing related idea cards inherit directory sizing, including a 15.5rem minimum on non-showcase items.
- `IdeaProfile` renders three-column philosopher and work grids inside a prose column around 660px wide; the cards measure about 891–911px tall. Related concepts span a 1216px section but are fixed to three columns.
- `PhilosopherProfile` renders four-column work directory cards in a full-width reading section (about 617px card height) and directory-style idea cards in related content.
- The sticky table of contents has no maximum height or independently scrolling list. Measured lists range from about 746px to 907px tall at a 900px viewport; its current sticky offset is a fixed 80px.
- A final compactness check found that shared `.entry-artwork--list` styling places artwork at `grid-row: 1 / span 5`. Related idea cards inherited this rule, creating five implicit grid rows. They also inherited the directory-only 15.5rem minimum height and `height: 100%` rules.

## Implementation steps

1. Add Playwright regression coverage first for contextual author, philosopher, idea, and work presentations; responsive container-driven grids; directory-card preservation; and viewport-bounded, keyboard-usable table of contents. Run the new checks and confirm they fail against the current UI.
2. Add explicit related and compact recommendation variants to the existing reusable card components. Keep the default directory variant markup and styling intact.
3. Add an author resolver that uses existing philosopher records only, supports multiple verified author names and traditional/disputed/anonymous attributions without inventing profile matches, and excludes resolved authors from the separate thinker section. Render the dedicated `BEHIND THE WORK` / `Meet the author.` section with existing portrait and full attribution.
4. Render related ideas with artwork, classification, title, central question, definition, the existing relationship note under `CONNECTION TO THIS WORK`, full source attribution, and a compact full-width action footer.
5. Convert related philosopher, concept, and work lists to natural-height, one-or-two-column layouts that adapt to their actual container width and collapse unused columns. Use compact horizontal reading recommendations while preserving complete clickable navigation and cover credits.
6. Scope compact typography to these variants so article prose styles remain unchanged. Preserve all existing relationship text and directory page designs.
7. Bound the sticky TOC to the viewport below the adaptive navbar, make its outline independently scrollable with subtle scrollbar styling, keep its active link in view, and preserve mobile expansion, anchors, history, focus, and progress semantics. Keep any existing nested headings in the outline.
8. Capture after screenshots at the same routes/viewports as baseline, inspect representative work/philosopher/idea routes at desktop, tablet, and mobile widths, and check link targets, attribution, directory visuals, and TOC interaction.
9. Run typecheck, unit tests, relevant Playwright checks, and a static production build. Record actual outcomes and any blockers below.

## Verification record

- Baseline static build: passed (`APORIA_CONTENT_SOURCE=static npm run build`); the existing Supabase auth circular-dependency warning remains.
- Related-idea root cause and correction: the shared five-row artwork placement and directory minimum-height/full-height rules leaked into compact references. Related cards now reset artwork to an automatic grid row and are excluded from directory-only height rules.
- Related idea card measurement at 1366×900: the original Symposium reference card was about 642px tall; after the first layout pass it measured 356px, and after correcting the inherited five-row artwork span it measures 299px. The final copy-to-footer gap is 28px. Two Nihilism cards in one desktop row are 342px each and their footer actions align.
- Responsive measurements: Symposium idea card heights are 338px at 768px tablet width and 403px at 390px mobile width. Nihilism related cards are 294px / 338px at tablet width and 446px / 468px on mobile. These differences follow text wrapping. All inspected pages have no horizontal overflow.
- Screenshots: matching before/after captures for selected work, idea, philosopher, and contents sections are saved in `docs/audits/related-content/` at desktop 1366×900, tablet 768×1024, and mobile 390×844. Updated related-idea captures were visually inspected at all three sizes.
- Preview: existing server at `http://127.0.0.1:4174` remains available; do not stop or replace it.
- `npm run build` with `APORIA_CONTENT_SOURCE=static`: passed; includes `npm run typecheck`. The same Supabase auth circular-dependency warning appears.
- `npm run test:unit`: 83 passed, 0 failed, 0 skipped.
- `npx playwright test tests/e2e/related-content.spec.ts`: 6 passed. Coverage includes author attribution, compact related cards, equal card/footer alignment, contents navigation, directory preservation, and a sweep of all 95 detail routes.
- Targeted existing Analects source/attribution check: passed after its selectors were scoped to the current author and bibliography sections.
- The full legacy `library.spec.ts` suite was not rerun to completion; an earlier broad run reported unrelated stale content/profile expectations. No claim is made that the full legacy suite passes.
- No Docker, Supabase, GitHub, commit, push, or deployment action was performed.

## Completion checklist

- [x] Context-specific card variants and author separation implemented.
- [x] Related-content grids adapt to container width and item count.
- [x] TOC is viewport-bounded, independently scrollable, and keeps active link visible.
- [x] Before/after screenshots captured at matching routes and viewport sizes.
- [x] Typecheck, unit, E2E, and static build results documented.
- [x] No Supabase, GitHub, commit, or deployment changes made.
