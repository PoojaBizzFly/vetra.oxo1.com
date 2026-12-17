// Verifies the page registry and every hard-coded internal link in src/ resolve to a real page.
// Usage: node scripts/check-links.mjs
import { createServer } from 'vite';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
let failed = false;
try {
  const reg = await server.ssrLoadModule('/src/data/pagesRegistry.ts');
  const cs = await server.ssrLoadModule('/src/data/caseStudiesData.ts');
  const feats = await server.ssrLoadModule('/src/data/featuresData.ts');
  const sols = await server.ssrLoadModule('/src/data/solutionsData.ts');
  const { canonicalAliasPath } = await server.ssrLoadModule('/src/lib/routeAlias.ts');

  const paths = new Set(reg.searchIndex.map((e) => e.path));
  console.log('Page counts:', reg.PAGE_COUNTS);
  if (paths.size !== reg.searchIndex.length) {
    failed = true;
    const seen = new Set();
    for (const e of reg.searchIndex) { if (seen.has(e.path)) console.error('DUPLICATE path', e.path); seen.add(e.path); }
  }

  for (const c of cs.caseStudiesData) {
    if (!sols.getSolution(c.solutionSlug)) { failed = true; console.error(`case study ${c.slug}: bad solution ${c.solutionSlug}`); }
    for (const f of c.features) if (!feats.getFeature(f)) { failed = true; console.error(`case study ${c.slug}: bad feature ${f}`); }
  }

  // Scan source for literal internal links
  const files = [];
  const walk = (d) => readdirSync(d).forEach((f) => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) && files.push(p); });
  walk('src');
  // Any quoted site path (nested too). Each must be a real page AND its canonical path (legacy aliases from
  // lib/routeAlias.ts only redirect, so links must not use them). routeAlias.ts itself lists the legacy paths.
  const linkRe = /['"`](\/(?:features|solutions|sdks|integrations|docs|case-studies|legal|about|analytics|resources|pricing)(?:\/[a-z0-9-]+)*|\/(?:how-it-works|architecture|demo|security|careers|contact|contact-us|book-a-demo|login|signup|status|partners|sitemap|recognition|deals|landing_page))['"`?#]/g;
  let checked = 0;
  for (const file of files) {
    if (/routeAlias\.ts$/.test(file)) continue;
    const src = readFileSync(file, 'utf8');
    for (const m of src.matchAll(linkRe)) {
      // Sample event payloads (endpoint: '/signup') describe a customer's app, not links on this site.
      if (/endpoint:\s*$/.test(src.slice(Math.max(0, m.index - 12), m.index))) continue;
      checked++;
      const canon = canonicalAliasPath(m[1]);
      if (canon !== m[1]) { failed = true; console.error(`LEGACY ${m[1]} -> use ${canon}  (${file})`); }
      else if (!paths.has(m[1])) { failed = true; console.error(`BROKEN ${m[1]}  (${file})`); }
    }
  }

  // Slug arrays used to build nav/footer links (Navbar, Footer, Home, Partners)
  const slugArrays = [
    ['features', ['auto-event-tracking', 'session-replay', 'click-heatmaps', 'ai-anomaly-detection', 'funnel-analytics', 'active-vs-idle-time-tracker', 'rbac-permissions', 'custom-report-builder', 'offline-event-buffering', 'real-time-alerts', 'pii-masking-and-redaction', 'audit-logs', 'data-residency-controls']],
    ['solutions', ['saas-platforms', 'edtech-and-lms-systems', 'fintech', 'healthcare', 'e-commerce', 'hr-and-payroll-systems', 'logistics', 'enterprise-it-security', 'product-led-growth', 'fraud-detection']],
    ['sdks', ['react', 'nextjs', 'vite', 'nestjs', 'nodejs', 'python', 'java-spring-boot', 'flutter', 'postgresql', 'redis', 'slack', 'jira', 'aws', 'google-oauth', 'snowflake', 'salesforce', 'okta', 'segment', 'databricks', 'vercel']],
  ];
  for (const [type, slugs] of slugArrays) for (const s of slugs) {
    checked++;
    if (!paths.has(`/${type}/${s}`)) { failed = true; console.error(`BROKEN slug /${type}/${s}`); }
  }
  console.log(`Checked ${checked} internal link references across ${files.length} files.`);
} finally {
  await server.close();
}
if (failed) { console.error('LINK CHECK FAILED'); process.exit(1); }
console.log('All links OK');
