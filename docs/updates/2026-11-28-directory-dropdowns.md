# Directory dropdown refresh

The public Philosophers, Ideas, and Library directories now share an Aporia-styled dropdown menu for filtering, sorting, and page size. Menus use the site's dark canvas, warm borders, and gold selection state instead of the browser and operating system's default option popup. The existing directory filters and URL state remain connected to their original values.

The custom menu supports pointer selection, arrow-key navigation, Home and End, Enter, Escape, and focus return after selection. Admin forms are outside this update.

## Verification

- `npm run typecheck`: passed.
- `npm run build` using explicit static content and isolated output `.verify-dropdown-build`: passed; Rollup reported its existing Supabase auth circular dependency warning.
- Directory Playwright run: 35 of 51 tests passed; 16 failed. The three tests covering custom sort and filter interactions could not find the expected custom dropdown buttons because Playwright reused the existing server on port 4174, which was serving older built output. Other failures concerned existing profile/content assertions. The dropdown flows still need a rerun against the isolated build on a separate port.
- A pre-change browser check failed as expected because `Sort philosophers` was still a native select.
