# Aporia brand identity and navbar logo integration

**Date:** 2 December 2026

## Changes

- Added transparent vector assets in `public/brand/`: primary lockup, horizontal lockup, standalone emblem, and simplified favicon. The emblem is drawn from vector paths for an open book, circular geometry, and guiding star, using the approved gold, ivory, and charcoal palette.
- Replaced the public expanded masthead mark with the primary lockup and use the horizontal lockup for mobile and the fixed compact header. The tagline is omitted from compact states. Existing navigation, search, sticky behavior, and header dimensions remain in place.
- Replaced the footer mark with the emblem and retained its APORIA wordmark and tagline. Updated the browser favicon. The global search overlay has no logo treatment, and the repository has no social-sharing graphic to replace.
- Left the private administration brand unchanged.
- Corrected the primary SVG's internal layout so the full visible lockup is centered in its canvas and the tagline is centered under the APORIA wordmark. The SVG retains its original dimensions, so the expanded header height is unchanged.

## Verification

- `npm.cmd run typecheck` — passed.
- `npm.cmd run test:unit` — passed, 102 tests.
- `APORIA_CONTENT_SOURCE=static npm.cmd run build` — passed.
- `node_modules/.bin/playwright.cmd test tests/e2e/adaptive-navigation.spec.ts tests/e2e/footer.spec.ts --workers=1` — passed, 17 tests.
- `node_modules/.bin/playwright.cmd test tests/e2e/homepage.spec.ts --workers=1` — passed, 18 tests.
- After correcting the logo alignment, `node_modules/.bin/playwright.cmd test tests/e2e/adaptive-navigation.spec.ts tests/e2e/footer.spec.ts tests/e2e/homepage.spec.ts --workers=1` — passed, 36 tests, including a browser geometry check for the complete lockup.
- `git diff --check` — passed.

Browser screenshots are saved in `docs/audits/brand/`: expanded desktop, compact desktop, expanded tablet, expanded mobile, footer brand, and favicon rendering. Navbar screenshots were refreshed after the alignment correction. Browser checks cover the logo link name and keyboard focus, image loading, navigation and search visibility, mobile menu, favicon response, viewport overflow, and document position before and after the compact header appears.

## Reference note

The referenced generated logo image was not present among the available attachments. The emblem and lockups were therefore reconstructed from the written description and palette; an exact visual comparison to the generated reference remains unavailable.
