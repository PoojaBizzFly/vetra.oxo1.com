// Generates public/sitemap.xml (every indexable route from the page registry) and public/robots.txt.
// Runs automatically before `npm run build`; usage: node scripts/generate-sitemap.mjs
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';

const SITE = 'https://vetra.oxo1.com';
const NOINDEX = new Set(['/login', '/signup']);
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { searchIndex } = await server.ssrLoadModule('/src/data/pagesRegistry.ts');
  const paths = [...new Set(searchIndex.map((e) => e.path.split('?')[0]))].filter((p) => !NOINDEX.has(p));
  const priority = (p) => (p === '/' ? '1.0' : p.split('/').length === 2 ? '0.8' : '0.6');
  const today = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE}${p === '/' ? '' : p}</loc><lastmod>${today}</lastmod><priority>${priority(p)}</priority></url>`).join('\n')}
</urlset>
`;
  writeFileSync('public/sitemap.xml', xml);
  // /login and /signup stay crawlable on purpose: they carry <meta name="robots" content="noindex">,
  // which crawlers can only honour if robots.txt lets them fetch the page.
  writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`sitemap.xml: ${paths.length} URLs`);
} finally {
  await server.close();
}
