import { hydrateRoot } from 'react-dom/client';
import { resolveSitePage } from './site';
import { startLaunchScreen } from './launch-screen';

const root = document.getElementById('app');

if (!root) {
  throw new Error('The static site mount point is missing.');
}

startLaunchScreen();
hydrateRoot(root, resolveSitePage(window.location.pathname).element);
