# Per-entry Imagery Implementation Plan

> Inline implementation in the user's active project folder, following the approved static-library architecture.

**Goal:** Give every philosopher entry a Wikimedia CDN-served, source-credited historical depiction and every idea entry an original local conceptual illustration, visible in collection lists and entry pages.

**Architecture:** Keep imagery typed and slug-mapped. Philosopher portraits use verified Wikimedia thumbnail CDN URLs; concept illustrations stay local. The artwork manifest binds each entry to its image URL or path, alt text, and credit.

**Tech Stack:** React 19, TypeScript 7, CSS, static SVG artwork, Wikimedia Commons files, Playwright. No new runtime dependency.

**Spec:** `docs/STATIC_LIBRARY_SPEC.md`; visual and rights constraints in `docs/DESIGN.md` and `docs/CONTENT_GUIDELINES.md`.

## Global constraints

- Keep the approved Classical Immersive Editorial palette, typography, and restrained list layout.
- Use 35 verified Commons portraits/busts and 30 original, subject-specific SVG concept illustrations.
- Serve philosopher portraits through the Wikimedia image CDN and bundle original idea illustrations under public/images/ideas; portrait availability depends on the external CDN.
- Keep attribution, source, license, and descriptive alt text with every philosopher portrait; label concept art as original Aporia artwork.
- Preserve no-JavaScript reading, current routes, search, and all work entries.

## Review focus

- Missing, mismatched, or inaccessible artwork file for any catalog entry.
- Incomplete or incorrect author/source/license credit for reused portraits.
- Portraits or concept art cropped beyond recognition or made too small to be useful.
- Narrow-screen overflow, broken reading order, or inaccessible image descriptions.
- Added image weight slowing the static collection pages.

## Files and responsibilities

- tests/e2e/library.spec.ts: collection-wide image URL, alt, credit, load, and detail-page checks.
- resources/js/content/library.ts, resources/js/content/factories.ts, resources/js/content/artwork.ts, and resources/js/content/portrait-cdn-sources.ts: typed artwork metadata and slug mapping.
- New `resources/js/components/entry-artwork.tsx`: shared image and credit figure.
- `resources/js/components/entry-list.tsx` and `resources/js/pages/entry.tsx`: render artwork in lists and detail headers.
- `resources/css/home.css`: responsive editorial composition using existing tokens.
- public/images/ideas/ and public/images/ATTRIBUTION.md: local concept art and provenance for CDN portraits.
- This plan records the sequence and acceptance checks.

## Tasks

### 1. Prove the missing behavior

Add Playwright checks asserting every philosopher and idea directory item has an image with nonempty alt text and a visible, appropriate credit. Verify philosopher CDN URLs and local idea artwork, load representative images, and check both detail page types.

### 2. Prepare the artwork and provenance

Find and verify one suitable freely licensed historical likeness for each philosopher, preserving the Commons file page, photographer/artist, and license. Reuse the already credited Socrates portrait. Create one distinct, local SVG visual metaphor for each of the 30 ideas. Record every source and license in the manifest and attribution file.

### 3. Add the typed render path

Add required artwork only to philosopher and idea entry types. Resolve it from the slug mapping, render one shared figure in collection entries and detail headers, and keep work records without artwork. Use native image dimensions, lazy loading for offscreen list images, and visible credit links for sourced portraits.

### 4. Refine and verify the presentation

Style portrait and concept art as a narrow image plate beside existing list copy, then stack cleanly on phones. Keep the detail page image near its heading and metadata. Check desktop and phone screenshots, keyboard/accessibility semantics, image loading, no-JavaScript reading, typecheck, build, and the full Playwright suite.

## Completion criteria

- All 35 philosopher entries and all 30 idea entries have a distinct image that loads from Commons CDN or generated static files.
- Every reused image has a visible linked source and license credit; every original concept illustration has descriptive alt text and is identified as Aporia artwork.
- Collection and detail pages retain the approved reading-room design and fit phone widths without horizontal overflow.
- Typecheck, production build, and all browser checks pass.
