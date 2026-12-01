# Aporia Collection-Wide Editorial, Content, and Technical Quality Audit Plan

> **For agentic workers:** Execute the audit in the batches below. Keep source verification evidence and mark unavailable sources unverified; do not infer verification from a working URL.

**Goal:** Independently inventory and audit all 95 existing public records and the associated publishing, relationship, reading, accessibility, security, and performance systems, then correct only evidence-backed defects and document remaining limitations.

**Architecture:** Use the checked-in static catalog and authored expansion records as the reproducible baseline. Generate inventory and relationship metrics from actual records, audit the philosopher, Ideas, and Library collections as separate workstreams, and reconcile those findings against the runtime UI, migration/publishing model, and available test results. Hosted-only status remains unverified unless an authorized read-only connection is available.

**Tech Stack:** React 19, TypeScript, Node 24, Rollup, Supabase migrations/Edge Functions, Playwright, Node test runner, existing content JSON/TypeScript, and project Markdown documentation.

**Spec:** User-provided `Aporia — Collection-Wide Editorial, Content, and Technical Quality Audit` brief (2026-11-30 attachment).

## Global Constraints

- Audit all 35 philosopher, 30 Idea, and 30 Library records; do not add records.
- Preserve existing IDs/slugs, published content, approved artwork, page designs, and static public architecture.
- Do not implement the Philosophical Knowledge Network or introduce a schema migration as part of the audit.
- Do not publish corrections or mutate hosted Supabase, Vercel, or GitHub state.
- Treat academic verification, technical verification, and production-state verification as distinct statuses.
- Mark sources unavailable to the audit as unverified; never report a URL check as claim verification.
- Use TDD before behavior/code corrections and preserve all pre-existing working-tree changes.
- Do not claim WCAG 2.2 AA compliance from automated checks alone.

## Review Focus

- The local authored catalog may not match the hosted published catalog; compare only through a read-only path and report the difference.
- The word counter may include passages the audit excludes; calculate the requested substantive count independently and state the counting rule.
- Citations can resolve while failing to support the nearby claim; inspect source passages, not just response codes.
- Relationship endpoints can be valid routes while overstating authorship, influence, agreement, or chronology; validate both type and explanation.
- Generated/static routes can hide source/content defects or leak draft data; inspect source, generated artifacts, and available access controls separately.

---

## Audit Execution

### Batch 1: Catalog inventory and metrics

**Inputs:** `resources/js/content/{philosophers,ideas,works,library}.ts`, `resources/content/{philosopher-expansion,idea-expansion.json,work-expansion.json}`, authored featured quote data, schemas, and published-content loader.

- [x] Confirm actual static record counts, identities, duplicate slugs, IDs available locally, and cross-record target integrity.
- [x] Independently count substantive words and compute minimum, maximum, mean, median, total, reading time, sections, primary/scholarly references, relationships, art/credit fields, and local publication metadata where available.
- [x] Document limits: local source records do not establish hosted draft/publication/revision status or stable database IDs.
- [x] Create the collection inventory and a 95-record audit tracker with separate content, source, relationship, artwork, technical, publication, and review statuses.

### Batch 2: Philosopher profiles (35)

- [ ] Inspect every profile and expansion against the requested biography, historical uncertainty, intellectual development, sources, reception, and reading guidance criteria.
- [ ] Record record-specific evidence and severity; distinguish verified facts, contested interpretations, and unverified claims.
- [ ] Audit portrait source, creator, license, alt text, and missing-artwork behavior.

### Batch 3: Ideas articles (30)

- [ ] Inspect every Idea article for definitions, original terminology, classification, arguments, distinctions, competing readings, criticism, sources, and relationship accuracy.
- [ ] Verify editorial questions are not presented as historical quotations; preserve differences among traditions.
- [ ] Audit conceptual artwork source/credit/license and rendering fallback.

### Batch 4: Library works (30)

- [ ] Independently calculate the article-only word count under the brief's exclusions; evaluate the 5,000-word minimum without counting bibliography, metadata, quotes, artwork credit, navigation, related cards, or reading-companion text.
- [ ] Inspect each work's textual structure, author/traditional attribution, composition and publication dates, interpretation, structure, citations, companion guide, edition, translator, access link, and rights note.
- [ ] Classify reading destinations as complete text, preview, catalog, publisher page, scholarly source, or restricted resource.
- [ ] Check the homepage rotating quotations for exact wording, passage, translation, attribution, context, and artwork credits.

### Batch 5: Sources, quotations, and originality

- [ ] Inventory references and their record/claim associations across all 95 records; review source metadata and relevant passages where accessible.
- [ ] Check external URL reachability separately from bibliographic and claim support.
- [ ] Record inaccessible materials as unverified and avoid fabricated replacements.
- [ ] Identify repeated or contradictory explanations, filler, unsupported generalizations, and quotation/copyright concerns.
- [ ] State explicitly that plagiarism detection is not complete unless an appropriate method was run.

### Batch 6: Relationships and network readiness

- [ ] Validate every relationship endpoint against the actual record catalog; detect duplicate, self, orphaned, conflicting, and unpublished/private targets where status is known.
- [ ] Assess whether each type distinguishes authorship/attribution, intellectual influence/response, and conceptual comparison; test direction, explanation, evidence, and verification state.
- [ ] Preserve valid existing relationships; document a backward-compatible proposal only if the current model cannot represent necessary distinctions.
- [ ] Produce a separate relationship integrity report and network-readiness assessment; do not implement a graph or schema change.

### Batch 7: Public interface, reading, responsive, and accessibility

- [ ] Verify routes, directories, filters, sorting, pagination, page sizes, clickable cards, bibliographic view, search, recent/suggested queries, keyboard shortcuts, breadcrumbs, footer, and back-to-top behavior.
- [ ] Sample all three detail types for long-form typography, TOC nesting/active section, reading progress, anchors, sticky behavior, related content, sources, and reading links; use the 95-route sweep for route/title/runtime failures.
- [ ] Inspect 1920, 1440, 1024, 768, 390, and 320px widths for overflow, clipping, long titles, non-Latin text, image distortion, touch targets, focus, reduced motion, and anchor obstruction.
- [ ] Document accessibility manual checks and do not assert conformance without a complete manual assessment.

### Batch 8: Performance, security, publishing, and technical verification

- [ ] Inspect production build, JS/CSS/image/font delivery, layout shifts, duplicate network work, filtering/search behavior, and actual bundle sizes; do not invent Lighthouse/Core Web Vitals results.
- [ ] Review Supabase migrations, RLS, auth/owner checks, Storage policies, Edge Function, draft/public build boundaries, secrets, and version history from repository evidence.
- [ ] Compare local and hosted publication only if read-only credentials/tools are available; otherwise mark hosted status blocked/unverified.
- [ ] Run applicable typecheck, unit, content/relationship validation, local DB/E2E where the isolated stack is available, security/dependency scan, and static build; report skips and existing unrelated failures.

### Batch 9: Evidence-backed corrections and final reports

- [x] Correct substantiated local defects. Focused failing tests were confirmed for Idea punctuation and quote locators; changes were minimal and the targeted checks rerun.
- [x] Produce all seven report files: Collection Inventory; Editorial and Academic Audit; Relationship Integrity; Library Edition and Reading Access; Technical QA; Issue and Resolution Tracker; Knowledge Network Readiness.
- [x] Include severity separately from priority, source evidence, verification status, limitations, and remaining work.
- [x] Confirm no record count or stable identity changed, no hosted publication/migration happened, and the 95-record tracker reflects actual local inventory status.

## Initial State and Verification Record

- Repository instructions require the static public architecture and existing editorial/rights standards to remain intact.
- The current working tree already contains substantial uncommitted changes from prior work; preserve them and do not stage or commit.
- README reports 35 philosophers, 30 Ideas, 30 works, one quote, and 96 hosted published records, but these are claims to verify against available local records and cannot establish current hosted status.
- Local record IDs, hosted revision numbers, hosted drafts/publication, Storage policies, and current auth configuration require live database or dashboard evidence; they must not be inferred from static files.
- Batch 1 local catalog counts, identities, substantive word metrics, relationship targets, and limitations are documented in the regenerated inventory and relationship report. Hosted publication/revision state remains unverified.
- Structural inventories and partial source reviews exist for all 35 philosophers, 30 Ideas, and 30 Library works; these are not full academic passes.
- Local corrections were made and tested for Idea punctuation, Aristotle and Marcus quote passage metadata, and the Aristotle relation target.
- Typecheck, 88 unit tests, an isolated static build, and a 95-route artifact sweep passed. Playwright runs did not produce a clean suite summary; npm audit was blocked by registry access.
- One central-claim/source spot-check per record is now documented for all 35 philosophers, 30 Ideas, and 30 Library works. Remaining claims, artwork rights, hosted parity, Library threshold, and full browser/accessibility/security verification remain open.
- Avicenna birth-year prose was corrected after the cited SEP source showed the year cannot be established precisely; TDD confirmed the regression test failed before the correction and passed after.
- Seven-report package is present; audit-complete acceptance criteria remain open for source review, rights, hosted parity, Library threshold, and browser/accessibility/security verification.
