# Security and privacy

## Admin authorization

- `/admin/` has no public signup flow. Only an invited Supabase Auth user with the trusted `app_metadata.role = owner` claim can edit or publish.
- The browser bundle contains only the Supabase URL and publishable key. The Supabase service key is used only by the publish Edge Function and local fixture/import scripts.
- `publish-content` keeps JWT verification enabled, checks the user through Auth, and checks the trusted owner claim again before privileged work.
- RLS denies anonymous writes, non-owner draft access, and direct client publication. The publication RPC runs with a blank search path, explicitly checks the trusted owner claim, and is executable only by `authenticated` users.

## Content and media

- Validate slugs, HTTPS citations, per-kind fields, alt text, media credits, and private media paths before saving or publishing.
- Draft artwork is private and owner-scoped. Published artwork is copied to a public bucket only when the version references it.
- The public build loads published rows through the publishable key and RLS, validates every payload, and does not include drafts or archived versions.
- Render prose as React text. Do not inject raw HTML or treat content as executable code.
- Remove uploaded objects through the Supabase Storage API, not SQL.

## Secrets and deployment

- Store `VERCEL_DEPLOY_HOOK` only in the Edge Function environment. Never use a `VITE_`, `NEXT_PUBLIC_`, or build replacement variable for it.
- `supabase/functions/.env.example` documents the hook name only. Do not commit real `.env` values.
- The local importer and publish smoke test refuse non-loopback Supabase URLs and clean up temporary users, rows, and objects. The separate hosted catalog importer accepts only the approved Aporia project URL, a publishable key, and an interactive owner session; it never uses a service-role key.
- The public site remains static after build. No Supabase service key, draft payload, or deploy-hook value is included in generated `dist/` assets.
- The hosted `aporia` project has all eight migrations applied, 96 published catalog records, RLS enabled on both content tables, a private draft bucket, public signup disabled, and one confirmed owner with trusted application metadata. The hosted importer only resumes identical records and refuses to overwrite differing hosted content. No Vercel hook is configured and the site has not been deployed.
