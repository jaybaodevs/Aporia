# Global Cinematic Scroll Reveal

**Date:** 2 December 2026

## Delivered

- Added a shared native `IntersectionObserver` reveal manager for public page sections, directory cards, profile sections, and footer groups.
- Added one-time opacity and translate reveals with a capped stagger for grouped cards. Newly rendered directory records enroll without replaying cards already seen.
- Kept first-viewport content visible. Hash destinations and focused content reveal immediately; reduced-motion, no-JavaScript, missing-observer, and observer-initialization fallback states remain visible.
- Preserved the quote spotlight's existing artwork motion by leaving the quote section outside the shared reveal system.
- Kept the private administration route outside the public layout and reveal manager.

## Verification actually run

- `npm run build` with `APORIA_CONTENT_SOURCE=static`: passed (typecheck and production build). Rollup printed the existing circular-dependency warning in `@supabase/auth-js` WebAuthn modules.
- `npm run test:unit`: 102 passed, 0 failed.
- Focused Playwright run for the quote layout check and `scroll-reveal.spec.ts`: 8 passed. Covers one-time reveal, hero/footer states, direct and deep hash navigation, browser Back, keyboard focus, reduced motion, no JavaScript, missing `IntersectionObserver`, filtering, and pagination.
- Broader public-page Playwright run: 146 tests; 138 passed and 8 failed. Failures were in footer/global-search interactions, two existing homepage spotlight checks, quote geometry, and a Library keyboard-navigation check. The quote geometry failure was fixed by excluding the quote section from shared reveal motion and then passed in the focused rerun. The remaining failures could not be confirmed as pre-existing; they remain follow-up verification issues.
- Targeted rerun of selected broader checks after the fix: the existing portrait tilt check passed; five checks still failed (footer search/counts, homepage search actions, cursor spotlight activation, and Library keyboard activation).
- Captured and visually inspected local screenshots at `test-results/scroll-reveal-home.png` and `test-results/scroll-reveal-footer.png`. Hero content stays visible; scrolled footer content is revealed and readable.
- `git diff --check`: passed (Git reported only its usual LF-to-CRLF notices for edited files).

## Limitations

The full public-page suite is not entirely green. The reveal-specific coverage is green, but the listed footer/search, spotlight, and Library keyboard interactions need separate investigation before claiming the entire public site regression-free. No dependency was added, and no commit or push was made.
