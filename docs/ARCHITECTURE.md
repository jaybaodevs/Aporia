# Content and static-site architecture

## Approved design

The public library remains a static React site. A production build requires `APORIA_SUPABASE_URL` and `APORIA_SUPABASE_PUBLISHABLE_KEY`, reads published Supabase versions, validates them, and generates the public HTML and search bundle. Missing settings fail the build so an incomplete deployment cannot silently publish stale content. Public pages do not fetch Supabase at runtime and remain readable without JavaScript. The typed source catalog remains available for parity checks and an explicitly selected local static preview.

The `/admin/` route is also statically served. It uses Supabase Auth for the invite-only owner session, Supabase tables for versioned drafts, private Storage for draft artwork, and the `publish-content` Edge Function for publication. No Laravel, PHP, MySQL, Inertia, or separate application server is used.

## Build and routes

- React and TypeScript render route-specific HTML under `dist/` using the existing Rollup build.
- Only rows whose version status is `published` enter the public HTML or browser search catalog.
- Preserve the existing trailing-slash routes, metadata, citations, work rights notes, homepage quote, and useful 404 page.
- The search bundle receives only the validated published records used to create the HTML.
- The local preview server binds to loopback and guards against path traversal.

## Content boundaries

Supabase `content_items` hold stable kind/slug identities. `content_versions` hold immutable payload snapshots with draft, published, or archived status. The admin writes drafts through `save_content_draft`; only the owner-checked `publish_content_version` transaction can switch the published version.

Authored prose remains plain text rendered through React. Uploaded draft images stay in a private bucket. The publish function copies only a referenced image into the public bucket and removes its private storage reference from the published payload.

## Deferred

The current plan does not include a public API, public accounts, public registration, interactive learning modules, comments, personalization, payments, or deployment. Vercel build-hook completion tracking remains pending until a Vercel project and hook are configured.
