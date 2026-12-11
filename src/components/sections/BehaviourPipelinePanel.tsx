import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { BrainCircuit, CheckCircle2, Layers, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

interface PipelineStageSpec {
  id: string;
  num: string;
  label: string;
  badge: string;
  code: string;
  icon: typeof Sparkles;
}

const STAGES: PipelineStageSpec[] = [
  {
    id: 'capture',
    num: '01',
    label: 'Capture',
    badge: 'PII masked',
    code: 'email: "•••" · click · route',
    icon: Sparkles,
  },
  {
    id: 'context',
    num: '02',
    label: 'Add context',
    badge: 'Edge < 5ms',
    code: 'user_id · geo · consent',
    icon: Layers,
  },
  {
    id: 'analyse',
    num: '03',
    label: 'Analyse',
    badge: 'AI scored',
    code: 'funnels · cohorts · anomaly',
    icon: BrainCircuit,
  },
  {
    id: 'act',
    num: '04',
    label: 'Act',
    badge: '< 1s trigger',
    code: 'Slack · CRM · Webhook',
    icon: Zap,
  },
];

interface ConnectorGeom {
  width: number;
  height: number;
  segments: string[];
  horizontal: boolean;
}

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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
 * Interactive 4-stage Behaviour Intelligence Pipeline panel for DeepDive ("How it works").
 * Replaces the generic 3D dome with a content-synced Capture -> Add context -> Analyse -> Act
 * flow that responds to both the 4 stage cards above and the 4 selector tabs below.
 */
export function BehaviourPipelinePanel({
  seedKey,
  title,
  kpis,
  stageNames,
  surfaces,
  actors,
  stage,
  onStageChange,
}: {
  seedKey: string;
  title: string;
  kpis: { label: string; value: string }[];
  stageNames: string[];
  surfaces: string;
  actors: string;
  stage: number;
  onStageChange: (idx: number) => void;
}) {
  const uid = useId().replace(/:/g, '');
  const reduce = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [geom, setGeom] = useState<ConnectorGeom | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || paused || !inView) return;
    const id = window.setInterval(() => {
      onStageChange((stage + 1) % STAGES.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [reduce, paused, inView, stage, onStageChange]);

  useIsoLayoutEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;

    const measure = () => {
      const fRect = flow.getBoundingClientRect();
      if (fRect.width <= 0 || fRect.height <= 0) return;
      const horizontal = fRect.width >= 560;
      const segments: string[] = [];

      if (horizontal) {
        for (let i = 0; i < STAGES.length - 1; i++) {
          const a = nodeRefs.current[i];
          const b = nodeRefs.current[i + 1];
          if (!a || !b) continue;
          const ar = a.getBoundingClientRect();
          const br = b.getBoundingClientRect();
          const x1 = ar.right - fRect.left;
          const y1 = ar.top + ar.height / 2 - fRect.top;
          const x2 = br.left - fRect.left;
          const y2 = br.top + br.height / 2 - fRect.top;
          const mx = (x1 + x2) / 2;
          segments.push(`M${x1.toFixed(1)},${y1.toFixed(1)} C${mx.toFixed(1)},${y1.toFixed(1)} ${mx.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`);
        }
      }
      setGeom({ width: fRect.width, height: fRect.height, segments, horizontal });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(flow);
    return () => ro.disconnect();
  }, []);

  const stageReadouts = [
    {
      title: 'Auto-capturing raw interactions with on-device PII masking',
      detail: `Sources: ${surfaces}`,
      chip: 'pii_masked: true',
    },
    {
      title: 'Enriching events at the edge in under 5ms',
      detail: 'Attaching identity, account, geo, consent & typed schema check',
      chip: 'edge_p50: 4.1ms',
    },
    {
      title: `Scoring funnels, cohorts & AI anomalies for ${actors}`,
      detail: 'Turning raw streams into root-cause answers in real time',
      chip: 'ai_anomaly: ready',
    },
    {
      title: 'Triggering automated workflows & warehouse sync',
      detail: 'Delivering alerts, playbooks & reverse ETL to Slack, CRM & warehouse',
      chip: 'delivery: < 1s',
    },
  ];

  const activeSpec = STAGES[stage] ?? STAGES[0];
  const activeReadout = stageReadouts[stage] ?? stageReadouts[0];
  const gradId = `pipeline-grad-${uid}`;
  const glowId = `pipeline-glow-${uid}`;

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="shine-border overflow-hidden rounded-2xl border border-line bg-white/90 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.2),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:bg-card/85 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.65)]"
    >
      {/* Window Header */}
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2.5 w-2.5 rounded-full bg-fg/15" />
        ))}
        <span className="ml-2 truncate text-xs font-medium text-muted">
          {title} · Live pipeline
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
          <span className={cn('h-1.5 w-1.5 rounded-full bg-brand dark:bg-indigo-400', !reduce && 'pulse-dot')} />
          Live Flow
        </span>
      </div>

      {/* Main Interactive Pipeline Canvas */}
      <div className="relative grid-bg p-4 sm:p-6">
        {/* Top KPI Badges */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap gap-2">
            {kpis.slice(0, 3).map((k) => (
              <div
                key={k.label}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-card/90 px-3 py-1.5 shadow-sm backdrop-blur"
              >
                <span className="text-[11px] text-muted">{k.label}</span>
                <span className="font-mono text-xs font-bold text-brand dark:text-indigo-300">{k.value}</span>
              </div>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Stage {activeSpec.num} active
          </span>
        </div>

        {/* 4-Node Connected Flow */}
        <div ref={flowRef} className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {geom && geom.horizontal && (
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              viewBox={`0 0 ${geom.width} ${geom.height}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7c3aed" />
                  <stop offset="50%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
                <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {geom.segments.map((d, i) => {
                const isActive = i < stage || i === stage;
                const isCurrentEdge = i === Math.max(0, stage - 1) || (stage === 0 && i === 0);
                return (
                  <g key={i}>
                    <path
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      className={isActive ? 'text-brand/30 dark:text-indigo-400/35' : 'text-line'}
                      strokeWidth={2}
                      strokeDasharray={isActive ? undefined : '4 5'}
                    />
                    {isCurrentEdge && (
                      <>
                        <path
                          d={d}
                          fill="none"
                          stroke={`url(#${gradId})`}
                          strokeWidth={2}
                          className={reduce ? undefined : 'flow-dash'}
                        />
                        {!reduce && (
                          <circle r="3.5" fill="#6366f1" filter={`url(#${glowId})`}>
                            <animateMotion dur="1.4s" repeatCount="indefinite" path={d} />
                          </circle>
                        )}
                      </>
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {STAGES.map((st, idx) => {
            const Icon = st.icon;
            const isActive = idx === stage;
            const isPassed = idx <= stage;
            return (
              <button
                key={st.id}
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => onStageChange(idx)}
                onMouseEnter={() => onStageChange(idx)}
                aria-pressed={isActive}
                className={cn(
                  'focus-ring group relative z-10 flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-200',
                  isActive
                    ? 'border-brand/60 bg-card shadow-[0_14px_34px_-18px_rgba(79,70,229,0.45)] ring-1 ring-brand/20 dark:border-indigo-400/60 dark:bg-card dark:ring-indigo-400/20'
                    : isPassed
                      ? 'border-brand/30 bg-card/90 hover:border-brand/50 dark:border-indigo-400/30 dark:bg-card/85'
                      : 'border-line bg-card/75 hover:border-brand/35 dark:bg-card/70',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
                        isActive
                          ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm'
                          : 'border-brand/20 bg-brand/[0.08] text-brand dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300',
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium',
                        isActive
                          ? 'border-brand/30 bg-brand/10 text-brand dark:border-indigo-400/35 dark:bg-indigo-500/15 dark:text-indigo-200'
                          : 'border-line bg-card-2 text-subtle',
                      )}
                    >
                      {st.badge}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-fg">
                    <span className="mr-1.5 font-mono text-xs text-brand dark:text-indigo-300">{st.num}</span>
                    {stageNames[idx] ?? st.label}
                  </p>
                </div>
                <p className="mt-2 truncate rounded-md bg-card-2/85 px-2 py-1 font-mono text-[10px] text-muted">
                  {st.code}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Stage Readout Strip */}
        <div className="mt-4 rounded-xl border border-line bg-card/90 px-4 py-3 backdrop-blur">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
              className="flex flex-wrap items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-fg sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand dark:text-indigo-300" aria-hidden="true" />
                  <span className="truncate">{activeReadout.title}</span>
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">{activeReadout.detail}</p>
              </div>
              <span className="shrink-0 rounded-full border border-brand/25 bg-brand/[0.08] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                {activeReadout.chip}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Stage Tabs */}
      <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
        {stageNames.map((st, i) => (
          <button
            key={st}
            type="button"
            onClick={() => onStageChange(i)}
            className={cn(
              'focus-ring relative bg-card px-3 py-2.5 text-left text-xs transition-colors',
              i === stage ? 'font-semibold text-fg' : 'text-subtle hover:text-muted',
            )}
          >
            <span className="font-mono text-[10px] opacity-60">0{i + 1}</span> <span className="font-medium">{st}</span>
            {i === stage && (
              <motion.span
                layoutId={`stage-${seedKey}`}
                transition={{ duration: reduce ? 0 : 0.25 }}
                className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6]"
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
