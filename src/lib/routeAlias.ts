/**
 * THE path map for legacy and duplicate URLs. Every page has exactly one canonical path: the one the header,
 * mega-menus, footer, sitemap, canonical tag and breadcrumbs all use (header sections nest their pages,
 * e.g. /about/careers, /analytics/how-it-works, /resources/status, /sdks/react).
 * Any other path that used to show the same page is listed here and redirects to its canonical path:
 * - in the app (routes.tsx turns these into <LegacyRedirect /> routes, keeping ?query and #hash);
 * - on static hosting (scripts/prerender.mjs writes a tiny redirect page for each, so old links never 404).
 */

import { DEALS_HUB, SEASONS } from '../data/deals';

/** Exact legacy path → canonical path. */
export const LEGACY_EXACT: Record<string, string> = {
  // Deals moved under pricing: the hub, and every campaign's former /deals/* page (data/deals.ts).
  '/deals': DEALS_HUB,
  ...Object.fromEntries(SEASONS.filter((s) => s.legacyPath).map((s) => [s.legacyPath!, s.path])),
  '/demo': '/analytics',
  '/analytics/demo': '/analytics',
  '/how-it-works': '/analytics/how-it-works',
  '/architecture': '/analytics/architecture',
  '/careers': '/about/careers',
  '/partners': '/about/partners',
  '/security': '/about/security',
  '/recognition': '/about/recognition',
  '/about/people_and_recognition/awards_and_recognition': '/about/recognition',
  '/resources/contact-us': '/contact-us',
  '/contact': '/contact-us',
  '/status': '/resources/status',
  '/sitemap': '/resources/sitemap',
  '/integrations': '/sdks',
  '/api-integration': '/sdks',
  '/api-integrations': '/sdks',
  '/apps': '/sdks',
  '/apps-directory': '/sdks',
  '/vozango': '/landing_page',
  '/vetra': '/landing_page', // former brand name: keeps old links working
  '/ama': '/',
  '/ama/admin': '/',
};

/** Legacy path prefix → canonical prefix (for pages with a slug). */
export const LEGACY_PREFIX: [string, string][] = [
  ['/integrations/', '/sdks/'],
  ['/analytics/capabilities/', '/features/'],
  ['/resources/legal/', '/legal/'],
];

/** The canonical path for any path: itself unless it is a legacy alias. */
export function canonicalAliasPath(path: string): string {
  const p = path.replace(/\/+$/, '') || '/';
  if (LEGACY_EXACT[p]) return LEGACY_EXACT[p];
  for (const [prefix, target] of LEGACY_PREFIX) if (p.startsWith(prefix)) return target + p.slice(prefix.length);
  return p;
}

/** Router path patterns (no leading slash) for every legacy alias, for routes.tsx. */
export const LEGACY_ROUTE_PATTERNS = [
  ...Object.keys(LEGACY_EXACT).map((p) => p.slice(1)),
  ...LEGACY_PREFIX.map(([prefix]) => `${prefix.slice(1)}:slug`),
];
