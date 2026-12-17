import { TOP_PLAN, TRIAL_PLAN, FEATURED_PLAN, type Plan } from './plans.config';

/**
 * The three pricing tiers the website shows, in this order: Free, Pro and Custom. Each is one of the website's
 * plans (plans.config.ts PLANS), so every button still signs up with a real app plan:
 *
 *   Free   → the app's free trial plan
 *   Pro    → the recommended paid plan, shown as Most Popular (the middle card)
 *   Custom → tailored pricing via sales; it starts from the largest paid plan and goes beyond it
 */
export type TierKey = 'free' | 'pro' | 'custom';

export interface Tier {
  key: TierKey;
  label: string;
  tagline: string;
  /** The plan behind the tier (Custom: the plan it starts from). */
  plan: Plan;
  popular?: boolean;
}

export const TIERS: Tier[] = [
  ...(TRIAL_PLAN ? [{ key: 'free' as const, label: 'Free', tagline: 'Try every core feature at no cost. No card required.', plan: TRIAL_PLAN }] : []),
  { key: 'pro', label: 'Pro', tagline: 'Full analytics, automation and AI for growing teams.', plan: FEATURED_PLAN, popular: true },
  { key: 'custom', label: 'Custom', tagline: 'Tailored limits, SSO, contracts and support for larger organisations.', plan: TOP_PLAN },
];

/** The tier of a website plan. */
export function tierOf(plan: Plan): Tier {
  return TIERS.find((t) => t.plan.planId === plan.planId) ?? TIERS[TIERS.length - 1];
}

/** Extras the Custom tier adds on top of the largest self-serve plan. */
export const CUSTOM_EXTRAS = [
  'Higher event, user and application limits, priced to your volume',
  'SSO (SAML) and custom roles',
  'Custom contract, DPA and invoicing',
  'Dedicated success manager',
  'Priority support with an agreed SLA',
];

/** Short name for a plan in calculators and charts: Free, Pro or Custom. */
export const planLabel = (plan: Plan): string => tierOf(plan).label;

