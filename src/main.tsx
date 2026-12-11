import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter, matchRoutes, RouterProvider } from 'react-router-dom';
import { routes } from './routes';
import { Providers } from './Providers';
import './index.css';

const router = createBrowserRouter(routes);
const app = (
  <StrictMode>
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  </StrictMode>
);

// Production pages are prerendered to static HTML (scripts/prerender.mjs): hydrate them so content is
// visible instantly and crawlers see real markup. The dev server serves an empty shell: render normally.
// Hydrate only markup rendered for this URL: a static host serves 404.html for unknown paths and for
// client-side redirect aliases (e.g. /contact → /contact-us), whose markup would not match.
const root = document.getElementById('root')!;
const renderedFor = root.dataset.path;
const here = location.pathname.replace(/(.)\/$/, '$1');
const matches = matchRoutes(routes, location);
const isNotFound = !matches || matches[matches.length - 1].route.path === '*';
if (root.firstElementChild && (renderedFor === here || (renderedFor === '*' && isNotFound))) hydrateRoot(root, app);
else {
  root.textContent = '';
  createRoot(root).render(app);
}
