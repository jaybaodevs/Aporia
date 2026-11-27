**Status: Historical.** This plan is retained as an execution record. The current approved scope is docs/STATIC_LIBRARY_SPEC.md; do not execute the former Laravel plan or treat future Laravel integration as active.

# Phase 1 â€” Project Foundation Implementation Plan

> **For agentic workers:** Execute this plan task by task in the current workspace. Use the installed test-driven-development skill for behavior changes and verification-before-completion before reporting completion.

**Goal:** Establish a secure Laravel, React, and Inertia foundation for Aporia with a public home page and private administrator shell.

**Architecture:** Use one Laravel application with Laravel-owned routing, sessions, authorization, and persistence; render React pages through Inertia. Start from Laravel's official React starter, keep registration disabled, and restrict the admin shell server-side. Phase 1 does not implement CMS content modules or the later public experience.

**Tech Stack:** Laravel 13; PHP 8.5; React 19; TypeScript; Inertia 3; Tailwind 4; Vite; MySQL 8.4 LTS; Laravel's built-in session authentication; starter-provided test framework.

**Spec:** `AGENTS.md`; `docs/PROJECT_SPECIFICATION.md`; `docs/REQUIREMENTS.md`; `docs/DESIGN.md`; `docs/ARCHITECTURE.md`; `docs/SECURITY.md`; `docs/ADMIN_SPECIFICATION.md`; `docs/IMPLEMENTATION_PLAN.md`; `docs/DECISIONS.md`.

## Global Constraints

- Preserve existing project documents and unrelated files; merge scaffold output without overwriting existing files.
- Do not expose `.env` values, commit secrets, enable public registration, or create default credentials.
- Use Laravel session authentication and enforce administrator access on the server.
- Use a new local Aporia database and a least-privilege local account; do not reset or modify unrelated databases.
- Use Laravel conventions, typed React/Inertia pages, and the starter's existing dependencies; do not add GSAP, D3, or a separate SPA/API in this phase.
- Keep Phase 1 pages intentionally minimal; the complete design system belongs to Phase 2.
- Record exact installed versions in lockfiles and document only commands verified in this environment.

## Review Focus

- A non-admin authenticated user must not reach the admin overview by requesting its URL directly.
- Registration must be unavailable at both route and UI levels.
- Failed admin bootstrap input must not create a partial or privileged account.
- Local test configuration must not use or reset the development or production database.
- Scaffolding must preserve `AGENTS.md`, `README.md`, `START_CODEX.md`, and every existing document under `docs/`.

---

### Task 1: Prepare and verify the local runtime

**Files:** None.

**Interfaces:** Produces a verified PHP 8.5 CLI, Composer, Node/npm, and a reachable MySQL 8.4 local instance with a newly created Aporia development schema and dedicated account. Does not modify the existing XAMPP MariaDB installation or its data.

- [ ] Confirm `php -v`, required PHP extensions, `composer diagnose`, `node --version`, `npm.cmd --version`, and the MySQL server/client versions.
- [ ] Configure a project PHP 8.5 CLI without replacing XAMPP's current PHP installation.
- [ ] Install/configure MySQL 8.4 LTS separately; verify its port is unused or select a free local port.
- [ ] Create only a new `aporia_local` schema and least-privilege application user. Record no credentials in output or this plan.
- [ ] Verify a connection to the new schema. Do not run migrations or reset databases in this task.

### Task 2: Scaffold safely from the official Laravel React starter

**Files:** Create a temporary `.phase1-staging/` directory inside the workspace; merge the generated Laravel application into the project root. Preserve existing root Markdown files and `docs/` contents. Create `composer.json`, `composer.lock`, `package.json`, `package-lock.json`, `.gitignore`, Laravel bootstrap/config/routes, and starter React resources as provided by the installer.

**Interfaces:** Consumes the runtime verified in Task 1. Produces a Laravel application root with the official React starter and generated lockfiles; does not create production content or CMS modules.

- [ ] Install the Laravel installer and scaffold the official React starter in `.phase1-staging/`; select the built-in Laravel authentication option and the starter-provided test framework.
- [ ] Review the staging file list and collisions before merging; do not copy staging `.env` or overwrite existing files.
- [ ] Install frontend dependencies and confirm Composer/npm lockfiles capture the resolved versions.
- [ ] Initialize Git in the project root if no repository exists; do not commit or push in this phase.
- [ ] Remove the temporary staging directory only after confirming the merged project is complete and all existing documents remain present.

### Task 3: Specify foundation behavior with failing feature tests

**Files:** Create feature tests under `tests/Feature/` for the public home, registration availability, admin authorization, and initial admin setup. Configure the test environment to use isolated in-memory SQLite.

**Interfaces:** Consumes the generated Laravel app and test runner from Task 2. Tests pin public home rendering, absent registration, admin/non-admin/anonymous access behavior, and safe admin bootstrap behavior.

- [ ] Write tests for the behaviors above before changing application code.
- [ ] Run the targeted tests with `php artisan test` and confirm each fails for the expected missing behavior rather than a test/configuration error.

### Task 4: Implement the minimal public and private foundation

**Files:** Modify the starter's `routes/web.php`, Fortify configuration and starter authentication links as needed; modify `app/Models/User.php` and add the smallest admin authorization/bootstrap implementation; add/update the public home and protected admin Inertia pages. Create or update the required migration and factories.

**Interfaces:** Consumes Task 3 tests. Produces a public home route, `/admin/login`, an admin-only `/admin` route, disabled registration routes/UI, and a secure documented initial-admin setup path without default credentials.

- [ ] Add the smallest implementation that makes the Task 3 tests pass.
- [ ] Verify anonymous users are redirected to the admin login, authenticated non-admins receive denial, and administrators can reach the shell.
- [ ] Keep public home and admin shell useful but minimal; do not expose placeholder links as working features.

### Task 5: Configure the dedicated database, document setup, and verify

**Files:** Update `.env.example`, `.gitignore`, `README.md`, and `docs/DECISIONS.md`; create only an ignored local `.env` for this workspace.

**Interfaces:** Consumes the verified local MySQL instance from Task 1 and the application from Task 4. Produces documented local setup steps and actual verification results.

- [ ] Configure `.env` to use only the new local Aporia schema and generate an application key; confirm `.env` is ignored.
- [ ] Run `php artisan migrate` against the new, empty Aporia schema only.
- [ ] Run `php artisan test`, the starter's TypeScript check, and `npm run build`; inspect all output and report failures accurately.
- [ ] Run `php artisan route:list --path=admin` and verify registration routes are absent.
- [ ] Perform a browser smoke check with the installed Playwright tooling if available without adding a new dependency.
- [ ] Update README setup/version instructions and the decision register with verified choices, commands, test results, and remaining work.

## Dependency Notes

- Laravel 13 requires PHP 8.3+ and its support matrix includes PHP 8.5. The current CLI PHP 8.2.12 must be upgraded or bypassed with a separate project PHP before scaffolding.
- The official Laravel React starter currently uses React 19, TypeScript, Inertia 3, Tailwind 4, and shadcn/ui. Use its included components only where they fit the approved design; do not add more UI packages in Phase 1.
- Node 24 is compatible with current Vite's Node 20.19+/22.12+ minimum.
- XAMPP's MariaDB 10.4.32 is not the approved MySQL engine and is past maintenance; use a separate MySQL 8.4 LTS instance for this project.
- Composer network access was unavailable during planning. Dependency installation must be retried in a network-enabled environment after approval; no package versions are to be guessed or manually pinned without inspecting the generated lockfiles.

## Execution Record â€” 27 November 2026

- **Task 1: blocked before scaffold.** PHP 8.5.13 was installed per-user, but its bundled `php_openssl.dll` is blocked by the machine's Enterprise Code Integrity policy (events 3077 and 3033). Do not bypass or weaken that policy. The PHP runtime cannot yet satisfy Laravel's required extensions.
- **Composer connectivity:** Composer 2.11.3 runs under PHP 8.5.13, but its HTTP and HTTPS requests to `repo.packagist.org` time out (curl error 28). GitHub connectivity is available. Dependency installation was not attempted.
- **Database prerequisite:** MySQL 8.4.13.1 was verified from Oracle's signed per-user ZIP distribution and initialized under `%LOCALAPPDATA%\Aporia`. The server is a hidden per-user process bound only to `127.0.0.1:3307`; the new `aporia_local` database and restricted `aporia_app` user were verified. Generated passwords are DPAPI-encrypted in the same per-user directory; no credentials are recorded here.
- **Ruling:** The MySQL machine-wide MSI required administrator rights, which are unavailable to this account. Use the verified per-user ZIP instance instead; this avoids modifying system services and XAMPP. Cost if wrong: the user must start the local MySQL process manually after a reboot.
- The official Laravel installer, application scaffold, tests, `.env`, and application code have not been created. No existing project documents were overwritten. A temporary failed command's exact empty directory and generated config under the user profile were inspected and removed.
- **Next prerequisite:** Provide an approved PHP 8.5 runtime location where the official OpenSSL extension satisfies the Enterprise signing policy, and allow Composer access to Packagist. Then resume at Task 1 verification; do not restart the product-planning phase.

## Recheck after the static preview and folder move (27 November 2026)

- The active folder checked was C:\xampp\htdocs\aporia-context; the core source, lockfile, and plan files matched the earlier workspace copy.
- Active CLI PHP is XAMPP PHP 8.2.12. OpenSSL, cURL, DOM, Fileinfo, mbstring, PDO, and the other Laravel 13 required extensions are enabled. The PHP version is still below Laravel 13's PHP 8.3 minimum (https://laravel.com/framework/docs/13.x/deployment).
- Composer 2.11.3 successfully queried laravel/framework from Packagist with --no-cache; registry metadata is reachable now. No PHP dependencies were installed.
- MySQL 8.4 remained listening on 127.0.0.1:3307. The static preview does not connect to it.
- Vite 8 cannot currently run on this machine because Code Integrity blocks the Rolldown native module. The static preview uses Rollup 3; the Laravel starter's Vite compatibility remains to be checked during foundation work.
- The moved static preview passed TypeScript and 10 Playwright checks. No Laravel application, composer.json, artisan, or vendor directory exists yet.
