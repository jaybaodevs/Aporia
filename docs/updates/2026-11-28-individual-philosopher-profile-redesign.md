# Individual Philosopher Profile Redesign

**Date:** 28 November 2026  
**Status:** Implemented locally; no commit, push, or deployment performed.

## What changed

Published philosopher routes now use a dedicated reusable profile renderer. Idea and work detail pages retain their existing detail layout. All philosopher biographies, summaries, lifespan strings, source URLs, artwork records, and their attribution and license data continue to come from the existing typed catalog.

The profile opens with a large framed portrait beside the philosopher’s name, introduction, lifespan, and links to the biography and directory. Portraits preserve their full image within a fixed 4:5 frame; the prominent image loads eagerly, declares dimensions and priority, and keeps the existing labeled fallback and readable creator, file-source, and license credits.

The biography uses a 200–240px contents column beside a maximum 70-character reading column. Contents links are generated from each entry’s actual sections and sources, use stable normalized IDs, track the active section, support hash navigation, and show article-bound reading progress. On phones, the contents become an expandable control. Sticky positioning begins below the compact adaptive navbar. Subtle portrait, introduction, and section entrances use short transform/opacity animations; reduced-motion preferences disable those animations, smooth scrolling, and link transitions.

Sources are presented as a separate reference list with the existing labels and URLs, plus a link to Aporia’s Sources and Methodology section. Up to four works are shown with the existing Library book card; matching uses only existing author or attribution fields. When the Library author filter supports an exact author match, a “View all works” link opens that filter. Concepts are shown only when their existing entry text names the philosopher, and are labeled “Further discovery” rather than represented as an asserted relationship.

## Files changed for this redesign

- `resources/js/components/philosopher-profile.tsx` — profile hero, metadata, article contents, reading progress, sources, and catalog-derived exploration.
- `resources/js/pages/entry.tsx` — routes only philosopher entries through the new renderer.
- `resources/js/components/entry-artwork.tsx` — profile image loading priority and visible source-title attribution.
- `resources/js/components/work-directory.tsx` — exports the existing work card for reuse.
- `resources/js/components/idea-directory.tsx` — exports the existing idea card for reuse.
- `resources/css/home.css` — responsive editorial profile layout and interaction styles.
- `tests/e2e/library.spec.ts` — profile, anchor, fallback, related-content, no-JavaScript, responsiveness, and navbar regression coverage.
- `docs/superpowers/plans/2026-11-28-individual-philosopher-profile-redesign.md` — completed implementation checklist.

Other working-tree changes from the preceding footer task were preserved and left untouched.

## Verification

- `npm.cmd run test:unit` — 31 passed.
- `$env:APORIA_CONTENT_SOURCE = 'static'; npm.cmd run build` — passed, including TypeScript typecheck and static generation.
- `node node_modules/@playwright/test/cli.js test tests/e2e/library.spec.ts tests/e2e/homepage.spec.ts tests/e2e/global-search.spec.ts tests/e2e/adaptive-navigation.spec.ts tests/e2e/footer.spec.ts` — 94 public-site browser tests passed.
- The public browser coverage includes Nietzsche, Socrates, Augustine, Confucius, and Avicenna; direct routes and refresh; JavaScript-disabled reading; long-name and mobile overflow checks; missing-image fallback and frame size; active anchor and reading-progress behavior; the sticky contents/navbar offset; filtered work discovery; and existing search, directory, homepage, navigation, and footer regressions.
- `git diff --check` — no whitespace errors. Git printed only existing line-ending normalization notices.

The static build still prints a circular-dependency warning inside the installed `@supabase/auth-js` WebAuthn modules; the build exits successfully. Playwright also prints Node’s `NO_COLOR`/`FORCE_COLOR` environment warning; no browser page errors were recorded in the profile check.

## Not run / limitations

- Admin E2E was not run. Its setup creates Supabase Auth users and content fixtures; no isolated local Supabase test environment was confirmed for this static presentation task. No Supabase data was mutated.
- No external portrait replacement was generated or introduced. Wikimedia CDN failure was exercised; the labeled portrait fallback, fixed frame, and attribution remain available.
- No production deployment, commit, or push was performed.

## Deployment readiness

The static site build and public regression suites pass locally. This records local implementation verification only; it does not certify a hosted deployment or hosted Supabase environment.
