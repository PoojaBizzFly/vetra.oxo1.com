import { Check, Minus } from 'lucide-react';
import { Reveal } from '../ui/Reveal';
import { cn } from '../../lib/utils';
import { formatPlanMoney, useCountry } from '../../lib/currency';
import { PLANS, PLAN_CURRENCY, fmtEvents, type Plan } from '../../data/plans.config';
import { tierOf } from '../../data/pricingTiers';
import { useT } from '../../i18n';

/** Comparison rows, generated from the app's plan catalogue (no hardcoded per-plan values). */
const gbs = (mb: number) => (mb >= 1000 ? `${+(mb / 1000).toFixed(1)} GB` : `${mb} MB`);
/** Cell text may be a dictionary template: [template, vars] ("{n} days"), translated at render time. */
type Cell = boolean | string | [string, Record<string, number>];
const MATRIX: [string, (p: Plan) => Cell][] = [
  ['Events per month', (p) => fmtEvents(p.limits.maxEventsPerMonth)],
  ['Users', (p) => String(p.limits.maxUsers)],
  ['Applications', (p) => String(p.limits.maxApplications)],
  ['Data retention', (p) => ['{n} days', { n: p.limits.retentionDays }]],
  ['Reports', (p) => String(p.limits.maxReports)],
  ['Storage', (p) => gbs(p.limits.maxStorageMb)],
  ['AI tokens per month', (p) => fmtEvents(p.limits.maxAiTokensPerMonth)],
  ['API calls per month', (p) => fmtEvents(p.limits.maxApiCallsPerMonth)],
  ['AI assistant', (p) => p.flags.aiAssistant],
  ['Webhooks', (p) => p.flags.webhooks],
  ['Scheduled reports', (p) => p.flags.scheduledReports],
  ['Data export', (p) => p.flags.dataExport],
  ['Custom roles', (p) => p.flags.customRoles],
  ['White-label branding', (p) => p.flags.whiteLabel],
  ['Custom domain', (p) => p.flags.customDomain],
  ['SSO (SAML)', (p) => p.flags.ssoSaml],
  ['Priority support', (p) => p.flags.prioritySupport],
  ['Audit log retention', (p) => ['{n} days', { n: p.flags.auditLogRetentionDays }]],
];

/**
 * Side-by-side plan comparison (Free, Pro and Custom, whose column shows the plan Custom starts from).
 * Prices follow the visitor's detected currency. Used on /pricing and /pricing/compare.
 */
export function CompareTable({ className }: { className?: string }) {
  const t = useT();
  const { currency } = useCountry();
  const exact = currency === PLAN_CURRENCY;
  const price = (p: Plan) => (p.isTrial
    ? t('Free · {n} days', { n: p.trialDays })
    : `${exact ? '' : '≈ '}${formatPlanMoney(p.price.monthly, p.currency, currency)}${tierOf(p).key === 'custom' ? '+' : ''}`);
  return (
    <Reveal className={cn('glass overflow-x-auto', className)}>
      <table className="w-full min-w-[760px] text-sm">
        <caption className="sr-only">{t('Plan comparison: limits and features of each plan')}</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="p-4 text-left font-medium text-subtle">{t('Feature')}</th>
            {PLANS.map((p) => {
              const tier = tierOf(p);
              return (
                <th key={p.planId} scope="col" className={cn('p-4 text-center', tier.popular && 'bg-brand/[.06]')}>
                  <span className="block font-semibold text-fg">{t(tier.label)}</span>
                  {tier.key === 'custom' && <span className="block text-xs font-normal text-subtle">{t('Starting limits')}</span>}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-line">
            <th scope="row" className="p-4 text-left font-normal text-muted">{t('Price per month')}</th>
            {PLANS.map((p) => <td key={p.planId} className={cn('p-4 text-center font-semibold text-fg', tierOf(p).popular && 'bg-brand/[.06]')}>{price(p)}</td>)}
          </tr>
          {MATRIX.map(([label, get]) => (
            <tr key={label} className="border-b border-line last:border-0">
              <th scope="row" className="p-4 text-left font-normal text-muted">{t(label)}</th>
              {PLANS.map((p) => {
                const v = get(p);
                return (
                  <td key={p.planId} className={cn('p-4 text-center', tierOf(p).popular && 'bg-brand/[.06]')}>
                    {v === true ? <Check className="mx-auto h-4 w-4 text-growth" aria-label={t('Included')} /> : v === false ? <Minus className="mx-auto h-4 w-4 text-subtle" aria-label={t('Not included')} /> : <span className="font-medium text-fg">{Array.isArray(v) ? t(v[0], v[1]) : v}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </Reveal>
  );
}
