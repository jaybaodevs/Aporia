# Aporia — The Pursuit of Understanding

Aporia is an English-language philosophy library with a static public site and an invite-only Supabase content editor. The public site is generated at build time from published records; it does not query Supabase at runtime.

## Requirements

Node.js 24, npm 11, Docker Desktop, and Microsoft Edge for Playwright checks.

## Local development

Install dependencies and start the local Supabase stack:

~~~powershell
npm ci --ignore-scripts
npx supabase start
~~~

Import the authored catalog into the local database. This command refuses non-loopback project URLs and is safe to run again; identical published records are skipped.

~~~powershell
npm run migrate:content
~~~

To import the same validated catalog into the approved hosted `aporia` project, set its URL and **publishable** key from Supabase Project Settings > API Keys in PowerShell, then run the separate hosted importer. It verifies the project URL and owner claim, masks the password prompt, previews the record counts, and requires an explicit confirmation phrase. It uses owner-scoped database RPCs, never a service-role key. The import publishes records in Supabase; it does not deploy the site.

~~~powershell
$env:APORIA_HOSTED_SUPABASE_URL = "https://jyiewaqbmlcflpblunph.supabase.co"
$env:APORIA_HOSTED_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_paste-your-project-key"
npm run migrate:content:hosted
Remove-Item Env:APORIA_HOSTED_SUPABASE_URL
Remove-Item Env:APORIA_HOSTED_SUPABASE_PUBLISHABLE_KEY
~~~

The importer will ask for the invited owner's email and password; the password is masked and is not saved. Re-running skips records whose latest published payload already matches.

### Content release workflow

Whenever new catalog content is authored in the project files, include the hosted Supabase import in the same release. Run `npm run migrate:content:hosted`, review its target and record counts, sign in with the owner account, and enter the full confirmation phrase only after the preview is correct. Do not consider file-authored content released until the hosted import succeeds. Admin-created or edited content is already stored in Supabase when it is published.

The hosted importer intentionally refuses to overwrite a published record whose payload differs from the authored catalog. Make edits to existing published records through the admin draft-and-publish workflow; use the importer for new records and records that are already identical. After hosted content is published, redeploy the Vercel site so its build includes the updated Supabase catalog, then verify the deployed page. The importer itself does not deploy the site.

To show the expanded Nietzsche profile at its normal local philosopher URL without changing Supabase or starting Docker, run:

~~~powershell
npm run preview:local-profile
~~~

Open `http://127.0.0.1:4176/philosophers/friedrich-nietzsche/`. This replaces only the local build's Nietzsche profile using `resources/content/friedrich-nietzsche-profile.json`, writes to isolated ignored `.local-preview/` output, and marks the page `noindex`. It does not write an admin CMS draft or affect the normal production build. Stop the server with Ctrl+C. See [the content expansion audit](docs/audits/PHILOSOPHER-CONTENT-EXPANSION-AUDIT.md).

To build the public pages from local Supabase and serve them, use:

~~~powershell
npm run dev:supabase
~~~

Open http://127.0.0.1:4173. `npm run dev` deliberately builds from the typed source catalog for local preview. `npm run dev:supabase` builds against local Supabase. Stop the server with Ctrl+C.

The local admin route is `/admin/`. It requires a Supabase Auth user whose trusted app metadata contains `role: owner`; there is no signup form. E2E tests create and remove temporary owner fixtures automatically.

## Verification

~~~powershell
npm run typecheck
npm run test:unit
npm run test:db
$env:APORIA_CONTENT_SOURCE = "static"
npm run build
npm run test:e2e -- --workers=1
npm run test:publish-local
~~~

The E2E runner builds from local published Supabase content. The publish smoke test verifies owner publication, private-to-public image promotion, and anonymous denial for private draft media. Both require the local Docker-backed Supabase stack.

## Build and hosting

`npm run build` writes route-specific HTML to `dist/` and requires both `APORIA_SUPABASE_URL` and `APORIA_SUPABASE_PUBLISHABLE_KEY`; it loads and validates published Supabase records. Missing hosted settings fail the build instead of silently using the checked-in catalog. `npm run dev` explicitly selects static source for local preview. Only the publishable key is used in the browser bundle. The service key and optional `VERCEL_DEPLOY_HOOK` are server-side settings and must never be added to public build variables.

The root `vercel.json` builds with `npm run build` and publishes `dist/`. The hosted `aporia` project has all eight migrations and 96 published catalog records. No Vercel hook or deployment is configured. See `.env.example` for public build variable names and `supabase/functions/.env.example` for the Edge Function hook name.

## Product scope

The catalog contains 35 philosophers, 30 ideas, 30 works, and one featured quote. The public visual direction and editorial/rights rules remain in `docs/DESIGN.md` and `docs/CONTENT_GUIDELINES.md`. The original static-only release specification is preserved with the owner-approved Supabase admin amendment in `docs/STATIC_LIBRARY_SPEC.md`.
