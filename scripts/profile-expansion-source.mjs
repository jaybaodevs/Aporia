import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function readProfile(relativePath) {
  const path = resolve(projectRoot, relativePath);
  if (!path.startsWith(projectRoot + sep)) throw new Error('Profile source must stay inside the project.');
  const record = JSON.parse(await readFile(path, 'utf8'));
  if (record?.kind !== 'philosopher' || typeof record.slug !== 'string' || !record.payload || typeof record.payload !== 'object') {
    throw new Error('Expanded profile source contains an invalid record.');
  }
  return record;
}

export async function readExpandedPhilosopherRecords() {
  const directory = resolve(projectRoot, 'resources/content/philosopher-expansion');
  if (!directory.startsWith(projectRoot + sep)) throw new Error('Profile expansion directory must stay inside the project.');
  const files = (await readdir(directory)).filter((name) => /^[a-z0-9-]+\.json$/.test(name)).sort();
  const records = [await readProfile('resources/content/friedrich-nietzsche-profile.json')];
  for (const file of files) records.push(await readProfile('resources/content/philosopher-expansion/' + file));
  return records;
}
