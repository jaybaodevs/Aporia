# Static site security and privacy

The current site has no accounts, server-side writes, database, uploads, API, or collection of personal data.

- Keep dependencies pinned by the lockfile and avoid unnecessary packages.
- Render authored prose through normal React text nodes. Do not use dangerouslySetInnerHTML or execute content files as code.
- Validate internal slugs and external URLs at build time. Permit HTTPS links only for citations and reading links.
- Use rel="noopener noreferrer" on any external link opened in a new tab.
- Keep secrets out of content and source files. No visitor analytics or tracking.
- Keep the local preview server bound to 127.0.0.1 and preserve its path traversal check.
- Revisit hosting headers, HTTPS, dependency review, and deployment controls if deployment is approved later.
