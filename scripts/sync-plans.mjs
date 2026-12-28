// Keeps the website's plans identical to the plans the Vozango app shows after Sign Up.
// Source of truth: the app's public catalogue, GET https://vetra.oxo1.com/api/v1/public/packages?signup=true
// (the same endpoint its "Choose a Plan" step calls).
//
//   node scripts/sync-plans.mjs          → fetch the catalogue and write src/data/plans.catalogue.json
//   node scripts/sync-plans.mjs --check  → fail if the live catalogue differs from the committed snapshot
//                                          (offline / API down: warns and keeps the snapshot)
//
// `npm run build` runs --check first, so a price or plan change in the app can never ship with stale cards.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const API = 'https://vetra.oxo1.com/api/v1/public/packages?signup=true';
const FILE = 'src/data/plans.catalogue.json';
const check = process.argv.includes('--check');

/** Only the fields the website renders, in a stable order, so the snapshot diff is meaningful. */
function normalise(data) {
  return {
    source: API.split('?')[0],
    defaultPackageSlug: data.defaultPackageSlug,
    trialDays: data.trialDays,
    packages: data.packages.map((p) => ({
      id: p.id, slug: p.slug, name: p.name, description: p.description,
      price: p.price, priceMinor: p.priceMinor, currency: p.currency, billingCycle: p.billingCycle,
      isTrial: p.isTrial, trialDays: p.trialDays, recommended: p.recommended,
      limits: p.limits, features: p.features,
    })),
  };
}

let live;
try {
  const res = await fetch(API, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  if (!body?.success || !Array.isArray(body.data?.packages) || !body.data.packages.length) throw new Error('unexpected response shape');
  live = normalise(body.data);
} catch (err) {
  const msg = `plans: could not reach the app catalogue (${err.message}).`;
  if (check && existsSync(FILE)) { console.warn(`${msg} Using the committed snapshot ${FILE}.`); process.exit(0); }
  console.error(msg); process.exit(1);
}

const next = `${JSON.stringify(live, null, 2)}\n`;
if (check) {
  const current = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';
  if (current !== next) {
    const was = current ? JSON.parse(current).packages.map((p) => `${p.name} ${p.currency} ${p.price}/${p.billingCycle}`).join(', ') : '(none)';
    const now = live.packages.map((p) => `${p.name} ${p.currency} ${p.price}/${p.billingCycle}`).join(', ');
    console.error(`plans: the app's catalogue changed.\n  snapshot: ${was}\n  live:     ${now}\nRun "npm run sync:plans", review the diff of ${FILE}, then rebuild.`);
    process.exit(1);
  }
  console.log(`plans: in sync with the app (${live.packages.length} plans).`);
} else {
  writeFileSync(FILE, next);
  console.log(`plans: wrote ${FILE} (${live.packages.map((p) => p.name).join(', ')}).`);
}
