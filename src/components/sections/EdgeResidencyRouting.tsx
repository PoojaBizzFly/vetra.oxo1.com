import { useState } from 'react';
import { m as motion, useReducedMotion } from 'framer-motion';
import { Activity, Database, Lock, Radio, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import { TiltSurface, useInView, useTicker } from '../ui/Interactive3D';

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
    summary: 'Americas events stream to Virginia storage · SOC 2 Type II audited',
    pillCls: 'border-sky-600/25 bg-sky-500/10 text-sky-700 dark:border-cyan-400/35 dark:bg-cyan-500/15 dark:text-cyan-200',
  },
];

const EDGE_POPS = [
  { id: 'edge-in', city: 'Mumbai', label: 'Mumbai · Bengaluru', sub: 'AP-South PoPs', latency: '3.8ms', region: 'in' as RegionId },
  { id: 'edge-eu', city: 'Frankfurt', label: 'Frankfurt · London', sub: 'EU-West PoPs', latency: '4.1ms', region: 'eu' as RegionId },
  { id: 'edge-us', city: 'Virginia', label: 'Virginia · Oregon', sub: 'US-East PoPs', latency: '4.3ms', region: 'us' as RegionId },
];

/** Column centres of the three-column rows, in the connectors' 0–300 viewBox. */
const COL = [50, 150, 250];

/** Connector band between two rows; the selected region's route is lit and flowing. */
function Connectors({ active, toGate }: { active: number; toGate: boolean }) {
  return (
    <svg viewBox="0 0 300 28" preserveAspectRatio="none" className="block h-6 w-full sm:h-7" aria-hidden="true">
      {COL.map((x, i) => {
        // PoPs converge into the gate centre; the gate fans out to each regional vault.
        const d = toGate ? `M${x} 0 C${x} 16 150 12 150 28` : `M150 0 C150 16 ${x} 12 ${x} 28`;
        const on = i === active;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke="currentColor" className={on ? 'text-brand/30 dark:text-indigo-400/35' : 'text-line dark:text-white/10'} strokeWidth={on ? 2.5 : 1.5} strokeDasharray={on ? undefined : '3 4'} vectorEffect="non-scaling-stroke" />
            {on && <path d={d} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" className="i3-flow" vectorEffect="non-scaling-stroke" />}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Edge-to-region data residency routing for the home page "42 regions" band. Three layers (edge PoPs,
 * the PII-masking residency gate, regional vaults) sit at different depths inside a pointer-tilt
 * surface, so they separate in parallax as it tilts. The selected region's route is lit with a flowing
 * connector; tap a PoP, region tab or vault to switch. Auto-cycles while on screen and idle.
 */
export function EdgeResidencyRouting({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const { ref, on } = useInView<HTMLDivElement>();
  const [active, setActive] = useState<RegionId>('in');
  const [paused, setPaused] = useState(false);
  useTicker(on && !paused && !reduce, 4200, () => setActive((p) => REGIONS[(REGIONS.findIndex((r) => r.id === p) + 1) % REGIONS.length].id));

  const idx = REGIONS.findIndex((r) => r.id === active);
  const current = REGIONS[idx];

  const layer = (z: number, delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { delay, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] as [number, number, number, number] },
    style: { z },
  });

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Interactive edge-to-region data residency routing diagram"
    >
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#06b6d4]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#38bdf8]/15"
        aria-hidden="true"
      />

      <div className="relative rounded-2xl border border-line bg-white/95 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] dark:border-indigo-400/20 dark:bg-[#0b1126]/90 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.7),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        {/* Header: live PoP count + region tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line/80 pb-3 dark:border-white/10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
            <Radio className="h-3 w-3" aria-hidden="true" />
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

        {/* Layered topology: PoPs -> residency gate -> regional vaults */}
        <div className="mt-4">
          <TiltSurface max={8} idle={false} perspective={900} className="!h-auto">
            <div className="[transform-style:preserve-3d]">
              {/* Layer 1: edge PoPs */}
              <motion.div className="grid grid-cols-3 gap-2" {...layer(0, 0)}>
                {EDGE_POPS.map((edge) => {
                  const isActive = edge.region === active;
                  return (
                    <button
                      key={edge.id}
                      type="button"
                      onClick={() => setActive(edge.region)}
                      aria-pressed={isActive}
                      className={cn(
                        'focus-ring min-w-0 rounded-xl border p-2 text-left transition-colors sm:p-2.5',
                        isActive
                          ? 'border-brand/50 bg-brand/[0.06] shadow-sm dark:border-indigo-400/50 dark:bg-indigo-500/[0.14]'
                          : 'border-line/85 bg-card-2/75 hover:border-brand/30 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/25',
                      )}
                      aria-label={`${edge.label} edge PoPs, ${edge.latency}`}
                    >
                      <span className="flex items-center justify-between gap-1">
                        <span className="truncate text-[10px] font-semibold text-fg dark:text-slate-100 sm:text-[11px]"><span className="sm:hidden">{edge.city}</span><span className="hidden sm:inline">{edge.label}</span></span>
                        <span className={cn('h-1.5 w-3 shrink-0 rounded-sm', isActive ? 'bg-brand dark:bg-indigo-400' : 'bg-line dark:bg-white/20')} aria-hidden="true" />
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[9px] text-muted dark:text-slate-400 sm:text-[10px]">
                        <span className="hidden sm:inline">{edge.sub} · </span>{edge.latency}
                      </span>
                    </button>
                  );
                })}
              </motion.div>

              <motion.div {...layer(8, 0.08)}>
                <Connectors active={idx} toGate />
              </motion.div>

              {/* Layer 2: residency gate (raised) */}
              <motion.div
                {...layer(22, 0.16)}
                className="flex items-center gap-3 rounded-xl border border-brand/40 bg-card px-3 py-2.5 shadow-[0_14px_30px_-16px_rgba(79,70,229,0.55)] dark:border-indigo-400/45 dark:bg-[#131b3a]"
                title="PII Masking & Residency Policy Gate"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-fg dark:text-slate-100">Residency gate · PII masked</p>
                  <p className="truncate font-mono text-[10px] text-muted dark:text-slate-400">route(event) → {current.zone}</p>
                </div>
                <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold', current.pillCls)}>{current.compliance}</span>
              </motion.div>

              <motion.div {...layer(8, 0.24)}>
                <Connectors active={idx} toGate={false} />
              </motion.div>

              {/* Layer 3: regional vaults */}
              <motion.div className="grid grid-cols-3 gap-2" {...layer(0, 0.32)}>
                {REGIONS.map((region) => {
                  const isActive = region.id === active;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => setActive(region.id)}
                      aria-pressed={isActive}
                      style={{ transform: isActive ? 'translateZ(18px)' : 'translateZ(0px)' }}
                      className={cn(
                        'i3-slab focus-ring min-w-0 rounded-xl border p-2 text-left sm:p-2.5',
                        isActive
                          ? 'border-brand/55 bg-gradient-to-b from-brand/[0.08] to-card shadow-[0_14px_28px_-14px_rgba(79,70,229,0.5)] dark:border-indigo-400/55 dark:from-indigo-500/[0.18] dark:to-[#121938]'
                          : 'border-line/85 bg-card-2/70 hover:border-brand/35 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/25',
                      )}
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border',
                            isActive
                              ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-[#ffffff] dark:from-indigo-500 dark:to-cyan-500'
                              : 'border-line bg-card text-muted dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300',
                          )}
                        >
                          <Database className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <span className="truncate text-[10px] font-semibold text-fg dark:text-slate-100 sm:text-[11px]">{region.short}</span>
                      </span>
                      <span className="mt-1 block truncate font-mono text-[9px] text-muted dark:text-slate-400 sm:text-[10px]">{region.zone}</span>
                      <span className="block truncate font-mono text-[9px] text-muted dark:text-slate-400 sm:text-[10px]">{region.throughput}</span>
                    </button>
                  );
                })}
              </motion.div>
            </div>
          </TiltSurface>
        </div>

        {/* Footer telemetry strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] text-muted dark:border-white/10 dark:text-slate-300">
          <div className="flex min-w-0 items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand dark:text-cyan-400" aria-hidden="true" />
            <span className="truncate">{current.summary}</span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] text-brand dark:text-indigo-300">
            <Activity className="h-3 w-3" aria-hidden="true" />
            {current.name} · AES-256
          </span>
        </div>
      </div>
    </div>
  );
}
