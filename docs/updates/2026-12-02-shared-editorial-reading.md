# Shared Editorial Reading Experience

**Date:** 2 December 2026

## Delivered

- Refined the shared reading frame used by philosopher, idea, and work profiles. At desktop widths it has a 240px contents rail, a 752px prose column, a 64px gap, and a centered 1200px frame. Narrower widths adapt the rail and move contents above the article when a two-column layout no longer fits.
- Added a shared numbered section heading. Numbering follows each page's actual outline, including existing optional sections. Existing editorial labels are used only where present.
- Reworked the contents rail to show the article title and progress, numbered primary sections, collapsible subsections, source and related-reading links, and a return-to-introduction action. Mobile keeps its expandable contents and visible progress; the contents links remain available without JavaScript.
- Corrected reading progress to run from the prose beginning through the point its final line meets the viewport bottom. It updates on scroll, resize, history, restored-page, hash, and prose-resize events; it excludes the hero, related sections, and footer.
- Reused typed, existing article structures for timelines, idea distinctions and debates, work structure and Reader's Companion material. No content records, citations, work metrics, or word-count logic were changed.
- Removed the old page-load `profile-reveal` animation from article sections and artwork. Eligible sections now use the shared one-time scroll reveal without nested entrance animation.

## Visual captures

Before/after images use the same 1440×960 desktop and 390×844 phone viewports for Kant, Nihilism, and Thus Spoke Zarathustra. The before images were captured from the saved pre-refinement local review build; its outer site header predates the current branding, so the comparison is intended for reading-column and article presentation.

- [Kant before](assets/shared-editorial-reading/before-kant-desktop.png) · [Kant after](assets/shared-editorial-reading/after-kant-desktop.png)
- [Nihilism before](assets/shared-editorial-reading/before-nihilism-desktop.png) · [Nihilism after](assets/shared-editorial-reading/after-nihilism-desktop.png)
- [Thus Spoke Zarathustra before](assets/shared-editorial-reading/before-zarathustra-desktop.png) · [Thus Spoke Zarathustra after](assets/shared-editorial-reading/after-zarathustra-desktop.png)
- Mobile captures for all three pages are stored alongside these desktop images.

## Verification actually run

- New editorial Playwright checks: 7 passed. They cover the three page types, reading-column measurements, title/numbering/introduction navigation, progress endpoints, keyboard collapse and active subsection visibility, mobile contents, no-JavaScript reading, and overflow at 1440, 1024, 820, 768, 390, and 320px.
- Related profile, citation, and scroll-reveal Playwright suites: 18 passed. These include all 30 authored expanded philosopher profiles, all current Idea routes, work profile behavior, citations, reduced motion, no JavaScript, and direct/deep anchor behavior.
- `npm run test:unit`: 102 passed, 0 failed.
- `npm run audit:library:expansion`: 30 of 30 works complete; 157,601 substantive words. Thus Spoke Zarathustra remains at 5,144 substantive words.
- `npm run build` with `APORIA_CONTENT_SOURCE=static`: passed typecheck and production build. Rollup printed the existing circular-dependency warning in `@supabase/auth-js` WebAuthn modules.
- Generated static detail routes: 35 philosophers + 30 ideas + 30 works = 95.
- No files under `resources/content` or `resources/js/content` changed. `git diff --check` passed, with only Git's LF-to-CRLF working-copy notices.

## Remaining limitations

The before screenshots use the saved pre-refinement build noted above, so the header chrome differs from the current site. No content changes, dependency additions, commits, or pushes were made.
