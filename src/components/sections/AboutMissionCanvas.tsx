import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Eye, Globe2, HeartHandshake, Lock, Sparkles, Users } from 'lucide-react';
import { cn } from '../../lib/utils';

type PillarId = 'clarity' | 'privacy' | 'scale';

interface MissionPillar {
  id: PillarId;
  title: string;
  subtitle: string;
  tag: string;
  signalLabel: string;
  signalCode: string;
  readout: string;
  icon: typeof Eye;
  badgeCls: string;
}

const PILLARS: MissionPillar[] = [
  {
    id: 'clarity',
    title: 'Clarity over noise',
    subtitle: 'Answers teams can act on immediately',
    tag: 'Decision-first',
    signalLabel: 'event: "checkout_step"',
    signalCode: 'funnel_drop: -18% · insight_ready',
    readout: 'Every event turned into clear funnels, cohorts & next-step alerts',
    icon: Eye,
    badgeCls: 'border-brand/25 bg-brand/10 text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200',
  },
  {
    id: 'privacy',
    title: 'Privacy by design',
    subtitle: 'PII masked at source · SOC 2 & DPDP',
    tag: 'Zero-trust',
    signalLabel: 'pii_scrubbed: 100%',
    signalCode: 'mask: "edge" · soc2_iso27001',
    readout: 'Sensitive fields stay private before data leaves your user’s device',
    icon: HeartHandshake,
    badgeCls: 'border-growth/25 bg-growth/10 text-growth dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-200',
  },
  {
    id: 'scale',
    title: 'Built for global teams',
    subtitle: '180 builders · 27 countries · 4B+ events/day',
    tag: 'India & Global',
    signalLabel: 'regions: IN · EU · US',
    signalCode: 'p50: 4.1ms · 2,400+ customers',
    readout: 'Engineering hub in Pune serving 2,400+ teams across 27 countries',
    icon: Users,
    badgeCls: 'border-sky-600/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-200',
  },
];

interface CanvasGeometry {
  width: number;
  height: number;
  signalToCore: string;
  coreToPillar: string[];
  pillarDots: { x: number; y: number }[];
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
 * Interactive "Signal to Clarity" mission canvas for the /about hero.
 * Shows live user actions flowing through Vetra's privacy-preserving intelligence core
 * into Clarity, Privacy by Design, and Global Scale outcomes.
 */
export function AboutMissionCanvas({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const reduce = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const srcRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const destRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [active, setActive] = useState<number>(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [geom, setGeom] = useState<CanvasGeometry | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || paused || !inView) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % PILLARS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reduce, paused, inView]);

  useIsoLayoutEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;

    const measure = () => {
      const src = srcRef.current;
      const core = coreRef.current;
      if (!src || !core) return;
      const fRect = flow.getBoundingClientRect();
      if (fRect.width <= 0 || fRect.height <= 0) return;

      const sRect = src.getBoundingClientRect();
      const cRect = core.getBoundingClientRect();
      const horizontal = fRect.width >= 420;
      const coreCenterX = cRect.left + cRect.width / 2 - fRect.left;
      const coreCenterY = cRect.top + cRect.height / 2 - fRect.top;

      let signalToCore = '';
      if (horizontal) {
        const x1 = sRect.right - fRect.left;
        const y1 = sRect.top + sRect.height / 2 - fRect.top;
        const x2 = cRect.left - fRect.left;
        const y2 = coreCenterY;
        const mx = (x1 + x2) / 2;
        signalToCore = `M${x1.toFixed(1)},${y1.toFixed(1)} C${mx.toFixed(1)},${y1.toFixed(1)} ${mx.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
      } else {
        const x1 = coreCenterX;
        const y1 = sRect.bottom - fRect.top;
        const x2 = coreCenterX;
        const y2 = cRect.top - fRect.top;
        signalToCore = `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
      }

      const coreToPillar: string[] = [];
      const pillarDots: { x: number; y: number }[] = [];

      PILLARS.forEach((_, idx) => {
        const el = destRefs.current[idx];
        if (!el) return;
        const r = el.getBoundingClientRect();
        const ex = r.left - fRect.left;
        const ey = r.top + r.height / 2 - fRect.top;
        pillarDots.push({ x: ex, y: ey });

        if (horizontal) {
          const sx = cRect.right - fRect.left;
          const sy = coreCenterY;
          const mx = (sx + ex) / 2;
          coreToPillar.push(`M${sx.toFixed(1)},${sy.toFixed(1)} C${mx.toFixed(1)},${sy.toFixed(1)} ${mx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        } else {
          const sx = coreCenterX;
          const sy = cRect.bottom - fRect.top;
          const elbowY = Math.max(sy + 4, ey - 12);
          coreToPillar.push(`M${sx.toFixed(1)},${sy.toFixed(1)} L${sx.toFixed(1)},${elbowY.toFixed(1)} Q${sx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        }
      });

      setGeom({ width: fRect.width, height: fRect.height, signalToCore, coreToPillar, pillarDots });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(flow);
    if (srcRef.current) ro.observe(srcRef.current);
    return () => ro.disconnect();
  }, []);

  const current = PILLARS[active];
  const gradId = `about-mission-grad-${uid}`;
  const glowId = `about-mission-glow-${uid}`;

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Vetra mission diagram: user signals transformed into clarity, privacy, and global scale"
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
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75 dark:bg-indigo-400" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand dark:bg-indigo-400" />
            </span>
            <span>Founded 2021 · Pune &amp; Global</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card-2/80 px-2.5 py-1 text-[11px] font-medium text-muted">
            <Globe2 className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
            <span>2,400+ Teams</span>
          </span>
        </div>

        {/* Interactive Flow */}
        <div
          ref={flowRef}
          className="relative mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-[minmax(0,0.88fr)_auto_minmax(0,1.12fr)] sm:items-center sm:gap-5"
        >
          {geom && (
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

              {geom.signalToCore && (
                <g>
                  <path
                    d={geom.signalToCore}
                    fill="none"
                    stroke="currentColor"
                    className="text-brand/25 dark:text-indigo-400/25"
                    strokeWidth={1.75}
                  />
                  <path
                    d={geom.signalToCore}
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeWidth={1.75}
                    strokeOpacity={0.8}
                    className={reduce ? undefined : 'flow-dash'}
                  />
                  {!reduce && (
                    <circle r="3" fill="#6366f1" filter={`url(#${glowId})`}>
                      <animateMotion dur="1.8s" repeatCount="indefinite" path={geom.signalToCore} />
                    </circle>
                  )}
                </g>
              )}

              {geom.coreToPillar.map((d, idx) => {
                const isActive = idx === active;
                const dot = geom.pillarDots[idx];
                return (
                  <g key={PILLARS[idx].id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      className={isActive ? 'text-brand/25 dark:text-indigo-400/30' : 'text-line'}
                      strokeWidth={isActive ? 2 : 1.35}
                      strokeDasharray={isActive ? undefined : '4 5'}
                    />
                    {isActive && (
                      <>
                        <path
                          d={d}
                          fill="none"
                          stroke={`url(#${gradId})`}
                          strokeWidth={2}
                          strokeOpacity={0.92}
                          className={reduce ? undefined : 'flow-dash'}
                        />
                        {!reduce && (
                          <circle r="3.5" fill="#6366f1" filter={`url(#${glowId})`}>
                            <animateMotion dur="2s" repeatCount="indefinite" path={d} />
                          </circle>
                        )}
                      </>
                    )}
                    {dot && (
                      <circle
                        cx={dot.x}
                        cy={dot.y}
                        r={isActive ? 3.5 : 2.5}
                        className={isActive ? 'fill-brand dark:fill-indigo-400' : 'fill-line'}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {/* Column 1: Live User Signal Card */}
          <div
            ref={srcRef}
            className="relative z-10 rounded-xl border border-line bg-card-2/85 p-3.5 shadow-sm backdrop-blur-sm dark:bg-card-2/75"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg">
                <Sparkles className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
                User Actions
              </span>
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                Live
              </span>
            </div>

            <div className="mt-2.5 rounded-lg border border-line/80 bg-card/80 p-2.5">
              <p className="text-[11px] font-medium text-fg">{current.signalLabel}</p>
              <p className="mt-1 truncate font-mono text-[10px] text-brand dark:text-indigo-300">
                {current.signalCode}
              </p>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[10px] text-subtle">
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
                PII masked
              </span>
              <span className="font-mono">4B+ / day</span>
            </div>
          </div>

          {/* Column 2: Central Vetra Core */}
          <div className="relative z-10 flex items-center justify-start pl-1 sm:justify-center sm:pl-0">
            <div
              ref={coreRef}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-brand/40 bg-card shadow-md dark:border-indigo-400/45 dark:bg-card-2"
              title="Vetra Behaviour Intelligence Core"
            >
              <div
                className={cn(
                  'pointer-events-none absolute -inset-2 rounded-full border border-dashed border-brand/30 dark:border-indigo-400/35',
                  !reduce && 'orbit-spin',
                )}
                aria-hidden="true"
              >
                <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-brand shadow-[0_0_8px_#6366f1] dark:bg-indigo-400" />
              </div>
              <span className="font-mono text-xs font-extrabold text-brand dark:text-indigo-300">V</span>
            </div>
          </div>

          {/* Column 3: 3 Mission Pillars */}
          <div className="relative z-10 space-y-2.5 pl-11 sm:pl-0">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isActive = idx === active;
              return (
                <button
                  key={pillar.id}
                  ref={(el) => {
                    destRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setActive(idx)}
                  onMouseEnter={() => setActive(idx)}
                  aria-pressed={isActive}
                  className={cn(
                    'focus-ring group flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200',
                    isActive
                      ? 'border-brand/55 bg-brand/[0.06] shadow-[0_10px_28px_-14px_rgba(79,70,229,0.4)] dark:border-indigo-400/55 dark:bg-indigo-500/[0.12]'
                      : 'border-line/85 bg-card/70 hover:border-brand/35 hover:bg-card-2/75 dark:bg-card/60 dark:hover:bg-card-2/65',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
                        isActive
                          ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm'
                          : 'border-line bg-card-2 text-muted group-hover:text-brand dark:group-hover:text-indigo-300',
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">{pillar.title}</p>
                      <p className="truncate text-[11px] text-muted">{pillar.subtitle}</p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors',
                      isActive ? pillar.badgeCls : 'border-line bg-card-2/80 text-subtle',
                    )}
                  >
                    {pillar.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Readout */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] text-muted">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-brand dark:bg-indigo-400" aria-hidden="true" />
            <span className="truncate">{current.readout}</span>
          </div>
          <div className="flex items-center gap-1.5" aria-label="Select mission pillar">
            {PILLARS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={idx === active}
                aria-label={`Inspect ${p.title}`}
                onClick={() => setActive(idx)}
                className={cn(
                  'focus-ring h-1.5 rounded-full transition-all',
                  idx === active
                    ? 'w-5 bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] dark:from-[#a78bfa] dark:to-[#6366f1]'
                    : 'w-1.5 bg-line hover:bg-muted',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
