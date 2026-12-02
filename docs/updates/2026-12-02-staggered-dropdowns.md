# Global staggered dropdown reveal

**Date:** 2 December 2026

## Delivered

- Added a shared enter and exit animation to the public `DirectorySelect` menus used by philosopher, idea, and work directories.
- Replaced the search page's native content-type selector with the same accessible custom dropdown, preserving its filtering behavior.
- Kept the selected option focused and visible immediately. Closing menus become inert and hidden from assistive technology while their 150 ms exit finishes.
- Added viewport-aware placement: menus open above or below their trigger according to available space and cap their height to the visible viewport.
- Left the mobile navigation and article contents disclosures unchanged; they are separate navigation patterns rather than option menus.

## Motion

- Panel: 220 ms fade and 7 px upward offset into its resting position.
- Options: 240 ms fade and 6 px upward offset, staggered by 40 ms and capped at 160 ms.
- Close: 150 ms panel fade and reverse offset, with no option stagger.
- Chevron and active antique-gold border: 220 ms.
- Uses the existing `--ease-reveal` easing token. Reduced-motion settings remove transitions and stagger animations.
- Menu gap is 6 px; maximum menu height is 19 rem before viewport constraints.

## Verification

- `npm.cmd run build` with `APORIA_CONTENT_SOURCE=static`: passed, including typecheck. Rollup reported the existing Supabase WebAuthn circular-dependency warning.
- `npm.cmd run test:unit`: 102 passed, 0 failed.
- Targeted Playwright browser run: 6 passed, 0 failed. Covered all public directory menus at 1440 px, 768 px, and 390 px widths, search content filtering, keyboard selection, Escape and outside dismissal, mobile touch selection, rapid reopen, reduced motion, stagger caps, viewport bounds, and no toolbar layout shift.
- Captured and visually reviewed open-menu screenshots at desktop, tablet, and phone widths: `test-results/dropdown-open-1440.png`, `test-results/dropdown-open-768.png`, and `test-results/dropdown-open-390.png`.
- `git diff --check`: passed. No remaining verification limitation identified for this change.
