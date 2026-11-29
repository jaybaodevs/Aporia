import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const contentRoot = resolve('.build/resources/content');

export function contentJson() {
  return {
    name: 'aporia-content-json',
    async load(id) {
      const filename = resolve(id);
      if (!filename.startsWith(contentRoot + sep) || !filename.endsWith('.json')) return null;
      const parsed = JSON.parse(await readFile(filename, 'utf8'));
      return 'const content = ' + JSON.stringify(parsed) + ';\nexport default content;';
    },
  };
}
