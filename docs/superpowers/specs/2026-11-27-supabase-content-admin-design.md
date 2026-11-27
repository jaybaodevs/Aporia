# Aporia Supabase Content Admin — Design Proposal

**Status:** Approved by the owner on 27 November 2026, along with the detailed implementation plan. The local editor and publishing path are implemented; hosted deployment integration and remaining plan checks are pending.

## Intent

Give the Aporia owner a private content-management system for maintaining philosopher, idea, and work entries without editing source code. Preserve the approved Classical Immersive Editorial public site and keep drafts private until publication.

## Current state and scope change

The current project is a static React and TypeScript site. Its active specification excludes a backend, database, accounts, and admin; the prior Laravel/MySQL plan is historical and did not include the content-management modules. This proposal supersedes those exclusions only if approved.

The catalog currently has 35 philosophers, 30 ideas, and 30 works in typed project files. The new system must migrate that content and retain its source, translation, rights, artwork, route, and search behavior.

## Goals

- Admin can create, edit, preview, publish, unpublish, and archive philosophers, ideas, works, and the homepage quote without code changes.
- Drafts are visible only to authorized editors; public pages show published entries only.
- Publishing automatically regenerates the static public site through Vercel. Editors do not run builds or deploy manually.
- Preserve route-specific HTML, fast reading pages, search indexing, accessibility, and the current visual design.
- Keep citations, translation and edition details, rights notes, image alt text, creator, source, and license with the relevant content.
- Keep revision history sufficient to inspect and restore an earlier published edit.

## Non-goals

Public accounts, comments, forums, journal/reflection tools, learning modules, payments, analytics, and a public API are not part of this admin phase. The public experience will not become client-only database rendering.

## Approaches considered

1. **Supabase CMS plus static rebuild on publish — recommended and selected in conversation.** Admin writes content to Supabase; a protected publish action triggers a Vercel build; the build reads published records and generates public routes. This preserves SEO and no-JavaScript reading. Changes become public after the build completes.
2. **Supabase CMS plus direct runtime reads.** Public React pages query Supabase for every visit. Changes appear without a rebuild, but reading depends on JavaScript and database availability and requires redesigning static route generation and SEO behavior.
3. **Keep content in code and add an admin that edits repository files.** Rejected because it retains code/build coupling and requires privileged GitHub write credentials in the admin workflow.

## Proposed architecture

- **Frontend:** Keep React and TypeScript. Add an authenticated admin route and Supabase client using only the public/publishable key.
- **Data:** Supabase PostgreSQL stores entries, structured sections, sources, work-specific edition/rights fields, publication status, and revisions. Use relational rows for repeatable sections and sources; do not store authored HTML.
- **Authentication:** Supabase Auth, invite-only, with one owner-admin account at launch; no public registration. Assign owner authorization through trusted app metadata, never user-editable metadata. Multi-editor roles are deferred.
- **Authorization:** Enable row-level security on every exposed table. Anonymous readers may select published content only. Authorized editors may create/edit drafts and publish. Draft preview requires an authenticated editor.
- **Media:** Supabase Storage holds uploaded editorial media and metadata for alt text, source, creator, and license. Upload and mutation policies are editor-only.
- **Public build:** A build-time data adapter reads published records and uses the existing React static renderer to generate route-specific HTML and search data. Public pages remain usable without JavaScript.
- **Publish trigger:** Admin calls a Supabase Edge Function after an authorized publish transaction. The function validates the caller and invokes a Vercel Deploy Hook stored as a server-side secret. Never expose the hook or Supabase service-role/secret key in browser code.
- **Local development:** Use Supabase CLI/local Postgres migrations for isolated development and tests. Production credentials are not used by tests.

## Content workflow

1. Owner creates or updates a draft; validation checks required fields, unique slugs, HTTPS sources, work edition/rights details, image credits/alt text, and quote source, translation, and context.
2. Owner previews the draft in the public page layout through an authenticated preview route.
3. Publish records a revision and publication state, then requests a Vercel build.
4. The current public site remains live during the build. When Vercel completes, the new published version replaces it. If the build fails, the previous version remains and the admin reports the failed publication.

## Security and reliability constraints

- RLS is enabled and tested for every table exposed through Supabase Data API.
- Public users cannot read drafts or write content. Authenticated status alone does not grant editor access.
- No service-role key, storage secret, or Vercel Deploy Hook is sent to the browser.
- Update policies validate both old-row access and new-row authorization; storage writes are similarly protected.
- Preview pages are authenticated and marked `noindex`; draft data is never embedded in public build output.
- Builds use only published records and preserve the last successful deployment on failure.

## Proposed implementation phases

1. **Foundation and environment:** confirm Node, Supabase CLI/local runtime, Vercel project and build-hook availability; create local Supabase configuration; document environment variables and secret handling.
2. **Data model and access policies:** migrations for content, sections, sources, work metadata, editor access, media metadata, and revisions; public-read/editor-write RLS policies; local Postgres policy tests.
3. **Authentication and admin shell:** invite-only login, logout, protected routes, accessible navigation, role checks, and initial owner setup without default credentials.
4. **Editorial CMS:** list/filter entries; create/edit forms for philosophers, ideas, and works; drafts; slug/source validation; structured prose editing; preview.
5. **Media workflow:** upload/select media in Supabase Storage; require alt text and attribution/license fields; verify storage policies.
6. **Publication and public build:** fetch published records at build time, render route HTML and search index, trigger Vercel builds through the protected Edge Function, and show publication/build status.
7. **Content migration and verification:** migrate the existing 95 records and artwork metadata; compare route/content counts; test draft isolation, RLS access attempts, publish failures, rollback, browser flows, mobile layouts, and no-JavaScript public reading.

## Implementation decisions

- Launch with one owner-admin. Multi-editor roles and approval steps are deferred.
- A Vercel project and Deploy Hook must exist before end-to-end publication automation can be verified.
- Revision history uses content snapshots with restore; field-level change comparisons are deferred.

## Approval boundary

This design is approved. Review the detailed implementation plan before installing dependencies, creating Supabase project resources, or changing application code.
