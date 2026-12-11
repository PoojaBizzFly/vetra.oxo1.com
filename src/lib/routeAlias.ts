const ALIASES: [string, string][] = [
  ['/sdks/', '/integrations/'],
  ['/analytics/capabilities/', '/features/'],
  ['/resources/legal/', '/legal/'],
];

const EXACT_ALIASES: Record<string, string> = {
  '/sdks': '/integrations',
  '/analytics': '/demo',
  '/analytics/demo': '/demo',
  '/analytics/how-it-works': '/how-it-works',
  '/analytics/architecture': '/architecture',
  '/about/careers': '/careers',
  '/about/partners': '/partners',
  '/about/security': '/security',
  '/about/recognition': '/recognition',
  '/resources/contact-us': '/contact-us',
  '/resources/status': '/status',
  '/resources/sitemap': '/sitemap',
};

/** Maps nested domain/subdomain nav routes back to their canonical lookup path for hero extras, stories, and scenes. */
export function canonicalAliasPath(path: string): string {
  const p = path.replace(/\/+$/, '') || '/';
  if (EXACT_ALIASES[p]) return EXACT_ALIASES[p];
  for (const [prefix, target] of ALIASES) {
    if (p.startsWith(prefix)) return target + p.slice(prefix.length);
  }
  return p;
}
