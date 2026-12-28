import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Clock, Globe2, ReceiptText, ShieldCheck, TrendingUp } from 'lucide-react';
import { Stagger, StaggerItem } from '../ui/Reveal';
import { useModals } from '../../hooks/useModals';
import { externalAuth, SIGNUP_URL } from '../../lib/authLinks';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';
import { PLAN_CURRENCY } from '../../data/plans.config';
import { useT } from '../../i18n';
import { daysLeft, highlightedOffers, type Offer } from '../../data/deals';
import { useToday } from '../../hooks/useToday';
import { istDayStart } from '../../lib/istDate';

const GUARANTEES = [
  { icon: ReceiptText, title: 'Transparent billing', text: 'One monthly price per plan in {cur}, shown before you sign up. GST is itemised on every invoice.' },
  { icon: BadgeCheck, title: 'Zero hidden fees', text: 'No setup or onboarding fees. What you see on this page is what you pay, plus GST.' },
  { icon: TrendingUp, title: 'Flexible scaling', text: 'Move up or down a plan from billing settings as your usage changes. Cancel monthly plans any time.' },
];

/** "Fair Pricing Guarantee" block for the pricing section. */
export function FairPricingGuarantee({ className }: { className?: string }) {
  const t = useT();
  return (
    <section aria-labelledby="fair-guarantee-title" className={cn('glass relative overflow-hidden p-6 sm:p-8', className)}>
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" aria-hidden="true" />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />{t('Guaranteed')}
          </span>
          <h3 id="fair-guarantee-title" className="mt-3 text-2xl font-bold text-fg"><TC>Fair Pricing Guarantee</TC></h3>
          <p className="mt-2 text-[15px] leading-7 text-muted">{t('Honest prices on every plan, with country-based pricing linked to GDP per capita so teams in every economy pay a fair price.')}</p>
          <Link to="/pricing/fair-price-guarantee" className="group mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline dark:text-indigo-300">
            <Globe2 className="h-4 w-4" aria-hidden="true" />{t('See your country’s price')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid flex-1 gap-4 sm:grid-cols-3 lg:max-w-3xl">
          {GUARANTEES.map((g) => (
            <li key={g.title} className="rounded-2xl border border-line bg-card/70 p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><g.icon className="h-5 w-5" aria-hidden="true" /></span>
              <p className="mt-3 font-semibold text-fg"><TC>{g.title}</TC></p>
              <p className="mt-1 text-sm leading-6 text-muted">{t(g.text, { cur: PLAN_CURRENCY })}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The offer's action: sign up, an internal page, or a lead form. */
export function OfferCta({ o, className, onBefore }: { o: Offer; className: string; onBefore?: () => void }) {
  const { openLead } = useModals();
  const inner = <>{o.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" /></>;
  if (o.cta.to === SIGNUP_URL) return <a {...externalAuth('signup', onBefore)} className={className}>{inner}</a>;
  if (o.cta.to) return <Link to={o.cta.to} onClick={onBefore} className={className}>{inner}</Link>;
  return <button type="button" onClick={() => { onBefore?.(); openLead(o.cta.lead!); }} className={className}>{inner}</button>;
}

/** Active offers inside the pricing section. Renders nothing when no promotion is live. */
export function DealHighlights({ className }: { className?: string }) {
  const t = useT();
  const now = istDayStart(useToday());
  const offers = highlightedOffers(now);
  if (offers.length === 0) return null;
  return (
    <section aria-labelledby="pricing-offers-title" className={className}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">{t('Active offers')}</p>
          <h3 id="pricing-offers-title" className="mt-1 text-2xl font-bold text-fg"><TC>Save more on your plan</TC></h3>
        </div>
        <Link to="/pricing/deals_and_offers" className="group inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline dark:text-indigo-300">{t('All offers and terms')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
      </div>
      <Stagger className="mt-5 grid gap-4 md:grid-cols-3">
        {offers.map((o) => {
          const left = daysLeft(o, now);
          return (
            <StaggerItem key={o.id} className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-50 via-card to-card p-5 transition hover:-translate-y-1 hover:border-amber-400/60 hover:shadow-lg hover:shadow-amber-500/10 dark:from-amber-500/10">
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-600 dark:text-amber-300"><o.icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-200">{o.tag}</span>
              </div>
              <p className="mt-4 font-semibold text-fg"><TC>{o.title}</TC></p>
              <p className="mt-1 flex-1 text-sm leading-6 text-muted">{o.short}</p>
              {left !== null && <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-300"><Clock className="h-3.5 w-3.5" />{t(left === 0 ? 'Ends today' : left === 1 ? 'Ends in 1 day' : 'Ends in {n} days', { n: left })}</p>}
              <p className="mt-2 text-xs text-subtle">{o.terms}</p>
              <OfferCta o={o} className="focus-ring mt-4 inline-flex items-center gap-1.5 self-start text-sm font-bold text-brand transition hover:gap-2.5 dark:text-indigo-300" />
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

/** Guarantee + offers, placed under the plan cards on /pricing and the landing page's pricing section. */
export function PricingAssurance({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-10', className)}>
      <FairPricingGuarantee />
      <DealHighlights />
    </div>
  );
}
