# Phase 3 — Editorial and Accessibility Refinement

Date: 27 November 2026
Status: Proposed; awaiting owner approval before implementation

## Goal

Correct the two verified reading-page issues found during the Phase 3 baseline review, then record focused browser verification for the approved static-library specification. Preserve the Classical Immersive Editorial direction and the existing routes, content, palette, typography, and dependency set.

## Baseline evidence

Reviewed generated reading routes in Microsoft Edge at 320, 390, 768, and 1440 CSS-pixel widths, including light and dark color schemes and reduced-motion preference.

- No horizontal document overflow at those widths.
- Detail-page titles, descriptions, language, and viewport metadata are present; heading order and source sections are coherent.
- Main prose uses EB Garamond at 18.88px with a 1.72 line-height and a 642px reading column at desktop widths, matching the approved reading guidance.
- Dark mode switches the canvas and text tokens. Light ink and secondary text tokens measure 15.13:1 and 10.20:1 against the canvas; bronze measures 3.80:1 and is currently used for ornament and separators rather than body text. Automated measurements are spot checks, not a WCAG conformance claim.
- The keyboard skip link becomes visible with a 3px focus outline. Activating it updates the URL to #main-content and scrolls, but focus remains on BODY; the next Tab returns to Home. The main landmark has no tabindex.
- At 320px and 390px, related-entry cards keep their heading and category in implicit grid column 2 while summaries occupy column 1. This makes the continuation list narrow and visually fragmented. At 320px, some card summaries occupy only about 92px.
- No browser page errors were observed. The installed Impeccable detector returned an empty result for the reviewed interface sources.
- The Playwright CLI could not create its default profile directory: EPERM while making C:\Users\johnp\AppData\Local\ms-playwright. This is a Codex sandbox filesystem restriction. The installed Playwright API successfully launched the existing Microsoft Edge installation when its temporary directory was directed into the writable workspace.

## Scope

### Included

- Make the related-entry card content use one full-width column at phone widths.
- Make skip-link activation move keyboard focus to the main landmark.
- Add focused Playwright regression coverage for both behaviors.
- Recheck rendered reading pages, keyboard use, color-scheme and reduced-motion behavior, metadata, browser errors, and overflow at phone, tablet, and desktop sizes.
- Record Phase 3 results in the existing implementation and test documentation after successful verification.

### Excluded

No content expansion or editorial rewrites; no route, search, or navigation redesign; no changes to approved visual direction or tokens; no backend, Laravel, Inertia, PHP, MySQL, CMS, authentication, deployment, new package, component library, or animation framework.

## Implementation plan

1. Add a Playwright regression test for related-entry card alignment in tests/e2e/library.spec.ts. Exercise a representative detail route at 320px and 390px. Assert that the heading, category label, and summary begin at the same inline position and that the heading/category do not create an implicit second grid column.
2. Run only this test and confirm it fails because the current rendered title/category positions do not align with the summary.
3. Apply the smallest CSS correction in resources/css/home.css: explicitly place the related card heading and category in the first grid column at the phone breakpoint, preserving the existing content order and desktop two-column editorial list.
4. Rerun the focused regression test and confirm it passes at both phone widths.
5. Add a keyboard regression test in tests/e2e/library.spec.ts. Tab to the skip link, verify it is visible and focused, activate it, and assert that the URL targets #main-content and the main landmark owns focus.
6. Run the keyboard test and confirm the expected failure: the current main landmark cannot receive focus.
7. Apply the minimal semantic correction in resources/js/components/site-layout.tsx by making the main landmark programmatically focusable with tabindex=-1. Do not add custom JavaScript focus handling.
8. Run the keyboard regression test and confirm it passes, then run the full Playwright suite, typecheck, and production build.
9. Review actual Edge rendering at 320, 390, 768, and 1440 widths for the Nietzsche, Ren, and Analects pages. Recheck light/dark colors, reduced motion, keyboard skip behavior, page metadata, links, console/page errors, and document width. Capture and inspect screenshots for the changed phone layout.
10. Update docs/TEST_PLAN.md and docs/IMPLEMENTATION_PLAN.md only after verification; mark this phase complete only when all agreed checks pass.

## Acceptance criteria

- Related-entry headings, labels, and summaries align in one readable column at 320px and 390px.
- The skip link remains visible and clearly focused when tabbed to, then activation places focus on main-content. Subsequent keyboard navigation proceeds from the main content instead of restarting at Home.
- No horizontal overflow appears at the reviewed widths; existing desktop editorial composition remains intact.
- Light and dark schemes, reduced-motion preference, route metadata, and browser console/page errors are checked and recorded.
- Focused tests fail for the identified reasons before implementation and pass after the minimal corrections.
- Full Playwright suite, typecheck, and build pass. Automated results are reported as checks, not as blanket WCAG certification.

## Verification commands

- npm.cmd run test:e2e -- --workers=1 --reporter=list --grep "related-entry card content|skip link"
- npm.cmd run test:e2e -- --workers=1 --reporter=list
- npm.cmd run typecheck
- npm.cmd run build

These commands are to be run only after implementation is approved and the active project folder is writable. No dependencies need to be installed.
