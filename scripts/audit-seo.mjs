// Audits the prerendered HTML in dist/ exactly as a crawler without JavaScript receives it.
// Checks every page for: one <title>, a 50–170 char description, a canonical matching its URL,
// exactly one <h1>, Open Graph + Twitter tags, parseable JSON-LD, alt text on images, and
// duplicate titles/descriptions across the site. Usage: node scripts/audit-seo.mjs (after build).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';
const SITE = 'https://vetra.oxo1.com';
const files = [];
const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== 'assets') walk(p); } else if (f === 'index.html') files.push(p); });
walk(DIST);

const attr = (html, re) => (html.match(re) ?? [])[1];
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#x27;|&#39;/g, "'");
const problems = [];
const titles = new Map();
const descs = new Map();
let pages = 0, words = 0, ldBlocks = 0;

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const rel = relative(DIST, file).split(sep).join('/');
  const path = rel === 'index.html' ? '/' : '/' + rel.replace(/\/index\.html$/, '');
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const issue = (msg) => problems.push(`${path}: ${msg}`);
  pages++;

  const titleCount = (html.match(/<title>/g) ?? []).length;
  const title = decode(attr(html, /<title>([^<]*)<\/title>/));
  if (titleCount !== 1) issue(`${titleCount} <title> tags`);
  if (!title || title.length < 15 || title.length > 70) issue(`title length ${title?.length ?? 0}: "${title}"`);

  const desc = decode(attr(html, /<meta name="description" content="([^"]*)"/));
  if (!desc || desc.length < 50 || desc.length > 170) issue(`description length ${desc?.length ?? 0}`);

  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const expected = SITE + (path === '/' ? '' : path);
  if (canonical !== expected) issue(`canonical ${canonical} ≠ ${expected}`);

  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) issue(`${h1} <h1> elements`);

  for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) if (!html.includes(`property="${key}"`)) issue(`missing ${key}`);
  for (const key of ['twitter:card', 'twitter:title', 'twitter:image']) if (!html.includes(`name="${key}"`)) issue(`missing ${key}`);
  if (attr(html, /property="og:url" content="([^"]*)"/) !== expected) issue('og:url does not match canonical');

  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    ldBlocks++;
    try { const j = JSON.parse(m[1]); if (!j['@context'] || (!j['@type'] && !j['@graph'])) issue('JSON-LD without @context/@type'); } catch { issue('JSON-LD does not parse'); }
  }

  for (const img of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(img[0])) issue(`<img> without alt: ${img[0].slice(0, 80)}`);

  const root = attr(html, /<div id="root"[^>]*>([\s\S]*)<\/div>\s*<noscript>/) ?? '';
  const text = root.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const count = text ? text.split(' ').length : 0;
  words += count;
  if (!noindex && count < 150) issue(`thin prerendered content (${count} words)`);

  if (!noindex) {
    titles.set(title, [...(titles.get(title) ?? []), path]);
    descs.set(desc, [...(descs.get(desc) ?? []), path]);
  }
}
for (const [t, ps] of titles) if (ps.length > 1) problems.push(`duplicate title "${t}" on ${ps.join(', ')}`);
for (const [d, ps] of descs) if (ps.length > 1) problems.push(`duplicate description on ${ps.join(', ')}: "${d.slice(0, 60)}…"`);

console.log(`Audited ${pages} prerendered pages · ${ldBlocks} JSON-LD blocks · avg ${Math.round(words / pages)} words of server-rendered text per page`);
if (problems.length) { console.log(`${problems.length} problem(s):`); problems.slice(0, 60).forEach((p) => console.log('  ' + p)); process.exit(1); }
console.log('ALL PAGES PASS');
