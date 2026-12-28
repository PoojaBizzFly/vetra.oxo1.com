import { canonicalAliasPath } from '../lib/routeAlias';

/**
 * THE awards list for the home page "Awards & Recognition" section and the award cards on /recognition.
 * Edit this one array to swap awards: no layout code needs to change.
 *
 * HONESTY RULE: the entries below are PLACEHOLDERS (`placeholder: true`). Vozango never claims awards it has
 * not earned (see data/recognition.ts), so placeholder awards are shown only when VITE_SHOW_PLACEHOLDER_AWARDS=true
 * is set (for a preview, in .env.local or on the command line, dev server or build). Otherwise they are hidden, and the home section and /recognition show the
 * "Verified Awards Will Appear Here" empty state until at least one real award is listed.
 *
 * Never type a stand-in ("Issuer A", "TBD") for a detail that is not confirmed: leave the field out and its line is
 * not rendered. To add a real award: replace a placeholder with the real details, add issuer, summary and
 * verificationId, remove `placeholder: true`, and set
 * `proofUrl` to the page on the issuer's own site that verifies it.
 */

export type AwardIcon = 'trophy' | 'laurel' | 'star' | 'medal';

export interface Award {
  /** URL-safe id: the card on /recognition is #award-<slug> (also ?award=<slug>). */
  slug: string;
  title: string;
  /** Short honour label, e.g. "Winner", "Leader", "Top Rated". */
  badge: string;
  year: number;
  /** Issuing organisation or platform, once confirmed. Render it through awardIssuer(), never directly. */
  issuer?: string;
  /** The headline figure on the card, e.g. "4.8 / 5", "Top 10", "98% CSAT". */
  shortMetric: string;
  /** What kind of honour it is, e.g. "Backup & Recovery" (shown on the back of the home card). */
  category?: string;
  /** One or two sentences: what it was awarded for. Left out until confirmed. */
  summary?: string;
  /** Certificate or listing ID shown on /recognition. */
  verificationId?: string;
  /** Link that verifies the award on the issuer's own site (real awards). */
  proofUrl?: string;
  /** Emblem drawn when there is no image. */
  icon: AwardIcon;
  /** Optional badge artwork: self-hosted HD WebP under /public, with alt text. Replaces the emblem. */
  image?: { src: string; alt: string };
  /** Sample entry: hidden in production builds (see the honesty rule above). */
  placeholder?: boolean;
}

/** Where every award links. An alias of the canonical /about/recognition page (lib/routeAlias.ts). */
export const DEFAULT_RECOGNITION_ROUTE = '/recognition';

export const AWARDS_DATA: Award[] = [
  {
    slug: 'top-rated-backup-platform',
    title: 'Top Rated Backup Platform',
    category: 'Backup & Recovery',
    badge: 'Winner',
    year: 2026,
    shortMetric: '4.8 / 5',
    icon: 'trophy',
    placeholder: true,
  },
  {
    slug: 'best-data-protection-tool',
    title: 'Best Data Protection Tool',
    category: 'Data Protection',
    badge: 'Leader',
    year: 2026,
    shortMetric: 'Top 10',
    icon: 'laurel',
    placeholder: true,
  },
  {
    slug: 'customer-choice-award',
    title: 'Customer Choice Award',
    category: 'Customer Satisfaction',
    badge: 'Top Rated',
    year: 2026,
    shortMetric: '98% CSAT',
    icon: 'star',
    placeholder: true,
  },
];

/**
 * True only with VITE_SHOW_PLACEHOLDER_AWARDS=true (dev server or build). The prerender (scripts/prerender.mjs) and the
 * browser read the same flag, so the static HTML and hydration always agree.
 */
export const SHOW_PLACEHOLDER_AWARDS = import.meta.env.VITE_SHOW_PLACEHOLDER_AWARDS === 'true';

/** The awards that may be shown on this build: real ones always, placeholders only per the honesty rule. */
export function visibleAwards(): Award[] {
  return AWARDS_DATA.filter((a) => !a.placeholder || SHOW_PLACEHOLDER_AWARDS);
}

const STAND_IN = /^(?:(?:placeholder|sample|dummy)\b.*|(?:issuer|assurer)(?:\s+\w)?|tbd|tba|n\/a|none|unknown|unverified)$/i;

/** The issuer to show, or null when it is missing, a stand-in ("Issuer A", "TBD") or on an unverified sample entry. */
export function awardIssuer(a: Pick<Award, 'issuer' | 'placeholder'>): string | null {
  const name = a.issuer?.trim();
  return name && !a.placeholder && !STAND_IN.test(name) ? name : null;
}

/** Element id of an award's card on /recognition. */
export const awardAnchor = (slug: string) => `award-${slug}`;

/** Link to one award (or the whole page): the canonical recognition path plus #award-<slug>. */
export function recognitionHref(slug?: string): string {
  const base = canonicalAliasPath(DEFAULT_RECOGNITION_ROUTE);
  return slug ? `${base}#${awardAnchor(slug)}` : base;
}
