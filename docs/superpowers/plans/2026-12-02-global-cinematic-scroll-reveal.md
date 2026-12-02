# Global Cinematic Scroll Reveal Implementation Plan

> **For agentic workers:** Use the executing-plans workflow and complete the tasks in order.

**Goal:** Add one-time, accessible editorial section and card reveals across Aporia's public static pages.

**Architecture:** A shared native observer manages opt-in semantic targets in the shared layout. Existing JSX marks sections and cards, a mutation observer handles directory updates, and CSS supplies reduced-motion-aware opacity/transform transitions. No wrappers or dependencies.

**Tech Stack:** React, TypeScript, CSS, IntersectionObserver, MutationObserver, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-global-cinematic-scroll-reveal-design.md`

## Global constraints

- Keep content static and readable without JavaScript.
- Preserve the current layout, search, filtering, pagination, reading navigation, citations, and admin behavior.
- Reveal once; never reverse or replay revealed elements during the same page visit.
- Reveal tall sections at their start, and never hide a direct hash destination or keyboard-focused target.
- Reduced motion, JavaScript failure, or missing observer support leaves all content visible.
- Use only opacity and transform; add no dependency.

## Review focus

- JavaScript disabled or missing IntersectionObserver: content remains visible.
- Direct hash navigation and restored scroll: destination is immediately visible.
- Tall Library sections: reveal begins on entry rather than waiting for a large visible percentage.
- Directory filtering/pagination: new cards reveal; seen keys do not replay.
- Focus entering pending content: reveal it before focus is obscured.

---

### Task 1: Shared reveal manager

**Files:** create `resources/js/lib/scroll-reveal.ts`; integrate from `resources/js/components/site-layout.tsx`; modify `resources/css/home.css`; create `tests/e2e/scroll-reveal.spec.ts`.

- [x] Add failing browser checks for visible static fallback, reduced motion, one-time reveal, upward scrolling, direct hash, and focus reveal.
- [x] Run the focused tests and confirm they fail for the missing behavior.
- [x] Implement `startScrollReveal(scope: HTMLElement[]): () => void` with one `IntersectionObserver`, keyed seen-state, focus reveal, mutation enrollment, safe initialization, and cleanup.
- [x] Add CSS states with 30px initial offset, 850ms duration, and `cubic-bezier(0.22, 1, 0.36, 1)`; transition only opacity and transform.
- [x] Re-run focused tests.

### Task 2: Homepage, About, and shared footer

**Files:** modify `resources/js/pages/home.tsx`, `resources/js/pages/about.tsx`, `resources/js/components/site-footer.tsx`, `resources/js/components/quote-spotlight.tsx`.

- [x] Add tests for hero first paint, homepage section reveals, and footer reveal.
- [x] Run tests to confirm failure.
- [x] Mark existing meaningful sections and staggered groups without adding layout wrappers. Keep hero and initial viewport content visible.
- [x] Re-run the focused tests.

### Task 3: Directories and dynamic records

**Files:** modify philosopher, idea, and work directory/card components plus `resources/js/components/entry-list.tsx`.

- [x] Add tests for card reveal, per-batch stagger cap, filtering, pagination, and work grid/list changes.
- [x] Run tests to confirm failure.
- [x] Add stable reveal keys to existing card list items; enroll new nodes without resetting previously seen records. Remove the philosopher directory's competing timed entrance.
- [x] Re-run the directory tests.

### Task 4: Philosopher, Idea, and Work profiles

**Files:** modify `resources/js/components/philosopher-profile.tsx`, `idea-profile.tsx`, and `work-profile.tsx`.

- [x] Add tests for section-level reveals, internal anchors, long work sections, adaptive navigation, and reading progress.
- [x] Run tests to confirm failure.
- [x] Mark major sections and selected grouped recommendations; do not mark individual paragraphs, citations, sticky navigation, or TOC elements.
- [x] Re-run the profile tests.

### Task 5: Integrated verification and record

**Files:** update `docs/updates/2026-12-02-global-cinematic-scroll-reveal.md`.

- [x] Run typecheck, unit tests, static build, and relevant public-page Playwright checks, including reduced-motion and no-JS contexts. The full public suite still has unrelated failures noted in the update report.
- [x] Inspect initial viewport, footer, direct-anchor, and long-article states; record only checks actually run.
- [x] Run `git diff --check` and report remaining limitations.
