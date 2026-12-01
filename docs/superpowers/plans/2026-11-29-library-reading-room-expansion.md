# Library Reading Room and Content Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the existing 30-work Library an accessible, source-grounded reading companion, with reusable detail pages and at least 5,000 substantive editorial words for each completed work.

**Architecture:** Keep existing routes and the static published-content build. Store detailed work editorial data in JSON-backed typed records keyed by the current slugs, render it through a new work profile component that reuses shared reader primitives, and save changes through the existing private draft RPC without publishing automatically.

**Tech Stack:** React 19, TypeScript, CSS, Node 24, Rollup, Supabase JS owner RPCs, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-29-library-reading-room-redesign-design.md` (requirements transcribed from the owner-provided Library redesign brief).

## Global Constraints

- Existing catalog: 30 Library works; do not add records.
- Each completed article: at least 5,000 substantive original words; bibliography, metadata, quotations, UI, and repeated descriptions do not count.
- Editorial reading time: `ceil(substantive word count / 250)` minutes.
- Preserve work IDs/slugs, existing covers and attribution, edition links, sources, published content, drafts, and version history.
- Preserve static public generation and no-JavaScript prose; no runtime public Supabase fetch and no automatic production publication.
- No unnecessary dependencies, architecture changes, or schema migrations.
- Research every factual/interpretive claim against primary and credible scholarly sources; mark unsupported/deferred items incomplete.

## Review Focus

1. A stretched primary link must not intercept independent artwork/source links — Playwright activates the credit link and checks its external destination.
2. Both bookshelf and list cards need one primary keyboard stop while preserving native open-in-new-tab behavior — Playwright checks anchor count, focus, and Enter navigation.
3. Long titles, non-Latin titles, missing optional metadata, and long citations must remain readable without overflow — responsive work-page tests cover desktop/tablet/mobile fixtures.
4. A work below 5,000 words must be reported incomplete, not falsely complete or made a build blocker — unit tests exercise word counts at 4,999 and 5,000.
5. Existing different owner drafts and published versions must not be overwritten by sync — draft-planner tests check conflict and preservation branches.

---

## File Responsibilities

- `resources/js/components/work-directory.tsx`: whole-card links for bookshelf and bibliographic-list cards.
- `resources/js/components/entry-list.tsx`: whole-card links for related work cards without changing philosopher/idea cards.
- `resources/js/content/library.ts`: shared work editorial and relationship types.
- `resources/content/work-expansion.json`: sourced editorial articles keyed by existing work slug.
- `resources/js/content/work-editorial.ts`: apply typed work expansions to existing catalog records and expose article metrics.
- `resources/js/components/work-profile.tsx`: reusable editorial work detail page.
- `resources/js/pages/entry.tsx`: route work entries to WorkProfile; preserve existing philosopher and idea routers.
- `resources/js/content/admin-content.ts`, `supabase/functions/_shared/publish-content-core.mjs`: validate added structured work fields consistently without requiring expanded depth for legacy records.
- `scripts/library-expansion-core.mjs`, `scripts/library-expansion-audit.mjs`: count substantive prose and produce per-work progress data.
- `scripts/sync-works-drafts-hosted.mjs`: owner-confirmed, conflict-safe private work draft sync only.
- `tests/unit/*`, `tests/e2e/library.spec.ts`, `tests/e2e/work-profile.spec.ts`: regression and content validation.
- `docs/content/LIBRARY-EXPANSION-TRACKER.md`: the definitive per-work editorial and publication ledger.

## Task 1: Catalog Audit and Content Metrics

**Files:** Create the audit core/CLI and unit test; create `docs/content/LIBRARY-EXPANSION-TRACKER.md`.

- [x] Inventory the checked-in authored catalog: 30 records, 1,784 words total, 49–112 words per article before expansion.
- [x] Write unit tests proving a word count uses article paragraphs/subparagraphs only, excludes `sources` and metadata, and reports exactly 4,999 as incomplete and 5,000 as complete.
- [x] Run the focused unit test and confirm it fails because the audit helper is absent.
- [x] Implement `countWorkArticleWords(entry)` and `workArticleStatus(entry)` in the Node audit core; the audit CLI consumes the built authored catalog and reports all 30 current slugs.
- [x] Run the unit test, then generate the tracker with every existing work and baseline count.

## Task 2: Accessible Whole-Card Library Navigation

**Files:** `resources/js/components/work-directory.tsx`, `resources/js/components/entry-list.tsx`, `resources/css/home.css`, `tests/e2e/library.spec.ts`.

- [ ] Add Playwright cases for bookshelf cover/background, title and CTA navigation; list view; keyboard focus/Enter; exactly one internal primary anchor per card; and independent artwork credit links.
- [x] Run cover and keyboard navigation cases against the unchanged site; both failed before the implementation.
- [ ] Implement one semantic primary anchor with a stretched hit target; keep credit/source anchors above the hit target and avoid nested/duplicate primary links.
- [ ] Add restrained 250–350ms hover/focus styling and reduced-motion behavior without layout shift.
- [ ] Run focused Library tests and verify grid, list, and related work cards.

## Task 3: Typed Work Editorial Data and Validation

**Files:** `resources/js/content/library.ts`, `resources/content/work-expansion.json`, `resources/js/content/work-editorial.ts`, `resources/js/content/admin-content.ts`, `supabase/functions/_shared/publish-content-core.mjs`, unit tests, build JSON plugin if required.

- [ ] Test applying a work article to one existing slug, preserving identity/artwork/base bibliographic details, resolving each citation source ID, and refusing unknown/duplicate slugs.
- [ ] Test structured metadata and relationship validation while accepting legacy work payloads without expansion.
- [ ] Implement typed structure, editions/access, reader companion, editorial note, and cited related-work/idea fields only where supported by existing content/research.
- [ ] Apply expanded article fields to existing `WorkEntry` values and include them in static export and owner draft payloads.
- [ ] Run validation, migration/publishing unit tests, and typecheck.

## Task 4: Reusable Work Reading Page

**Files:** Create `resources/js/components/work-profile.tsx`, update `resources/js/pages/entry.tsx` and `resources/css/home.css`, add `tests/e2e/work-profile.spec.ts`.

- [ ] Add failing route tests for work hero metadata, original title, author profile link, dynamically calculated editorial read time, reading-guide anchor, edition action anchor, cover credit, citations and source targets, and related existing ideas/works.
- [ ] Implement the template using `EntryArtwork`, `ArticleContents`, `CitationParagraphs`, `useReadingProgress`, existing `IdeaCard`/`WorkCard`, and normal static links.
- [ ] Generate stable IDs from section headings; retain readable SSR prose with JavaScript disabled.
- [ ] Test no missing metadata placeholders, deep links, keyboard access, reduced motion, and no horizontal overflow at 320, 390, 768, and 1366px.
- [ ] Run the focused work-profile and existing philosopher/idea regression tests.

## Task 5: Editorial Batch One (3 Works)

**Works:** `thus-spoke-zarathustra`, `analects`, `apology`.

- [ ] Research each work using its primary text, the relevant current Stanford Encyclopedia of Philosophy entry, and traceable edition/access records.
- [ ] Write original 5,000+ word articles with accurate work structure, arguments/themes, textual analysis, interpretive debate, objections, reception, and reader companion.
- [ ] Cite claims at paragraph level; check every cited source ID and link; avoid extended quotations.
- [ ] Validate each count is at least 5,000 substantive words; record reading time and source/edition/access status.
- [ ] Render and review all three routes and update the tracker before starting the next batch.

## Task 6: Editorial Batches Two Through Ten (Remaining 27 Works)

Work through the remaining existing slugs in groups of three, following catalog order: `republic`, `symposium`, `nicomachean-ethics`; `poetics`, `enchiridion`, `meditations`; `confessions-augustine`, `city-of-god-volume-one`, `daodejing`; `sayings-of-mencius`, `dhammapada`, `bhagavad-gita-song-celestial`; `upanishads-sacred-books-east`, `discourse-on-method`, `ethics-spinoza`; `enquiry-human-understanding`, `critique-of-pure-reason`, `a-vindication-of-the-rights-of-woman`; `utilitarianism-mill`, `on-liberty`, `souls-of-black-folk`; `leviathan`, `second-treatise-of-government`, `social-contract-rousseau`; `communist-manifesto`, `on-the-duty-of-civil-disobedience`, `beyond-good-and-evil`.

- [ ] Complete the same source, edition, article-depth, relationship, rendering, and tracker checks for each batch.
- [ ] If the evidence available for an entry cannot support 5,000 original words responsibly, record the exact count and research gap and leave it explicitly incomplete.

## Task 7: Private Hosted Draft Workflow

**Files:** `scripts/sync-works-drafts-hosted.mjs`, `package.json`, migration/publish unit tests.

- [ ] Test work-only filtering, the exact 30-record identity set, identical-draft skip, differing-draft conflict, preservation of published payloads, and zero calls to publish RPC.
- [ ] Implement an owner-authenticated sync that calls only `save_content_draft`, validates the expected hosted project and publishable key, masks password input, summarizes counts, and requires the exact confirmation phrase.
- [ ] Run script dry/preflight verification without hosted credentials; do not mutate hosted data in implementation verification.
- [ ] Document the owner's command to create/update private drafts and the separate review/publish/deploy steps.

## Task 8: Collection-Wide Verification and Documentation

- [ ] Run the audit for all 30 entries and ensure the tracker totals agree with the actual authored prose.
- [ ] Run typecheck, unit suite, static production-equivalent build, and relevant Playwright checks.
- [ ] Verify all existing routes, card links, author/idea/work relations, search data, credits, editions, and JavaScript-disabled prose.
- [ ] Record responsive/accessibility results, build warnings, source limitations, counts, and exact incomplete entries in the final audit report.
- [ ] Confirm the working tree contains no generated build folders or credentials in staged product files before any later push request.

## Progress Notes

- The project stays in the owner's shared checkout so local preview remains at the expected path; this is an implementation choice, and no worktree is created.
- Baseline measurement used the checked-in authored catalog. Hosted payloads remain authoritative for published output and must be protected by draft conflict checks.
- No Docker or WSL is needed to author content, render static previews, or run static-source Playwright checks. The local Supabase-backed E2E/publish checks require Docker; announce before starting those.

## Execution update — 2026-11-29

- Existing Library card/detail architecture and the private work-draft workflow are present in the shared checkout; preserve all unrelated changes already in the working tree.
- Nine work articles currently meet the numeric 5,000-word threshold: Thus Spoke Zarathustra (5,146), The Analects (5,077), Apology (5,046), The Republic (5,121), Symposium (5,046), Nicomachean Ethics (5,807), The Poetics (5,011), The Enchiridion (5,079), and Meditations (5,073). None is editorially complete yet; review claim support, edition/access, relationships, and prose before approving them.
- Before batch three, the full unit suite passed 74/74, typecheck passed, and static production-equivalent build succeeded with the known Supabase auth-js circular-dependency warning.
- `npm run sync:works:hosted-drafts -- --preflight` reported six candidate work drafts and zero publishes. No hosted draft mutation, publication, deployment, commit, or push was performed.
- The Library and work-profile Playwright run completed with 49 passed and 9 failed. Failures include card-navigation selector expectations, profile/search assertions, and two work-profile expectation mismatches. Diagnose these before treating browser verification as complete.
- Content audit before batch three: 30 existing works, 6 numerically above target, 24 incomplete, 32,591 substantive words total.
- Batch three now brings The Poetics to 5,011 words, The Enchiridion to 5,079, and Meditations to 5,073. Each article has paragraph-level primary/scholarly references, structured sections, reader guidance, and cited catalog relationships. The source records were checked against MIT, Project Gutenberg, and Stanford Encyclopedia entries; full claim-by-claim, translation/access, relationship, and prose review remains open.
- Latest static content audit: 30 works, 9 numeric-threshold records, 21 incomplete, and 47,590 total prose words. The 150,000-word collection floor remains 102,410 words away. Focused work-editorial tests pass 6/6 after confirming the prior red state. No Supabase draft sync, publication, deployment, commit, or GitHub push was performed. Continue with the next three existing works: Confessions, City of God Volume I, and the Daodejing.
- After batch three, `npm run typecheck` passed; `npm run test:unit` passed 76/76; and `APORIA_CONTENT_SOURCE=static npm run build` succeeded with the known `@supabase/auth-js` circular-dependency warning. The new focused Playwright test reported the batch-three article routes as passing, but the runner did not exit after reporting the passing test and was interrupted; the full E2E suite remains incomplete, with the earlier 9 failures still unresolved.
- Batch four now contains Confessions (5,157 words), City of God Volume I (5,032), and the Daodejing (5,133). The City volume is explicitly scoped to Books I–XIII; the 1871 edition's composite translator credits are recorded. The Daodejing entry distinguishes the received 81-chapter text from early manuscript variation and qualifies traditional authorship. All article paragraphs have source citations. Focused editorial validation passes 7/7, and the static audit reports 12/30 at the numeric threshold, 62,734 words total, and 18 works still below 5,000. Claim review and rendered-route checks remain open. No hosted draft sync, publication, deployment, commit, or push was performed. Proceed to Batch 5: Sayings of Mencius, Dhammapada, and Bhagavad Gita.

## Execution update � 2026-11-29, batches 5�7

- Batch five now has Sayings of Mencius (5,254 words), The Dhammapada (5,235), and The Song Celestial / Bhagavad Gita (6,702), with paragraph-level primary and scholarly citations. Translation and claim-level review remains pending.
- Batch six now has the Upanishads selection (5,055), Discourse on Method (5,268), and Ethics (5,219). The edition note correctly identifies the linked Gutenberg source as selected Kau?itaki Upanishad material in a 1900 anthology, not a complete translation of the Upanishads or M�ller�s full Sacred Books of the East volume.
- Batch seven now has An Enquiry Concerning Human Understanding (5,275), Critique of Pure Reason (5,002), and A Vindication of the Rights of Woman (5,323), with paragraph-level citations to primary texts and SEP scholarship. The Kant edition note identifies the 1781/1787 A/B history and Meiklejohn translation limitation; Wollstonecraft is tied to the 1792 English text and its 13 chapters.
- Fresh static audit: 30 works, 21 at or above 5,000 words, 9 below, and 110,570 substantive words total. The remaining works are Utilitarianism, On Liberty, The Souls of Black Folk, Leviathan, Second Treatise of Government, The Social Contract, The Communist Manifesto, On the Duty of Civil Disobedience, and Beyond Good and Evil.
- `node --test tests/unit/work-editorial.test.mjs` passes 10/10, including the new batch-seven depth, source, and paragraph-citation check. All expanded articles remain editorially incomplete pending claim-level, edition/access, relationship, route, and final review. Collection-wide typecheck/build/browser verification remains for the final task.
- No Supabase sync, draft save, publication, deployment, commit, or GitHub push was performed.
- Batch eight now has Utilitarianism (5,607 words), On Liberty (5,316), and The Souls of Black Folk (5,220). Each record has paragraph-level citations, chapter-based structure, reader guidance, and links to existing philosopher/idea/work entries. Edition notes identify the Gutenberg seventh edition for Utilitarianism, the Walter Scott On Liberty edition, and the English 1903 Souls text with a scholarly-edition comparison caveat.
- Batch-eight focused validation passes 11/11. Fresh static audit: 30 works, 24 at or above 5,000 words, 6 below, and 126,547 substantive words. Numeric depth is not editorial approval; claim-level, edition/access, relationship, route, and final review remain open.
- Tracker updated before batch nine. No Supabase sync, draft save, publication, deployment, commit, or GitHub push was performed.

## Execution update — 2026-11-29, batches 9–10 and local verification

- Batch nine now has Leviathan (5,101 words), Second Treatise of Government (5,052), and The Social Contract (5,278). Batch ten now has The Communist Manifesto (5,074), On the Duty of Civil Disobedience (5,143), and Beyond Good and Evil (5,658). Each paragraph carries a primary-text and SEP citation; edition notes preserve the linked translation/publication scope.
- Fresh audit: all 30 existing works meet 5,000 substantive words; total 157,510, exceeding the 150,000-word minimum by 7,510. Numeric completion is separate from final editorial approval; claim-level, edition/access, relation, and human review remain open in the tracker.
- Typecheck passed; unit tests passed 83/83; explicit static-source production build passed with the existing Supabase auth-js circular-dependency warning. Static route-output verification confirms all authored article paragraphs and citations are present in all 30 generated pages, including the 21 newly expanded works.
- The combined Library/work-profile Playwright run reported 51 passes and 8 existing failures among 59 tests; all four work-profile tests passed. The runner did not exit after reporting results and was interrupted. The broader browser suite remains non-clean and is documented in the tracker.
- No Docker or WSL was used. No Supabase sync, draft save, publication, deployment, commit, or GitHub push was performed.
