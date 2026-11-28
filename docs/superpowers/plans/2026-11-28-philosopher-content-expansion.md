# Philosopher Content Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish a source-backed, structured Nietzsche profile and show it on the normal local philosopher route without creating an admin CMS draft.

**Architecture:** Preserve the existing static public site and JSONB-backed Supabase version workflow. Add backward-compatible optional profile data for citation references, timeline, reading guide, and documented relationships; render these only when present. Store the authored Nietzsche profile in project resources and apply it only to the isolated local static build.

**Tech Stack:** React 19, TypeScript, CSS, Node.js, Playwright.

**Spec:** User brief, “Aporia — Philosopher Content Expansion and Editorial Standards”; `docs/STATIC_LIBRARY_SPEC.md`; `docs/CONTENT_GUIDELINES.md`.

## Global Constraints

- Preserve existing published records and public static architecture.
- Use original prose, source supported claims, and distinguish published works from notebooks and later interpretation.
- Keep the local override isolated from the Supabase-backed production build.
- Add no dependencies and no database migration unless the JSONB workflow proves insufficient.
- Do not deploy, mutate existing published content, or expose credentials.

## Review Focus

- Existing payloads have none of the new optional fields; their rendering and validation must remain unchanged.
- Bad citation indexes must not create broken links or throw while rendering.
- Timeline dates may be approximate and must not be presented with false precision.
- Proposed reading recommendations must not link to missing Library records.
- The isolated local profile override must leave regular build output and the published catalog unchanged.

---

### Task 1: Audit current content and publishing capabilities

**Files:**
- Create: `docs/audits/PHILOSOPHER-CONTENT-EXPANSION-AUDIT.md`

- [x] Record current content schema, profile rendering, citations, relationships, Supabase JSONB versioning, admin editing capabilities, and the limits relevant to the brief.
- [x] Identify the minimal backward-compatible additions; explicitly state whether a database migration is required.

### Task 2: Define optional structured profile fields

**Files:**
- Modify: `resources/js/content/library.ts`
- Modify: `resources/js/content/admin-content.ts`
- Test: `tests/unit/content-validation.test.mjs`

- [x] Add tests for valid and invalid optional references, citation indexes, timeline entries, reading recommendations, and relationship types.
- [x] Run the focused tests and confirm the new validation cases fail first.
- [x] Add optional typed metadata while retaining the existing `sections`, `paragraphs`, and source shapes.
- [x] Validate only fields that are supplied; preserve backward compatibility for all current entries.
- [x] Rerun the focused tests.

### Task 3: Render long-form profile additions

**Files:**
- Modify: `resources/js/components/philosopher-profile.tsx`
- Modify: `resources/css/home.css`
- Test: `tests/e2e/library.spec.ts`

- [x] Add browser assertions for an existing profile’s table of contents, sources, and reading-progress semantics.
- [x] Render optional paragraph citations as links to their bibliography entries; add optional timeline and curated reading-guide sections to the generated contents list.
- [x] Render documented relationships with relationship labels and links only when the target record exists.
- [x] Preserve the current article layout and style the new optional sections with existing design tokens.
- [x] Run the focused browser checks at desktop and phone widths.

### Task 4: Research and author Nietzsche profile

**Files:**
- Create: `resources/content/friedrich-nietzsche-profile.json`
- Modify: `resources/js/content/admin-content.ts`
- Test: `tests/unit/content-validation.test.mjs`

- [x] Write an approximately standard-depth profile with source-mapped paragraphs, an optional approximate timeline, a three-level reading guide, and only supported intellectual relationships.
- [x] Include a named source bibliography and do not invent citations or link recommendations to absent Library records.
- [x] Validate the draft payload and citation references before using it.

### Task 5: Preview the profile on its normal local route

**Files:**
- Create: an isolated local static override; no Supabase write path.
- Test: applicable unit and Playwright checks.
- Update: `docs/audits/V1.1-STAGE-4-PHILOSOPHER-CONTENT-EXPANSION.md`

- [x] Show the expanded profile at `/philosophers/friedrich-nietzsche/` in the isolated local build; do not create an admin CMS draft or write Supabase.
- [x] Verify the normal profile route renders the expanded sections and remains noindex in the local override build.
- [x] Run typecheck, unit tests, production build with a safe content source, and the relevant public browser suite; record blocked local-admin tests explicitly.
- [x] Record the audit, field design, sources, verification outcomes, local preview route, and remaining editorial limitations.
