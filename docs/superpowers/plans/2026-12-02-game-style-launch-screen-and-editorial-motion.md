# Game-Style Launch Screen and Editorial Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` if the owner chooses native execution, or `superpowers:subagent-driven-development` if the owner chooses subagent-driven execution. Do not start implementation until the owner selects an execution approach.

**Goal:** Add a once-per-fresh-tab, game-style Aporia launch screen and restrained homepage spotlight, portrait tilt, and one-time artwork reveal without interrupting later reading.

**Architecture:** Keep the site statically rendered and make the launch treatment a small enhancement around the existing HTML shell. A bootstrap flag gates it before hydration, and a focused browser module handles readiness, timing, and fail-open behavior. Add pointer and reveal behavior only to the existing homepage artwork and quote portrait; keep all long-form reading surfaces unchanged.

**Tech Stack:** React 19, TypeScript 7, CSS, Node 24, Rollup 3, Playwright. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-02-editorial-motion-design.md`

## Global Constraints

- Aporia remains a static, read-only public philosophy library; preserve server-rendered HTML and normal links.
- Keep all prose available without JavaScript and keep the private `/admin/` route out of the launch-screen behavior.
- Use the existing React, TypeScript, CSS, Node, Rollup, and Playwright setup. Add no dependency.
- Use Aporia’s approved palette and design direction. Preserve content, search, navigation, and publishing behavior.
- Respect `prefers-reduced-motion`, keyboard navigation, touch input, contrast, and responsive layouts.
- The launch screen shows once per fresh browser tab, has an 800 ms minimum on fast loads and a 2.5 s maximum, and does not wait for lazy or below-the-fold images.

## Review Focus

- **Unavailable session storage:** fail open and leave content visible; pin in launch-screen E2E tests.
- **Fresh tab versus same-tab navigation/reload:** show once, then skip; pin with a persistent Playwright page context.
- **Slow or failed first visible image:** dismiss by the 2.5 s cap and never wait on lazy images; pin with routed image responses.
- **Private admin route:** no launch screen or altered admin behavior; pin on `/admin/`.
- **Reduced motion, touch, and JavaScript disabled:** render final artwork without pointer movement; keep the static page readable; pin in E2E tests.

---

## File Map

- Modify `index.html`: hidden-by-default launch markup, early public-route/session gate, and accessible status.
- Modify `scripts/build.mjs`: set the launch-enabled marker for generated public routes and disable it for `/admin/`.
- Create `src/launch-screen.ts`: start/dismiss the launch treatment, coordinate readiness and timing, and fail open.
- Modify `src/main.tsx`: initialize the launch behavior before React hydration.
- Modify `resources/css/home.css`: launch screen visual states, responsive behavior, reduced-motion rules, spotlight, tilt, and artwork reveal.
- Modify `resources/js/pages/home.tsx`: attach the pointer spotlight only to the Friedrich artwork.
- Modify `resources/js/components/quote-spotlight.tsx`: attach portrait tilt and one-time artwork reveal while preserving quote rotation.
- Create `tests/e2e/launch-screen.spec.ts`: cover session gating, readiness, timing, admin exclusion, storage failure, reduced motion, and no-JavaScript fallback.
- Create `tests/e2e/homepage-motion.spec.ts`: cover pointer bounds, artwork-only effects, one-time reveal, layout stability, and touch/reduced-motion behavior.
- Create `docs/updates/2026-12-02-game-style-launch-screen-and-editorial-motion.md`: record implementation and actual verification results after the work is built.

### Task 1: Public Launch Screen

**Files:**
- Modify: `index.html`
- Modify: `scripts/build.mjs`
- Create: `src/launch-screen.ts`
- Modify: `src/main.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/launch-screen.spec.ts`

**Interfaces:**
- `startLaunchScreen(): void` in `src/launch-screen.ts`; called from `src/main.tsx` before `hydrateRoot`.
- The shared HTML template exposes `data-launch-enabled="true|false"`; `scripts/build.mjs` sets it to `false` for `/admin/` and `true` for public routes.
- The shell exposes `html[data-launch-active]`, `#site-launch-screen`, and `#app`. The early gate turns on the screen only for a fresh public tab; the launcher removes the active marker and `inert` from `#app` when dismissed.
- Use the storage key `aporia:launch-screen-seen`. A storage exception skips the launch screen.
- The visible status is “Opening the library.” The progress treatment is indeterminate, never a fabricated percentage.
- Timing constants are `800` ms minimum and `2500` ms maximum. Readiness is document parsing plus the first image intersecting the viewport, if present, decoding or failing. Do not wait for lazy, below-the-fold, or remote images outside the viewport.

- [x] **Step 1: Write failing launch-screen E2E tests**

Add these cases to `tests/e2e/launch-screen.spec.ts`:

1. A fresh public tab shows the full-screen launch screen with an accessible “Opening the library” status; the screen stays at least 800 ms on a fast page and then reveals the page.
2. A fresh tab opened directly at a public deep link shows the launch screen; following an internal link and reloading in the same tab skips it.
3. `/admin/` never shows the launch screen.
4. A blocked `sessionStorage` and JavaScript-disabled page both fail open with readable page content.
5. A slow or failed first visible image cannot keep the launch screen past 2500 ms; a lazy image does not gate dismissal.
6. Reduced motion uses a static launch treatment and skips the 800 ms minimum once the page is ready; keyboard focus reaches the page’s normal first focus target after dismissal.

- [x] **Step 2: Run launch-screen tests to confirm they fail**

Run: `node_modules/.bin/playwright.cmd test tests/e2e/launch-screen.spec.ts --workers=1`
Expected: failures because the launch markup, route marker, and timing behavior do not exist yet.

- [x] **Step 3: Implement the shared shell gate and launch lifecycle**

Place the hidden-by-default screen outside `#app` in the shared template so the page can be inert while the status remains available. Set the route marker from the generated page path, and keep `/admin/` disabled. The early bootstrap must reveal nothing when storage is unavailable. In `startLaunchScreen`, begin the readiness and min/max timers, then remove the launch state and restore `#app` as soon as both readiness and the minimum are satisfied, or at the maximum timeout. Under reduced motion, omit the minimum hold when the document is already ready.

- [x] **Step 4: Run launch-screen tests to confirm they pass**

Run: `node_modules/.bin/playwright.cmd test tests/e2e/launch-screen.spec.ts --workers=1`
Expected: all launch-screen tests pass, including public deep links and the admin exclusion.

- [x] **Step 5: Commit the launch-screen slice**

```bash
git add index.html scripts/build.mjs src/launch-screen.ts src/main.tsx resources/css/home.css tests/e2e/launch-screen.spec.ts
git commit -m "feat: add Aporia launch screen"
```

### Task 2: Homepage Spotlight, Portrait Tilt, and Reveal

**Files:**
- Modify: `resources/js/pages/home.tsx`
- Modify: `resources/js/components/quote-spotlight.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/homepage-motion.spec.ts`

**Interfaces:**
- Pointer tracking is attached to `.hero__artwork` and `.quote-spotlight__portrait-frame` only. It writes CSS variables on those same elements; it does not use React state for per-frame pointer values.
- Spotlight variables: `--spotlight-x` and `--spotlight-y`, scoped to the hero artwork.
- Tilt variables: `--portrait-tilt-x` and `--portrait-tilt-y`, capped at `1.5deg` in either axis and reset on pointer leave.
- The portrait reveal uses `data-artwork-visible` on the portrait figure; it is set once on first intersection. Text nodes do not receive reveal styles.

- [x] **Step 1: Write failing homepage-motion E2E tests**

Add these cases to `tests/e2e/homepage-motion.spec.ts`:

1. Pointer movement changes the spotlight only on the Friedrich image region; the page geometry does not change.
2. Fine-pointer movement tilts only the quote portrait by no more than `1.5deg`; pointer leave returns it to rest without shifting neighbors.
3. The quote portrait reveals once when it intersects; the quote and context remain visible and do not transform.
4. Coarse pointer and reduced-motion contexts leave spotlight and tilt inactive and show the portrait in its final visible state.
5. Widths `1440`, `1024`, `768`, and `390` have no horizontal overflow; JavaScript-disabled pages do not hide the portrait or text.

- [x] **Step 2: Run homepage-motion tests to confirm they fail**

Run: `node_modules/.bin/playwright.cmd test tests/e2e/homepage-motion.spec.ts --workers=1`
Expected: failures because the pointer and reveal states do not exist yet.

- [x] **Step 3: Implement the bounded homepage effects**

Add the spotlight to the existing hero artwork and the tilt/reveal to the existing quote portrait. Use the approved antique-gold color at low opacity, a small perspective depth, and a single `IntersectionObserver` reveal. Gate pointer effects to `(hover: hover) and (pointer: fine)`. Keep content visible before JavaScript attaches; under reduced motion, disable tracking and show the completed reveal state.

- [x] **Step 4: Run homepage-motion tests to confirm they pass**

Run: `node_modules/.bin/playwright.cmd test tests/e2e/homepage-motion.spec.ts --workers=1`
Expected: all homepage-motion tests pass, including reduced-motion and mobile cases.

- [x] **Step 5: Commit the homepage-motion slice**

```bash
git add resources/js/pages/home.tsx resources/js/components/quote-spotlight.tsx resources/css/home.css tests/e2e/homepage-motion.spec.ts
git commit -m "feat: add restrained homepage motion"
```

### Task 3: Integrated Verification and Motion Evidence

**Files:**
- Modify: `docs/updates/2026-12-02-game-style-launch-screen-and-editorial-motion.md`
- Evidence: `.impeccable/review/motion/normal/` and `.impeccable/review/motion/reduced/`

**Interfaces:** consumes the completed launch and homepage-motion behavior from Tasks 1 and 2; no new runtime API.

- [x] **Step 1: Run typecheck, unit tests, and static build**

Run: `npm.cmd run typecheck`
Expected: pass.

Run: `npm.cmd run test:unit`
Expected: all unit tests pass.

Run: `$env:APORIA_CONTENT_SOURCE='static'; npm.cmd run build`
Expected: pass; built public pages contain the launch screen, while `/admin/` remains unchanged.

- [x] **Step 2: Run relevant public-page E2E checks**

Run: `node_modules/.bin/playwright.cmd test tests/e2e/launch-screen.spec.ts tests/e2e/homepage-motion.spec.ts tests/e2e/adaptive-navigation.spec.ts tests/e2e/homepage.spec.ts --workers=1` on port 4209
Expected: all launch, motion, navigation, homepage, responsive, and reduced-motion checks pass.

- [x] **Step 3: Review browser motion evidence**

Capture the launch exit and homepage spotlight in normal and reduced-motion modes with Impeccable `motion-capture`; inspect reports and filmstrips. Capture launch entry, navigation continuity, portrait reveal/tilt, and delayed quote-artwork switching in matching normal/reduced browser screenshots where the CLI cannot drive the exact interaction. A fresh visual review returned `ship`; reduced-motion output has no spatial movement, quote text remains still, and the delayed-artwork capture stays properly paired.

- [x] **Step 4: Record actual results and check the patch**

Update the motion implementation note with the actual commands/results, screenshots, and any limitations. Run `git diff --check`; expected: no whitespace errors.

- [x] **Step 5: Commit verification evidence and notes**

```bash
git add docs/updates/2026-12-02-game-style-launch-screen-and-editorial-motion.md .impeccable/review/motion
git commit -m "docs: record Aporia motion verification"
```

### Final Code Review Follow-up

- [x] A blocked application bundle fails open; the static shell restores access before the launch time cap.
- [x] Failed artwork keeps the current quote and portrait paired.
- [x] A request-generation guard prevents delayed earlier artwork from replacing the current minute's quote.
- [x] Coarse-pointer devices begin with the portrait visible.
- [x] Rebuilt and re-ran typecheck, all 102 unit tests, and all 43 relevant Playwright checks after the fixes.
- [ ] Deferred minor visual note: in light mode the launch background follows the site canvas color, and the decorative progress segment exits before visibly completing.

### Site-wide Spotlight Follow-up

- [x] Move cursor tracking from the homepage artwork to the shared public layout and render a single viewport spotlight layer.
- [x] Keep the effect frame-coalesced, fine-pointer only, reduced-motion aware, and outside the private admin page.
- [x] Update the existing browser check to exercise the spotlight on `/about/` without changing page geometry.
- [x] Run the static production build and TypeScript check successfully. Playwright was not rerun for this follow-up.
