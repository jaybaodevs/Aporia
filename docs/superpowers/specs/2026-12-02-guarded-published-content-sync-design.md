# Guarded Published Content Sync

## Intent

Make the currently authored Aporia content available to production builds from Supabase's published catalog without requiring an owner to publish drafts in the admin UI.

## Goals

- Provide an owner-authenticated CLI path for the explicitly listed changed expansions: 4 philosopher profiles, 18 Ideas, and 30 Library works.
- Preview the exact records and proposed changes before writes, then require an exact confirmation.
- Publish only records whose payload differs from the current published version.
- Verify that every selected record ends with the authored payload as its current published version and no pending draft created by this run.
- Preserve the existing published-version archive behavior and owner authorization checks.

## Non-goals

- Change the admin UI, database schema, public-site architecture, catalog identities, or Vercel deployment behavior.
- Publish the complete base catalog or overwrite a differing owner-edited draft.
- Deploy or push to GitHub as part of the sync command.

## Approaches

1. Keep draft sync and publication as separate steps. This is already available for Ideas but not works, and it can leave drafts pending between steps.
2. Add one guarded CLI publication flow for the authored expansions. This fits the requested outcome; it uses the existing owner-checked versioning functions, requires confirmation after displaying the exact scope, then verifies final published state.
3. Build production from local static files. This avoids hosted publication but changes the approved production source model.

**Proposed approach:** 2. Supabase's versioned publishing path may create a draft version internally before promoting it, but the command must finish with the new version Published and leave no draft from this run. Published records remain visible in the owner admin as Published; no admin UI action is needed.

## Constraints and safety

- Use the existing allowlisted hosted project and publishable key; never accept service-role or secret keys.
- Require an authenticated owner and an exact confirmation after the record list/count is shown.
- Abort all writes if any selected record has a conflicting, differing draft.
- Restrict publication to the 52 kind/slug identities in `resources/content/hosted-publish-manifest.json`; skip identical published payloads.
- Keep GitHub push and Vercel build/deployment separate from this command.

## Verification

- Add tests for selection, conflict handling, changed-versus-identical payloads, and final publication verification.
- Run typecheck, unit tests, production-equivalent static build, and relevant public E2E checks.
- Do not claim hosted sync until the owner runs the guarded command and it reports successful published verification.
