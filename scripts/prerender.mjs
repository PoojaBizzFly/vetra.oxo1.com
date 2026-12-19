// Prerenders every route in public/sitemap.xml (plus auth pages and a 404) into dist/<route>/index.html.
// Each file carries the page's real markup and its own title, description, canonical, Open Graph,
// Twitter and JSON-LD tags, so search engines and link-preview bots see the content without JavaScript.
// The browser bundle hydrates the markup (src/main.tsx). Usage: node scripts/prerender.mjs (after vite build).
import { createServer } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const DIST = 'dist';
const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const urls = [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/');

// Strip the shell's generic per-page tags; the rendered page supplies its own.
const shell = template
  .replace(/\s*<title>[\s\S]*?<\/title>/, '')
  .replace(/\s*<link rel="canonical"[^>]*>/, '')
  .replace(/\s*<meta (?:name|property)="(?:description|keywords|robots|og:(?!image:width|image:height)[^"]*|twitter:[^"]*)"[^>]*>/g, '');
if (!shell.includes('<div id="root"></div>')) throw new Error('dist/index.html has no empty #root to fill');

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { render } = await server.ssrLoadModule('/src/entry-server.tsx');
const { INITIAL_DAY } = await server.ssrLoadModule('/src/hooks/useToday.ts');

// data-path records which URL the markup was rendered for; main.tsx only hydrates when it matches.
// data-today records the day it was rendered for; src/hooks/useToday.ts starts hydration from the same day.
const page = (head, html, path) => shell.replace('</head>', `    ${head}\n  </head>`).replace('<div id="root"></div>', `<div id="root" data-path="${path}" data-today="${INITIAL_DAY}">${html}</div>`);

let ok = 0;
const failed = [];
const started = Date.now();
for (const url of urls) {
  try {
    const { html, head } = await render(url);
    const file = url === '/' ? join(DIST, 'index.html') : join(DIST, url.slice(1), 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page(head, html, url));
    ok++;
  } catch (err) {
    failed.push(url);
    console.error(`prerender failed for ${url}:`, err instanceof Error ? err.stack?.split('\n').slice(0, 4).join('\n') : err);
  }
}
try {
  const { html, head } = await render('/__not-found__');
  writeFileSync(join(DIST, '404.html'), page(head, html, '*'));
} catch (err) { console.error('404 page failed:', err); failed.push('404'); }

// Legacy / duplicate URLs (src/lib/routeAlias.ts): a tiny page each that points crawlers at the canonical URL and
// sends visitors there at once (keeping ?query and #hash), so old links never 404 on static hosting.
let redirects = 0;
try {
  const { LEGACY_EXACT, LEGACY_PREFIX } = await server.ssrLoadModule('/src/lib/routeAlias.ts');
  const ORIGIN = 'https://vetra.oxo1.com';
  const pairs = Object.entries(LEGACY_EXACT);
  for (const [from, to] of LEGACY_PREFIX) for (const u of urls) if (u.startsWith(to)) pairs.push([from + u.slice(to.length), u]);
  const real = new Set(urls);
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  for (const [from, to] of pairs) {
    if (real.has(from)) throw new Error(`legacy path ${from} is also a real page`);
    const abs = ORIGIN + (to === '/' ? '' : to);
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved to ${esc(abs)}</title><meta name="robots" content="noindex"><link rel="canonical" href="${esc(abs)}"><meta http-equiv="refresh" content="0; url=${esc(to)}"><script>location.replace(${JSON.stringify(to)}+location.search+location.hash)</script></head><body><p>This page has moved to <a href="${esc(to)}">${esc(abs)}</a>.</p></body></html>\n`;
    const file = join(DIST, from.slice(1), 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    redirects++;
  }
} catch (err) { console.error('redirect pages failed:', err); failed.push('redirects'); }

await server.close();
console.log(`Prerendered ${ok}/${urls.length} routes + 404.html + ${redirects} redirect pages in ${((Date.now() - started) / 1000).toFixed(1)}s`);
if (failed.length) { console.error('Failed:', failed.join(', ')); process.exit(1); }
