# Aporia launch screen and editorial motion

**Date:** 2 December 2026
**Scope:** Public site shell and homepage artwork only

## What changed

- Added a full-screen Aporia launch screen on the first public visit in a browser tab. It holds for at least 800 ms on a fast normal-motion load, waits for the first visible informative image, and fails open by 2.5 seconds. Same-tab navigation, reload, and Back skip the launch; `/admin/` is excluded.
- Added a restrained antique-gold cursor spotlight across public pages on fine-pointer devices; the private admin page remains excluded.
- Added a bounded, maximum 1.5-degree tilt and one-time viewport reveal to the featured quote portrait. The quotation, attribution, context, and surrounding page layout remain still.
- When the minute-based featured quote changes, the next portrait is decoded before the quote, attribution, and image are switched together. Failed portraits leave the current quote and artwork paired, and request generations prevent delayed older quotes from overwriting a newer minute.
- Coarse-pointer devices display the portrait immediately instead of waiting for a scroll reveal.
- If the application bundle is blocked after the launch gate activates, a static-shell fallback restores the page within the launch time cap.
- Reduced-motion mode removes spotlight and tilt movement, shows the portrait immediately, and omits the minimum launch hold when ready. The progress rule stops animating as soon as the launch is inactive.
- Added no dependencies and changed no content, search, publishing, or data behavior.

## Verification

| Check | Result |
| --- | --- |
| `npm.cmd run typecheck` | Passed |
| `npm.cmd run test:unit` | 102 passed, 0 failed |
| `$env:APORIA_CONTENT_SOURCE='static'; npm.cmd run build` | Passed; Rollup reported the existing `@supabase/auth-js` WebAuthn circular dependency |
| Playwright launch, motion, adaptive navigation, and homepage suite on port 4209 | 43 passed, 0 failed |
| Focused skip-link keyboard test after the launch screen hides | Passed |
| Delayed and failed quote artwork, minute-boundary race, touch artwork visibility, and blocked-bundle fallback | Passed |
| `git diff --check` | Passed |

The first integrated browser attempt found that the existing keyboard test pressed Tab while the fresh-visit launch screen still made the page inert. The test now waits for the launch screen to dismiss before asserting that the skip link is the first keyboard stop. Further review found that image failures could still replace the quote while leaving a broken portrait, an older request could complete after the minute changed, and coarse-pointer devices began with hidden artwork. Regression tests now cover each case. A blocked application bundle also now fails open so the early shell gate cannot trap the static page.

## Motion evidence

Browser captures and reports are in `.impeccable/review/motion/normal/` and `.impeccable/review/motion/reduced/`:

- `launch/` contains the launch exit trace; `manual/` contains fresh launch and settled-page screenshots.
- `spotlight-only/` contains matched normal/reduced traces and filmstrips. The normal trace records a single 180 ms opacity transition; the reduced trace records no animation.
- `portrait-sequence/` contains matched before-intersection, early reveal, settled reveal, and pointer-tilt screenshots using the same Socrates quote and credit in both modes.
- `quote-image-switch/` captures the delayed Aristotle portrait request before and after it decodes; the first screenshot keeps the Socrates quote, portrait, and credit together.
- `navigation-continuity/observations.json` records the launch gate active on the fresh visit and inactive on same-tab navigation, reload, and Back in both motion modes, alongside corresponding screenshots.

The capture reports contain nine sampled frames and no detector findings for the launch and spotlight traces. The portrait transition and tilt were checked in Playwright and captured as browser screenshots; the motion-capture CLI did not yield a useful portrait interaction trace because its centered hover produces no tilt and its scroll capture starts after the reveal. A fresh visual review returned `ship` after the evidence showed same-tab continuity, the matched portrait states, and the delayed-image pairing. No physical touch device was used; coarse-pointer behavior is covered by browser emulation.

The final code review's functional findings were covered by the added regression checks. Its remaining minor note is deferred: the launch background follows the selected site color scheme rather than staying charcoal in light mode, and the decorative progress segment exits before visibly completing. The visual motion review status remains `ship` for the captured states.

## Site-wide spotlight follow-up

The cursor spotlight now follows the pointer across the shared public layout, rather than appearing only on the homepage image. It remains frame-coalesced, pointer-only, reduced-motion aware, and excluded from the standalone private admin page. `npm.cmd run build` passed after this update; Playwright was not rerun for this follow-up.

## Local commits

- `64e2e16` — `feat: add Aporia launch screen`
- `36a820e` — `feat: add restrained homepage motion`

The verification note and evidence are committed separately. The final regression fixes and updated results remain local and have not been pushed to GitHub.
