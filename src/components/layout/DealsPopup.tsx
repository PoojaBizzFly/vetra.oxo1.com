import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, m as motion } from 'framer-motion';
import { ArrowRight, Gift, X } from 'lucide-react';
import { useModals, type LeadKind } from '../../hooks/useModals';
import { lockScroll } from '../../lib/smoothScroll';
import { useT } from '../../i18n';
import { TC } from '../../lib/titleCase';
import { cn } from '../../lib/utils';
import { externalAuth, SIGNUP_URL } from '../../lib/authLinks';
import { formatOfferDate, getCategorizedOffers, hasActiveDeals, type UnifiedOffer } from '../../data/deals';
import { Countdown, PromoCode, claimSeason, goToDeals, useCategorizedOffers } from '../sections/DealsOffers';

/** sessionStorage key: set once the visitor closes (or acts on) the auto pop-up; from then on only the docked button shows until clicked. */
export const DEALS_POPUP_KEY = 'vozango:deals-popup-dismissed';
/** The /landing_page promo pop-up's own key: if that one already interrupted this session, start docked. */
const LANDING_PROMO_KEY = 'vozango-promo-dismissed';
const PRELOADER_KEY = 'vozango:preloaded';
/** Pages with their own offer pop-up: the auto pop-up waits, and the landing tour hides the docked button too. */
const NO_AUTO_POPUP = new Set(['/pricing/deals_and_offers', '/landing_page']);
const NO_DOCK = new Set(['/landing_page']);
/** The pop-up shows only the top live offer (seasonal first); the rest are on /pricing/deals_and_offers. */
const POPUP_MAX_OFFERS = 1;
/** Pause after the preloader before the pop-up opens automatically. */
const OPEN_DELAY_MS = 900;

const seen = () => {
  try { return sessionStorage.getItem(DEALS_POPUP_KEY) === '1' || sessionStorage.getItem(LANDING_PROMO_KEY) === '1'; } catch { return false; }
};
const preloaderDone = () => {
  try { return sessionStorage.getItem(PRELOADER_KEY) === '1'; } catch { return true; }
};

function OfferRow({
  item,
  now,
  onNavigate,
  onOpenLead,
}: {
  item: UnifiedOffer;
  now: number;
  onNavigate: (path: string) => void;
  onOpenLead: (kind: LeadKind) => void;
}) {
  const isLive = item.status === 'live';

  const renderCta = () => {
    const cls =
      'focus-ring inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition';
    if (item.cta.claimCode) {
      return (
        <button
          type="button"
          onClick={() => claimSeason(item.cta.claimCode!)}
          className={cn(
            cls,
            'bg-gradient-to-r from-brand to-pulse text-white shadow-sm shadow-brand/25 hover:brightness-110',
          )}
        >
          {item.cta.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      );
    }
    if (item.cta.to === SIGNUP_URL) {
      return (
        <a
          {...externalAuth('signup', () => onNavigate('/pricing#plans'))}
          className={cn(
            cls,
            'bg-gradient-to-r from-brand to-pulse text-white shadow-sm shadow-brand/25 hover:brightness-110',
          )}
        >
          {item.cta.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      );
    }
    if (item.cta.lead) {
      return (
        <button
          type="button"
          onClick={() => onOpenLead(item.cta.lead!)}
          className={cn(
            cls,
            'border border-line bg-bg text-fg hover:border-brand/50 hover:bg-brand/[0.06]',
          )}
        >
          {item.cta.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => onNavigate(item.cta.to || item.path || '/pricing#deals-offers')}
        className={cn(
          cls,
          isLive
            ? 'border border-line bg-bg text-fg hover:border-brand/50 hover:bg-brand/[0.06]'
            : 'border border-indigo-500/25 bg-indigo-500/10 text-indigo-700 hover:bg-indigo-500/15 dark:border-indigo-400/30 dark:text-indigo-200',
        )}
      >
        {item.cta.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    );
  };

  return (
    <article
      className={cn(
        'rounded-2xl border p-4 transition-colors',
        isLive
          ? 'border-line bg-card/85 hover:border-emerald-500/40'
          : 'border-line bg-card-2/60 hover:border-indigo-400/45',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span
            className={cn(
              'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
              isLive
                ? 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
            )}
          >
            {item.emoji ? (
              <span aria-hidden="true" className="text-lg leading-none">
                {item.emoji}
              </span>
            ) : (
              <item.icon className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider',
                  isLive
                    ? 'border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300'
                    : 'border border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/30 dark:text-indigo-300',
                )}
              >
                {isLive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                )}
                {isLive ? 'Live' : 'Upcoming'} · {item.tag}
              </span>
              <span className="rounded-full border border-amber-500/30 bg-amber-400/15 px-2 py-0.5 text-[10.5px] font-bold text-amber-800 dark:border-amber-400/25 dark:text-amber-200">
                {item.badge}
              </span>
            </div>

            <h3 className="mt-2 text-sm font-bold text-fg sm:text-[15px]">
              <TC>{item.title}</TC>
            </h3>
            <p className="mt-0.5 text-xs leading-5 text-muted sm:text-[13px]">{item.short}</p>
            <p className="mt-1.5 text-[11.5px] font-medium text-subtle">{item.validityLabel}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center">{renderCta()}</div>
      </div>

      {isLive && item.code && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <PromoCode code={item.code} />
          {item.endsAt && (
            <Countdown
              to={item.endsAt}
              now={now}
              className="[&>span]:min-w-[2.65rem] [&>span]:px-1.5 [&>span]:py-1 [&_b]:text-sm [&_small]:text-[9px]"
            />
          )}
        </div>
      )}

      {!isLive && item.code && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-2 text-[11px] text-subtle">
          <span>
            Scheduled code:{' '}
            <code className="rounded bg-card px-1.5 py-0.5 font-mono font-bold text-fg">
              {item.code}
            </code>
          </span>
          <span>{item.terms}</span>
        </div>
      )}
    </article>
  );
}

/**
 * Dynamic Offers Modal/Drawer and Docked Floating Pill.
 * - Shows LIVE offers only, evaluated against today's date via `useCategorizedOffers` (data/deals.ts), the
 *   same source as `/pricing/deals_and_offers` (live + upcoming), `/pricing#deals-offers` and the footer Deals group.
 * - "See All Offers" opens `/pricing/deals_and_offers` for the full live + upcoming list.
 * - Clicking the floating pill opens this drawer directly (instead of hardcoding only Christmas).
 */
export function DealsPopup() {
  const tr = useT();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const {
    lead,
    searchOpen,
    openLead,
    offersOpen,
    openOffers,
    closeOffers,
  } = useModals();

  const [docked, setDocked] = useState(false);
  const { live, upcoming, now, mounted } = useCategorizedOffers(offersOpen);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const anyDeal = hasActiveDeals || live.length > 0 || upcoming.length > 0;

  // Auto-open once per browser session (if not dismissed and not on /pricing/deals_and_offers or /landing_page), else show docked pill.
  useEffect(() => {
    if (seen()) {
      setDocked(true);
      return;
    }
    let timer = 0;
    const started = Date.now();
    const wait = () => {
      if (preloaderDone() || Date.now() - started > 7000) {
        timer = window.setTimeout(() => {
          // The pop-up lists live offers only, so it opens by itself only while at least one is live.
          if (NO_AUTO_POPUP.has(pathname) || lead || searchOpen || getCategorizedOffers(Date.now()).live.length === 0) {
            setDocked(true);
          } else {
            lastFocus.current = document.activeElement as HTMLElement | null;
            openOffers('all');
          }
        }, OPEN_DELAY_MS);
      } else {
        timer = window.setTimeout(wait, 250);
      }
    };
    wait();
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dock = useCallback(
    (restoreFocus = true) => {
      try {
        sessionStorage.setItem(DEALS_POPUP_KEY, '1');
      } catch {
        /* storage blocked */
      }
      closeOffers();
      setDocked(true);
      if (restoreFocus) lastFocus.current?.focus?.();
    },
    [closeOffers],
  );

  const navigateAndDock = (to: string) => {
    dock(false);
    if (to === '/pricing#deals-offers') goToDeals(navigate);
    else navigate(to);
  };

  // Close drawer on route change so it behaves naturally on navigation.
  useEffect(() => {
    if (offersOpen) dock(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!offersOpen) return;
    lockScroll(true);
    const f = window.setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        dock();
        return;
      }
      if (e.key !== 'Tab' || !cardRef.current) return;
      const items = cardRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(f);
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
    };
  }, [offersOpen, dock]);

  // Lift docked floating pill above the footer copyright bar while that bar is visible.
  const [lift, setLift] = useState(0);
  useEffect(() => {
    if (!docked) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const bar = document.querySelector('[data-footer-bar]')?.getBoundingClientRect();
        setLift(
          bar
            ? Math.round(Math.max(0, Math.min(bar.height, window.innerHeight - bar.top)))
            : 0,
        );
      });
    };
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [docked, pathname]);

  const showPopup = offersOpen && !lead && !searchOpen;
  const showDock = (docked || !offersOpen) && anyDeal && !NO_DOCK.has(pathname) && !showPopup;

  // The docked pill shows only the gift icon and "Offers": no live count or status dot.
  const dockLabel = tr('Offers');

  const todayLabel = mounted ? formatOfferDate(new Date(now)) : '';

  return (
    <>
      <AnimatePresence>
        {showPopup && (
          <motion.div
            className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
          >
            <div
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm dark:bg-[#030512]/75"
              onClick={() => dock()}
              aria-hidden="true"
            />
            <motion.div
              ref={cardRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="deals-pop-title"
              aria-describedby="deals-pop-desc"
              style={{ transformOrigin: 'bottom left' }}
              initial={{ y: 36, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, x: 0, opacity: 1, scale: 1 }}
              exit={{
                x: '-38vw',
                y: '34vh',
                scale: 0.14,
                opacity: 0,
                transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] },
              }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-line bg-bg shadow-2xl sm:rounded-3xl"
              data-lenis-prevent
            >
              {/* Modal Header */}
              <div className="relative shrink-0 overflow-hidden border-b border-line bg-gradient-to-br from-indigo-50/90 via-amber-50/50 to-bg px-6 pb-5 pt-6 dark:from-indigo-500/12 dark:via-amber-500/6 sm:px-7">
                <div
                  className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/15"
                  aria-hidden="true"
                />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => dock()}
                  aria-label={tr('Close offers')}
                  className="focus-ring absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-bg/80 text-muted transition hover:rotate-90 hover:text-fg"
                >
                  <X className="h-4 w-4" />
                </button>

                <div className="relative flex flex-wrap items-center gap-2 pr-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                    {tr('Live Offers')}
                  </span>
                  {todayLabel && (
                    <span className="rounded-full border border-line bg-card/80 px-2.5 py-1 text-[11px] font-medium text-subtle">
                      {todayLabel}
                    </span>
                  )}
                </div>

                <h2
                  id="deals-pop-title"
                  className="relative mt-3 pr-10 text-xl font-bold text-fg sm:text-2xl"
                >
                  <TC>Live Vozango Offers</TC>
                </h2>
                <p id="deals-pop-desc" className="relative mt-1 text-xs leading-5 text-muted sm:text-sm">
                  {tr(
                    'Offers you can claim today. Upcoming festival and calendar deals are on the Deals page.',
                  )}
                </p>

              </div>

              {/* Scrollable Offers Body */}
              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-5 sm:px-7">
                {/* Live offers only, evaluated against today's date (data/deals.ts). Upcoming ones live on /pricing/deals_and_offers. */}
                <section aria-label={tr('Live Offers')}>
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                    {tr('Live Offers · Active Now')}
                  </h3>
                  {live.length > 0 ? (
                    <div className="space-y-3">
                      {live.slice(0, POPUP_MAX_OFFERS).map((item) => (
                        <OfferRow
                          key={item.id}
                          item={item}
                          now={now}
                          onNavigate={navigateAndDock}
                          onOpenLead={(kind) => {
                            dock(false);
                            openLead(kind);
                          }}
                        />
                      ))}
                    </div>
                  ) : null}
                  {live.length > POPUP_MAX_OFFERS && (
                    <button type="button" onClick={() => navigateAndDock('/pricing/deals_and_offers#live-offers')}
                      className="focus-ring mt-3 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand hover:underline dark:text-indigo-300">
                      {live.length - POPUP_MAX_OFFERS === 1
                        ? tr('+1 more live offer on the Deals page')
                        : tr('+{n} more live offers on the Deals page', { n: live.length - POPUP_MAX_OFFERS })} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  {live.length === 0 && (
                    <p className="rounded-2xl border border-line bg-card p-4 text-sm text-muted">
                      {tr('No offers are live right now. See all offers for the upcoming dates.')}
                    </p>
                  )}
                </section>
              </div>

              {/* Footer Actions */}
              <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-line bg-bg/95 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <button
                  type="button"
                  onClick={() => dock()}
                  className="focus-ring h-10 rounded-xl px-4 text-sm font-semibold text-muted transition hover:bg-fg/5 hover:text-fg"
                >
                  {tr('Maybe later')}
                </button>
                <button
                  type="button"
                  onClick={() => navigateAndDock('/pricing/deals_and_offers')}
                  className="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-pulse px-5 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:brightness-110"
                >
                  {tr('See All Offers')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Docked Floating Pill (Bottom-Left) — clicking opens the Live Offers pop-up */}
      <AnimatePresence>
        {showDock && (
          <motion.button
            key="deals-dock"
            type="button"
            onClick={() => {
              lastFocus.current = document.activeElement as HTMLElement | null;
              openOffers('all');
            }}
            initial={{ opacity: 0, scale: 0.6, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: -lift }}
            exit={{ opacity: 0, scale: 0.6, y: 12 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', damping: 24, stiffness: 320 }}
            className={cn(
              'deals-dock focus-ring fixed bottom-3 left-3 z-50 inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3',
              'bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 text-[13px] font-semibold leading-none text-white shadow-md shadow-blue-900/25 ring-1 ring-inset ring-white/20',
              'transition-shadow hover:shadow-lg hover:shadow-blue-600/35 sm:bottom-4 sm:left-4 sm:px-3.5',
            )}
            aria-label={tr('Open Live and Upcoming Offers modal')}
            title={dockLabel}
          >
            <Gift className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" strokeWidth={2.2} aria-hidden="true" />
            <span className="whitespace-nowrap">{dockLabel}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
