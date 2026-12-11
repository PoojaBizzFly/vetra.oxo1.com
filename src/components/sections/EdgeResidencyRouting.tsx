import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Activity, Database, Globe2, Lock, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/utils';

type RegionId = 'in' | 'eu' | 'us';

interface RegionConfig {
  id: RegionId;
  short: string;
  name: string;
  city: string;
  zone: string;
  compliance: string;
  throughput: string;
  latency: string;
  edgeIndex: number;
  summary: string;
  pillCls: string;
}

const REGIONS: RegionConfig[] = [
  {
    id: 'in',
    short: 'India',
    name: 'India (Mumbai)',
    city: 'Mumbai',
    zone: 'ap-south-1',
    compliance: 'DPDP Act',
    throughput: '1.6B/day',
    latency: '3.8ms',
    edgeIndex: 0,
    summary: 'Indian user events stay in Mumbai storage · DPDP Act 2023 compliant',
    pillCls: 'border-brand/25 bg-brand/10 text-brand dark:border-indigo-400/35 dark:bg-indigo-500/15 dark:text-indigo-200',
  },
  {
    id: 'eu',
    short: 'EU',
    name: 'EU (Frankfurt)',
    city: 'Frankfurt',
    zone: 'eu-central-1',
    compliance: 'GDPR',
    throughput: '1.3B/day',
    latency: '4.1ms',
    edgeIndex: 1,
    summary: 'EEA events route directly to Frankfurt storage · GDPR & SCC ready',
    pillCls: 'border-growth/25 bg-growth/10 text-growth dark:border-violet-400/35 dark:bg-violet-500/15 dark:text-violet-200',
  },
  {
    id: 'us',
    short: 'US',
    name: 'US (Virginia)',
    city: 'Virginia',
    zone: 'us-east-1',
    compliance: 'SOC 2',
    throughput: '1.5B/day',
    latency: '4.3ms',
    edgeIndex: 2,
    summary: 'Americas events stream to Virginia storage · SOC 2 Type II audited',
    pillCls: 'border-sky-600/25 bg-sky-500/10 text-sky-700 dark:border-cyan-400/35 dark:bg-cyan-500/15 dark:text-cyan-200',
  },
];

const EDGE_POPS = [
  { id: 'edge-in', label: 'Mumbai · Bengaluru', sub: 'AP-South PoPs', latency: '3.8ms', region: 'in' as RegionId },
  { id: 'edge-eu', label: 'Frankfurt · London', sub: 'EU-West PoPs', latency: '4.1ms', region: 'eu' as RegionId },
  { id: 'edge-us', label: 'Virginia · Oregon', sub: 'US-East PoPs', latency: '4.3ms', region: 'us' as RegionId },
];

interface TopologyGeometry {
  width: number;
  height: number;
  edgeToHub: string[];
  hubToVault: string[];
  edgeDots: { x: number; y: number }[];
  vaultDots: { x: number; y: number }[];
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
 * Interactive Edge-to-Region Data Residency Routing visual for the HomePage "42 regions" band.
 * Shows live event ingestion across edge PoPs routing through a residency rule gate into
 * India (Mumbai), EU (Frankfurt), or US (Virginia) vaults with Light/Dark and reduced-motion parity.
 */
export function EdgeResidencyRouting({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const reduce = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const edgeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const vaultRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [active, setActive] = useState<RegionId>('in');
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [geom, setGeom] = useState<TopologyGeometry | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || paused || !inView) return;
    const order: RegionId[] = ['in', 'eu', 'us'];
    const id = window.setInterval(() => {
      setActive((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reduce, paused, inView]);

  useIsoLayoutEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;

    const measure = () => {
      const hub = hubRef.current;
      if (!hub) return;
      const fRect = flow.getBoundingClientRect();
      if (fRect.width <= 0 || fRect.height <= 0) return;

      const hRect = hub.getBoundingClientRect();
      const horizontal = fRect.width >= 430;
      const hubCenterX = hRect.left + hRect.width / 2 - fRect.left;
      const hubCenterY = hRect.top + hRect.height / 2 - fRect.top;

      const edgeToHub: string[] = [];
      const edgeDots: { x: number; y: number }[] = [];

      EDGE_POPS.forEach((_, idx) => {
        const el = edgeRefs.current[idx];
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (horizontal) {
          const sx = r.right - fRect.left;
          const sy = r.top + r.height / 2 - fRect.top;
          const ex = hRect.left - fRect.left;
          const ey = hubCenterY;
          const mx = (sx + ex) / 2;
          edgeDots.push({ x: sx, y: sy });
          edgeToHub.push(`M${sx.toFixed(1)},${sy.toFixed(1)} C${mx.toFixed(1)},${sy.toFixed(1)} ${mx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        } else {
          const sx = r.left + r.width / 2 - fRect.left;
          const sy = r.bottom - fRect.top;
          const ex = hubCenterX;
          const ey = hRect.top - fRect.top;
          const my = (sy + ey) / 2;
          edgeDots.push({ x: sx, y: sy });
          edgeToHub.push(`M${sx.toFixed(1)},${sy.toFixed(1)} C${sx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        }
      });

      const hubToVault: string[] = [];
      const vaultDots: { x: number; y: number }[] = [];

      REGIONS.forEach((_, idx) => {
        const el = vaultRefs.current[idx];
        if (!el) return;
        const r = el.getBoundingClientRect();
        const ex = r.left - fRect.left;
        const ey = r.top + r.height / 2 - fRect.top;
        vaultDots.push({ x: ex, y: ey });

        if (horizontal) {
          const sx = hRect.right - fRect.left;
          const sy = hubCenterY;
          const mx = (sx + ex) / 2;
          hubToVault.push(`M${sx.toFixed(1)},${sy.toFixed(1)} C${mx.toFixed(1)},${sy.toFixed(1)} ${mx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        } else {
          const sx = hubCenterX;
          const sy = hRect.bottom - fRect.top;
          const elbowY = Math.max(sy + 4, ey - 12);
          hubToVault.push(`M${sx.toFixed(1)},${sy.toFixed(1)} L${sx.toFixed(1)},${elbowY.toFixed(1)} Q${sx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        }
      });

      setGeom({ width: fRect.width, height: fRect.height, edgeToHub, hubToVault, edgeDots, vaultDots });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(flow);
    return () => ro.disconnect();
  }, []);

  const current = REGIONS.find((r) => r.id === active) ?? REGIONS[0];
  const gradId = `residency-grad-${uid}`;
  const glowId = `residency-glow-${uid}`;

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Interactive edge-to-region data residency routing diagram"
    >
      {/* Subtle brand aura matching Light (soft indigo-lavender) and Dark (deep indigo-cyan) */}
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#06b6d4]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#38bdf8]/15"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-2xl border border-line bg-white/95 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-indigo-400/20 dark:bg-[#0b1126]/90 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.7),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        {/* Top specular hairline */}
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand/45 to-transparent dark:via-sky-400/50"
          aria-hidden="true"
        />

        {/* Header: Live Edge pulse + Interactive Region Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line/80 pb-3 dark:border-white/10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {!reduce && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            </span>
            <span>42 Edge PoPs · {current.latency} p50</span>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-line bg-card-2/80 p-1 dark:border-white/10 dark:bg-white/[0.04]" aria-label="Select residency region">
            {REGIONS.map((r) => {
              const isSelected = r.id === active;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActive(r.id)}
                  onMouseEnter={() => setActive(r.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    'focus-ring rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all',
                    isSelected
                      ? 'bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] text-[#ffffff] shadow-sm dark:from-indigo-500 dark:to-blue-500'
                      : 'text-muted hover:text-fg dark:text-slate-300 dark:hover:text-[#ffffff]',
                  )}
                >
                  {r.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Topology Diagram: Edge PoPs -> Residency Router -> Vault Nodes */}
        <div
          ref={flowRef}
          className="relative mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,0.92fr)_auto_minmax(0,1.08fr)] sm:items-center sm:gap-5"
        >
          {/* SVG Signal Layer */}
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
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
                <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Edge PoPs -> Central Residency Gate */}
              {geom.edgeToHub.map((d, idx) => {
                const isActive = EDGE_POPS[idx].region === active;
                const dot = geom.edgeDots[idx];
                return (
                  <g key={EDGE_POPS[idx].id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      className={isActive ? 'text-brand/25 dark:text-indigo-400/30' : 'text-line dark:text-white/10'}
                      strokeWidth={isActive ? 2 : 1.25}
                      strokeDasharray={isActive ? undefined : '4 5'}
                    />
                    {isActive && (
                      <>
                        <path
                          d={d}
                          fill="none"
                          stroke={`url(#${gradId})`}
                          strokeWidth={2}
                          strokeOpacity={0.9}
                          className={reduce ? undefined : 'flow-dash'}
                        />
                        {!reduce && (
                          <circle r="3.2" fill="#6366f1" filter={`url(#${glowId})`}>
                            <animateMotion dur="1.75s" repeatCount="indefinite" path={d} />
                          </circle>
                        )}
                      </>
                    )}
                    {dot && (
                      <circle
                        cx={dot.x}
                        cy={dot.y}
                        r={isActive ? 3 : 2.2}
                        className={isActive ? 'fill-brand dark:fill-indigo-400' : 'fill-line dark:fill-white/20'}
                      />
                    )}
                  </g>
                );
              })}

              {/* Central Residency Gate -> Residency Vaults */}
              {geom.hubToVault.map((d, idx) => {
                const isActive = REGIONS[idx].id === active;
                const dot = geom.vaultDots[idx];
                return (
                  <g key={REGIONS[idx].id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      className={isActive ? 'text-brand/25 dark:text-sky-400/30' : 'text-line dark:text-white/10'}
                      strokeWidth={isActive ? 2 : 1.25}
                      strokeDasharray={isActive ? undefined : '4 5'}
                    />
                    {isActive && (
                      <>
                        <path
                          d={d}
                          fill="none"
                          stroke={`url(#${gradId})`}
                          strokeWidth={2}
                          strokeOpacity={0.95}
                          className={reduce ? undefined : 'flow-dash'}
                        />
                        {!reduce && (
                          <circle r="3.5" fill="#06b6d4" filter={`url(#${glowId})`}>
                            <animateMotion dur="1.9s" repeatCount="indefinite" path={d} />
                          </circle>
                        )}
                      </>
                    )}
                    {dot && (
                      <circle
                        cx={dot.x}
                        cy={dot.y}
                        r={isActive ? 3.5 : 2.5}
                        className={isActive ? 'fill-sky-500 dark:fill-cyan-400' : 'fill-line dark:fill-white/20'}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {/* Column 1: Edge Ingestion PoPs */}
          <div className="relative z-10 grid grid-cols-3 gap-2 sm:grid-cols-1 sm:gap-2.5">
            {EDGE_POPS.map((edge, idx) => {
              const isActive = edge.region === active;
              return (
                <button
                  key={edge.id}
                  ref={(el) => {
                    edgeRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setActive(edge.region)}
                  onMouseEnter={() => setActive(edge.region)}
                  aria-pressed={isActive}
                  className={cn(
                    'focus-ring rounded-xl border p-2.5 text-left transition-all duration-200 sm:px-3 sm:py-2.5',
                    isActive
                      ? 'border-brand/50 bg-brand/[0.06] shadow-sm dark:border-indigo-400/50 dark:bg-indigo-500/[0.14]'
                      : 'border-line/85 bg-card-2/75 hover:border-brand/30 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/25',
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <span
                        className={cn(
                          'h-2 w-2 shrink-0 rounded-full',
                          isActive
                            ? 'bg-brand shadow-[0_0_8px_#6366f1] dark:bg-indigo-400'
                            : 'bg-subtle/50 dark:bg-white/25',
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate text-[11px] font-semibold text-fg dark:text-slate-100 sm:text-xs">
                        {edge.label}
                      </span>
                    </span>
                    <span className="hidden shrink-0 font-mono text-[10px] text-brand dark:text-indigo-300 sm:inline">
                      {edge.latency}
                    </span>
                  </div>
                  <p className="mt-1 hidden truncate text-[10px] text-muted dark:text-slate-400 sm:block">
                    {edge.sub} · <span className="font-mono">event.track</span>
                  </p>
                </button>
              );
            })}
          </div>

          {/* Column 2: Central Residency Rule Gate */}
          <div className="relative z-10 flex items-center justify-start pl-1 sm:justify-center sm:pl-0">
            <div
              ref={hubRef}
              className="relative flex h-12 w-12 items-center justify-center rounded-full border border-brand/40 bg-card shadow-md dark:border-indigo-400/45 dark:bg-[#131b3a]"
              title="PII Masking & Residency Policy Gate"
            >
              <div
                className={cn(
                  'pointer-events-none absolute -inset-2 rounded-full border border-dashed border-brand/30 dark:border-cyan-400/35',
                  !reduce && 'orbit-spin',
                )}
                aria-hidden="true"
              >
                <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-brand shadow-[0_0_8px_#6366f1] dark:bg-cyan-400" />
              </div>
              <Lock className="relative h-4 w-4 text-brand dark:text-indigo-300" aria-hidden="true" />
            </div>
          </div>

          {/* Column 3: Three Residency Storage Vaults */}
          <div className="relative z-10 space-y-2.5 pl-11 sm:pl-0">
            {REGIONS.map((region, idx) => {
              const isActive = region.id === active;
              return (
                <button
                  key={region.id}
                  ref={(el) => {
                    vaultRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setActive(region.id)}
                  onMouseEnter={() => setActive(region.id)}
                  aria-pressed={isActive}
                  className={cn(
                    'focus-ring group flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200',
                    isActive
                      ? 'border-brand/55 bg-gradient-to-r from-brand/[0.08] via-card to-sky-500/[0.06] shadow-[0_10px_28px_-14px_rgba(79,70,229,0.4)] dark:border-indigo-400/55 dark:from-indigo-500/[0.16] dark:via-[#121938] dark:to-cyan-500/[0.12]'
                      : 'border-line/85 bg-card-2/70 hover:border-brand/35 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/25',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
                        isActive
                          ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-[#ffffff] shadow-sm dark:from-indigo-500 dark:to-cyan-500'
                          : 'border-line bg-card text-muted group-hover:text-brand dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300',
                      )}
                    >
                      <Database className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg dark:text-slate-100">
                        {region.name}
                      </p>
                      <p className="truncate font-mono text-[10px] text-muted dark:text-slate-400">
                        {region.zone} · {region.throughput}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors',
                      isActive
                        ? region.pillCls
                        : 'border-line bg-card text-subtle dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300',
                    )}
                  >
                    {region.compliance}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Telemetry Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] text-muted dark:border-white/10 dark:text-slate-300">
          <div className="flex min-w-0 items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand dark:text-cyan-400" aria-hidden="true" />
            <span className="truncate">{current.summary}</span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-brand dark:text-indigo-300">
            <Globe2 className="h-3 w-3" aria-hidden="true" />
            <Activity className="h-3 w-3" aria-hidden="true" />
            AES-256
          </span>
        </div>
      </div>
    </div>
  );
}
