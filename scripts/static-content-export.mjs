import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';
import { rollup } from 'rollup';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import replace from '@rollup/plugin-replace';
import commonjs from '@rollup/plugin-commonjs';
import { mergeExpandedProfiles } from './migrate-content-core.mjs';
import { readExpandedPhilosopherRecords } from './profile-expansion-source.mjs';
import { contentJson } from './rollup-content-json.mjs';

export async function readStaticContent({ includeExpandedProfiles = false } = {}) {
  const root = resolve();
  const input = resolve('.build/resources/js/content/library.js');
  const output = resolve('.build/static-content-export.cjs');
  if (!input.startsWith(root + sep) || !output.startsWith(root + sep)) {
    throw new Error('Refusing to read or write outside the project directory.');
  }

  const bundle = await rollup({
    input,
    plugins: [
      replace({ __APORIA_PUBLISHED_CONTENT__: 'null', preventAssignment: true }),
      nodeResolve({ browser: false }),
      commonjs(),
      contentJson(),
    ],
  });
  try {
    await bundle.write({ file: output, format: 'cjs', exports: 'named' });
  } finally {
    await bundle.close();
  }

  const require = createRequire(import.meta.url);
  delete require.cache[output];
  const exported = require(output);
  const expandedProfiles = includeExpandedProfiles ? await readExpandedPhilosopherRecords() : [];
  return {
    entries: mergeExpandedProfiles(exported.libraryEntries, expandedProfiles),
    featuredQuotes: exported.featuredQuotes,
  };
}
