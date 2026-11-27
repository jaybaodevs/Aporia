import { renderToString } from 'react-dom/server';
import { resolveSitePage, staticSitePaths } from './site';

export function renderStaticPages() {
  return staticSitePaths().map((path) => {
    const page = resolveSitePage(path);
    return {
      path,
      title: page.title,
      description: page.description,
      statusCode: page.statusCode,
      noIndex: page.noIndex,
      markup: renderToString(page.element),
    };
  });
}
