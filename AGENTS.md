# Aporia project notes

## Current scope
- Follow docs/STATIC_LIBRARY_SPEC.md as the active product specification.
- Aporia is currently a static, read-only React library. Do not add Laravel, Inertia, PHP, MySQL, APIs, accounts, a CMS, or interactive learning modules unless the owner approves a scope change.
- Preserve the Classical Immersive Editorial direction in docs/DESIGN.md and the sourcing/rights rules in docs/CONTENT_GUIDELINES.md.

## Development
- Inspect existing files before changing them; preserve unrelated work.
- Use the installed test-driven-development guidance for behavior: add a failing test, confirm its expected failure, implement the smallest change, then rerun the suite.
- Keep content typed and authored in project files. Do not inject raw HTML or fabricate sources, facts, quotations, and rights claims.
- Add no dependency when current React, TypeScript, CSS, Node, Rollup, and Playwright can meet the requirement.
- Do not initialize Git, deploy, change Windows security policy, or modify files outside the project.
- Run typecheck, build, and relevant Playwright checks before claiming a feature works. Record actual results in project docs.
