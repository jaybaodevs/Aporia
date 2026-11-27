# Aporia — The Pursuit of Understanding

Aporia is an independent English-language philosophy library for exploring philosophers, ideas, and works. The current release is a static React site with source-backed content.

## Run the preview

Requirements: Node.js 24 and npm 11. Microsoft Edge is used by browser checks.

~~~powershell
npm ci --ignore-scripts
npm run dev
~~~

Open http://127.0.0.1:4173. The dev command builds the static site and serves it locally. Stop it with Ctrl+C.

## Checks

~~~powershell
npm run typecheck
npm run build
npm run test:e2e
~~~

The project uses the pinned React 19, TypeScript 7, and Rollup 3 toolchain. The current build has no backend, database, CMS, login, or visitor-data collection. Content edits require rebuilding the site.

## Build for static hosting

npm run build writes the production site to the dist directory. Routes and assets are root-relative, so deploy at the domain root; a subdirectory deployment needs a base-path adjustment.

## Deploy to Vercel

The root vercel.json sets the build command to npm run build and the output directory to dist. Import the GitHub repository into Vercel; the project has not been deployed yet.

## Scope and plans

- The current catalog contains 35 philosophers, 30 ideas, and 30 works, plus one sourced homepage quote spotlight.
- docs/STATIC_LIBRARY_SPEC.md is the current scope and architecture authority.
- docs/DESIGN.md and docs/CONTENT_GUIDELINES.md define the approved visual and editorial direction.
- docs/superpowers/plans/2026-11-27-content-expansion-and-quote-spotlight.md records this completed phase.
- The next roadmap phase is editorial and accessibility refinement. Vercel is selected for you to import this repository and deploy.
- The former Laravel/CMS/database proposal is deferred for the current static release.
