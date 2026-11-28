# Full Philosopher Collection Expansion Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Audit all 35 existing philosopher records and expand every profile except the already approved Nietzsche pilot, keeping content in the existing versioned draft workflow and never auto-publishing.

**Architecture:** Preserve stable catalog IDs, slugs, static rendering, and the Supabase draft/publish boundary. Author one validated JSON payload per profile under `resources/content/philosopher-expansion/`; use the reusable profile renderer and the existing admin `save_content_draft` workflow for reviewable drafts. Track research, verification, review, and publication independently.

**Tech Stack:** React 19, TypeScript, CSS, Node.js, Supabase Auth/RPC, Playwright.

**Spec:** Owner brief, “Aporia — Full Philosopher Collection Content Expansion”; `docs/STATIC_LIBRARY_SPEC.md`; `docs/CONTENT_GUIDELINES.md`; `docs/ADMIN_SPECIFICATION.md`.

## Global Constraints

- Preserve all existing records, slugs, published versions, artwork, licensing details, history, and access controls.
- Write original, sourced explanations; distinguish primary text, historical evidence, later interpretation, and uncertainty.
- Do not add philosophers or fabricate sources, quotations, facts, dates, translations, rights, or relationships.
- Keep the approved Nietzsche profile intact; its current expanded source is a local-only preview, not a verified Supabase draft.
- Display section citation locators in readable words while retaining their source links and underlying section references.
- Draft all new content through the established owner workflow; never auto-publish or deploy.
- Keep new Ideas and Library works in a separate recommendation backlog; do not implement that backlog here.
- Use approximately 800–1,500 words when evidence is limited, 1,500–3,000 for established coverage, and 3,000–5,000 for major figures with extensive sources; accuracy takes priority over length.

## Review Focus

- Historical figures with no writings or disputed identities must not be presented through later testimony as certain biography; Socrates and Laozi content will document this explicitly.
- Citations must map to claims and resolve to an article bibliography entry; tests will validate every authored JSON payload.
- New relationships must link only to actual catalog records and use a supported relationship type; unsupported targets go into the backlog.
- Recommendations must link to existing Library works or be marked as proposed; the tracker will record missing records separately.
- Draft visibility must remain private; public search/build tests must confirm that draft payloads are not injected into the published catalog.

---

### Task 1: Establish the collection baseline and tracker

**Files:**
- Create: `docs/content/PHILOSOPHER-CONTENT-EXPANSION-TRACKER.md`
- Create: `docs/content/IDEAS-AND-WORKS-RECOMMENDATION-BACKLOG.md`
- Create: this plan

- [x] Count current catalog identities from the authored catalog: 35 philosophers, with 33 in `philosophers.ts` and Nietzsche plus Confucius in `library.ts`.
- [x] Record each slug, period classification, current prose word count, target depth, and independent research/content/review/publish statuses.
- [x] Preserve Laozi's unclassified period in the tracker because the existing lifespan classifier returns no period for the uncertain date.

### Task 2: Research and author Ancient Batch 1

**Files:**
- Create: `resources/content/philosopher-expansion/socrates.json`
- Create: `resources/content/philosopher-expansion/plato.json`
- Create: `resources/content/philosopher-expansion/aristotle.json`
- Create: `resources/content/philosopher-expansion/epicurus.json`
- Test: `tests/unit/content-validation.test.mjs`
- Update: `docs/content/PHILOSOPHER-CONTENT-EXPANSION-TRACKER.md`
- Update: `docs/content/IDEAS-AND-WORKS-RECOMMENDATION-BACKLOG.md`

- [x] Add a failing payload-validation test for all four batch files, including source-ID resolution and recommendation/relationship shape.
- [x] Run the new test and confirm the expected missing-file failure.
- [x] Research each subject independently using primary texts and current scholarly references; record only the claims supported by those sources.
- [ ] Write original, appropriately sized profiles with claim-level citations, useful concepts, text-aware reading advice, sourced relationships, and a bibliography. (Substantive drafts exist; Plato and Aristotle remain below their flexible major-figure depth target, and editorial review is pending.)
- [x] Link only to current Library/Ideas records; mark absent records as proposed backlog entries.
- [x] Validate the four payloads and update each tracker row with actual word counts and status.
- [ ] Build each profile through the isolated local override and verify desktop and phone rendering, route, citations, contents links, and reading progress. (Static HTML route, section headings, readable inline citations, and progress markup verified; browser and responsive rendering remain.)
- [ ] Save each reviewed batch payload as a private CMS draft through `save_content_draft` when the authorized local owner environment is available; otherwise record that CMS persistence is blocked and leave project JSON as authored source only.

### Task 3: Complete remaining period batches

Process in the order below, updating the tracker after each batch and continuing without a per-profile approval gate:

1. Ancient Batch 2: Confucius, Laozi, Zhuangzi, Mencius, Xunzi, Nāgārjuna, Epictetus, Marcus Aurelius.
2. Late Antiquity: Augustine of Hippo.
3. Medieval: Avicenna, al-Ghazali, Averroes, Maimonides, Ibn Khaldun, Dōgen, Śaṅkara.
4. Early Modern: Thomas Hobbes, René Descartes, John Locke, Baruch Spinoza, David Hume, Jean-Jacques Rousseau, Immanuel Kant, Mary Wollstonecraft.
5. Modern: John Stuart Mill, Søren Kierkegaard, W. E. B. Du Bois, Karl Marx, Henry David Thoreau.
6. Contemporary: Simone de Beauvoir.

- [ ] For every profile, repeat the independent research, authored draft, validation, rendering, tracker, backlog, and private-draft steps from Task 2.
- [ ] Do not mark research or editorial review complete based on generation alone.
- [ ] Leave content incomplete and document a limitation when reliable sources cannot be accessed or claims remain unresolved.

**Execution update — 29 November 2026:** The 30 remaining profile JSONs were expanded with 13–15 tailored, cited sections. Current prose ranges from 1,164 to 1,432 words per profile. The initial local import added 30 records and skipped 5 identical profiles; a final cleanup sync imported 6 changed records and skipped 29 identical records. The latest local Supabase-backed build and Playwright check passed for all 30 routes; typecheck and 50 unit tests passed. The drafts are substantially fuller, but still below the 1,500-word lower bound for standard coverage and far below major-figure targets. Claim-level source audit, relationship linking, responsive review, backlog reconciliation, and final collection report remain incomplete. No hosted Supabase write or production deployment occurred.

### Task 4: Collection-wide verification and report

**Files:**
- Update: `docs/content/PHILOSOPHER-CONTENT-EXPANSION-TRACKER.md`
- Update: `docs/content/IDEAS-AND-WORKS-RECOMMENDATION-BACKLOG.md`
- Create: `docs/audits/V1.1-FULL-PHILOSOPHER-CONTENT-EXPANSION.md`

- [ ] Run `npm run typecheck`, `npm run test:unit`, `APORIA_CONTENT_SOURCE=static npm run build`, and applicable Playwright checks.
- [ ] Verify direct profile routes, responsive reading layout, citation/bibliography targets, table of contents, reading progress, local artwork fallbacks, search, and public/private separation.
- [ ] Record actual profile totals, word counts, sources, relationships, backlog items, CMS draft status, skipped/blocked checks, and remaining editorial issues.
- [ ] Confirm that no profile was published or deployed as part of this work.


