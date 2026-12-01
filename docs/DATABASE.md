# Supabase content database

The local and hosted Supabase projects use the same ordered migrations under `supabase/migrations/`.

## Schema

- `content_items`: stable `kind` and `slug` identity for philosophers, ideas, works, and the featured quote.
- `content_versions`: numbered JSON payload snapshots with `draft`, `published`, or `archived` status. Partial unique indexes allow at most one draft and one published version per item.
- `storage.buckets`: private `content-drafts` and public `content-published`, limited to JPEG, PNG, and WebP files up to 10 MB.

## Access and write paths

Public roles can read published versions and items with a published version. Owners are identified by the trusted `app_metadata.role = owner` claim. Editable `user_metadata` never grants owner access.

The owner editor creates new draft snapshots with `save_content_draft`. Direct client inserts and updates cannot mark versions as published. The owner-only `publish_content_version` RPC archives the previous published version and switches the selected draft in one transaction. It is called by the authenticated publish Edge Function after media promotion.

The owner-only `unpublish_content_version` RPC atomically archives a published snapshot and updates the item. Anonymous readers can no longer select that version or an item with no published version. The snapshot remains available to the owner for restoration.

Draft media paths are scoped to the uploading owner's user ID. Public roles cannot read the private bucket or write to the published bucket. Storage objects are copied and removed through the Storage API, never by editing Storage tables through SQL.

## Local development

Start the local stack with `npx supabase start`. Apply pending local migrations with `npx supabase migration up`; this preserves local content. `npx supabase test db` runs the pgTAP/RLS suite. Do not use `db reset` if the local database contains work you need to keep. The hosted `aporia` project has all eight migrations applied and contains 96 published catalog records.

The local content importer is `npm run migrate:content`. It reads the typed source catalog and authored philosopher expansions, creates a temporary local owner, imports through owner RPCs, and refuses any project URL outside loopback. To update only the expanded profiles on the main local site, use `npm run migrate:profiles:local`; it publishes the Nietzsche, Socrates, Plato, Aristotle, and Epicurus payloads locally while leaving other local content untouched. The separate hosted importer continues to read the base catalog, requires an owner sign-in and exact project URL, preflights all identities, and refuses to overwrite any hosted record that differs from the authored source. Both safely skip identical published records.

To publish the current authored changes to the hosted catalog, use `npm run publish:authored:hosted` in an interactive PowerShell session with `APORIA_HOSTED_SUPABASE_URL=https://jyiewaqbmlcflpblunph.supabase.co` and `APORIA_HOSTED_SUPABASE_PUBLISHABLE_KEY` set in the local environment. Use a publishable key, never a service-role or secret key. The command selects the 52 explicitly listed kind/slug identities in `resources/content/hosted-publish-manifest.json` (currently 4 philosopher profiles, 18 Ideas, and 30 Library works); other records and the featured quote are untouched. Update that manifest when authorizing a later set of content changes. The command authenticates the owner, preflights the full scope, refuses missing hosted identities or differing owner drafts, lists each planned action, and asks for an exact confirmation before writing. It uses the versioned save-and-publish RPC flow, then verifies each authored payload is the sole Published version with no draft remaining. If interrupted after a version is saved, rerunning the command will publish a matching draft automatically; it will refuse a differing draft. The command does not trigger a Vercel build or deployment; published content appears on the public site after its next static build.
