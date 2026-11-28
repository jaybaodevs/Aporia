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
