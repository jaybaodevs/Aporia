# Content administration

This is the owner-facing editor for Aporia's published static library. The public site remains read-only; publication updates Supabase and requests a static rebuild.

## Access

- The static `/admin/` route contains an email/password sign-in form and no signup route.
- Only an invited Supabase Auth user with trusted `app_metadata.role = owner` can access content tools.
- The browser uses only the Supabase publishable key. Administrative credentials stay server-side.

## Content workflow

- The dashboard shows item counts, category navigation, search by title or slug, and filters for content kind and version status. Counts reflect database records, not deployment completion.
- Browse and filter items by content kind and version status.
- Create and edit philosopher, idea, work, and featured quote drafts.
- Save each edit as a new version. Previous draft snapshots are archived; published content stays unchanged until publication.
- Preview draft pages with the same entry renderer used by the public site. Restore an archived version by saving it as a new draft.
- Upload JPEG, PNG, or WebP artwork up to 10 MB to private storage. Add alternative text and the required creator, source, and license details. Saved draft artwork can be reused.
- Publish an active draft through the Edge Function. It validates the draft, promotes referenced artwork, removes private media metadata, and atomically switches the published database version.
- Unpublish a published version after confirmation. Its snapshot is archived for restoration; the public database stops returning it and the function requests a rebuild. The live site changes only after a successful rebuild. Previously public media URLs may remain accessible.
- A successful publish can request a Vercel build. The admin reports queued or rejected requests and lets the owner request a rebuild for an already published version.

## Build state

`VERCEL_DEPLOY_HOOK` is read only by the Edge Function. If it is not configured or Vercel rejects the request, the content remains published in Supabase and the notice explains that the static site has not been rebuilt. Final completed/failed deployment state is not tracked yet; that requires a configured Vercel project and a status callback or API integration.

If a rebuild request is rejected after unpublishing, use **Rebuild site** on the archived entry after the hook has been configured or repaired. The site can continue displaying its last successful build until a new build completes.
