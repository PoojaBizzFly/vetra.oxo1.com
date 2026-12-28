/**
 * Which text-entrance family a page uses (styles: index.css, "Page text entrances"; tagging: FxEnhancer.tsx).
 * Layout puts the result on the route wrapper as data-fx-page, so it is in the prerendered HTML as well.
 *
 *  home       upward slide-and-settle, staggered headline > subcopy
 *  product    3D tilt-and-settle (rotateX to 0) and directional slides (features, how it works, SDKs, API, docs)
 *  pricing    flip / unfold (rotateX from the top edge) on plan names, prices and highlight labels
 *  catalog    staggered horizontal / vertical slides (solutions, integrations, resources, deals, stories, media)
 *  editorial  line-by-line / block slide-in (about, company, recognition, contact, demo, careers, investors)
 *  other      a gentle 3D lift for every remaining page
 */
export type FxPage = 'home' | 'product' | 'pricing' | 'catalog' | 'editorial' | 'other';

const RULES: [FxPage, RegExp][] = [
  ['home', /^\/(?:landing_page\/?)?$/],
  ['pricing', /^\/(?:pricing|fair-pricing)(?:\/|$)/],
  ['product', /^\/(?:features|products?|how-it-works|sdks|api-integrations?|apps|apps-directory|architecture|analytics|docs|vozango)(?:\/|$)/],
  ['catalog', /^\/(?:solutions|integrations|resources|deals|industries|blog|guides|insights|reports|whitepapers|webinars|events|news|media|case-studies|customers|success-stories|testimonials|services|affiliates|vendors)(?:\/|$)/],
  ['editorial', /^\/(?:about|company|recognition|contact|contact-us|demo|book-a-demo|careers|investors|partners|esg|csr|sustainability|governance|brand|speak-up)(?:\/|$)/],
];

export function fxPage(pathname: string): FxPage {
  return RULES.find(([, re]) => re.test(pathname))?.[0] ?? 'other';
}
