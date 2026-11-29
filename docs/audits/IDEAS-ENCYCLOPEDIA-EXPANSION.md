# Aporia Ideas Encyclopedia Expansion - Implementation Audit

**Date:** 29 November 2026
**Status:** The local Idea expansion is implemented and verified. On 29 November 2026, the owner authorized and completed publication of all 30 Idea drafts to hosted Supabase (`imported: 30`, `skipped: 0`, `verifiedPublished: 30`). The public Vercel site has not been rebuilt since publication. A previous local build using the Vercel Production environment completed successfully; its public Playwright suite passed 97/97, including all 30 expanded philosopher profiles. A separate static build containing the authored Idea expansion passed the Idea profile suite 4/4, including all 30 Idea routes. The latest unit suite passed 61/61, and the three anonymous admin shell checks passed 3/3. Authenticated admin tests were not run because the test harness's isolated Supabase home has no managed local stack. Sentence-level source-to-claim editorial review remains open.

## Executive summary

The local source contains expanded article payloads for all 30 existing Ideas and a dedicated reusable Idea detail page. The concise directory summaries, existing artwork and credits, 35 philosopher profiles, Library catalog, and routes remain in place. The expanded fields fit in the existing JSONB content payload; no SQL schema or RLS change was made.

The ten shortest Idea entries were further developed with sourced sections. The current articles contain 42,693 section words total (1,423 average), with individual counts from 1,137 to 1,620. The ten expanded entries now range from 1,507 to 1,576 words. This is a published introductory collection: many standard and major concepts remain below the brief's flexible depth ranges, and every article needs editorial source-to-claim review. Do not describe the collection as comprehensive.

## Implementation

- Added `resources/content/idea-expansion.json` with authored metadata and article sections for all existing 30 Idea slugs.
- Added `resources/js/content/idea-editorial.ts` to overlay the authored article payload onto each existing Idea while retaining its concise summary, artwork, credit, identity, and route.
- Added `resources/js/components/idea-profile.tsx` for an Idea-specific concept hero, central question, source-linked article, generated contents, reading progress, optional distinctions/debates/notes, verified-catalog relationships, existing Work recommendations, and bibliography.
- Extracted `resources/js/components/editorial-reading.tsx` from the philosopher reading page for shared contents/progress/citation rendering.
- Routed Idea pages through the new template. Added responsive and reduced-motion styling.
- Extended Idea metadata validation in the admin client and shared publishing validator. Added malformed citation-section regression coverage.
- Added `scripts/sync-ideas-drafts-hosted.mjs` and `sync:ideas:hosted-drafts`. Its planner protects differing hosted owner drafts, and its write path calls only `save_content_draft`. It does not invoke the publish RPC. The confirmed hosted sync saved 30 private Idea drafts and skipped 0; published versions were preserved.
- Added `publish:ideas:hosted`, a guarded batch mode in `scripts/migrate-content-hosted.mjs`. It requires a matching existing draft for every Idea, refuses ambiguous or differing drafts, uses the owner-checked publication RPC, and verifies the resulting published versions. The confirmed publication imported 30, skipped 0, and verified 30 published. Prior published versions were archived. This path does not invoke the per-entry Edge Function or Vercel Deploy Hook.
- Added a local Rollup JSON content loader instead of a new dependency, required to bundle the authored JSON into both static rendering and content export.
- Made the Playwright server port configurable so a test build can be served without replacing the owner's currently occupied port 4174.
- Applied the editorial overlay to every static library Idea, including the legacy Nihilism entry, with an integration regression check that the expanded payload reaches all 30 exported entries.
- Expanded the ten shortest Idea articles with additional source-linked sections and added the Hume SEP source where needed.

## Collection and sources

Per-record word counts, section counts, per-article source-list lengths, and status distinctions are in [IDEAS-EXPANSION-STATUS.md](../content/IDEAS-EXPANSION-STATUS.md). The payload contains 96 per-article source-list entries and 67 distinct source IDs. Automated checks confirm citation IDs resolve to sources declared for their article, and relationship/recommended-reading slugs point to existing catalog routes.

These checks verify structure, not scholarly sufficiency. A human editorial pass must still confirm that each source supports the exact claim, improve source locators where necessary, review contested interpretations, and deepen standard/major concepts without filler.

## Draft and publication status

- Local authored source: present.
- Hosted Supabase drafts from this change: 30 saved, 0 skipped on 29 November 2026, then published on 29 November 2026.
- Current hosted Idea state: **30 published**, verified after publication; prior published versions archived rather than deleted.
- Database schema and RLS: unchanged.
- Production-content build source: Before publication, Vercel Production variables were injected into a local build process; it read published Supabase rows only and did not write to Supabase.
- Idea expansion build source: explicit static local source, so it included all 30 authored Idea articles independently of hosted publication status.
- GitHub push and Vercel deployment after the Idea publication: not performed. A new Vercel build is still needed to put the published Idea articles into the public static site.
- Docker/WSL: not needed for these read-only builds or public browser checks. Admin tests were not run; no isolated local admin fixture was prepared.

The local Idea payload was synced to hosted drafts (30 saved, 0 skipped), then the owner approved and published all 30 through the guarded batch command. Its result verified 30 current published versions. If local content changes before a push, sync the updated content first. Because the public site is statically generated from published rows at build time, the current Vercel deployment does not yet include these newly published articles; the next Vercel build will. The Vercel project currently has content-source variables scoped to Production only; a Preview deployment would need Preview-scoped variables configured first. No deployment was performed after publication.

## Verification results

| Check | Result |
|---|---|
| `npm.cmd run typecheck` | Passed after adding the batch-publish command. It also passed as part of both fresh local builds. |
| `npm.cmd run test:unit` | Passed: 61 tests, 0 failures. Includes Idea payload validation, batch-publish preflight protection, and checks that the expanded payload reaches all 30 static Idea entries. |
| `node --check scripts/migrate-content-hosted.mjs` | Passed after adding the batch-publish command. |
| Local build using Vercel Production variables, output `.local-preview/production-data-check` | Passed; exit code 0. It used `vercel env run -e production --project aporia -- npm.cmd run build`, fetched published content read-only, and generated the current public catalog. Rollup printed the existing `@supabase/auth-js` circular-dependency warning. No variables were printed. |
| Public Playwright suite against the production-content build (admin spec excluded) | Passed: 97/97. Covers navigation, footer, search, homepage, directory/profile rendering, current published Idea/Work routes, all 30 expanded philosopher profiles, no-JavaScript behavior, citations, and responsive layouts. |
| Focused production-content source assertions | Passed: 4/4 for Nietzsche source URLs (canonical and archived SEP forms), Nietzsche biography/rendering, no-JavaScript sources, and the published Ren explanation. |
| Fresh static build with `APORIA_CONTENT_SOURCE=static`, output `.local-preview/idea-expansion-check` | Passed; exit code 0. This build includes the authored Idea expansion. Rollup printed the existing circular-dependency warning. |
| `tests/e2e/idea-profile.spec.ts` against the fresh static build | Passed: 4/4, including all 30 Idea routes, phone-width layout, source structure, no-JavaScript prose, and reduced motion. |
| Anonymous admin shell checks against the production-content build | Passed: 3/3 for login redirect, absent signup route, and noindex/no-private-content shell. |
| Authenticated admin and local database tests | Not run. The test fixture uses an isolated `.supabase-home`; `supabase status --env` reports no managed stack there. The currently available local stack was not substituted because the admin tests are designed to run against that isolated stack. No authenticated test fixtures or database rows were created. |
| Hosted draft sync | Passed on 29 November 2026: `saved: 30`, `skipped: 0`, `kind: idea`, `total: 30`. |
| Hosted Idea publication | Passed on 29 November 2026: `imported: 30`, `skipped: 0`, `verifiedPublished: 30`. Prior published versions were archived. No Vercel build was triggered. |

The `.ideas-depth-build` output is retained for local preview. The existing `.ideas-verify-build` and `.verify-dropdown-build` directories were left untouched. The owner's previously occupied preview port was not replaced.

## Remaining follow-up

1. Complete source-to-claim editorial review for all 30 entries, including interpretation, primary-text context, and citation locators.
2. Continue expanding standard/major concepts where the research supports more depth; current target-length compliance does not establish completeness.
3. Run admin browser and local database tests once an isolated local admin fixture is prepared.
4. Run the next Vercel build to include the 30 published Idea articles in the public static site. Configure Preview environment variables first if a Preview deployment is wanted.
5. If a local Idea payload changes before a push, sync the updated content to Supabase first. The batch publisher refuses differing or ambiguous drafts.
