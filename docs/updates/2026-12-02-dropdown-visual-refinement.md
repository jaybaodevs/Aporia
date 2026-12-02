# Global dropdown visual refinement

**Date:** 2 December 2026

## Delivered

- Restyled the shared public dropdown menus with an espresso surface (`#211D18`), antique-gold border (`#766348`), ivory options (`#EAE3D5`), and square corners.
- Kept the 45.6 px trigger height and toolbar alignment. Open and keyboard-focused triggers use the antique-gold border.
- Set options in the existing editorial serif at 15.2 px with a 42.4 px minimum height and natural wrapping.
- Added a warm hover state and a selected state with gold text, a 2 px left rule, and a reserved checkmark column to prevent selection layout shifts.
- Divided general “All …” options from specific entries. Browse and sort menus get a small uppercase heading; page-size and content-type menus remain unheaded.
- Kept long author lists viewport-aware and internally scrollable with a restrained gold scrollbar.

## Motion

The existing staggered reveal configuration and keyframes remain unchanged: 220 ms panel entrance, 240 ms option reveal, 40 ms stagger capped at 160 ms, 150 ms close, and 220 ms chevron/border transitions. Reduced-motion behavior remains supported.

## Verification

- `APORIA_CONTENT_SOURCE=static npm run build`: passed, including TypeScript checks. Rollup reported the existing Supabase WebAuthn circular-dependency warning.
- `npm run test:unit`: 102 passed, 0 failed.
- Targeted Playwright dropdown suite: 7 passed, 0 failed. Covered the shared controls at 1440 px, 768 px, and 390 px, the long author menu, selection/hover/focus styling, screen bounds, keyboard and touch selection, outside dismissal, Escape, reduced motion, filtering, stagger limits, and layout stability.
- Captures reviewed: `test-results/dropdown-open-1440.png`, `test-results/dropdown-open-768.png`, `test-results/dropdown-open-390.png`, and `test-results/dropdown-author-menu-390.png`.
- The repository-wide E2E wrapper requires local Supabase settings; those settings are not available in this environment. The targeted static-site browser suite completed successfully.
