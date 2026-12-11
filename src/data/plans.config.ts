import catalogue from './plans.catalogue.json';

/**
 * THE plan definition for the whole website (/pricing, the landing page, the calculator, chat answers and
 * every sentence that mentions a plan). It is generated from the Vetra app's own sign-up catalogue
 * (plans.catalogue.json, refreshed by `npm run sync:plans` and checked on every build), so the plans a
 * visitor sees here are exactly the ones they can choose after Sign Up: same IDs, names, order, prices,
 * currency, billing cycle, limits and features. Do not hardcode plan names, prices or limits elsewhere.
 */

type Raw = (typeof catalogue.packages)[number];
export type PlanFeatureFlags = Raw['features'];
export type PlanLimits = Raw['limits'];

export interface Plan {
  /** Canonical plan ID (the app's slug), used in URLs: plan=starter. */
  planId: string;
  /** The app's package ID, used to pre-select the plan in the app. */
  packageId: string;
  name: string;
  /** 1-based order, cheapest first, as the app lists them. */
  tier: number;
  description: string;
  currency: string;
  /** 'monthly' for paid plans, 'none' for the free trial. */
  billingCycle: string;
  /** Price per billing cycle, in `currency`. Annual is null: the app does not sell annual billing yet. */
  price: { monthly: number; annual: number | null };
  isTrial: boolean;
  trialDays: number;
  /** The app's "Recommended" plan (pre-selected after sign up). */
  recommended: boolean;
  limits: PlanLimits;
  flags: PlanFeatureFlags;
  /** Card bullets, derived from limits and flags so they cannot drift from the app. */
  features: string[];
  cta: string;
}

export const PLAN_CURRENCY = catalogue.packages[0].currency;
export const TRIAL_DAYS = catalogue.trialDays;
export const DEFAULT_PLAN_ID = catalogue.defaultPackageSlug;

const n = (v: number) =>
  v >= 1_000_000 ? `${+(v / 1_000_000).toFixed(1)}M` : v >= 1_000 ? `${+(v / 1_000).toFixed(1)}K` : String(v);
const gb = (mb: number) => (mb >= 1000 ? `${+(mb / 1000).toFixed(1)} GB` : `${mb} MB`);

function bullets(p: Raw): string[] {
  const l = p.limits, f = p.features;
  const out = [
    `${l.maxUsers} team members`,
    `${l.maxApplications} applications`,
    `${l.maxEventsPerMonth.toLocaleString('en-US')} events / month`,
    ...(p.isTrial ? ['No card required'] : []),
    `${l.retentionDays}-day data retention`,
    `${l.maxReports} reports · ${gb(l.maxStorageMb)} storage`,
    `${n(l.maxAiTokensPerMonth)} AI tokens / month`,
  ];
  if (f.aiAssistant) out.push('AI assistant');
  if (f.webhooks || f.scheduledReports) out.push([f.webhooks && 'Webhooks', f.scheduledReports && 'scheduled reports'].filter(Boolean).join(' & '));
  if (f.dataExport) out.push('Data export');
  if (f.customRoles) out.push('Custom roles');
  if (f.prioritySupport) out.push('Priority support');
  if (f.whiteLabel || f.customDomain) out.push('White-label branding & custom domain');
  if (f.ssoSaml) out.push('SSO (SAML)');
  out.push(`${f.auditLogRetentionDays}-day audit log`);
  return out;
}

export const PLANS: Plan[] = catalogue.packages.map((p, i) => ({
  planId: p.slug,
  packageId: p.id,
  name: p.name,
  tier: i + 1,
  description: p.description,
  currency: p.currency,
  billingCycle: p.billingCycle,
  price: { monthly: p.price, annual: null },
  isTrial: p.isTrial,
  trialDays: p.isTrial ? p.trialDays || catalogue.trialDays : 0,
  recommended: p.recommended,
  limits: p.limits,
  flags: p.features,
  features: bullets(p),
  cta: p.isTrial ? `Start ${p.trialDays || catalogue.trialDays}-day free trial` : `Choose ${p.name}`,
}));

export const getPlan = (planId: string | null | undefined) => PLANS.find((p) => p.planId === planId);
export const TRIAL_PLAN = PLANS.find((p) => p.isTrial);
export const PAID_PLANS = PLANS.filter((p) => !p.isTrial);
export const FEATURED_PLAN = PLANS.find((p) => p.recommended) ?? getPlan(DEFAULT_PLAN_ID) ?? PAID_PLANS[0];
export const ENTRY_PLAN = PAID_PLANS[0];
export const TOP_PLAN = PAID_PLANS[PAID_PLANS.length - 1];

/** Plain-language summaries for copy (chat answers, FAQs, hero facts). */
export const fmtPlanPrice = (p: Plan) =>
  p.isTrial ? 'free' : `${new Intl.NumberFormat('en-IN', { style: 'currency', currency: p.currency, maximumFractionDigits: 0 }).format(p.price.monthly)} a month`;
export const fmtEvents = n;
export const PLAN_SUMMARY = PLANS.map((p) =>
  p.isTrial ? `${p.name} (${p.trialDays} days, free)` : `${p.name} (${fmtPlanPrice(p)}, ${n(p.limits.maxEventsPerMonth)} events)`,
).join(', ');

/** Ready-made phrases for marketing copy, so no page restates a plan fact by hand. */
const listJoin = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
export const PAID_PLAN_NAMES = listJoin(PAID_PLANS.map((p) => p.name));
export const TRIAL_LABEL = `${TRIAL_DAYS}-day free trial`;
export const PRICE_FROM = `from ${fmtPlanPrice(ENTRY_PLAN)}`;
/** Names of the plans that include a feature flag, e.g. plansWith('customRoles') → "Professional and Business". */
export const plansWith = (flag: keyof PlanFeatureFlags) => listJoin(PLANS.filter((p) => !p.isTrial && p.flags[flag]).map((p) => p.name));
/** "Starter, Professional or Business", for "choose X" sentences. */
export const PAID_PLAN_CHOICE = PAID_PLANS.map((p) => p.name).join(', ').replace(/, ([^,]*)$/, ' or $1');
/** Entry price without the period, e.g. "₹1,999". */
export const ENTRY_PRICE = fmtPlanPrice(ENTRY_PLAN).replace(' a month', '');
