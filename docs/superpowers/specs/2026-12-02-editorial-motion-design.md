# Aporia Game-Style Launch Screen and Editorial Motion

**Date:** 2 December 2026
**Status:** Approved by owner
**Surface:** Public Aporia site; launch screen on fresh visits, site-wide cursor spotlight, and homepage portrait motion

## Intent

Give the public site a deliberate, game-like opening moment, then return to Aporia’s calm reading-room experience. The launch should feel like entering a considered library without turning ordinary reading and page navigation into a sequence of delays.

## Goals

- Show a full-screen Aporia launch screen when the site is opened in a fresh browser tab.
- Keep it visible for at least 800 ms on fast loads, then dismiss it when the initial page and its critical visible assets are ready.
- Skip the launch screen on in-site navigation and later reloads in the same tab.
- Add a very subtle pointer spotlight across public pages on fine-pointer devices; keep the private admin page excluded.
- Add restrained pointer tilt to the quote spotlight portrait only.
- Reveal that portrait artwork once as it enters view; keep its quotation, attribution, context, and all other reading text still and visible.
- Preserve the static HTML content path, existing navigation and interactions, and responsive layouts.

## Non-goals

- No launch screen on every page-to-page navigation.
- No fabricated percentage or claim that content is loading when it is ready.
- No scroll reveals or tilt on philosopher, idea, or work prose; no repeated reveal on every scroll; no tilt on every card.
- No parallax, scroll-jacking, looping motion after the launch completes, new dependency, or changes to editorial content, publishing, search, or data.

## Approaches

1. **Game-style launch, then homepage focal motion (selected):** show the full-screen identity and loading treatment once per fresh tab visit; keep pointer and scroll motion limited to existing homepage artwork. This provides the opening ritual requested while limiting interruption during reading.
2. **Effects throughout the public site:** repeat the splash on every route and apply spotlight, tilt, and reveal broadly. This is more theatrical but makes ordinary reading and navigation wait repeatedly.
3. **Motion-light:** omit the full-screen launch and use only small hover, press, and navigation feedback. This has the least interruption but does not deliver the requested opening screen.

The owner selected approach 1 in conversation, including a once-per-tab launch screen and a minimum display time of 800 ms.

## Proposed behavior

### Launch screen

- Cover the viewport with a charcoal field using the existing Aporia palette. Center the existing vector emblem and APORIA wordmark with the established tagline. Use a thin antique-gold progress treatment and the plain status “Opening the library.” Keep the composition quiet and typographic rather than game-console-like.
- Show it on the first public route opened in a fresh browser tab, whether that route is the homepage or a deep link. Skip it on subsequent route loads and reloads in that tab.
- Keep it visible for at least 800 ms when page readiness is faster. Dismiss it when the document is ready and the first visible image, if any, has decoded or failed. Do not wait for lazy, below-the-fold, or other third-party images. Fail open no later than 2.5 seconds after the screen appears.
- Do not display a numeric progress percentage. The static site has no reliable staged loading total; the progress treatment should remain indeterminate until readiness, then complete as the launch screen exits.
- Keep the underlying static page available as a no-JavaScript fallback. If JavaScript or session storage is unavailable, skip the launch screen and show the page normally.

### Homepage motion

- **Cursor spotlight:** a soft antique-gold light follows a fine pointer across the public page viewport. Keep it low contrast, viewport-bounded, and frame-coalesced. Do not track touch input or affect text legibility.
- **Portrait tilt:** the quote spotlight portrait tilts subtly toward the pointer and returns smoothly to rest on pointer leave. Keep its frame in normal layout; do not move neighboring content. Disable on touch and reduced motion.
- **Scroll reveal:** reveal only the quote spotlight portrait artwork, once, as it enters the viewport. Text and page sections remain available and still. If observation or JavaScript fails, render the artwork in its final visible state.
- Leave article reading surfaces, navigation, search, and keyboard-initiated actions unchanged.

## Constraints and accessibility

- Use the existing React, TypeScript, CSS, and browser APIs; add no dependency.
- Avoid layout-driving animation and layout shifts. Keep cursor handling frame-coalesced, and avoid unnecessary work when the pointer is idle or the tab is hidden.
- The launch screen has no focusable controls and must not trap or move focus. Make the covered page inert while it is visible, announce one concise loading status to assistive technology, and do not redundantly announce the logo. On dismissal, normal page navigation and the skip link remain available.
- The no-JavaScript path must render the complete page without a hidden-content state. Storage errors and asset failures fail open to the page.
- Under `prefers-reduced-motion: reduce`, omit spotlight and tilt movement, show the portrait immediately, and use a static launch treatment; skip the 800 ms minimum when the initial page is already ready.
- Support light and dark color schemes, keyboard navigation, touch, and widths from 390 px through desktop.

## Verification plan

- Run typecheck, production build, unit tests, and relevant Playwright checks.
- Verify fresh-tab launch, one-time display, in-site navigation skip, reload skip, deep-link entry, and fail-open behavior when JavaScript or session storage is unavailable.
- Check 1440, 1024, 768, and 390 widths in light and dark color schemes; verify no horizontal overflow or layout shift.
- Test reduced-motion behavior, keyboard access after dismissal, screen-reader status, touch behavior, and browser-console errors.
- Capture and inspect the full launch, exit, spotlight, portrait tilt, scroll reveal, and reduced-motion states in a browser before calling the motion finished.

## Left to the builder

Use CSS for the bounded launch transition and visual states, plus the smallest React/browser-API hooks needed for first-visit gating and pointer response. Reuse existing `IntersectionObserver` patterns. Keep pointer motion near-imperceptible and choose final amplitude, easing, and exit timing from the existing motion language and animation skill guidance. Do not animate all content together.
