import { copyFile, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve, sep } from 'node:path';
import commonjs from '@rollup/plugin-commonjs';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import replace from '@rollup/plugin-replace';
import { rollup } from 'rollup';
import { loadPublishedContent } from './published-content.mjs';
import { resolveBuildContentSource } from './build-content-source.mjs';
import { createLocalProfileOverride } from './local-profile-override.mjs';
import { contentJson } from './rollup-content-json.mjs';

const projectRoot = resolve();
const localPreviewEnabled = process.env.APORIA_LOCAL_PROFILE_OVERRIDE === '1';
const outputDirectory = resolve(projectRoot, process.env.APORIA_BUILD_OUTPUT_DIR ?? 'dist');
if (outputDirectory === projectRoot || !outputDirectory.startsWith(projectRoot + sep)) {
  throw new Error('Refusing to clean outside the project directory.');
}
const contentSource = resolveBuildContentSource(process.env);
if (localPreviewEnabled && (contentSource !== 'static' || outputDirectory !== resolve(projectRoot, '.local-preview/dist'))) {
  throw new Error('Local profile override requires static content and the isolated .local-preview/dist output directory.');
}
const publishedContent = contentSource === 'supabase'
  ? await loadPublishedContent({
    url: process.env.APORIA_SUPABASE_URL,
    publishableKey: process.env.APORIA_SUPABASE_PUBLISHABLE_KEY,
  })
  : null;
let localProfileOverride = null;
if (localPreviewEnabled) {
  const profilePath = resolve(projectRoot, process.env.APORIA_LOCAL_PROFILE_PATH ?? '');
  if (!profilePath.startsWith(projectRoot + sep)) throw new Error('Local profile source must be inside the project directory.');
  const record = JSON.parse(await readFile(profilePath, 'utf8'));
  localProfileOverride = createLocalProfileOverride(record);
  const { validateContentPayload } = await import('../.build/resources/js/content/admin-content.js');
  const issues = validateContentPayload('philosopher', localProfileOverride.slug, record.payload);
  if (issues.length) throw new Error('Local preview draft validation failed: ' + issues.map(({ code }) => code).join(', '));
}
await rm(outputDirectory, { recursive: true, force: true });
const assetDirectory = resolve(outputDirectory, 'assets');
await mkdir(assetDirectory, { recursive: true });
await copyFile('resources/js/content/citation-presentation.mjs', '.build/resources/js/content/citation-presentation.mjs');

const browserBundle = await rollup({
  input: resolve('.build/src/main.js'),
  plugins: [
    replace({ 'process.env.NODE_ENV': JSON.stringify('production'), preventAssignment: true }),
    replace({
      __APORIA_SUPABASE_URL__: JSON.stringify(process.env.APORIA_SUPABASE_URL ?? ''),
      __APORIA_SUPABASE_PUBLISHABLE_KEY__: JSON.stringify(process.env.APORIA_SUPABASE_PUBLISHABLE_KEY ?? ''),
      __APORIA_PUBLISHED_CONTENT__: JSON.stringify(publishedContent),
      __APORIA_LOCAL_PROFILE_OVERRIDE__: JSON.stringify(localProfileOverride),
      preventAssignment: true,
    }),
    nodeResolve({ browser: true }),
    commonjs(),
    contentJson(),
  ],
});

try {
  await browserBundle.write({
    file: resolve(assetDirectory, 'library.js'),
    format: 'iife',
    name: 'AporiaLibrary',
  });
} finally {
  await browserBundle.close();
}

const rendererBundle = await rollup({
  input: resolve('.build/src/render-pages.js'),
  external: ['react', 'react-dom/server', 'react/jsx-runtime', '@supabase/supabase-js'],
  plugins: [
    replace({
      __APORIA_PUBLISHED_CONTENT__: JSON.stringify(publishedContent),
      __APORIA_LOCAL_PROFILE_OVERRIDE__: JSON.stringify(localProfileOverride),
      preventAssignment: true,
    }),
    nodeResolve({ browser: false }),
    commonjs(),
    contentJson(),
  ],
});

const rendererFile = resolve('.build/render-pages.cjs');
try {
  await rendererBundle.write({ file: rendererFile, format: 'cjs', exports: 'named' });
} finally {
  await rendererBundle.close();
}

const require = createRequire(import.meta.url);
const { renderStaticPages } = require(rendererFile);
const template = await readFile('index.html', 'utf8');

function escapeAttribute(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

for (const page of renderStaticPages()) {
  const html = template
    .replace('__APORIA_TITLE__', escapeAttribute(page.title))
    .replace('__APORIA_DESCRIPTION__', escapeAttribute(page.description))
    .replace('__APORIA_ROBOTS__', page.noIndex ? 'noindex, nofollow' : 'index, follow')
    .replace('__APORIA_LAUNCH_ENABLED__', page.path === '/admin/' ? 'false' : 'true')
    .replace('__APORIA_CONTENT__', page.markup);

  const routeFile =
    page.path === '/'
      ? 'index.html'
      : page.path === '/404.html'
        ? '404.html'
        : page.path.slice(1) + 'index.html';
  const outputFile = resolve(outputDirectory, routeFile);

  if (!outputFile.startsWith(outputDirectory + sep)) {
    throw new Error('Refusing to write outside the static output directory.');
  }

  await mkdir(dirname(outputFile), { recursive: true });
  await writeFile(outputFile, html, 'utf8');
}

await copyFile('resources/css/home.css', resolve(outputDirectory, 'home.css'));
await cp('public', outputDirectory, { recursive: true, force: true });
