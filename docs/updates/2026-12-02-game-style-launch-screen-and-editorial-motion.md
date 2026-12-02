# Aporia launch screen and editorial motion

**Date:** 2 December 2026  
**Scope:** Public site shell and homepage artwork only

## What changed

- Added a full-screen Aporia launch screen on the first public visit in a browser tab. It holds for at least 800 ms on a fast normal-motion load, waits for the first visible informative image, and fails open by 2.5 seconds. Same-tab navigation, reload, and Back skip the launch; `/admin/` is excluded.
- Added a restrained antique-gold spotlight to the Friedrich homepage artwork on fine-pointer devices.
- Added a bounded, maximum 1.5-degree tilt and one-time viewport reveal to the featured quote portrait. The quotation, attribution, context, and surrounding page layout remain still.
- When the minute-based featured quote changes, the next portrait is decoded before the quote, attribution, and image are switched together. This prevents an old portrait from appearing beside a new quotation on a slow image request.
- Reduced-motion mode removes spotlight and tilt movement, shows the portrait immediately, and omits the minimum launch hold when ready. The progress rule stops animating as soon as the launch is inactive.
- Added no dependencies and changed no content, search, publishing, or data behavior.

## Verification

| Check | Result |
| --- | --- |
| `npm.cmd run typecheck` | Passed |
| `npm.cmd run test:unit` | 102 passed, 0 failed |
| `$env:APORIA_CONTENT_SOURCE='static'; npm.cmd run build` | Passed; Rollup reported the existing `@supabase/auth-js` WebAuthn circular dependency |
| Playwright launch, motion, adaptive navigation, and homepage suite on port 4194 | 40 passed, 0 failed |
| Focused skip-link keyboard test after the launch screen hides | Passed |
| Delayed Aristotle portrait regression | Passed; Socrates content stayed paired until Aristotle’s image decoded |
| `git diff --check` | Passed |

The first integrated browser attempt found that the existing keyboard test pressed Tab while the fresh-visit launch screen still made the page inert. The test now waits for the launch screen to dismiss before asserting that the skip link is the first keyboard stop. A delayed-image capture also exposed a temporary mismatch when the featured quote changed before its portrait loaded. The component now prepares the next image before changing the quote, attribution, and portrait together; a regression test held the Aristotle image request to verify the old quote remained paired until decode completed.

## Motion evidence

Browser captures and reports are in `.impeccable/review/motion/normal/` and `.impeccable/review/motion/reduced/`:

- `launch/` contains the launch exit trace; `manual/` contains fresh launch and settled-page screenshots.
- `spotlight-only/` contains matched normal/reduced traces and filmstrips. The normal trace records a single 180 ms opacity transition; the reduced trace records no animation.
- `portrait-sequence/` contains matched before-intersection, early reveal, settled reveal, and pointer-tilt screenshots using the same Socrates quote and credit in both modes.
- `quote-image-switch/` captures the delayed Aristotle portrait request before and after it decodes; the first screenshot keeps the Socrates quote, portrait, and credit together.
- `navigation-continuity/observations.json` records the launch gate active on the fresh visit and inactive on same-tab navigation, reload, and Back in both motion modes, alongside corresponding screenshots.

The capture reports contain nine sampled frames and no detector findings for the launch and spotlight traces. The portrait transition and tilt were checked in Playwright and captured as browser screenshots; the motion-capture CLI did not yield a useful portrait interaction trace because its centered hover produces no tilt and its scroll capture starts after the reveal. A fresh visual review returned `ship` after the evidence showed same-tab continuity, the matched portrait states, and the delayed-image pairing. No physical touch device was used; coarse-pointer behavior is covered by browser emulation.

## Local commits

- `64e2e16` — `feat: add Aporia launch screen`
- `36a820e` — `feat: add restrained homepage motion`

The verification note and evidence are committed separately. Nothing has been pushed to GitHub.
