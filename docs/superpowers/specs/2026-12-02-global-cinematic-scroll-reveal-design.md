# Aporia Global Cinematic Scroll Reveal

**Date:** 2 December 2026
**Status:** Approved by the owner through the supplied implementation brief
**Surface:** Public static site pages; the private administration route is excluded

## Intent

Give public pages a restrained editorial reveal as readers scroll, while preserving Aporia's reading-first layouts and complete static content. Each eligible section reveals once, stays visible, and never controls or interrupts scrolling.

## Approved approach

Use a shared native `IntersectionObserver` manager with CSS opacity and translate transitions. Mark semantic sections and grouped cards in their existing markup, avoiding wrapper elements that change layout. A small `MutationObserver` enrolls newly rendered directory records; stable record keys preserve already-revealed state through filtering and pagination. Per-page observers or a new animation dependency would duplicate logic without improving the static React architecture.

## Behavior and constraints

- Start static content visible; enable pending reveal styles only after the observer initializes successfully.
- Reveal below-the-fold targets on first intersection, unobserve them, and keep them visible for that page visit.
- Keep above-the-fold content visible at initialization. Reveal a direct hash destination and its containing sections immediately.
- Use `opacity` and `transform`, roughly 800 ms with the approved editorial easing, and cap each visible card batch's stagger at 300 ms.
- Use a low intersection threshold so tall article sections reveal near their start.
- Show all content immediately when reduced motion is preferred, JavaScript or `IntersectionObserver` is unavailable, or initialization cannot complete.
- Make keyboard focus reveal its containing target immediately. Preserve anchor navigation, browser history, restored scroll, sticky navigation, and reading progress.
- Do not animate individual prose paragraphs, citations, fixed/sticky navigation, or private admin content. Do not change content, layout dimensions, dependencies, or scroll behavior.

## Implementation choices left to the builder

Reuse the existing static React layout and CSS. Add `data-scroll-reveal` to meaningful existing sections and `data-scroll-reveal-key` to repeatable records. Keep animation state in DOM attributes rather than React state so reading-progress and navigation renders cannot restart reveals.
