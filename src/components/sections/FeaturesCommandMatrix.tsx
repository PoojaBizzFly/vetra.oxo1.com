import { useEffect, useId, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import {
  Activity,
  Bell,
  BrainCircuit,
  CheckCircle2,
  Database,
  Lock,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react';
import { CATEGORY_META, FEATURE_CATEGORIES, featuresData } from '../../data/featuresData';
import type { FeatureCategory } from '../../data/types';
import { Icon } from '../ui/Icon';
import { isFirstPage } from '../../lib/hydration';
import { cn } from '../../lib/utils';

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

/** Category-specific animated micro-visuals so each of the 6 feature pillars has its own motion signature. */
function CategoryVisual({ category, reduce }: { category: FeatureCategory; reduce: boolean }) {
  const uid = useId().replace(/:/g, '');

  if (category === 'Capture') {
    return (
      <div className="space-y-2.5">
        <div className="relative overflow-hidden rounded-xl border border-line bg-card/90 p-3">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-fg">
              <MousePointerClick className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
              Live UI Auto-Capture
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              Zero-code
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {[
              ['click', 'Checkout CTA', '1.2k/m'],
              ['route', '/onboarding', '60 fps'],
              ['mask', 'email: •••', 'Edge PII'],
            ].map(([ev, target, tag], i) => (
              <div
                key={ev}
                className="relative overflow-hidden rounded-lg border border-line/80 bg-card-2/80 p-2"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-bold uppercase text-brand dark:text-indigo-300">{ev}</span>
                  <span className={cn('h-1.5 w-1.5 rounded-full bg-brand dark:bg-indigo-400', !reduce && i === 0 && 'pulse-dot')} />
                </div>
                <p className="mt-1 truncate text-[11px] font-medium text-fg">{target}</p>
                <p className="truncate font-mono text-[10px] text-subtle">{tag}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-line/80 bg-card/75 px-3 py-1.5 font-mono text-[11px] text-muted">
          <span>IndexedDB offline queue · 0 data loss</span>
          <span className="text-brand dark:text-indigo-300">&lt;4ms intake</span>
        </div>
      </div>
    );
  }

  if (category === 'Analyze') {
    const steps = [
      { label: 'Workspace Visit', pct: 100, val: '100%' },
      { label: 'SDK Installed', pct: 78, val: '78%' },
      { label: 'First Funnel', pct: 61, val: '61%' },
      { label: 'Activated Team', pct: 46, val: '46%' },
    ];
    return (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-line bg-card/90 p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-fg">Activation Funnel · D1 → D30</span>
            <span className="rounded-full bg-brand/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand dark:bg-indigo-500/15 dark:text-indigo-200">
              +18% conversion
            </span>
          </div>
          <div className="mt-2.5 space-y-2">
            {steps.map((s, idx) => (
              <div key={s.label} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted">{s.label}</span>
                  <span className="font-mono font-semibold text-fg">{s.val}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-line/70">
                  <motion.div
                    initial={reduce || isFirstPage() ? false : { width: 0 }}
                    animate={{ width: `${s.pct}%` }}
                    transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (category === 'AI Intelligence') {
    return (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-line bg-card/90 p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-fg">
              <BrainCircuit className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
              Seasonality Anomaly Scan
            </span>
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
              &lt;60s alert
            </span>
          </div>
          <svg viewBox="0 0 280 58" className="mt-2 h-14 w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id={`ai-line-${uid}`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="65%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <path
              d="M4,42 C36,40 58,34 88,36 C118,38 142,30 166,12 C182,2 198,28 228,31 C250,33 266,28 276,26"
              fill="none"
              stroke={`url(#ai-line-${uid})`}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="171" cy="10" r="4.5" className="fill-amber-500" />
            {!reduce && (
              <circle cx="171" cy="10" r="8" className="fill-amber-500/25 animate-pulse" />
            )}
          </svg>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-lg border border-brand/25 bg-brand/[0.06] px-3 py-2 text-[11px] dark:border-indigo-400/25 dark:bg-indigo-500/[0.1]">
          <span className="truncate font-medium text-fg">“Which roles were idle most last week?”</span>
          <span className="shrink-0 font-mono text-[10px] font-semibold text-brand dark:text-indigo-300">SQL + Chart</span>
        </div>
      </div>
    );
  }

  if (category === 'Automate') {
    const chain = [
      { icon: Activity, label: 'Trigger', value: 'Drop-off > 15%' },
      { icon: Workflow, label: 'Condition', value: 'Enterprise plan' },
      { icon: Bell, label: 'Action', value: 'Slack + Webhook' },
    ];
    return (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-line bg-card/90 p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-fg">Playbook Execution Flow</span>
            <span className="rounded-full bg-brand/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand dark:bg-indigo-500/15 dark:text-indigo-200">
              Sub-second
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {chain.map((step, i) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={step.label}
                  className="relative rounded-lg border border-line bg-card-2/85 p-2.5 text-center"
                >
                  <span className="mx-auto flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm">
                    <StepIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-subtle">{step.label}</p>
                  <p className="mt-0.5 truncate text-[11px] font-semibold text-fg">{step.value}</p>
                  {i < 2 && (
                    <span className="absolute -right-2 top-1/2 hidden h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-brand sm:block dark:bg-indigo-400" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-lg border border-line/80 bg-card/75 px-3 py-1.5 font-mono text-[11px] text-muted">
          <span>Reverse ETL sync · CRM &amp; Support</span>
          <span className="text-brand dark:text-indigo-300">15-min sync</span>
        </div>
      </div>
    );
  }

  if (category === 'Govern & Secure') {
    const fields = [
      { key: 'email', masked: '[REDACTED]', status: 'Edge masked' },
      { key: 'residency', masked: 'ap-south-1 (IN)', status: 'Pinned' },
      { key: 'audit_log', masked: 'sha256:9f3a…', status: 'Immutable' },
    ];
    return (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-line bg-card/90 p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-fg">
              <Lock className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
              On-Device Privacy &amp; Residency
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              SOC 2 · DPDP
            </span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {fields.map((f) => (
              <div key={f.key} className="flex items-center justify-between rounded-lg border border-line/80 bg-card-2/80 px-2.5 py-1.5 font-mono text-[11px]">
                <span className="text-muted">{f.key}: <strong className="text-fg">{f.masked}</strong></span>
                <span className="text-[10px] font-semibold text-brand dark:text-indigo-300">{f.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Platform
  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border border-line bg-card/90 p-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-fg">
            <Database className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
            Edge Ingestion &amp; Schema Registry
          </span>
          <span className="rounded-full bg-brand/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand dark:bg-indigo-500/15 dark:text-indigo-200">
            4.1ms p50
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-line/80 bg-card-2/80 p-2">
            <p className="font-mono text-[10px] text-subtle">Schema CI</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-fg">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
              Typed v2.4
            </p>
          </div>
          <div className="rounded-lg border border-line/80 bg-card-2/80 p-2">
            <p className="font-mono text-[10px] text-subtle">Warehouse Sync</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-fg">
              <Zap className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
              99.99% SLA
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-line/80 bg-card/75 px-3 py-1.5 font-mono text-[11px] text-muted">
        <span>Snowflake · BigQuery · Postgres</span>
        <span className="text-brand dark:text-indigo-300">Ad-block safe</span>
      </div>
    </div>
  );
}

/**
 * Interactive 6-Category Platform Command Matrix for the /features hero.
 * Distinct from node-flow cards: displays a live tabbed Feature Studio where each of the
 * 6 categories (Capture, Analyze, AI Intelligence, Automate, Govern & Secure, Platform)
 * renders its own tailored animation and top feature highlights.
 */
export function FeaturesCommandMatrix({
  selectedCategory,
  onSelectCategory,
  className,
}: {
  selectedCategory?: FeatureCategory | null;
  onSelectCategory?: (cat: FeatureCategory) => void;
  className?: string;
}) {
  const reduce = usePrefersReducedMotion();
  const [previewCat, setPreviewCat] = useState<FeatureCategory>(selectedCategory ?? 'Capture');
  const [paused, setPaused] = useState(false);

  // Keep hero preview synced when the user picks a category in the filter bar below.
  useEffect(() => {
    if (selectedCategory) setPreviewCat(selectedCategory);
  }, [selectedCategory]);

  // Gentle auto-cycle across the 6 categories when no specific category filter is locked, not hovered, and !reduce.
  useEffect(() => {
    if (reduce || paused || selectedCategory) return;
    const id = window.setInterval(() => {
      setPreviewCat((curr) => {
        const idx = FEATURE_CATEGORIES.indexOf(curr);
        return FEATURE_CATEGORIES[(idx + 1) % FEATURE_CATEGORIES.length];
      });
    }, 4000);
    return () => window.clearInterval(id);
  }, [reduce, paused, selectedCategory]);

  const catFeatures = featuresData.filter((f) => f.category === previewCat).slice(0, 3);
  const meta = CATEGORY_META[previewCat];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Interactive Vozango platform capabilities preview"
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
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-fg">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>48 Features · 6 Pillars</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            &lt; 5 ms edge
          </span>
        </div>

        {/* 6-Category Interactive Selector Grid */}
        <div className="mt-3.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3" role="tablist" aria-label="Preview feature category">
          {FEATURE_CATEGORIES.map((cat) => {
            const isActive = previewCat === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setPreviewCat(cat);
                  onSelectCategory?.(cat);
                }}
                onMouseEnter={() => setPreviewCat(cat)}
                className={cn(
                  'focus-ring relative isolate flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
                  isActive
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-line/85 bg-card-2/65 text-muted hover:border-brand/35 hover:text-fg dark:bg-card-2/45',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="hero-feature-cat-pill"
                    aria-hidden="true"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute -inset-px -z-10 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#4f46e5]"
                  />
                )}
                <Icon name={CATEGORY_META[cat].icon} className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Category-Specific Animated Canvas */}
        <div className="mt-3.5 rounded-xl border border-line/80 bg-card-2/55 p-3 dark:bg-card-2/40">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <p className="truncate text-xs font-medium text-muted">{meta.blurb}</p>
            <span className="shrink-0 font-mono text-[10px] font-semibold text-brand dark:text-indigo-300">
              8 capabilities
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={previewCat}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.22 }}
            >
              <CategoryVisual category={previewCat} reduce={reduce} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Highlighted Capabilities Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {catFeatures.map((f) => (
            <span
              key={f.slug}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card/85 px-2.5 py-1 text-[11px] text-fg"
            >
              <Icon name={f.icon} className="h-3 w-3 text-brand dark:text-indigo-300" />
              <span className="font-medium">{f.name}</span>
              <span className="font-mono text-[10px] text-subtle">· {f.stat}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
