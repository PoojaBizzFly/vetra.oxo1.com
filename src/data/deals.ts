import { BadgePercent, CalendarClock, Gift, GraduationCap, Rocket, Sparkles, Truck, type LucideIcon } from 'lucide-react';
import type { LeadKind } from '../hooks/useModals';
import { IST_TIME_ZONE, istDay, istMidnight } from '../lib/istDate';

/**
 * The one source of truth for promotions. The deals page, pricing-section highlights,
 * the interactive Offers modal/drawer, the docked floating pill, and the footer Deals
 * strip all read from here and stay automatically in sync by evaluating against `now`.
 *
 * - Turn every promotion off at once with VITE_DEALS_ENABLED=false (build-time env),
 *   or by setting DEALS_ENABLED below to false.
 * - Give an offer `startsAt` / `endsAt` (ISO dates) to schedule it: before `startsAt`
 *   it appears under Upcoming Offers; inside `[startsAt, endsAt)` it appears under Live Offers.
 * - All windows open and close at midnight IST, for every visitor. Write ISO dates with +05:30.
 */
export type Offer = {
  id: string;
  icon: LucideIcon;
  tag: string;
  title: string;
  text: string;
  /** One line for the pricing section and the pop-up. */
  short: string;
  terms: string;
  cta: { label: string; to?: string; lead?: LeadKind };
  /** Shown in the pricing section and the pop-up (the deals page always lists every active offer). */
  highlight?: boolean;
  startsAt?: string;
  endsAt?: string;
};

export const DEALS_ENABLED = import.meta.env.VITE_DEALS_ENABLED !== 'false';

export const OFFERS: Offer[] = [
  {
    id: 'annual-20',
    icon: BadgePercent,
    tag: 'Save 20%',
    title: '20% off annual plans',
    highlight: true,
    text: 'Pay yearly on a paid plan and save 20% compared with monthly billing. Your price is locked for the full term.',
    short: 'Pay yearly and save 20%, with your price locked for the full term.',
    terms: 'New annual subscriptions only. Prices in INR, GST extra.',
    cta: { label: 'View annual plans', to: '/pricing#plans' },
  },
  {
    id: 'free-migration',
    icon: Truck,
    tag: 'Free',
    title: 'Free migration from your current tool',
    highlight: true,
    text: 'Our engineers move your events, funnels, dashboards and alerts from Google Analytics, Mixpanel, Amplitude or a home-grown setup, at no cost.',
    short: 'We move your events, funnels and dashboards over at no cost.',
    terms: 'For annual plans. Typical migration takes 1 to 3 weeks.',
    cta: { label: 'Request a meeting', lead: 'meeting' },
  },
  {
    id: 'startups',
    icon: Rocket,
    tag: 'Startups',
    title: 'Startup programme',
    highlight: true,
    text: 'Early-stage teams get extended trial credits, onboarding sessions with a solutions engineer and a dedicated Slack channel.',
    short: 'Extended trial credits and hands-on onboarding for early-stage teams.',
    terms: 'Eligibility is confirmed by our team after a short call.',
    cta: { label: 'Apply for the programme', to: '/contact-us' },
  },
  {
    id: 'education',
    icon: GraduationCap,
    tag: 'Education & NGOs',
    title: 'Education and non-profit pricing',
    text: 'Registered schools, universities, ed-tech research labs and NGOs get special pricing on every paid plan.',
    short: 'Special pricing on every paid plan for schools, universities and NGOs.',
    terms: 'Proof of registration required.',
    cta: { label: 'Request an application demo', lead: 'app-demo' },
  },
  {
    id: 'q1-team-kickstart',
    icon: CalendarClock,
    tag: '2x AI Quota',
    title: 'Q1 Growth Team Bonus',
    highlight: true,
    startsAt: '2027-01-01T00:00:00+05:30',
    endsAt: '2027-02-01T00:00:00+05:30',
    text: 'New Pro and Business workspaces launched in January receive double monthly AI Intelligence analysis credits for their first quarter.',
    short: 'Double monthly AI Intelligence credits for workspaces activated in January.',
    terms: 'Scheduled Q1 calendar promo. Applies automatically at workspace creation.',
    cta: { label: 'Preview Q1 plans', to: '/pricing#plans' },
  },
];

const inWindow = (o: Offer, now: number) =>
  (!o.startsAt || Date.parse(o.startsAt) <= now) && (!o.endsAt || now < Date.parse(o.endsAt));

/** Offers running right now (none when promotions are switched off). */
export function activeOffers(now = Date.now()): Offer[] {
  return DEALS_ENABLED ? OFFERS.filter((o) => inWindow(o, now)) : [];
}

/** Scheduled future plan offers (`startsAt > now`). */
export function upcomingOffers(now = Date.now()): Offer[] {
  if (!DEALS_ENABLED) return [];
  return OFFERS
    .filter((o) => o.startsAt && Date.parse(o.startsAt) > now)
    .sort((a, b) => Date.parse(a.startsAt!) - Date.parse(b.startsAt!));
}

/** True when at least one promotion is live. Gates deal visibility on the site. */
export const hasActiveDeals = activeOffers().length > 0;

/** Offers featured in the pricing section and the pop-up. */
export const highlightedOffers = (now = Date.now()) => activeOffers(now).filter((o) => o.highlight);

/* ---------- seasonal / calendar campaigns ---------- */

/**
 * Seasonal / festival campaigns, repeated every year. `from` and `to` are month-day ("12-01");
 * both days are included, and a window may cross the new year ("12-20" -> "01-05"). The promo code gets the campaign year's
 * last two digits (e.g. XMAS26).
 */
export type Season = {
  id: string;
  emoji: string;
  /** Floating-button label ("Christmas Deals"). */
  short: string;
  title: string;
  text: string;
  discount: number;
  /** What the discount applies to ("25% off ..."), shown under the percentage. */
  appliesTo: string;
  codePrefix: string;
  from: string;
  to: string;
  terms: string;
  /** The campaign's own page: /pricing/deals_and_offers/<id with underscores> (set from the id below). */
  path: string;
  /** The campaign's former /deals/* page (siteArchitecture.ts), now a redirect to `path`. */
  legacyPath?: string;
};

/** The deals hub and every campaign page live under /pricing/deals_and_offers (footer, nav, popups and pages all use these). */
export const DEALS_HUB = '/pricing/deals_and_offers';
/** URL slug of a campaign: its id with underscores ("year-end-clearance" → "year_end_clearance"). */
export const dealSlug = (id: string) => id.replace(/-/g, '_');
export const dealHref = (id: string) => `${DEALS_HUB}/${dealSlug(id)}`;

const RAW_SEASONS: Omit<Season, 'path'>[] = [
  {
    id: 'new-year',
    emoji: '🎆',
    short: 'New Year Deals',
    title: 'New Year Kick-Off Offer',
    discount: 20,
    appliesTo: 'your first 3 months on Pro',
    codePrefix: 'NEWYEAR',
    from: '01-01',
    to: '01-31',
    text: 'Start the year with clear numbers. Save on your first three months of any paid plan.',
    terms: 'New paid subscriptions only. One code per workspace.',
    legacyPath: '/deals/new-year',
  },
  {
    id: 'valentines',
    emoji: '💜',
    short: "Valentine's Deals",
    title: "Valentine's Product Team Offer",
    discount: 20,
    appliesTo: 'your first 3 months on Pro',
    codePrefix: 'LOVE',
    from: '02-10',
    to: '02-16',
    text: 'Share clearer product insights across engineering, design and growth squads.',
    terms: 'New paid subscriptions only. One code per workspace.',
    legacyPath: '/deals/valentines-day',
  },
  {
    id: 'spring',
    emoji: '🌸',
    short: 'Spring Deals',
    title: 'Holi & Spring Offer',
    discount: 15,
    appliesTo: 'your first 3 months on Pro',
    codePrefix: 'SPRING',
    from: '03-01',
    to: '03-31',
    text: 'A colourful season for growing teams: save on your first three months.',
    terms: 'New paid subscriptions only. One code per workspace.',
    legacyPath: '/deals/spring-sale',
  },
  {
    id: 'easter',
    emoji: '🐣',
    short: 'Easter Deals',
    title: 'Spring & Easter Bundle',
    discount: 20,
    appliesTo: 'annual & quarterly plans',
    codePrefix: 'EASTER',
    from: '04-01',
    to: '04-08',
    text: 'Unlock Q2 event tracking, funnels and workflow automations at a spring rate.',
    terms: 'New paid subscriptions only. One code per workspace.',
    legacyPath: '/deals/easter',
  },
  {
    id: 'mid-year',
    emoji: '☀️',
    short: 'Mid-Year Deals',
    title: 'Mid-Year Sale',
    discount: 20,
    appliesTo: 'your first 3 months on Pro',
    codePrefix: 'MIDYEAR',
    from: '06-15',
    to: '07-15',
    text: 'Halfway through the year: lock in savings for the second half.',
    terms: 'New paid subscriptions only. One code per workspace.',
    legacyPath: '/deals/summer-sale',
  },
  {
    id: 'back-to-business',
    emoji: '🚀',
    short: 'Q3 Growth Deals',
    title: 'Back to Business Q3 Offer',
    discount: 20,
    appliesTo: 'your first 3 months on Pro & Business',
    codePrefix: 'BIZQ3',
    from: '09-01',
    to: '09-15',
    text: 'Gear up for Q3 product launches with real-time funnels and AI anomaly alerts.',
    terms: 'New paid subscriptions only. One code per workspace.',
    legacyPath: '/deals/back-to-business',
  },
  {
    id: 'diwali',
    emoji: '🪔',
    short: 'Diwali Deals',
    title: 'Diwali Festive Offer',
    discount: 20,
    appliesTo: 'your first 3 months on Pro',
    codePrefix: 'DIWALI',
    from: '10-15',
    to: '11-15',
    text: 'Celebrate the festival of lights with brighter insights and lower prices.',
    terms: 'New paid subscriptions only. One code per workspace.',
  },
  {
    id: 'black-friday',
    emoji: '🛍️',
    short: 'Black Friday Deals',
    title: 'Black Friday & Cyber Week',
    discount: 30,
    appliesTo: 'your first 3 months on Pro',
    codePrefix: 'CYBER',
    from: '11-20',
    to: '11-30',
    text: 'Our biggest discount of the year, for one week only.',
    terms: 'New paid subscriptions only. One code per workspace.',
    legacyPath: '/deals/black-friday',
  },
  {
    id: 'christmas',
    emoji: '🎄',
    short: 'Christmas Deals',
    title: 'Christmas Offer',
    discount: 25,
    appliesTo: 'your first 3 months on Pro',
    codePrefix: 'XMAS',
    from: '12-01',
    to: '12-25',
    text: 'Close the year strong: save on your first three months and start January with dashboards already running.',
    terms: 'New paid subscriptions only. One code per workspace. Prices in INR, GST extra.',
    legacyPath: '/deals/christmas',
  },
  {
    id: 'boxing-day',
    emoji: '🎁',
    short: 'Boxing Day Deals',
    title: 'Boxing Day 48-Hour Flash',
    discount: 30,
    appliesTo: 'your first 3 months on Pro & Business',
    codePrefix: 'BOXING',
    from: '12-26',
    to: '12-28',
    text: 'Limited 48-hour post-holiday flash offer with priority onboarding included.',
    terms: 'New paid subscriptions only. Valid Dec 26 - Dec 28.',
    legacyPath: '/deals/boxing-day',
  },
  {
    id: 'year-end-clearance',
    emoji: '✨',
    short: 'Year-End Deals',
    title: 'Year-End Budget Clearance',
    discount: 25,
    appliesTo: 'annual plan upgrades',
    codePrefix: 'YEAREND',
    from: '12-27',
    to: '12-31',
    text: 'Use remaining Q4 software budget and lock annual Vozango analytics rates before January.',
    terms: 'New annual plans only. GST invoice provided immediately.',
    legacyPath: '/deals/year-end-clearance',
  },
  {
    id: 'new-years-eve',
    emoji: '🎇',
    short: "New Year's Eve Deals",
    title: "New Year's Eve Offer",
    discount: 25,
    appliesTo: 'your first 3 months on Pro',
    codePrefix: 'NYE',
    from: '12-31',
    to: '12-31',
    text: 'One day only: save on your first three months and start January with dashboards already running.',
    terms: 'New paid subscriptions only. One code per workspace. Prices in INR, GST extra.',
  },
];

export const SEASONS: Season[] = RAW_SEASONS.map((x) => ({ ...x, path: dealHref(x.id) }));
/** A campaign by its URL slug. */
export const seasonBySlug = (slug: string) => SEASONS.find((x) => dealSlug(x.id) === slug);

export type SeasonRun = Season & { code: string; startsAt: Date; endsAt: Date; active: boolean };

/** One run of a season: from 00:00 on `from` to the end of `to` (IST), in the year it starts. */
function runOf(s: Season, startYear: number): SeasonRun {
  const [fm, fd] = s.from.split('-').map(Number);
  const [tm, td] = s.to.split('-').map(Number);
  const startsAt = new Date(istMidnight(startYear, fm, fd));
  const endsAt = new Date(istMidnight(startYear + (tm < fm ? 1 : 0), tm, td + 1));
  return { ...s, code: `${s.codePrefix}${String(startYear).slice(-2)}`, startsAt, endsAt, active: false };
}

/**
 * Returns every currently live seasonal campaign and the single next upcoming run for every
 * non-active season, sorted chronologically.
 */
export function getSeasonRuns(now = Date.now()): { live: SeasonRun[]; upcoming: SeasonRun[] } {
  if (!DEALS_ENABLED || !SEASONS.length) return { live: [], upcoming: [] };
  const year = Number(istDay(now).slice(0, 4));
  const live: SeasonRun[] = [];
  const upcoming: SeasonRun[] = [];

  for (const s of SEASONS) {
    const candidates = [runOf(s, year - 1), runOf(s, year), runOf(s, year + 1)];
    const activeRun = candidates.find((r) => r.startsAt.getTime() <= now && now < r.endsAt.getTime());
    if (activeRun) {
      live.push({ ...activeRun, active: true });
      continue;
    }
    const nextRun = candidates
      .filter((r) => r.startsAt.getTime() > now)
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())[0];
    if (nextRun) upcoming.push(nextRun);
  }

  // Ending soonest first; when two end together, the one that started last (New Year's Eve before Year-End Clearance).
  live.sort((a, b) => a.endsAt.getTime() - b.endsAt.getTime() || b.startsAt.getTime() - a.startsAt.getTime());
  upcoming.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  return { live, upcoming };
}

/** The primary campaign running now, else the next one to start (with `active: false`). Null when deals are switched off. */
export function currentSeason(now = Date.now()): SeasonRun | null {
  const { live, upcoming } = getSeasonRuns(now);
  return live[0] ?? upcoming[0] ?? null;
}

/** The live or next run of the campaign a page belongs to (its own path or its former /deals/* path); null when none. */
export function seasonRunForPath(path: string, now = Date.now()): SeasonRun | null {
  const { live, upcoming } = getSeasonRuns(now);
  return [...live, ...upcoming].find((s) => s.path === path || s.legacyPath === path) ?? null;
}

/** The live or next run of one campaign, by id. */
export function seasonRun(id: string, now = Date.now()): SeasonRun | null {
  const { live, upcoming } = getSeasonRuns(now);
  return [...live, ...upcoming].find((s) => s.id === id) ?? null;
}

/** Whole days left on a time-limited offer, or null when it has no end date. */
export function daysLeft(o: Offer, now = Date.now()): number | null {
  if (!o.endsAt) return null;
  return Math.max(0, Math.ceil((Date.parse(o.endsAt) - now) / 86_400_000));
}

export function daysUntil(date: Date, now = Date.now()): number {
  return Math.max(0, Math.ceil((date.getTime() - now) / 86_400_000));
}

export const formatOfferDate = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: IST_TIME_ZONE });

export type UnifiedOfferStatus = 'live' | 'upcoming';

export type UnifiedOffer = {
  id: string;
  kind: 'seasonal' | 'plan';
  status: UnifiedOfferStatus;
  badge: string;
  tag: string;
  title: string;
  short: string;
  text: string;
  terms: string;
  emoji?: string;
  icon: LucideIcon;
  discountPct?: number;
  appliesTo?: string;
  code?: string;
  startsAt?: Date;
  endsAt?: Date;
  validityLabel: string;
  path?: string;
  cta: { label: string; to?: string; lead?: LeadKind; claimCode?: string };
};

/**
 * Single centralized evaluator returning all Live (active now) and Upcoming (scheduled) offers,
 * combining seasonal calendar deals (`SEASONS`) and plan-based/onboarding deals (`OFFERS`).
 */
export function getCategorizedOffers(now = Date.now()): {
  live: UnifiedOffer[];
  upcoming: UnifiedOffer[];
  liveSeasons: SeasonRun[];
  upcomingSeasons: SeasonRun[];
  livePlanOffers: Offer[];
  upcomingPlanOffers: Offer[];
} {
  if (!DEALS_ENABLED) {
    return {
      live: [],
      upcoming: [],
      liveSeasons: [],
      upcomingSeasons: [],
      livePlanOffers: [],
      upcomingPlanOffers: [],
    };
  }

  const { live: liveSeasons, upcoming: upcomingSeasons } = getSeasonRuns(now);
  const livePlanOffers = activeOffers(now);
  const upcomingPlanOffers = upcomingOffers(now);

  const live: UnifiedOffer[] = [
    ...liveSeasons.map((s): UnifiedOffer => {
      const lastDay = new Date(s.endsAt.getTime() - 1);
      return {
        id: `season-${s.id}`,
        kind: 'seasonal',
        status: 'live',
        badge: `${s.discount}% OFF`,
        tag: 'Active Now',
        title: s.title,
        short: `${s.discount}% off ${s.appliesTo}.`,
        text: s.text,
        terms: s.terms,
        emoji: s.emoji,
        icon: Gift,
        discountPct: s.discount,
        appliesTo: s.appliesTo,
        code: s.code,
        startsAt: s.startsAt,
        endsAt: s.endsAt,
        validityLabel: `Valid until ${formatOfferDate(lastDay)}`,
        path: s.path,
        cta: { label: 'Claim Offer', claimCode: s.code },
      };
    }),
    ...livePlanOffers.map((o): UnifiedOffer => {
      const endDate = o.endsAt ? new Date(Date.parse(o.endsAt) - 1) : undefined;
      return {
        id: o.id,
        kind: 'plan',
        status: 'live',
        badge: o.tag,
        tag: 'Active Now',
        title: o.title,
        short: o.short,
        text: o.text,
        terms: o.terms,
        icon: o.icon,
        endsAt: o.endsAt ? new Date(Date.parse(o.endsAt)) : undefined,
        validityLabel: endDate ? `Valid until ${formatOfferDate(endDate)}` : 'Active · All Year',
        path: o.cta.to && o.cta.to.startsWith('/') ? o.cta.to : '/pricing#deals-offers',
        cta: o.cta,
      };
    }),
  ];

  const upcoming: UnifiedOffer[] = [
    ...upcomingSeasons.map((s): UnifiedOffer => {
      const endDay = new Date(s.endsAt.getTime() - 1);
      const inDays = daysUntil(s.startsAt, now);
      return {
        id: `upcoming-season-${s.id}`,
        kind: 'seasonal',
        status: 'upcoming',
        badge: `${s.discount}% OFF`,
        tag: inDays <= 1 ? 'Starts Tomorrow' : `In ${inDays} days`,
        title: s.title,
        short: `${s.discount}% off ${s.appliesTo}.`,
        text: s.text,
        terms: s.terms,
        emoji: s.emoji,
        icon: Sparkles,
        discountPct: s.discount,
        appliesTo: s.appliesTo,
        code: s.code,
        startsAt: s.startsAt,
        endsAt: s.endsAt,
        validityLabel: `Starts ${formatOfferDate(s.startsAt)} · Ends ${formatOfferDate(endDay)}`,
        path: s.path,
        cta: { label: 'Preview deal', to: s.path ?? '/deals' },
      };
    }),
    ...upcomingPlanOffers.map((o): UnifiedOffer => {
      const starts = new Date(Date.parse(o.startsAt!));
      const inDays = daysUntil(starts, now);
      const endDay = o.endsAt ? new Date(Date.parse(o.endsAt) - 1) : undefined;
      return {
        id: `upcoming-${o.id}`,
        kind: 'plan',
        status: 'upcoming',
        badge: o.tag,
        tag: inDays <= 1 ? 'Starts Tomorrow' : `In ${inDays} days`,
        title: o.title,
        short: o.short,
        text: o.text,
        terms: o.terms,
        icon: o.icon,
        startsAt: starts,
        endsAt: o.endsAt ? new Date(Date.parse(o.endsAt)) : undefined,
        validityLabel: endDay
          ? `Starts ${formatOfferDate(starts)} · Ends ${formatOfferDate(endDay)}`
          : `Starts ${formatOfferDate(starts)}`,
        path: '/pricing#plans',
        cta: o.cta,
      };
    }),
  ].sort((a, b) => (a.startsAt?.getTime() ?? 0) - (b.startsAt?.getTime() ?? 0));

  return {
    live,
    upcoming,
    liveSeasons,
    upcomingSeasons,
    livePlanOffers,
    upcomingPlanOffers,
  };
}

/**
 * The footer's Deals list: every live offer (seasonal first), then only the next `upcomingLimit` to start.
 * Expired campaigns are in neither list.
 */
export function getFooterDeals(now = Date.now(), upcomingLimit = 3): { live: UnifiedOffer[]; upcoming: UnifiedOffer[] } {
  const { live, upcoming } = getCategorizedOffers(now);
  return { live, upcoming: upcoming.slice(0, upcomingLimit) };
}
