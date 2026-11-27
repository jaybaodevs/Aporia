import { hydrateRoot } from 'react-dom/client';
import { resolveSitePage } from './site';

const root = document.getElementById('app');

if (!root) {
  throw new Error('The static site mount point is missing.');
}

hydrateRoot(root, resolveSitePage(window.location.pathname).element);
