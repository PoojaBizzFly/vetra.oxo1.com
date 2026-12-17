import { useEffect, useState } from 'react';
import { Link, useNavigate, type NavigateFunction } from 'react-router-dom';
import { ArrowRight, CalendarClock, Check, Copy, Gift, Sparkles } from 'lucide-react';
import { Reveal } from '../ui/Reveal';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';
import { openExternalAuth } from '../../lib/authLinks';
import { currentSeason, getCategorizedOffers, type SeasonRun } from '../../data/deals';
import { TIERS } from '../../data/pricingTiers';
import { DealHighlights } from './PricingAssurance';
import { useModals } from '../../hooks/useModals';
import { useT } from '../../i18n';

/** Where every deals CTA lands: the Deals & Offers section of /pricing. */
export const DEALS_HASH = 'deals-offers';
export const DEALS_PATH = `/pricing#${DEALS_HASH}`;

/** Go to /pricing#deals-offers (Layout's hash scroller glides to the section, also when already on /pricing). */
export const goToDeals = (navigate: NavigateFunction) => navigate(DEALS_PATH);

/**
 * The seasonal campaign (running or next up) and the current time. Null until mounted: both depend on the
 * visitor's clock, so prerendered HTML never shows a stale campaign. `tick` re-renders every second (countdowns).
 */
export function useSeason(tick = false): { season: SeasonRun | null; now: number } {
  const [state, setState] = useState<{ season: SeasonRun | null; now: number }>({ season: null, now: 0 });
  useEffect(() => {
    const update = () => {
      const now = Date.now();
      setState({ season: currentSeason(now), now });
    };
    update();
    const id = window.setInterval(update, tick ? 1000 : 60_000);
    return () => window.clearInterval(id);
  }, [tick]);
  return state;
}

/**
 * Shared dynamic hook evaluating both Live Offers and Upcoming Offers against the visitor's clock.
 * Returns `mounted: false` with deterministic empty/baseline until client mount so SSR hydration never mismatches.
 */
export function useCategorizedOffers(tick = false) {
  const [now, setNow] = useState<number>(0);

  useEffect(() => {
    const update = () => setNow(Date.now());
    update();
    const id = window.setInterval(update, tick ? 1000 : 60_000);
    return () => window.clearInterval(id);
  }, [tick]);

  const mounted = now > 0;
  const categorized = mounted
    ? getCategorizedOffers(now)
    : {
        live: [],
        upcoming: [],
        liveSeasons: [],
        upcomingSeasons: [],
        livePlanOffers: [],
        upcomingPlanOffers: [],
      };

  return { ...categorized, now, mounted };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Days / hours / minutes / seconds until `to`. */
export function Countdown({ to, now, className }: { to: Date; now: number; className?: string }) {
  const t = useT();
  const left = Math.max(0, to.getTime() - now);
  const parts: [number, string][] = [
    [Math.floor(left / 86_400_000), t('Days')],
    [Math.floor(left / 3_600_000) % 24, t('Hours')],
    [Math.floor(left / 60_000) % 60, t('Mins')],
    [Math.floor(left / 1000) % 60, t('Secs')],
  ];
  return (
    <div
      className={cn('flex gap-2', className)}
      role="timer"
      aria-label={t('Offer ends in {d} days, {h} hours and {m} minutes', { d: parts[0][0], h: parts[1][0], m: parts[2][0] })}
    >
      {parts.map(([v, label]) => (
        <span key={label} className="flex min-w-[3.4rem] flex-col items-center rounded-xl border border-line bg-bg/70 px-2 py-1.5 dark:bg-white/5" aria-hidden="true">
          <b className="text-xl font-bold tabular-nums text-fg">{pad(v)}</b>
          <small className="text-[10px] font-semibold uppercase tracking-wider text-subtle">{label}</small>
        </span>
      ))}
    </div>
  );
}

/** The promo code with a copy button. */
export function PromoCode({ code, className }: { code: string; className?: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); } catch { /* clipboard blocked: the code is still visible */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className={cn('inline-flex items-center gap-1 rounded-xl border-2 border-dashed border-amber-400/70 bg-amber-50 py-1 pl-3.5 pr-1 dark:border-amber-300/50 dark:bg-amber-400/10', className)}>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-200">{t('Code')}</span>
      <code className="px-2 font-mono text-base font-bold tracking-widest text-fg sm:text-lg">{code}</code>
      <button
        type="button"
        onClick={copy}
        className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-lg bg-amber-400/25 px-2.5 text-xs font-bold text-amber-800 transition hover:bg-amber-400/40 dark:text-amber-100"
        aria-label={copied ? t('Code copied') : t('Copy code {code}', { code })}
      >
        {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
        {copied ? t('Copied') : t('Copy')}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? t('Code copied') : ''}</span>
    </div>
  );
}

/** Claim: copy the code, then sign up on the Pro plan with the code carried to checkout. */
export function claimSeason(code: string) {
  try { void navigator.clipboard?.writeText(code); } catch { /* ignore */ }
  const pro = TIERS.find((x) => x.key === 'pro')!.plan;
  openExternalAuth('signup', { planId: pro.planId, source: 'deal', promo: code });
}

const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/** Seasonal spotlight: the running campaign with code, discount and countdown, or the next one with its start date. */
function SeasonSpotlight() {
  const t = useT();
  const { season, now } = useSeason(true);
  if (!season) return <div className="glass h-72 animate-pulse" aria-hidden="true" />;
  const lastDay = new Date(season.endsAt.getTime() - 1);
  return (
    <div className="glass relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl dark:bg-amber-400/10" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-rose-300/20 blur-3xl dark:bg-rose-500/10" aria-hidden="true" />
      <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div>
          <span
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider',
              season.active
                ? 'border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300',
            )}
          >
            {season.active ? (
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {season.active ? t('Live · Active Now') : t('Upcoming')}
          </span>
          <h3 className="mt-4 flex items-center gap-3 text-2xl font-bold text-fg sm:text-3xl">
            <span aria-hidden="true" className="text-4xl leading-none">{season.emoji}</span>
            <TC>{season.title}</TC>
          </h3>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted">{t(season.text)}</p>
          {season.active ? (
            <>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <PromoCode code={season.code} />
                <button
                  type="button"
                  onClick={() => claimSeason(season.code)}
                  className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-pulse px-6 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:brightness-110"
                >
                  <Gift className="h-4 w-4" aria-hidden="true" />
                  {t('Claim Offer')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-3 text-xs text-subtle">{t('Valid until {date}.', { date: fmtDate(lastDay) })} {t(season.terms)}</p>
            </>
          ) : (
            <p className="mt-6 text-sm font-semibold text-fg">{t('Starts {date}. Until then, the offers below are open to everyone.', { date: fmtDate(season.startsAt) })}</p>
          )}
        </div>
        <div className="flex flex-col items-center gap-5 rounded-2xl border border-line bg-card/70 p-6 text-center">
          <p>
            <span className="block bg-gradient-to-r from-amber-500 via-rose-500 to-brand bg-clip-text text-6xl font-black tracking-tight text-transparent">{season.discount}%</span>
            <span className="mt-1 block text-sm font-semibold uppercase tracking-wider text-fg">{t('Off')}</span>
            <span className="mt-1 block text-xs text-muted">{t(season.appliesTo)}</span>
          </p>
          <div>
            <p className="mb-2 text-xs font-semibold text-subtle">{season.active ? t('Offer ends in') : t('Starts in')}</p>
            <Countdown to={season.active ? season.endsAt : season.startsAt} now={now} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Compact scheduled upcoming calendar preview strip synced with `deals.ts`. */
function UpcomingScheduleStrip() {
  const { upcoming, mounted } = useCategorizedOffers();

  if (!mounted || upcoming.length === 0) return null;

  return (
    <div className="mt-10 rounded-3xl border border-line bg-card/75 p-6 shadow-sm sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            Upcoming Calendar Deals
          </p>
          <h3 className="mt-1 text-xl font-bold text-fg">Scheduled Upcoming Offers</h3>
        </div>
        {/* Upcoming offers are listed on /deals (the Offers pop-up shows live offers only). */}
        <Link
          to="/deals#upcoming-offers"
          className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-500/15 dark:border-indigo-400/30 dark:text-indigo-200"
        >
          See All Upcoming Offers <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {upcoming.slice(0, 4).map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-line bg-bg/80 p-4 transition hover:border-indigo-400/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:border-indigo-400/30 dark:text-indigo-300">
                  Upcoming · {item.tag}
                </span>
                <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-200">
                  {item.badge}
                </span>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-fg">
                {item.emoji && <span aria-hidden="true">{item.emoji}</span>}
                <span>{item.title}</span>
              </p>
              <p className="mt-1 text-xs leading-5 text-muted">{item.short}</p>
            </div>
            <div className="mt-3 border-t border-line pt-2.5 text-[11px] font-medium text-subtle">
              <div>{item.validityLabel}</div>
              {item.code && (
                <div className="mt-1 font-mono text-fg">Code preview: {item.code}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** "Deals & Offers" section of /pricing (#deals-offers): live seasonal spotlight, standing deals & upcoming schedule. */
export function DealsOffersSection({ className }: { className?: string }) {
  const t = useT();
  const { openOffers } = useModals();

  return (
    <section id={DEALS_HASH} aria-labelledby="deals-offers-title" className={cn('scroll-mt-28', className)}>
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">{t('Deals & Offers')}</p>
        <h2 id="deals-offers-title" className="mt-2 text-3xl font-bold text-fg sm:text-4xl"><TC>Live & Upcoming Seasonal Offers</TC></h2>
        <p className="mt-3 text-muted">{t('Festival and seasonal savings on Pro, active plan offers, and scheduled calendar promotions — synced live to today’s date.')}</p>
      </div>
      <Reveal className="mt-10"><SeasonSpotlight /></Reveal>
      <DealHighlights className="mt-10" />
      <Reveal><UpcomingScheduleStrip /></Reveal>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-center text-sm text-muted">
        <button
          type="button"
          onClick={() => openOffers('all')}
          className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-4 py-1.5 font-semibold text-fg transition hover:border-brand/50"
        >
          <Gift className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
          {t('Open Live Offers')}
        </button>
        <Link to="/deals" className="focus-ring rounded font-semibold text-brand underline-offset-2 hover:underline dark:text-indigo-300">
          {t('All offers, terms and eligibility')}
        </Link>
      </div>
    </section>
  );
}

/** Button helper for places that only need the navigation. */
export function useGoToDeals() {
  const navigate = useNavigate();
  return () => goToDeals(navigate);
}
