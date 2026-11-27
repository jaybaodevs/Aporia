# Aporia development handoff

Aporia is currently a static, read-only philosophy library built with React, TypeScript, CSS, JavaScript, Node, and the existing Rollup preview harness. Read docs/STATIC_LIBRARY_SPEC.md before changing behavior; DESIGN.md and CONTENT_GUIDELINES.md remain authoritative for visual and editorial choices.

The approved first library slice has three content types: philosopher profiles, philosophical ideas/concepts, and works. Readers can browse, search, and read. Do not add the previous Laravel, Inertia, MySQL, private CMS, journal, accounts, or learning modules without a new owner decision.

Use test-driven development for new behavior, keep changes small, reuse installed dependencies, source all factual content, and verify with npm run typecheck, npm run build, and npm run test:e2e. Inspect the rendered pages at desktop and mobile sizes. Do not claim unrun checks passed.
