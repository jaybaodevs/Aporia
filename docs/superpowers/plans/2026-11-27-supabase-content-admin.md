#    Supabase content admin implementation plan

> **For agentic workers:** Use `superpowers:executing-plans` to implement this plan task by task. Keep the checked steps below current. Do not start until the owner approves this plan.

**Goal:** Let one owner manage Aporia’s philosopher, idea, work, homepage quote, and media content without editing code, while published pages remain statically rendered.

**Architecture:** Supabase Auth, Postgres, and Storage back an invite-only React/TypeScript admin. Content is saved as versioned records; drafts are private. Publishing uses a protected Supabase Edge Function to request a Vercel build. The build reads published records and writes route-specific HTML to `dist/`, preserving the current public-site behavior.

**Tech stack:** Existing React 19, TypeScript 7, Node 24, Rollup, and Playwright; Supabase JS, Supabase CLI/local Postgres, Supabase Auth, Storage, Edge Functions, and Vercel static builds. Pin new tool and package versions only after checking current official guidance.

**Spec:** `docs/superpowers/specs/2026-11-27-supabase-content-admin-design.md`; visual and editorial rules in `docs/DESIGN.md`, `docs/CONTENT_GUIDELINES.md`, and `docs/STATIC_LIBRARY_SPEC.md`.

## Global constraints

- Use React, TypeScript, and Supabase; do not scaffold Laravel, PHP, Inertia, or MySQL.
- Keep the public site static, route-rendered, readable without JavaScript, and styled to the approved editorial design.
- Use Supabase Postgres; enable and test RLS for every table exposed through the Data API.
- Use one invite-only owner account at launch. Do not add public registration or multi-editor approval flows.
- Never place Supabase secret/service-role keys or the Vercel Deploy Hook in browser code or generated HTML.
- Keep drafts private. Public builds may contain published versions only.
- Preserve all 95 catalog entries, their stable routes and sources, artwork and credits, search behavior, and work rights notes.
- Keep tests isolated from production Supabase and Vercel resources.

## Review focus

- Anonymous reads must never return a draft or archived content version.
- A signed-in non-owner must not gain owner permissions through editable profile metadata.
- Editing a published entry must leave the currently published page unchanged until a new version is published.
- Failed build requests must leave the last deployed site available and make the publish status clear.
- Draft media must not be reachable from public pages or public storage paths.

## Planned file responsibilities

- `supabase/config.jsonc`, `supabase/migrations/`, `supabase/tests/`: local project config, versioned schema, RLS and data behavior tests.
- `supabase/functions/publish-content/`: validate the owner token, promote a draft version, copy approved media to public storage, and request a Vercel build without returning secrets.
- `resources/js/lib/supabase.ts`: browser Supabase client initialized from public build-time settings.
- `resources/js/admin/`: login, dashboard, entry editor, draft preview, media picker, and publication status components.
- `resources/js/content/`: shared TypeScript content types and runtime validation for database payloads.
- `resources/js/render-pages.tsx` and `scripts/build.mjs`: render published Supabase content into the current static route structure.
- `scripts/migrate-content.mjs`: one-time migration of the current typed catalog and featured quote into Supabase.
- `tests/e2e/admin.spec.ts`: owner login, CRUD, preview, media, and publication user journeys.
- `tests/e2e/library.spec.ts`: public published-only routes, search, deep links, and no-JavaScript reading.
- `.env.example`, `README.md`, `docs/STATIC_LIBRARY_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/SECURITY.md`, `docs/ADMIN_SPECIFICATION.md`, and `docs/DECISIONS.md`: verified setup, current scope, schema, access, and decisions.

## Task 1: Check the local and hosted prerequisites

**Files:** None.

**Produces:** A recorded check of Node/npm, Supabase CLI, Docker availability for the local Supabase stack, Supabase project access, Vercel project status, and whether a Deploy Hook can be created. No secret values are printed.

- [x] Check `node --version`, `npm.cmd --version`, `supabase --version`, and `docker version`; use each CLI’s `--help` before relying on a command.
- [x] Check the current Supabase changelog and the official Auth, RLS, Storage, Edge Function, and local-development guides before selecting APIs or configuration.
- [ ] Confirm whether the owner has a Supabase project and Vercel project. Record which tasks need owner action if either is missing.
- [x] Record required local and Vercel variable names without values. Keep publishable frontend settings separate from server-only secrets.
- [x] Do not link a production project, create hosted resources, or configure a production Deploy Hook in this task.

## Task 2: Define content contracts and database policies

**Files:** Create `supabase/config.jsonc`, initial migration under `supabase/migrations/`, and RLS tests under `supabase/tests/`. Add shared payload types and validators under `resources/js/content/`.

**Interfaces:** `ContentKind = 'philosopher' | 'idea' | 'work' | 'featured_quote'`; a typed content payload has the same fields as the existing React records plus validated media metadata. Stable identity is `content_items(id, kind, slug)`. Immutable `content_versions` snapshots contain the payload, status (`draft`, `published`, or `archived`), version number, editor, and timestamps. The published version is a separate row from the draft, so public reads cannot expose draft columns.

- [x] Add failing database tests named `anonymous_can_read_only_published_versions`, `anonymous_cannot_write_content`, `owner_can_create_and_update_drafts`, and `only_owner_can_publish_content`.
- [x] Run the local database tests and confirm each fails because the schema/policies are absent.
- [x] Create the migration with a unique `(kind, slug)` identity, version records, one active draft and one active published version per identity, ordered content sections and sources inside the validated payload, work edition/rights fields, and the featured quote source/translation/context fields.
- [x] Add the owner authorization check using trusted `app_metadata` assigned outside the public client. Do not authorize from `user_metadata` or from `authenticated` status alone.
- [x] Enable RLS and add least-privilege policies: anonymous `SELECT` for published versions only; owner-only draft writes and publication actions; no anonymous writes.
- [x] Run database tests again. Verify anonymous, signed-in non-owner, and owner behavior separately, including update `USING` and `WITH CHECK` behavior.
- [x] Add TypeScript validation for each payload kind and tests for missing source fields, invalid HTTPS links, duplicate/invalid slugs, malformed sections, missing rights metadata, and incomplete quote attribution.

**Task 1 prerequisite record:** Node 24.19.0 and npm 11.17.0 are available. Docker Desktop 4.100.1 is running. Supabase CLI 3.4.0 is pinned as a project development dependency. The owner has a Supabase account; whether a hosted project exists is unconfirmed. No hosted project has been linked or modified, and no Vercel project or Deploy Hook has been confirmed. Public build variables are `APORIA_SUPABASE_URL` and `APORIA_SUPABASE_PUBLISHABLE_KEY`. The server-only publication secret will be `VERCEL_DEPLOY_HOOK`, set only in Supabase Edge Function secrets. Local Supabase uses ports 55520–55529 because Windows denied the default database port. Keep `SUPABASE_HOME` within ignored `.supabase-home/` for this workspace.

**Task 2 record:** The first RLS tests failed because `content_versions` did not exist. After the migrations, all 8 pgTAP checks passed against local Postgres; all 6 runtime payload-validation tests, typecheck, and build passed. Supabase CLI 3.4.0 now generates JSONC configuration by default, so this plan follows that current format rather than TOML. After a local restart, the host-to-container port forward stopped accepting PostgreSQL connections; tests were then run with `psql` inside the same isolated database container. `npm audit` reported one high-severity Rollup 3.29.5 advisory; remediation was outside Task 2.

- [x] Add failing database tests named `anonymous_can_read_only_published_versions`, `anonymous_cannot_write_content`, `owner_can_create_and_update_drafts`, and `only_owner_can_publish_content`.
- [x] Run the local database tests and confirm each fails because the schema/policies are absent.
- [x] Create the migration with a unique `(kind, slug)` identity, version records, one active draft and one active published version per identity, ordered content sections and sources inside the validated payload, work edition/rights fields, and the featured quote source/translation/context fields.
- [x] Add the owner authorization check using trusted `app_metadata` assigned outside the public client. Do not authorize from `user_metadata` or from `authenticated` status alone.
- [x] Enable RLS and add least-privilege policies: anonymous `SELECT` for published versions only; owner-only draft writes and publication actions; no anonymous writes.
- [x] Run database tests again. Verify anonymous, signed-in non-owner, and owner behavior separately, including update `USING` and `WITH CHECK` behavior.

## Task 3: Build the owner sign-in and admin shell

**Files:** Create `resources/js/lib/supabase.ts`, admin route/page components under `resources/js/admin/`, and `tests/e2e/admin.spec.ts`. Modify the route renderer and build injection for the public Supabase URL and publishable key.

**Interfaces:** `/admin/` provides an invite-only login and protected dashboard. One provisioned Supabase Auth user with trusted owner metadata can enter. The browser bundle contains only the publishable key. Admin previews require an authenticated owner session.

- [x] Add failing browser tests named `admin_redirects_anonymous_visitors_to_login`, `admin_hides_content_from_non_owner_users`, `admin_owner_can_sign_in_and_sign_out`, and `admin_has_no_signup_route`.
- [x] Run the targeted browser tests and confirm the expected missing-route/access failures.
- [x] Add the Supabase client using only public build variables; keep session handling aligned with current official Supabase React guidance.
- [x] Add login, logout, session loading/error states, and server-policy-backed owner checks. Keep signup unavailable.
- [x] Ensure admin HTML contains no private content and preview routes return `noindex` metadata.
- [x] Run the targeted browser tests and all current public-site tests.

**Task 3 progress:** The static `/admin/` route, login form, sign-in/sign-out/session states, trusted `app_metadata` claim check, owner-check RPC, no-signup setting, build-time public key injection, and `noindex` metadata are implemented. The owner confirmed the local Auth health endpoint returns HTTP 200. Added `scripts/test-e2e.mjs` so E2E builds read the local Supabase URL and publishable key without printing or bundling the secret key. Verified all 5 admin tests, including owner and non-owner sign-in, and all 53 Playwright tests pass with one worker and a clean exit. Task 3 is complete.

## Task 4: Add versioned content editing and private preview

**Files:** Create admin list/editor/form components under `resources/js/admin/entries/`; add content validation tests and extend `tests/e2e/admin.spec.ts`.

**Interfaces:** Owner can list and filter content by kind/status; create or edit philosopher, idea, work, and featured quote drafts; save a new snapshot; preview the snapshot using the public page layout; publish or archive it. Existing published versions remain unchanged while drafts are edited.

- [ ] Add failing tests for create, edit, invalid input, save-as-draft, preview privacy, publish, archive, and restoring an earlier snapshot.
- [x] Confirm tests fail because the CMS workflows are absent.
- [x] Implement list/filter and accessible forms for titles, slugs, summaries, ordered sections, sources, philosopher dates, work author/attribution/edition/translator/rights fields, and quote text/speaker/source/translation/context.
- [x] Save each meaningful edit as a new version. Keep one active draft per content item and retain previous snapshots for restore.
- [x] Implement authenticated preview that reads the selected draft version and renders through the same React page components as public content.
- [x] Validate slugs, required citations, HTTPS source links, per-kind fields, and publication readiness before allowing publish.
- [x] Run admin browser tests and confirm the prior published row and route stay unchanged until the publish action.

**Task 4 progress:** Added a transactional `save_content_draft` RPC. Each save archives the active draft, creates the next numbered draft snapshot, and keeps the published version unchanged. Five pgTAP checks verify first save, version increment, snapshot retention, one active draft, and non-owner denial. The authenticated editor lists and filters entries, supports typed forms for all four content kinds, validates before saving, archives drafts, restores earlier snapshots as new drafts, and uses the public entry page component for philosopher, idea, and work previews. The shared homepage quote renderer also supports a private featured-quote preview. Browser coverage verifies invalid input, create, edit, preview, restore, archive, and preservation of an existing published row. Publish flow and media verification were completed in later tasks.

## Task 5: Add protected image uploads and media credits

**Files:** Add storage policies in a migration, media metadata fields in the content contract, admin upload/picker components, and media tests.

**Interfaces:** Owner uploads source files into a private draft bucket; the editor requires alt text, creator, source, and license metadata. Publishing copies only referenced media into the public bucket and writes the public path into the published snapshot. Existing Wikimedia CDN portraits and original SVG artwork remain supported.

- [x] Add failing Storage tests for anonymous upload denial, owner draft upload/read, and publication-only public asset access.
- [x] Verify failures against local Supabase Storage before writing the policies.
- [x] Add private draft and public published buckets with policies that deny public draft access and restrict upload/delete to the owner.
- [x] Add accessible upload, selection, alternative text, creator/source/license fields, preview, and file type/size validation.
- [x] Add server-side publish promotion of referenced assets; never place Storage secrets in the browser.
- [x] Verify draft asset URLs fail for anonymous readers and promoted assets load after publication.

**Task 5 progress:** Added private `content-drafts` and public `content-published` buckets, limited both to JPEG/PNG/WebP at 10 MB, with owner-scoped draft paths. The editor uploads private images, creates signed previews, requires media credits, and can reuse artwork from saved versions. The Edge Function validates draft media references, copies referenced assets into versioned public paths, and removes private storage metadata from the published snapshot. A transactional RPC switches the published version; RLS prevents direct client publication. A real local publish smoke test verified the public image returns HTTP 200 and anonymous private-image access returns HTTP 400. Current verification: 25 unit tests, 27 pgTAP checks, and 58 Playwright tests pass.

## Task 6: Render published content into the static public site

**Files:** Modify `scripts/build.mjs` and `resources/js/render-pages.tsx`; add a server-side published-content adapter and update public content loading/search tests.

**Interfaces:** Build reads published version rows only through the public/publishable key and RLS, validates payloads, then passes typed records to the existing static renderer. Each current route remains a generated `index.html`; search data is built from published records only. Draft preview stays inside the authenticated admin.

- [x] Add failing build tests named `build_generates_routes_from_published_supabase_rows`, `build_omits_drafts_and_archived_versions`, `build_rejects_invalid_published_payloads`, and `search_index_contains_published_entries_only`.
- [x] Run the tests and confirm they fail before adding the adapter.
- [x] Add the build-time Supabase data adapter and validate every returned payload before rendering.
- [x] Preserve the existing public route shapes, metadata, quote spotlight, work rights notices, local images, and no-JavaScript rendering.
- [x] Add deterministic failure messages when the database is unreachable or contains invalid published content; do not silently ship an empty catalog.
- [x] Build public HTML and test direct loads, refreshes, search, citations, and JavaScript-disabled reading against local Supabase.

**Task 6 progress:** The build adapter reads through the publishable key, validates identities and public payloads, and injects the same published dataset into static rendering and the browser search bundle. The public quote spotlight uses the published quote record. `scripts/verify-content-parity.mjs` confirmed all 95 route identities, all 35/30/30 collection records, and the featured quote match the typed source catalog. The full 58-test Playwright suite passes with the build reading local Supabase, including direct loads, search, refresh, and JavaScript-disabled reading.

## Task 7: Migrate the current catalog and switch the public build source

**Files:** Create `scripts/migrate-content.mjs` and migration tests; update README and project scope docs only after parity passes.

**Interfaces:** One-time idempotent migration inserts all 35 philosophers, 30 ideas, 30 works, current featured quote, sources, and media references as initial published versions. Existing slug paths remain stable. Running the migration twice does not duplicate entries or revisions.

- [x] Add failing migration tests for stable identities, quote context, and repeat-import behavior.
- [x] Export the typed catalog and inspect counts and required metadata before importing.
- [x] Implement the idempotent migration using a temporary local owner; never run it against production as part of tests.
- [x] Import into local Supabase and compare route identities, entry counts, payloads, quote, and artwork paths with the current site.
- [x] Switch configured builds and E2E checks to Supabase only after parity passed; retain typed sources for import/parity and explicit local static preview.

**Task 7 progress:** Imported 35 philosophers, 30 ideas, 30 works, and the featured quote as 96 published versions. A second local import skipped all 96 without creating new versions. The parity script compared every entry payload, all public route identities, and the quote against the authored catalog.

## Task 8: Trigger and report Vercel publication builds

**Files:** Create `supabase/functions/publish-content/index.ts`; add function tests and extend admin publication E2E tests; document server secrets in `.env.example` by name only.

**Interfaces:** The owner invokes the Edge Function with a valid Supabase session. It verifies owner authorization, publishes the prepared version and referenced media, and calls the Vercel Deploy Hook stored as an Edge Function secret. The admin shows whether the build request was accepted and links to the deployment. No hook or service-role key reaches the browser.

- [ ] Add failing function tests for anonymous invocation, non-owner invocation, invalid draft, repeat publication, and Deploy Hook rejection.
- [ ] Run tests locally and confirm they fail before implementation.
- [x] Verify current Edge Function and Vercel Deploy Hook docs and CLI command syntax before configuring either service.
- [x] Implement publication as an atomic operation so a failed validation cannot partially publish content.
- [x] Keep the Deploy Hook in the Edge Function environment; no service key or hook is sent to the browser.
- [ ] Configure the hook URL and public Supabase settings for a staging Vercel build.
- [ ] Show queued/rejected state, then completed/failed state through a Vercel deployment callback or status endpoint.
- [ ] Verify a local publish can request a staging Vercel build without changing production data or secrets.

**Task 8 progress:** Added the authenticated `publish-content` Edge Function and admin publish/rebuild actions. The function verifies the trusted owner claim, validates the draft, promotes private artwork, atomically publishes the snapshot, then POSTs to `VERCEL_DEPLOY_HOOK`. It reports queued job IDs or a rejected request without exposing the hook URL. The local smoke test exercised a real owner publish and verified storage visibility; pgTAP covers non-owner denial, direct-publish denial, and repeat publication. There is no Vercel project or hook configured yet, so the UI reports queued/rejected requests but does not track final completed/failed deployment state. Staging-hook verification remains pending until a Vercel target is connected.

## Task 9: Security, responsive review, and handoff

**Files:** Update `docs/STATIC_LIBRARY_SPEC.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/SECURITY.md`, `docs/ADMIN_SPECIFICATION.md`, `docs/DECISIONS.md`, `README.md`, `.env.example`, and `docs/TEST_PLAN.md`.

- [x] Run the database/RLS and Storage policy suites against local Supabase.
- [x] Run `npm run typecheck`, `npm run build`, and the full Playwright suite against local services.
- [x] Test owner access, anonymous/public access, draft preview privacy, upload permissions, publish/build failure handling, and version restore through pgTAP, the local publish smoke test, and Playwright.
- [ ] Inspect desktop and mobile admin flows, keyboard focus, labels, screen-reader names, reduced motion, browser console, and public no-JavaScript pages. Public no-JavaScript behavior passed; a focused manual accessibility review remains.
- [x] Check every current internal route and verify the public build contains no draft payload, Supabase secret key, service-role key, or Deploy Hook.
- [x] Update docs with the active Supabase architecture and actual verification results; mark the static-only exclusions superseded without erasing their history.
- [ ] Do not create or link production resources, deploy the public site, push GitHub changes, or commit unless separately requested.

**Task 9 progress:** An owner-only unpublish action archives published snapshots, requests a rebuild, and offers a retry when the request is rejected. Previously public media URLs can remain accessible. The hosted `aporia` project has all eight approved migrations, signup disabled, one confirmed owner with trusted application metadata, and 96 imported published records. A hosted build generated all 95 detail routes. Vercel hook/deployment status tracking, a manual accessibility review, and deployment remain pending.

## Plan review

This plan assumes one owner-admin, a local Supabase stack for development/tests, a hosted Supabase project for content, and a Vercel build hook for publication. It includes the current home quote as editable content. Review these scope choices and the task order before authorizing implementation.
