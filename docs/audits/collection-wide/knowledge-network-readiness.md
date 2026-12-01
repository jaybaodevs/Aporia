# Knowledge Network Readiness Assessment

**Decision: Not ready for an interactive philosophical knowledge network.** The local catalog can render related-content links, but the relationship data is not yet a reliable, verified graph dataset.

## Current structural state

- The local catalog contains **179** stored relationship rows across **95** authored records.
- All local relationship targets resolve; three former off-catalog Nietzsche links were removed from the navigable relations and remain discussed in existing prose.
- All cached target titles now match their canonical local records; 18 former mismatches were corrected without changing slugs.
- **0 citation source IDs are unresolved** in the checked structured references. Citation presence does not establish that a source supports the edge.
- No duplicate local record identities were detected. The structural scan found no missing citation IDs; relationship type semantics and claim evidence remain open.
- Edge vocabularies vary by record type: philosopher/Idea records use `type`; works use `relation`. No explicit edge source ID, direction/symmetry, normalized evidence status, publication visibility, or editorial verification state is stored.
- Six former Idea-to-Work `authored` labels were changed to `discusses` or `developed`, matching the existing relation notes.
- Thirty philosopher profiles have no explicit relationship objects. Their absence should not be read as proof that no defensible relations exist.

The complete row-by-row structural inventory is in [Relationship Integrity](relationship-integrity.md). Academic status for every relationship remains unverified unless a report names a particular source comparison. No edge should be treated as proven solely because it has a source ID or a working target URL.

## Readiness by criterion

| Criterion | Status | Reason |
|---|---|---|
| Stable identities and target resolution | **Structurally resolved locally** | All 179 targets resolve and cached titles match. Hosted parity is unverified. |
| Consistent relation vocabulary | **Not ready** | Work and Idea/Philosopher fields still differ; labels are not yet a normalized reviewed vocabulary. |
| Direction and symmetry semantics | **Not ready** | The owning record implies an arrow, but semantics do not explicitly state direction, reciprocity, or symmetric comparison. |
| Claim-level supporting evidence | **Not ready** | Relationship citations and locators are structurally present, but relationship-by-relationship support was not source-verified. |
| Review and confidence states | **Not ready** | No persisted reviewed/unverified, contested, or confidence field. |
| Published/draft visibility | **Unverified** | No hosted publication/version query was made; local source does not encode live status. |
| UI rendering | **Partial** | Existing related-content components render links for local routes. This does not establish graph-data quality or test all relationship variants. |

## Required work before implementation

1. Review the three removed Nietzsche names in prose for whether future dedicated records are warranted; do not add records without separate approval.
2. Review the corrected cached titles and retain automated canonical-title validation.
3. Review each relationship claim against its cited passage, and distinguish authorship/attribution from influence, response, contrast, shared theme, and recommended reading.
4. Agree on edge direction and reciprocal/symmetric behavior, a normalized relationship vocabulary, source/locator requirements, and a human review status.
5. Read-only compare the intended published relationship set to the hosted catalog before a future migration or graph launch.
6. Add schema or UI only after the editorial model is approved and source evidence has been recorded. This assessment does not propose or apply a migration.

## Verification boundary

The “not ready” decision concerns the current local data model and its structural checks. It is not a judgment that every relationship is historically wrong. Hosted record versions, private drafts, and published status were not inspected. No graph UI, database migration, or production mutation was performed.
