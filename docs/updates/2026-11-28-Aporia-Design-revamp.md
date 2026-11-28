# Aporia Product Update

**Release commit:** `4091fbc` — `feat: update editorial experience and navigation`  
**Branch:** `main`  
**Repository:** [jaybaodevs/Aporia](https://github.com/jaybaodevs/Aporia)

This update brings together the latest editorial design work, browsing improvements, global search, content administration work, and the Rollup security dependency fix.

## Homepage

- Added a featured quote spotlight with attributed philosopher artwork, source information, and contextual explanation. The displayed quote rotates periodically and transitions with a fade.
- Reworked the spotlight into a stable editorial composition: image dimensions remain consistent between quotes, while quote length no longer shifts the surrounding layout.
- Added a concise About introduction near the footer, featuring the Greek word *aporia*, a short statement of purpose, and a link to the dedicated About page.

## Philosophers, Ideas, and Library

- Redesigned the Philosophers directory with clearer search, historical-period filtering, sorting, and page-size controls, including a custom period dropdown.
- Reworked the Ideas and Library directories to make their collections easier to browse, filter, sort, and paginate.
- Improved directory cards and artwork presentation while retaining source and rights attribution and existing detail routes.

## Global search

- Added a shared search dialog that opens from the public navigation and homepage search actions. The existing `/search/` address remains supported.
- Search covers philosophers, ideas, and works in the published static catalog. Results are ranked and grouped, with category filters, recent searches, keyboard shortcuts, and keyboard selection.
- Added small result artwork thumbnails. They load lazily after a query is entered; the content-free discovery state does not request thumbnails, and a type icon is shown if an image fails.
- Kept the search dialog out of the private administration interface.

## About page

- Expanded the existing About page into an editorial guide to Aporia’s identity, the meaning of its name, its purpose, editorial principles, sourcing and interpretation practices, and the current scope of the collection.
- Reused the existing credited public-domain Augustine portrait by Antonio Rodríguez. The discussion of *aporia* links to the Stanford Encyclopedia of Philosophy.

## Adaptive navigation

- Preserved the original two-tier header at the top of public pages.
- Added a compact navigation bar after the original header leaves the viewport. It stays visible on the homepage and collection directories; on individual reading pages, it hides while scrolling down and returns while scrolling up.
- Added a mobile menu with the primary destinations and retained access to the shared search dialog.
- The navigation uses page metadata from the site route resolver for its page-specific behavior and active-page indication.

## Content administration and publishing

- Included the existing private content administration work: authenticated owner access, draft editing and preview, content validation, artwork and attribution fields, and guarded publish/import workflows.
- Publishing separates draft work from the public catalog and uses the project’s reviewed Supabase content flow. The public site remains a static, read-only library; this update does not add a public CMS or visitor accounts.

## Security maintenance

- Updated the pinned Rollup version from `3.29.5` to `3.30.0` to address the confirmed GHSA-mw96-cpmx-2vgc / CVE-2026-27606 advisory.
- The remediation report records compatibility review and the verification performed at the time. It also identifies the admin test limitation when Docker and local Supabase were unavailable.

## Verification recorded

- Static production build and TypeScript checks passed after the latest site changes.
- Unit tests passed: 31 tests in the latest recorded run.
- Homepage and global search Playwright checks passed: 31 tests.
- Adaptive navigation Playwright checks passed: 4 tests, including homepage scroll behavior, directory persistence, reading-page scroll direction, search access, and mobile menu behavior.
- A broader public-library run during search work had 72 passing checks and one failure in the portrait placeholder fallback test. That failure is recorded in the global search implementation plan; it is not described as a passing result here.
- The build continues to emit a non-failing circular dependency warning from `@supabase/auth-js` WebAuthn modules.
- Rollup’s audit and verification details are in [V1.1 Stage 3A Security Remediation](../audits/V1.1-STAGE-3A-SECURITY-REMEDIATION.md).

## Deployment note

The commit was pushed to `main`. Vercel may deploy automatically from that branch; deployment status was not checked as part of this update document.
