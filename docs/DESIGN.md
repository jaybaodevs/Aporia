# Design system — Classical Immersive Editorial

## Direction
Aporia should feel like a contemporary reading room shaped by classical literature, archival journals, and Romantic landscape painting. Retain the existing Friedrich artwork and attribution. Avoid faux antiquarian controls, generic SaaS cards, excessive ornament, and decorative animation.

## Tokens

| Role | Light | Dark |
|---|---|---|
| Canvas | #F4F0E6 aged ivory | #141412 midnight ink |
| Secondary surface | #E6DDCC parchment | #211D19 dark walnut |
| Text | #1C1B18 ink black | #EAE3D4 warm ivory |
| Secondary text | #44362B walnut | #BEB4A2 muted parchment |
| Ornament | #91754C antique bronze | #B39A68 antique gold |
| Accent | #642C30 oxblood | #B39A68 antique gold |

Use semantic CSS variables. Bronze on light is ornamental unless its contrast passes. Use Cinzel for the wordmark/display accents, Cormorant Garamond for headings, EB Garamond for reading, and Inter for interface controls, with the existing local/system fallbacks. Keep reading text around 18–20px, line-height 1.65–1.8, and 60–75 characters per line.

## Current shell and pages
Keep the masthead compact and centered. Primary navigation is Home, Philosophers, Ideas, Library, Search, and About. Include a skip link and footer with editorial approach and image credits.

The homepage uses the Friedrich landscape as its distinctive opening, followed by a full-viewport, sourced philosopher quote spotlight before the three collections. The quote section pairs a portrait with a large quotation, attribution, brief context, visible image credit, and a link to the philosopher profile; it stacks naturally on phones and remains a single feature rather than a quote browser. Collection pages favor clear lists with visible work/person/topic metadata over identical rounded cards. Detail pages use a calm reading column, clear source notes, bibliographic details, and breadcrumbs.

## Interaction and accessibility
Search and category filtering are the only current JavaScript enhancements. Use visible labels and an announced result count. Motion is restrained and never required for reading. Respect prefers-reduced-motion, keyboard use, visible focus, semantic landmarks, contrast, and mobile layouts. Test actual rendered pages before delivery.
