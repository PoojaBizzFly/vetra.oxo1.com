import { useState } from 'react';
import { externalAuth, SIGNUP_URL } from '../lib/authLinks';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, ExternalLink, Gift, ShieldCheck, Sparkles } from 'lucide-react';
import { activeOffers, hasActiveDeals, type UnifiedOffer } from '../data/deals';
import { INITIAL_DAY } from '../hooks/useToday';
import { istDayStart } from '../lib/istDate';
import { Countdown, PromoCode, claimSeason, useCategorizedOffers } from '../components/sections/DealsOffers';
import { PageHero } from '../components/sections/PageHero';
import { PageFaq } from '../components/sections/PageContent';
import { PaymentIcons } from '../components/ui/PaymentIcons';
import { useModals, type LeadKind } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { Accent, TC } from '../lib/titleCase';
import { cn } from '../lib/utils';

/** What the prerendered page lists until the visitor's clock is read (same day on both sides, so hydration matches). */
const BASELINE_OFFERS = activeOffers(istDayStart(INITIAL_DAY));

const FAQS = [
  { q: 'How do I claim an offer?', a: 'Click Claim Offer on any live seasonal campaign to copy the promo code and carry it into signup automatically. For plan discounts, migration, startup and education offers, use the CTA on the offer card and our team will apply it.' },
  { q: 'Can I combine two offers?', a: 'The 20% annual discount can be combined with free migration. Seasonal promo codes apply to new Pro workspaces and cannot be stacked with the Fair Price Guarantee or Startup / Education rates.' },
  { q: 'How are Live and Upcoming offers updated?', a: 'Live and Upcoming offers evaluate automatically against today’s date from our single promotional schedule. Upcoming offers display their scheduled start dates and discount previews in advance.' },
  { q: 'Which payment methods do you accept?', a: 'Visa, Mastercard, RuPay, UPI and net banking for monthly plans. Annual plans can also be paid by bank transfer against a GST invoice or purchase order.' },
];

const DEALS_URL = import.meta.env.VITE_DEALS_URL;

function DealCard({
  item,
  now,
  onLead,
}: {
  item: UnifiedOffer;
  now: number;
  onLead: (k: LeadKind) => void;
}) {
  const isLive = item.status === 'live';
  const btnCls = cn(
    'focus-ring mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition',
    isLive
      ? 'bg-gradient-to-r from-[#4338ca] to-[#6366f1] text-white shadow-lg shadow-blue-900/25 hover:brightness-110'
      : 'border border-indigo-500/30 bg-indigo-500/10 text-indigo-700 hover:bg-indigo-500/15 dark:border-indigo-400/30 dark:text-indigo-200',
  );

  return (
    <article
      className={cn(
        'flex h-full flex-col rounded-2xl border bg-card p-6 transition-colors',
        isLive ? 'border-line hover:border-emerald-500/45' : 'border-line hover:border-indigo-400/50',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-xl',
            isLive
              ? 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              : 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
          )}
        >
          {item.emoji ? (
            <span aria-hidden="true" className="text-2xl leading-none">
              {item.emoji}
            </span>
          ) : (
            <item.icon className="h-5 w-5" />
          )}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider',
              isLive
                ? 'border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300'
                : 'border border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/30 dark:text-indigo-300',
            )}
          >
            {isLive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />}
            {isLive ? 'Live' : 'Upcoming'} · {item.tag}
          </span>
          <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
            {item.badge}
          </span>
        </div>
      </div>

      <h3 className="mt-4 text-lg font-bold text-fg">
        {item.kind === 'seasonal' && item.path
          ? <Link to={item.path} className="focus-ring rounded hover:text-brand dark:hover:text-indigo-300"><TC>{item.title}</TC></Link>
          : <TC>{item.title}</TC>}
      </h3>
      <p className="mt-2 flex-1 text-[15px] leading-7 text-muted">{item.text}</p>

      {isLive && item.code && (
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          <PromoCode code={item.code} className="w-full justify-between" />
          {item.endsAt && (
            <Countdown
              to={item.endsAt}
              now={now}
              className="justify-between [&>span]:min-w-[3.1rem]"
            />
          )}
        </div>
      )}

      {!isLive && item.code && (
        <p className="mt-3 rounded-xl border border-line bg-card-2/70 px-3 py-2 text-xs text-muted">
          Scheduled promo code:{' '}
          <code className="font-mono font-bold text-fg">{item.code}</code>
        </p>
      )}

      <p className="mt-3 text-xs font-semibold text-fg">{item.validityLabel}</p>
      <p className="mt-1 text-xs text-subtle">{item.terms}</p>
      {item.kind === 'seasonal' && item.path && (
        <Link to={item.path} className="focus-ring mt-2 inline-flex w-fit items-center gap-1 rounded text-sm font-semibold text-brand hover:underline dark:text-indigo-300">
          Offer Details <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}

      {item.cta.claimCode ? (
        <button type="button" onClick={() => claimSeason(item.cta.claimCode!)} className={btnCls}>
          {item.cta.label} <ArrowRight className="h-4 w-4" />
        </button>
      ) : item.cta.to === SIGNUP_URL ? (
        <a {...externalAuth('signup')} className={btnCls}>
          {item.cta.label} <ArrowRight className="h-4 w-4" />
        </a>
      ) : item.cta.to ? (
        <Link to={item.cta.to} className={btnCls}>
          {item.cta.label} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <button type="button" onClick={() => onLead(item.cta.lead!)} className={btnCls}>
          {item.cta.label} <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </article>
  );
}

/**
 * Deals & Offers page (`/pricing/deals_and_offers`), synced dynamically with `src/data/deals.ts`.
 * Shows Live Offers (active today) and Upcoming Offers (scheduled future campaigns),
 * matching the Offers Drawer experience.
 */
export default function DealsPage() {
  usePageMeta(
    'Deals & Offers: Live Seasonal Promos, Annual Discounts & Upcoming Calendar',
    'Current and upcoming Activity Analytics offers: active festival discounts, 20% off annual plans, free migration, startup programme and scheduled calendar promos.',
    { keywords: ['analytics software offers', 'activity analytics discount', 'vozango seasonal deals'] },
  );
  const { openLead, openOffers } = useModals();
  const { live, upcoming, now, mounted } = useCategorizedOffers(true);
  const [filter, setFilter] = useState<'all' | 'live' | 'upcoming'>('all');

  const topSeason = mounted ? live.find((o) => o.kind === 'seasonal') ?? live[0] : null;
  const displayLiveCount = mounted ? live.length : BASELINE_OFFERS.length;

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Deals & Offers' }]}
        eyebrow={
          <>
            <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Live &amp; Upcoming Deals
          </>
        }
        title={
          <>
            Deals and offers on <span className="text-gradient">Activity Analytics</span>
          </>
        }
        subtitle="Save with active seasonal festival discounts, annual billing savings, free migration, and scheduled upcoming campaigns. Evaluated dynamically from our shared offers schedule."
        aside={
          <div className="flex h-64 items-center justify-center rounded-2xl border border-line bg-gradient-to-br from-indigo-50 via-blue-100 to-indigo-200 sm:h-80 dark:from-[#0f0f2a] dark:via-[#0e1d4a] dark:to-[#4338ca]">
            <div className="px-6 text-center text-slate-900 dark:text-white">
              <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-sky-300 text-[#0f0f2a] shadow-2xl shadow-blue-500/30 ring-8 ring-white/60 dark:ring-white/10">
                <Gift className="h-12 w-12" />
              </span>
              <p className="mt-5 text-lg font-bold">
                {topSeason?.badge ? `${topSeason.badge} Live Now` : 'Up to 25% off'}
              </p>
              <p className="mt-1 text-sm text-slate-700 dark:text-blue-100/80">
                {displayLiveCount} Active Deals{mounted ? ` · ${upcoming.length} Upcoming` : ''}
              </p>
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => openOffers('all')}
            className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110"
          >
            <Gift className="h-4 w-4" /> Open Live Offers
          </button>
          <button
            type="button"
            onClick={() => openLead('demo-call')}
            className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl border border-line px-6 text-sm font-semibold text-fg transition hover:border-fg/40 hover:bg-fg/5"
          >
            <CalendarClock className="h-4 w-4" /> Request a demo call
          </button>
        </div>
      </PageHero>

      <section className="container-x py-16" aria-labelledby="offers-title">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div>
            <h2 id="offers-title" className="text-3xl font-bold text-fg">
              <Accent>Live &amp; Upcoming Offers</Accent>
            </h2>
            <p className="mt-2 text-muted">
              Pick an active offer to claim now, or preview upcoming festival and calendar deals.
            </p>
          </div>
          {mounted && (
            <div
              role="tablist"
              aria-label="Filter deals page offers"
              className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-card-2 p-1"
            >
              {(
                [
                  { id: 'all', label: `All (${live.length + upcoming.length})` },
                  { id: 'live', label: `Live Now (${live.length})` },
                  { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    'focus-ring rounded-lg px-3.5 py-1.5 text-xs font-bold transition',
                    filter === tab.id
                      ? 'bg-bg text-fg shadow-xs ring-1 ring-line dark:bg-indigo-500/25 dark:text-white'
                      : 'text-muted hover:text-fg',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Offers Section */}
        {(filter === 'all' || filter === 'live') && (
          <div id="live-offers" className="mt-10 scroll-mt-28">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Live Offers · Active Now ({displayLiveCount})
            </h3>
            {mounted ? (
              live.length > 0 ? (
                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {live.map((item) => (
                    <DealCard key={item.id} item={item} now={now} onLead={openLead} />
                  ))}
                </div>
              ) : (
                <p className="mt-5 rounded-2xl border border-line bg-card p-6 text-center text-muted">
                  No active offers are running today.{' '}
                  <Link to="/pricing" className="font-semibold text-brand hover:underline">
                    See plans
                  </Link>
                </p>
              )
            ) : hasActiveDeals ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {BASELINE_OFFERS.map((o) => (
                  <article key={o.id} className="flex h-full flex-col rounded-2xl border border-line bg-card p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                        <o.icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-300">
                        {o.tag}
                      </span>
                    </div>
                    <h4 className="mt-4 text-lg font-bold text-fg">
                      <TC>{o.title}</TC>
                    </h4>
                    <p className="mt-2 flex-1 text-[15px] leading-7 text-muted">{o.text}</p>
                    <p className="mt-3 text-xs text-subtle">{o.terms}</p>
                  </article>
                ))}
              </div>
            ) : null}
          </div>
        )}

        {/* Upcoming Offers Section */}
        {mounted && (filter === 'all' || filter === 'upcoming') && (
          <div id="upcoming-offers" className="mt-14 scroll-mt-28">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-indigo-700 dark:text-indigo-300">
              <CalendarClock className="h-4 w-4" aria-hidden="true" />
              Upcoming Scheduled Offers ({upcoming.length})
            </h3>
            <p className="mt-1 text-sm text-muted">
              Calendar, festival and quarterly campaigns scheduled next on Vozango.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((item) => (
                <DealCard key={item.id} item={item} now={now} onLead={openLead} />
              ))}
            </div>
          </div>
        )}

        {DEALS_URL && (
          <p className="mt-10 text-center text-sm text-muted">
            More offers are available on our partner platform listings.{' '}
            <a
              href={DEALS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
            >
              See partner offers <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </p>
        )}

        <div className="mt-12 flex flex-col items-center justify-center gap-4 border-t border-line pt-8 sm:flex-row sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-muted">
            <ShieldCheck className="h-4 w-4 text-brand" /> SOC 2 Type II and ISO 27001 certified. Cancel monthly plans any time.
          </p>
          <PaymentIcons label="We accept" />
        </div>
      </section>

      <PageFaq
        faqs={FAQS}
        subtitle="Quick answers about our offers, eligibility and how to claim them. Can’t find yours? Our team is one message away."
        className="mt-0 pb-20"
      />
    </>
  );
}
