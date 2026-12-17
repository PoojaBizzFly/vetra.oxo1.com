import { Link } from 'react-router-dom';
import { CalendarClock, Check, Globe2, MessageSquare } from 'lucide-react';
import { Stagger, StaggerItem } from '../ui/Reveal';
import { Button } from '../ui/Button';
import { formatPlanMoney, useCountry } from '../../lib/currency';
import { openExternalAuth } from '../../lib/authLinks';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';
import { PLAN_CURRENCY, TRIAL_DAYS } from '../../data/plans.config';
import { CUSTOM_EXTRAS, TIERS, type Tier } from '../../data/pricingTiers';
import { useT } from '../../i18n';

const ctaCls = 'focus-ring inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition';

/**
 * The three pricing tiers (Free, Pro, Custom) side by side, Pro highlighted in the middle. Free and Pro sign up with the app plan
 * behind them (data/pricingTiers.ts); Custom goes to sales or a demo. Prices show in the visitor's local currency,
 * detected from their IP address. Shared by /pricing and the landing page.
 */
export function PlanCards({ showDemo = true }: { showDemo?: boolean }) {
  const country = useCountry();
  const currency = country.currency;
  const exact = currency === PLAN_CURRENCY;
  const t = useT();
  const money = (tier: Tier, amount = tier.plan.price.monthly) => formatPlanMoney(amount, tier.plan.currency, currency);

  return (
    <>
      <p className="mb-10 flex min-h-5 flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-subtle" aria-live="polite">
        <Globe2 className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
        {country.source === 'default'
          ? t('Plans are billed monthly in {cur}.', { cur: PLAN_CURRENCY })
          : <>
              <span>{t('Prices shown in {cur} for {country}.', { cur: currency, country: country.name })}</span>
              <span>{exact ? t('Plans are billed monthly in {cur}.', { cur: PLAN_CURRENCY }) : t('{cur} amounts are estimates at {rate}; you pay the {base} price.', { cur: currency, base: PLAN_CURRENCY, rate: country.liveRates ? t("today's exchange rate") : t('a fixed exchange rate') })}</span>
            </>}
      </p>

      <Stagger className="mx-auto grid w-full max-w-6xl grid-cols-1 items-stretch gap-5 md:grid-cols-3">
        {TIERS.map((tier) => {
          const p = tier.plan;
          const custom = tier.key === 'custom';
          return (
            <StaggerItem key={tier.key} className={cn('glass relative flex flex-col p-7', tier.popular && 'border-brand/60 ring-1 ring-brand/40', custom && 'bg-gradient-to-b from-indigo-500/[.06] to-transparent')}>
              {tier.popular && <span data-fx-figure className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-brand to-pulse px-3 py-1 text-xs font-semibold text-white">{t('Most popular')}</span>}
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-fg"><TC>{tier.label}</TC></h3>
              </div>
              <p className="mt-1 min-h-10 text-sm text-muted">{t(tier.tagline)}</p>

              <p className="mt-6 min-h-[3.25rem]" data-fx-figure>
                {custom
                  ? <><span className="text-4xl font-bold text-fg">{t('Custom')}</span><span className="mt-1 block text-sm text-subtle">{t('from {price} / month', { price: `${exact ? '' : '≈ '}${money(tier)}` })}</span></>
                  : p.isTrial
                  ? <><span className="text-4xl font-bold text-fg">{money(tier, 0)}</span> <span className="text-sm text-subtle">{t('free for {n} days', { n: p.trialDays || TRIAL_DAYS })}</span></>
                  : <><span className="text-4xl font-bold text-fg">{exact ? '' : '≈ '}{money(tier)}</span> <span className="text-sm text-subtle">{t('/ month')}</span></>}
              </p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {(custom ? [t('Everything in Pro, plus:'), ...CUSTOM_EXTRAS] : p.features).map((f, i) => (
                  <li key={f} className={cn('flex items-start gap-2 text-sm', custom && i === 0 ? 'font-semibold text-fg' : 'text-muted')}>
                    {!(custom && i === 0) && <Check className="mt-0.5 h-4 w-4 shrink-0 text-growth" aria-hidden="true" />}{custom ? t(f) : f}
                  </li>
                ))}
              </ul>

              {custom ? (
                <div className="mt-8 grid gap-2.5">
                  <Link to="/contact-us?topic=sales" className={cn(ctaCls, 'bg-gradient-to-r from-brand to-pulse text-white shadow-lg shadow-brand/25 hover:brightness-110')}>
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />{t('Contact Sales')}
                  </Link>
                  {showDemo && (
                    <Link to="/book-a-demo" className={cn(ctaCls, 'border border-line text-fg hover:border-brand/50 hover:bg-fg/5')}>
                      <CalendarClock className="h-4 w-4" aria-hidden="true" />{t('Book a Demo')}
                    </Link>
                  )}
                </div>
              ) : (
                <Button className="mt-8 w-full" variant={tier.popular ? 'primary' : 'secondary'} onClick={() => openExternalAuth('signup', { planId: p.planId, source: 'pricing' })}>
                  {p.isTrial ? t('Start for free') : t('Choose {plan}', { plan: tier.label })}
                </Button>
              )}
            </StaggerItem>
          );
        })}
      </Stagger>
      <p className="mt-6 text-center text-sm text-muted">
        {t('Want the full side-by-side?')} <Link to="/pricing/compare" className="focus-ring rounded font-semibold text-brand underline-offset-2 hover:underline dark:text-indigo-300">{t('Compare every plan')}</Link>
        <span aria-hidden="true"> · </span>
        <Link to="/pricing/custom" className="focus-ring rounded font-semibold text-brand underline-offset-2 hover:underline dark:text-indigo-300">{t('Get a custom quote')}</Link>
      </p>
    </>
  );
}
