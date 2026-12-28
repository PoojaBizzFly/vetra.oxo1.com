import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion';
import { Area, AreaChart, CartesianGrid, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle, BarChart3, BrainCircuit, CheckCircle2, MousePointerClick, RotateCw, Zap, type LucideIcon } from 'lucide-react';
import { Counter } from '../ui/Counter';
import { ChartTooltip, useChartTokens } from '../ui/ChartTooltip';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';

/** Challenge cards: tap or hover to flip from the problem to how Vozango solves it. */
export function ChallengeCards({ items }: { items: { problem: string; fix: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="mt-5 grid gap-3">
      {items.map((c, i) => {
        const on = open === i;
        return (
          <li key={c.problem}>
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : i)} onMouseEnter={() => setOpen(i)} onMouseLeave={() => setOpen(null)}
              className={cn('group relative w-full overflow-hidden rounded-xl border p-4 text-left transition-all duration-300',
                on ? 'border-emerald-500/40 bg-emerald-500/[0.06] shadow-lg shadow-emerald-500/5' : 'border-line bg-card/60 hover:-translate-y-0.5 hover:border-brand/40')}>
              <span className="flex gap-3">
                <span className="relative mt-0.5 h-5 w-5 shrink-0">
                  <AlertCircle className={cn('absolute inset-0 h-5 w-5 text-amber-500 transition-all duration-300', on && 'rotate-90 scale-0 opacity-0')} />
                  <CheckCircle2 className={cn('absolute inset-0 h-5 w-5 text-emerald-500 transition-all duration-300', !on && '-rotate-90 scale-0 opacity-0')} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-sm transition-colors', on ? 'text-subtle line-through decoration-rose-400/60' : 'text-fg')}>{c.problem}</span>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="block overflow-hidden">
                        <span className="mt-2 block text-sm font-medium leading-6 text-emerald-700 dark:text-emerald-300">{c.fix}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className={cn('shrink-0 self-start rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition', on ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-fg/5 text-subtle group-hover:text-brand')}>
                  {on ? 'Solved' : 'See fix'}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Outcome tiles with count-up numbers and a progress bar sized to the change. */
export function OutcomeTiles({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {items.map((o, i) => {
        const n = Number(o.value.replace(/[^\d.]/g, ''));
        const sign = o.value.trim().startsWith('-') ? '-' : '+';
        return (
          <motion.div key={o.label} whileHover={{ y: -3 }} className="group rounded-xl border border-line bg-card/60 p-4 transition-colors hover:border-brand/40">
            <p className="text-gradient font-mono text-2xl font-bold sm:text-3xl"><Counter value={n} prefix={sign} suffix="%" /></p>
            <p className="mt-1 text-sm text-muted">{o.label}</p>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-fg/[0.07]">
              <motion.div className="h-full rounded-full bg-gradient-to-r from-brand to-growth" initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, n * 1.4)}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

/** Engagement chart with a toggle to compare against the pre-Vozango baseline. */
export function TrendChart({ data }: { data: { week: string; value: number; baseline: number }[] }) {
  const t = useChartTokens();
  const [compare, setCompare] = useState(true);
  const lift = Math.round(((data[data.length - 1].value - data[data.length - 1].baseline) / data[data.length - 1].baseline) * 100);
  return (
    <div className="mt-3 rounded-xl border border-line bg-card/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-subtle">Engagement index after rollout (weeks)</p>
        <button type="button" role="switch" aria-checked={compare} onClick={() => setCompare((c) => !c)} className="inline-flex items-center gap-2 text-[11px] font-semibold text-muted hover:text-fg">
          <span className={cn('relative h-4 w-7 rounded-full transition', compare ? 'bg-brand' : 'bg-fg/20')}><i className={cn('absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-all', compare ? 'left-3.5' : 'left-0.5')} /></span>
          Compare with baseline
        </button>
      </div>
      <div className="mt-2 h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
            <defs><linearGradient id="sol-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={t.series[2]} stopOpacity={0.35} /><stop offset="100%" stopColor={t.series[2]} stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke={t.grid} vertical={false} />
            <XAxis dataKey="week" stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Area dataKey="value" name="With Vozango" stroke={t.series[2]} strokeWidth={2.5} fill="url(#sol-g)" animationDuration={900} />
            {compare && <Line dataKey="baseline" name="Baseline" stroke={t.axis} strokeDasharray="5 4" strokeWidth={1.5} dot={false} animationDuration={600} />}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <AnimatePresence>
        {compare && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden text-xs text-muted">
            <b className="text-emerald-600 dark:text-emerald-400">+{lift}%</b> above the pre-rollout baseline by week {data.length}.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const STEP_ICONS: LucideIcon[] = [MousePointerClick, BarChart3, BrainCircuit, Zap];
const STEP_MS = 4200;

/** "How it works": steps auto-advance while on screen; click a step to pause on it. */
export function WorkflowStepper({ steps, name }: { steps: { title: string; text: string }[]; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = inView && !paused && !reduce;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setCur((c) => (c + 1) % steps.length), STEP_MS);
    return () => window.clearTimeout(id);
  }, [running, cur, steps.length]);
  const StepIcon = STEP_ICONS[cur % STEP_ICONS.length];
  return (
    <div ref={ref} className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-stretch">
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-1">
        {steps.map((w, i) => {
          const Ico = STEP_ICONS[i % STEP_ICONS.length];
          const on = i === cur;
          return (
            <li key={w.title}>
              <button type="button" onClick={() => { setCur(i); setPaused(true); }} aria-current={on ? 'step' : undefined}
                className={cn('relative flex h-full w-full items-center gap-3 overflow-hidden rounded-xl border p-3 text-left transition-all sm:p-4',
                  on ? 'border-brand/50 bg-brand/[0.07] shadow-lg shadow-brand/10' : 'border-line bg-card/60 hover:border-brand/30')}>
                <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors', on ? 'bg-gradient-to-br from-brand to-growth text-white' : 'bg-fg/5 text-muted')}><Ico className="h-5 w-5" /></span>
                <span className="min-w-0">
                  <span className="font-mono text-[11px] font-bold text-pulse">0{i + 1}</span>
                  <span className="block truncate font-semibold text-fg"><TC>{w.title}</TC></span>
                </span>
                {on && running && <motion.i key={`bar-${cur}`} className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-brand to-growth" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: STEP_MS / 1000, ease: 'linear' }} />}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="glass relative min-h-[260px] overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-pulse/20 blur-3xl" aria-hidden="true" />
        <AnimatePresence mode="wait">
          <motion.div key={cur} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="relative">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-growth text-white shadow-lg shadow-brand/30"><StepIcon className="h-6 w-6" /></span>
            <h3 className="mt-4 text-xl font-bold text-fg"><TC>{`${cur + 1}. ${steps[cur].title}`}</TC></h3>
            <p className="mt-2 max-w-md text-[15px] leading-7 text-muted">{steps[cur].text}</p>
            <StepVisual step={cur} name={name} />
          </motion.div>
        </AnimatePresence>
        {paused && (
          <button type="button" onClick={() => setPaused(false)} className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/80 px-3 py-1 text-[11px] font-semibold text-muted hover:text-brand">
            <RotateCw className="h-3.5 w-3.5" />Auto-play
          </button>
        )}
      </div>
    </div>
  );
}

/** A small, step-specific animation under the description. */
function StepVisual({ step, name }: { step: number; name: string }) {
  const chip = 'rounded-full border border-line bg-bg/80 px-2.5 py-1 font-mono text-[11px] text-fg';
  if (step === 0) {
    const ev = ['page_view', 'click', 'form_submit', 'active_time', 'scroll_depth'];
    return (
      <div className="mt-6 flex flex-wrap gap-2">
        {ev.map((e, i) => <motion.span key={e} className={chip} initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15 + i * 0.12 }}>{e}</motion.span>)}
        <motion.span className={cn(chip, 'border-emerald-500/40 text-emerald-700 dark:text-emerald-300')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>email: ••••@••••</motion.span>
      </div>
    );
  }
  if (step === 1) {
    const v = [100, 74, 52, 41];
    return (
      <div className="mt-6 space-y-1.5">
        {v.map((x, i) => (
          <div key={i} className="flex items-center gap-2">
            <motion.div className={cn('h-4 rounded', i === 2 ? 'bg-gradient-to-r from-amber-500 to-rose-500' : 'bg-gradient-to-r from-brand to-pulse')} initial={{ width: 0 }} animate={{ width: `${x * 0.8}%` }} transition={{ delay: 0.1 + i * 0.1, duration: 0.6 }} />
            <span className="font-mono text-[11px] text-muted">{x}%</span>
          </div>
        ))}
      </div>
    );
  }
  if (step === 2) {
    const d = 'M0 40 L30 36 L60 38 L90 30 L120 33 L150 28 L180 12 L210 30 L240 26';
    return (
      <div className="relative mt-6">
        <svg viewBox="0 0 240 50" className="h-16 w-full max-w-sm" aria-hidden="true">
          <motion.path d={d} fill="none" stroke="var(--color-brand)" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
          <motion.circle cx="180" cy="12" r="5" className="fill-rose-500" initial={{ scale: 0 }} animate={{ scale: [0, 1.4, 1] }} transition={{ delay: 1 }} />
        </svg>
        <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }} className="inline-flex rounded-full bg-rose-500/10 px-2.5 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300">Anomaly predicted · risk 0.82</motion.span>
      </div>
    );
  }
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2 text-[11px]">
      {['When risk > 0.8', `Notify ${name} owner`, 'Create task', 'Sync to CRM'].map((s, i) => (
        <motion.span key={s} className="flex items-center gap-2" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.18 }}>
          {i > 0 && <span className="text-subtle">→</span>}
          <span className={cn(chip, 'font-sans font-semibold', i === 0 ? 'border-amber-500/40' : i === 3 ? 'border-emerald-500/40' : '')}>{s}</span>
        </motion.span>
      ))}
    </div>
  );
}
