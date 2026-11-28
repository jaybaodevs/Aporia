# Individual Philosopher Profile Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Give every published philosopher a responsive, source-preserving editorial profile while leaving idea/work detail pages and the static publishing model intact.

**Architecture:** Route philosopher entries from the shared entry page into a dedicated `PhilosopherProfile` component. Build the article navigation from each record's sections and sources, reuse the existing portrait and work-card components, and keep interactions as small client-side enhancements over fully rendered static content.

**Tech Stack:** React 19, TypeScript, CSS, Node test runner, Playwright, static Rollup build.

**Spec:** `C:/Users/johnp/.codex/attachments/62e74a04-0e01-49fa-99d2-edafc8268914/Pasted text.txt`

## Global Constraints

- Preserve the static public site, private Supabase publishing workflow, and all existing philosopher records, prose, citations, artwork, rights details, and content relationships.
- Do not add dependencies or fabricate metadata, source facts, quotations, artwork attribution, or philosophical relationships.
- Keep idea and work detail pages, global search, adaptive navigation, and global footer behavior intact.
- Support reduced motion, keyboard navigation, direct anchors, responsive layouts, and artwork fallback.
- Run typecheck, build, unit tests, and relevant Playwright checks; record actual results in the update note.

## Review Focus

- Long, alternate, and non-Latin names wrap without clipping — profile responsive test.
- Missing/broken artwork retains a useful credited fallback — portrait fallback test.
- Short records and variable section counts produce only supported metadata and TOC items — generated TOC test across multiple profiles.
- Long article headings and sticky navbar interaction do not overlap — anchor/TOC viewport test.
- Work matches and generic concept discovery are not mislabeled as relationships — profile related-content test.

---

### Task 1: Dedicated philosopher profile path

**Files:**
- Create: `resources/js/components/philosopher-profile.tsx`
- Modify: `resources/js/pages/entry.tsx`
- Test: `tests/e2e/library.spec.ts`

**Interfaces:**
- Consumes: `PhilosopherEntry`, shared `LibraryEntry`, `EntryArtwork`.
- Produces: `PhilosopherProfile({ entry }: { entry: PhilosopherEntry })` as the philosopher-only profile renderer.

- [x] Add failing Playwright assertions for the profile hero, source-preserving content, generated section navigation, and fallback behavior.
- [x] Run the profile tests against the current build and confirm the new profile contract fails.
- [x] Implement the hero, sourced lifespan metadata, article layout, generated TOC, source section, and return link in `PhilosopherProfile`.
- [x] Route only philosopher entries through the new component; preserve existing idea/work rendering.
- [x] Run the profile tests and relevant typecheck.

### Task 2: Reading navigation and progress

**Files:**
- Modify: `resources/js/components/philosopher-profile.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/library.spec.ts`

**Interfaces:**
- Consumes: stable IDs derived from actual profile section headings and a sources anchor.
- Produces: keyboard-operable anchor links, active section indication, article-bound progress, mobile expandable contents control.

- [x] Add failing checks for generated contents navigation, section anchors, the compact mobile control, and the progress element; confirm the old profile has no new contents UI.
- [x] Verify the generated-navigation and anchor contract fails against the old renderer before adding that behavior; exercise active state and progress values once implemented.
- [x] Add observer-driven active section state and article-bound progress with direct hash support and reduced-motion-aware scrolling.
- [x] Add sticky desktop TOC and mobile disclosure styles with navbar-safe offsets and no layout shift.
- [x] Run TOC and responsive checks.

### Task 3: Related works and discovery content

**Files:**
- Modify: `resources/js/components/work-directory.tsx`
- Modify: `resources/js/components/philosopher-profile.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/library.spec.ts`

**Interfaces:**
- Consumes: matched works whose author or attribution already names the philosopher; existing idea entries as explicitly general discovery only.
- Produces: shared bookshelf cards for at most four works and a separate “Further discovery” area that does not imply a relationship.

- [x] Extend library E2E coverage for attributed-work routing, artwork credits, the supported author filter, and separate discovery labeling.
- [x] Run those relationship checks against the implemented profile and update the legacy continuation assertion to the new bookshelf presentation.
- [x] Export and reuse the existing library work card; render up to four matched works and a distinct general discovery selection when available.
- [x] Hide empty groups and keep all existing artwork credit/fallback behavior.
- [x] Run related-content checks.

### Task 4: Responsive refinement and verification record

**Files:**
- Modify: `resources/css/home.css`
- Test: `tests/e2e/library.spec.ts`
- Create: `docs/updates/2026-11-28-individual-philosopher-profile-redesign.md`

- [x] Exercise Nietzsche, Socrates, Augustine, Confucius, at least one longer-name record, and mobile/tablet/desktop widths; record any limitations.
- [x] Run portrait failure regression and verify complete attribution.
- [x] Run `npm.cmd run typecheck`, `npm.cmd run test:unit`, `npm.cmd run build`, and the relevant Playwright suite.
- [x] Check `git diff --check` and review changed files for unrelated edits.
- [x] Record exact executed results, skipped checks, and known limitations in the update note.
