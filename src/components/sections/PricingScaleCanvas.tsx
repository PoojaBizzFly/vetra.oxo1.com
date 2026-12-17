import { planLabel } from '../../data/pricingTiers';
import { useEffect, useId, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Layers, Sparkles, TrendingUp, Users, Zap } from 'lucide-react';
import { PLANS, PLAN_CURRENCY, TRIAL_DAYS } from '../../data/plans.config';
import { formatPlanMoney, useCurrency } from '../../lib/currency';
import { cn } from '../../lib/utils';

const BAR_HEIGHTS = [30, 46, 70, 96] as const;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * Interactive "Scaling Usage & Plan Tier Ladder" animation for the /pricing hero.
 * Replaces the generic 3D torus with a live growth-bar & curve visual driven by
 * the canonical plans in plans.config.ts and the visitor's selected currency.
 */
export function PricingScaleCanvas({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const reduce = usePrefersReducedMotion();
  const currency = useCurrency();
  const exact = currency === PLAN_CURRENCY;

  // Start on the Recommended plan (Pro, the middle one).
  const defaultIdx = Math.max(0, PLANS.findIndex((p) => p.recommended));
  const [active, setActive] = useState(defaultIdx);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % PLANS.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [reduce, paused]);

  const current = PLANS[active] ?? PLANS[0];
  const gradId = `pricing-scale-grad-${uid}`;

  // Curve node positions aligned to the 4 equal-width columns in viewBox 0..400 x 0..90
  const points = [
    { x: 50, y: 66 },
    { x: 150, y: 50 },
    { x: 250, y: 30 },
    { x: 350, y: 12 },
  ];
  const curvePath = `M${points[0].x},${points[0].y} C100,${points[0].y} 100,${points[1].y} ${points[1].x},${points[1].y} C200,${points[1].y} 200,${points[2].y} ${points[2].x},${points[2].y} C300,${points[2].y} 300,${points[3].y} ${points[3].x},${points[3].y}`;
  const activePt = points[active] ?? points[0];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Interactive pricing tier scaling preview"
    >
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#3b82f6]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#3b82f6]/15"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-2xl border border-line/90 bg-white/85 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-line dark:bg-card/80 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.65),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent dark:via-indigo-400/50"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.07] px-2.5 py-1 text-xs font-medium text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {!reduce && (
                <span className="absolute inline-flex h-full w-full animate-pulse rounded-full bg-brand opacity-40 dark:bg-indigo-400" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand dark:bg-indigo-400" />
            </span>
            <span>Monthly Scale · {currency}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card-2/80 px-2.5 py-1 text-[11px] font-medium text-muted">
            <TrendingUp className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
            <span>{TRIAL_DAYS}-Day Free Trial</span>
          </span>
        </div>

        {/* Scaling Growth Curve + 4 Interactive Tier Bars */}
        <div className="relative mt-4 overflow-hidden rounded-xl border border-line/80 bg-card-2/55 p-3.5 dark:bg-card-2/40">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />

          {/* Smooth scaling curve overlay */}
          <svg
            viewBox="0 0 400 84"
            className="pointer-events-none relative h-14 w-full overflow-visible sm:h-16"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="50%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <path
              d={curvePath}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeOpacity="0.28"
              strokeWidth="2.5"
              strokeDasharray="4 5"
            />
            <path
              d={curvePath}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="2.5"
              strokeLinecap="round"
              className={reduce ? undefined : 'flow-dash'}
            />
            {points.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={i === active ? 5.5 : 3}
                className={i === active ? 'fill-brand dark:fill-indigo-400' : 'fill-brand/35 dark:fill-indigo-400/40'}
              />
            ))}
            {!reduce && (
              <circle cx={activePt.x} cy={activePt.y} r="10" className="fill-brand/20 animate-pulse dark:fill-indigo-400/25" />
            )}
          </svg>

          {/* 4 Tier Bars */}
          <div className="relative mt-1 grid grid-cols-4 items-end gap-2">
            {PLANS.map((plan, idx) => {
              const isSelected = idx === active;
              return (
                <button
                  key={plan.planId}
                  type="button"
                  onClick={() => setActive(idx)}
                  onMouseEnter={() => setActive(idx)}
                  aria-pressed={isSelected}
                  className={cn(
                    'focus-ring group flex flex-col items-center rounded-xl border p-2 text-center transition-all duration-200',
                    isSelected
                      ? 'border-brand/55 bg-card/95 shadow-sm ring-1 ring-brand/20 dark:border-indigo-400/55 dark:bg-card dark:ring-indigo-400/20'
                      : 'border-line/75 bg-card/65 hover:border-brand/35 dark:bg-card/55',
                  )}
                >
                  <div className="flex h-14 w-full items-end justify-center px-1.5 sm:h-16">
                    <div
                      style={{ height: `${BAR_HEIGHTS[idx] ?? 50}%` }}
                      className={cn(
                        'w-full max-w-[38px] rounded-t-lg transition-all duration-300 motion-reduce:transition-none',
                        isSelected
                          ? 'bg-gradient-to-t from-[#4f46e5] via-[#6366f1] to-[#a78bfa] shadow-[0_0_16px_rgba(99,102,241,0.45)]'
                          : 'bg-brand/20 group-hover:bg-brand/35 dark:bg-indigo-500/25 dark:group-hover:bg-indigo-400/40',
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      'mt-2 w-full truncate text-[11px] font-semibold transition-colors',
                      isSelected ? 'text-brand dark:text-indigo-300' : 'text-fg/85',
                    )}
                  >
                    {planLabel(plan)}
                  </span>
                  <span className="truncate font-mono text-[10px] text-subtle">
                    {plan.isTrial ? `${plan.trialDays}d` : formatPlanMoney(plan.price.monthly, plan.currency, currency)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tier Readout Card */}
        <div className="mt-3.5 rounded-xl border border-line bg-card/90 p-3.5 shadow-sm">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${current.planId}-${currency}`}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-fg">{planLabel(current)}</span>
                  {current.recommended && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] px-2 py-0.5 text-[10px] font-semibold text-white">
                      <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                      Recommended
                    </span>
                  )}
                </div>
                <p className="font-mono text-sm font-bold text-brand dark:text-indigo-300">
                  {current.isTrial
                    ? `Free · ${current.trialDays} days`
                    : `${exact ? '' : '≈ '}${formatPlanMoney(current.price.monthly, current.currency, currency)} / mo`}
                </p>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-line/80 bg-card-2/80 px-2.5 py-1.5">
                  <p className="flex items-center gap-1 text-[10px] text-subtle">
                    <Users className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
                    Team
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-fg">
                    {current.limits.maxUsers} members
                  </p>
                </div>
                <div className="rounded-lg border border-line/80 bg-card-2/80 px-2.5 py-1.5">
                  <p className="flex items-center gap-1 text-[10px] text-subtle">
                    <Layers className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
                    Apps
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-fg">
                    {current.limits.maxApplications} apps
                  </p>
                </div>
                <div className="rounded-lg border border-line/80 bg-card-2/80 px-2.5 py-1.5">
                  <p className="flex items-center gap-1 text-[10px] text-subtle">
                    <Zap className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
                    Events
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs font-semibold text-fg">
                    {current.limits.maxEventsPerMonth.toLocaleString('en-US')}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Note */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
          <span>Auto-capture, funnels &amp; dashboards on every plan</span>
          <span className="font-mono text-[10px] text-brand dark:text-indigo-300">Billed in {PLAN_CURRENCY}</span>
        </div>
      </div>
    </div>
  );
}
