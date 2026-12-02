# Shared Editorial Reading Experience Implementation Plan

> **For agentic workers:** Use the executing-plans workflow and complete tasks in order.

**Goal:** Refine one shared, accessible long-form reading experience for all philosopher, idea, and work profiles without changing authored records.

**Architecture:** Extend the existing editorial-reading utilities and shared article contents component; align the three profile templates with shared section-heading and responsive layout rules. Use the existing typed editorial data and the global scroll-reveal manager.

**Tech Stack:** React, TypeScript, CSS, Node unit tests, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-shared-editorial-reading-design.md`

## Global constraints

- Keep content typed and authored in project files; do not fabricate or rewrite content, citations, translations, or rights claims.
- Preserve all current section IDs, source IDs, routes, metadata, and work word-count rules.
- Add no dependencies and keep article prose available without JavaScript or motion.
- Use `data-scroll-reveal` on meaningful sections only; do not add nested reveals or per-paragraph animation.
- Preserve reduced motion, visible keyboard focus, mobile expandable contents, and existing adaptive navigation.

## Review focus

- Progress begins at the article prose and reaches 100% when its final line reaches the viewport; hero, related content, and footer do not count.
- Direct hashes, browser Back/Forward, and restored scroll update the active contents entry and reveal its section immediately.
- Collapsed subsection groups remain discoverable and an active nested section is not hidden from keyboard users.
- Long headings, non-Latin titles, and long citation labels wrap without horizontal overflow.
- Tall Library sections reveal at their beginning and don't wait for the full section to fit onscreen.
- 5,000-word work metrics and source destinations remain unchanged.

## Task 1: Capture baseline and specify shared contract

**Files:** `tests/e2e/editorial-reading.spec.ts`; representative local screenshots under `test-results/`.

- [x] Capture equivalent desktop and mobile baseline views for Kant, Nihilism, and Thus Spoke Zarathustra.
- [x] Add failing checks for shared reading-column proportions, title/introduction controls, section numbering, and progress endpoints.
- [x] Run those tests and confirm they fail on the intended missing behavior.

**Expected:** Baseline screenshot files exist; focused tests fail because the existing contents rail lacks the specified controls and progress calculation uses the prose's full height.

## Task 2: Shared outline, section headings, and article rhythm

**Files:** `resources/js/components/editorial-reading.tsx`, `philosopher-profile.tsx`, `idea-profile.tsx`, `work-profile.tsx`, `resources/css/home.css`.

- [x] Add tests that all three representative routes number their primary sections in reading order and retain stable IDs and source links.
- [x] Verify those tests fail before implementation.
- [x] Add a shared section-heading component with an optional existing editorial label and an outline-derived number.
- [x] Reuse `buildReadingOutline` for philosopher, idea, and work profiles; keep collection-specific sections optional and sourced from current fields.
- [x] Remove old automatic animations on article sections/artwork that would layer with global reveals; leave only the global section reveal.
- [x] Refine shared body type, heading hierarchy, paragraph rhythm, and section spacing to the approved ranges.

**Expected:** All profile types have consistent heading hierarchy; absent structured content does not render empty components; content/source links and counts remain the same.

## Task 3: Balanced shared reading columns and responsive composition

**Files:** `resources/css/home.css`, `tests/e2e/editorial-reading.spec.ts`.

- [x] Add failing geometry checks for desktop, tablet, and mobile column sizes and overflow.
- [x] Implement the shared responsive frame and rail/prose proportions from the design spec.
- [x] Keep contents sticky only where space permits; on mobile, keep the existing expandable contents control before the article.
- [x] Verify 1440px, 1024px, 820px, 768px, 390px, and 320px; check long titles and citations.

**Expected:** Desktop uses the available reading area without full-width paragraphs; tablet and phone layouts stack/reflow without clipping or horizontal overflow.

## Task 4: Contents rail and navigation behavior

**Files:** `resources/js/components/editorial-reading.tsx`, all three profile templates, relevant CSS, `tests/e2e/editorial-reading.spec.ts`.

- [x] Add failing tests for article title, back-to-introduction, nested subsection disclosure, active link tracking, internal source links, and keyboard interaction.
- [x] Implement accessible expand/collapse controls only for outline nodes with children. Ensure active nested sections expand and remain visible in the independently scrolling outline.
- [x] Add the article title and a link to the relevant introduction hero without changing existing content section IDs.
- [x] Preserve mobile expandable navigation and adapt sticky top offset to the compact header.

**Expected:** Every contents control has an accessible name and state; section and source links work via pointer and keyboard; browser history remains stable.

## Task 5: Accurate reading progress and integrated verification

**Files:** `resources/js/components/editorial-reading.tsx`, `tests/e2e/editorial-reading.spec.ts`, `docs/updates/2026-12-02-shared-editorial-reading.md`.

- [x] Add failing tests for progress start/end boundaries, resize, direct hashes, browser history, restored scroll, and reveal-state invariance.
- [x] Calculate progress against the prose document boundaries and viewport; update on scroll, resize, history/hash, and content resize without reading footer height.
- [x] Run focused editorial tests, relevant profile/citation/reveal tests, unit suite, typecheck, content validation, and static production build.
- [x] Capture and inspect after screenshots matching Task 1's viewport and route matrix.
- [x] Verify 95 page routes render, existing content/source link counts and work metrics remain unchanged, and reduced-motion/mobile/keyboard cases pass.
- [x] Run `git diff --check` and record actual outcomes, including failures and limitations, in the update report.

**Expected:** Reading-specific checks, unit tests, typecheck, and build pass; the report distinguishes verified behavior from any remaining failures.
