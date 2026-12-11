import { Link } from 'react-router-dom';
import { ArrowRight, Check, Gift, Globe2 } from 'lucide-react';
import { Stagger, StaggerItem } from '../ui/Reveal';
import { Button } from '../ui/Button';
import { CurrencySwitcher } from '../ui/CurrencySwitcher';
import { useModals } from '../../hooks/useModals';
import { formatPlanMoney, useCurrency } from '../../lib/currency';
import { openExternalAuth } from '../../lib/authLinks';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';
import { PLAN_CURRENCY, PLANS, TOP_PLAN } from '../../data/plans.config';

/**
 * Currency switcher + one card per plan in data/plans.config.ts (generated from the Vetra app's sign-up
 * catalogue), so these cards always match the "Choose a Plan" step after Sign Up: same IDs, names, order,
 * prices, limits, features and the same Recommended plan. Each card's button signs up with that plan
 * (plan, packageId, billing, source=pricing, returnTo). Shared by /pricing and the landing page;
 * `offers` adds the inline Offers button (/pricing only).
 */
export function PlanCards({ offers = false }: { offers?: boolean }) {
  const { openLead } = useModals();
  const currency = useCurrency();
  const exact = currency === PLAN_CURRENCY;
  return (
    <>
        <div className="mb-10 flex flex-col items-center gap-2 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-sm font-medium text-muted">Currency</span>
            <CurrencySwitcher value={currency} />
            {offers && (
              <Link to="/deals" className="focus-ring inline-flex items-center gap-2 rounded-full border border-indigo-400/40 bg-indigo-500/15 px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-500/25 dark:text-indigo-200" aria-label="Offers: see this month's deals">
                <Gift className="h-4 w-4" aria-hidden="true" />Offers
              </Link>
            )}
          </div>
          <p className="min-h-4 text-xs text-subtle">
            {exact ? `Plans are billed monthly in ${PLAN_CURRENCY}.` : `Plans are billed monthly in ${PLAN_CURRENCY}. ${currency} amounts are estimates at a fixed rate; you pay the ${PLAN_CURRENCY} price.`}
          </p>
        </div>
        <Stagger className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p) => (
            <StaggerItem key={p.planId} className={cn('glass relative flex flex-col p-7', p.recommended && 'border-brand/60 ring-1 ring-brand/40')}>
              {p.recommended && <span className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-brand to-pulse px-3 py-1 text-xs font-semibold text-white">Recommended</span>}
              <h3 className="text-lg font-semibold text-fg"><TC>{p.name}</TC></h3>
              <p className="mt-1 min-h-10 text-sm text-muted">{p.description}</p>
              <p className="mt-6">
                {p.isTrial
                  ? <><span className="text-4xl font-bold text-fg">Free</span> <span className="text-sm text-subtle">for {p.trialDays} days</span></>
                  : <><span className="text-4xl font-bold text-fg">{exact ? '' : '≈ '}{formatPlanMoney(p.price.monthly, p.currency, currency)}</span> <span className="text-sm text-subtle">/ month</span></>}
              </p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {p.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-muted"><Check className="mt-0.5 h-4 w-4 shrink-0 text-growth" />{f}</li>)}
              </ul>
              <Button className="mt-8 w-full" variant={p.recommended ? 'primary' : 'secondary'} onClick={() => openExternalAuth('signup', { planId: p.planId, source: 'pricing' })}>{p.cta}</Button>
            </StaggerItem>
          ))}
        </Stagger>
        <p className="mt-6 text-center text-sm text-muted">
          Need more than {TOP_PLAN.name}? <button type="button" onClick={() => openLead('demo-call')} className="focus-ring rounded font-semibold text-brand underline-offset-2 hover:underline dark:text-indigo-300">Talk to our team</button> about a custom plan.
        </p>
    </>
  );
}

/** Link card to the Fair Pricing (country-based pricing) page. */
export function FairPricePromo({ className }: { className?: string }) {
  return (
    <Link to="/pricing/fair-price-guarantee" className={cn('glass group flex flex-col items-start justify-between gap-4 p-6 transition-colors hover:border-brand/50 sm:flex-row sm:items-center sm:p-7', className)}>
      <span className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand"><Globe2 className="h-5 w-5" /></span>
        <span>
          <span className="block text-lg font-semibold text-fg">Fair Pricing</span>
          <span className="mt-1 block text-sm leading-6 text-muted">Country-based pricing linked to GDP per capita, so teams in every economy pay a fair price.</span>
        </span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-brand">See Your Country <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
    </Link>
  );
}
