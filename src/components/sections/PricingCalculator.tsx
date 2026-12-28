import { planLabel } from '../../data/pricingTiers';
import { useMemo, useState } from 'react';
import { m as motion } from 'framer-motion';
import { Check, Sparkles, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { useModals } from '../../hooks/useModals';
import { openExternalAuth } from '../../lib/authLinks';
import { cn, formatNumber } from '../../lib/utils';
import { formatPlanMoney, useCurrency } from '../../lib/currency';
import { TC } from '../../lib/titleCase';
import { PAID_PLANS, PLAN_CURRENCY, TOP_PLAN, TRIAL_DAYS, type Plan } from '../../data/plans.config';

/**
 * Plan finder for /pricing. It recommends the smallest paid plan whose limits (from data/plans.config.ts,
 * i.e. the Vozango app's own catalogue) fit the visitor's monthly events, users and applications. Prices and
 * limits are never typed here, so the finder cannot disagree with the plan cards or the app.
 */
const MIN = 10_000;
const MAX = TOP_PLAN.limits.maxEventsPerMonth * 2;
const STEPS = 200;

function toVolume(pos: number) {
  if (pos >= STEPS) return MAX;
  const v = Math.exp(Math.log(MIN) + (pos / STEPS) * (Math.log(MAX) - Math.log(MIN)));
  const mag = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  return Math.round(v / mag) * mag;
}
const toPos = (volume: number) => Math.round(((Math.log(volume) - Math.log(MIN)) / (Math.log(MAX) - Math.log(MIN))) * STEPS);

/** Smallest paid plan that fits, or null when the needs go beyond the top plan. */
export function findPlan(events: number, users: number, apps: number): Plan | null {
  return PAID_PLANS.find((p) => events <= p.limits.maxEventsPerMonth && users <= p.limits.maxUsers && apps <= p.limits.maxApplications) ?? null;
}

const PRESETS = [...PAID_PLANS.map((p) => p.limits.maxEventsPerMonth), MAX];

export function PricingCalculator() {
  const { openLead } = useModals();
  const currency = useCurrency();
  const exact = currency === PLAN_CURRENCY;
  const [pos, setPos] = useState(toPos(PAID_PLANS[1]?.limits.maxEventsPerMonth ?? PAID_PLANS[0].limits.maxEventsPerMonth));
  const [users, setUsers] = useState(10);
  const [apps, setApps] = useState(3);
  const events = toVolume(pos);
  const plan = useMemo(() => findPlan(events, users, apps), [events, users, apps]);
  const custom = plan === null;

  const checks = plan ? [
    [`${formatNumber(plan.limits.maxEventsPerMonth)} events / month`, events <= plan.limits.maxEventsPerMonth],
    [`${plan.limits.maxUsers} users`, users <= plan.limits.maxUsers],
    [`${plan.limits.maxApplications} applications`, apps <= plan.limits.maxApplications],
  ] as const : [];

  return (
    <div className="glass grid overflow-hidden lg:grid-cols-[1.4fr_1fr]">
      <div className="p-6 sm:p-8">
        <h3 className="text-lg font-semibold text-fg"><TC>Find the right plan</TC></h3>
        <p className="mt-1 text-sm text-muted">Move the sliders to match your usage. We recommend the smallest plan that fits.</p>

        <div className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <label htmlFor="volume" className="text-sm text-muted">Monthly tracked events</label>
            <motion.span key={events} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-mono text-3xl font-bold text-fg">
              {events >= MAX ? `${formatNumber(MAX)}+` : formatNumber(events)}
            </motion.span>
          </div>
          <input id="volume" type="range" min={0} max={STEPS} value={pos} onChange={(e) => setPos(Number(e.target.value))}
            aria-valuetext={`${events.toLocaleString('en-US')} events per month`}
            className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full accent-brand"
            style={{ background: `linear-gradient(90deg, #4f46e5 0%, #818cf8 ${(pos / STEPS) * 100}%, var(--line) ${(pos / STEPS) * 100}%)` }} />
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button key={p} onClick={() => setPos(toPos(p))} className={cn('rounded-lg border px-2.5 py-1 font-mono text-xs transition', Math.abs(events - p) / p < 0.03 ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>
                {p >= MAX ? `${formatNumber(MAX)}+` : formatNumber(p)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div>
            <div className="flex items-end justify-between"><label htmlFor="users" className="text-sm text-muted">Users</label><span className="font-mono text-lg font-semibold text-fg">{users}</span></div>
            <input id="users" type="range" min={1} max={TOP_PLAN.limits.maxUsers + 20} value={users} onChange={(e) => setUsers(Number(e.target.value))} className="mt-3 w-full accent-brand" />
          </div>
          <div>
            <div className="flex items-end justify-between"><label htmlFor="apps" className="text-sm text-muted">Applications</label><span className="font-mono text-lg font-semibold text-fg">{apps}</span></div>
            <input id="apps" type="range" min={1} max={TOP_PLAN.limits.maxApplications + 10} value={apps} onChange={(e) => setApps(Number(e.target.value))} className="mt-3 w-full accent-brand" />
          </div>
        </div>

        <div className="mt-8 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[420px] text-sm">
            <caption className="sr-only">Plan limits compared with your usage</caption>
            <thead><tr className="border-b border-line text-left text-xs text-subtle"><th className="px-4 py-2 font-medium">Plan</th><th className="px-4 py-2 font-medium">Events</th><th className="px-4 py-2 font-medium">Users</th><th className="px-4 py-2 font-medium">Apps</th></tr></thead>
            <tbody>
              {PAID_PLANS.map((p) => (
                <tr key={p.planId} className={cn('border-b border-line last:border-0', plan?.planId === p.planId && 'bg-brand/[0.07]')}>
                  <td className="px-4 py-2 font-medium text-fg">{planLabel(p)}</td>
                  <td className="px-4 py-2 font-mono text-xs text-muted">{formatNumber(p.limits.maxEventsPerMonth)}</td>
                  <td className="px-4 py-2 font-mono text-xs text-muted">{p.limits.maxUsers}</td>
                  <td className="px-4 py-2 font-mono text-xs text-muted">{p.limits.maxApplications}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="relative flex flex-col justify-between border-t border-line bg-gradient-to-br from-brand/15 via-transparent to-pulse/10 p-6 sm:p-8 lg:border-l lg:border-t-0">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold text-brand dark:text-blue-300">
            <Sparkles className="h-3.5 w-3.5" /> Recommended: {custom ? 'Custom plan' : planLabel(plan)}
          </span>
          <div className="mt-6">
            {custom ? (
              <>
                <p className="text-4xl font-bold text-fg">Custom</p>
                <p className="mt-2 text-sm text-muted">Your usage is above Custom’s starting limits. Our team will put together a plan with higher limits.</p>
              </>
            ) : (
              <>
                <p className="text-sm text-muted">Monthly price</p>
                <motion.p key={plan.planId + currency} initial={{ scale: 0.95, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="mt-1 font-mono text-5xl font-bold text-fg">
                  {exact ? '' : '≈ '}{formatPlanMoney(plan.price.monthly, plan.currency, currency)}
                </motion.p>
                <p className="mt-2 text-xs text-subtle">Billed monthly in {plan.currency}{exact ? '' : '; the converted amount is an estimate'}.</p>
              </>
            )}
          </div>
          <ul className="mt-6 space-y-2 text-sm">
            {custom
              ? ['Higher event, user and application limits', 'Everything in Pro', 'A named contact for onboarding'].map((f) => <li key={f} className="flex items-center gap-2 text-muted"><Check className="h-4 w-4 text-growth" />{f}</li>)
              : checks.map(([f, ok]) => <li key={f} className="flex items-center gap-2 text-muted">{ok ? <Check className="h-4 w-4 text-growth" /> : <X className="h-4 w-4 text-rose-500" />}{f}</li>)}
            <li className="flex items-center gap-2 text-muted"><Check className="h-4 w-4 text-growth" />{TRIAL_DAYS}-day free trial before you pay</li>
          </ul>
        </div>
        <Button size="lg" className="mt-8 w-full" onClick={() => (custom ? openLead('demo-call') : openExternalAuth('signup', { planId: plan.planId, source: 'pricing' }))}>
          {custom ? 'Talk to our team' : `Choose ${planLabel(plan)}`}
        </Button>
      </div>
    </div>
  );
}
