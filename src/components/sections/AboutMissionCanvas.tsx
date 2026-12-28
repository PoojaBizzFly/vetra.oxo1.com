import { useState } from 'react';
import { m as motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Eye, Globe2, HeartHandshake, Lock, Sparkles, Users } from 'lucide-react';
import { cn } from '../../lib/utils';
import { TiltSurface, useInView, useTicker } from '../ui/Interactive3D';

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

/**
 * "Signal to clarity" mission visual for the /about hero. A live user signal (left) feeds a tilting
 * stack of the three mission pillars: the active pillar lifts toward the viewer (parallax depth) and
 * the stack follows the pointer on a spring. Tap or hover a pillar to inspect it; auto-advances while
 * on screen and idle. No rings, orbits or particles: transform / opacity only.
 */
export function AboutMissionCanvas({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const { ref, on } = useInView<HTMLDivElement>();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useTicker(on && !paused && !reduce, 4200, () => setActive((p) => (p + 1) % PILLARS.length));
  const current = PILLARS[active];

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Vozango mission diagram: user signals transformed into clarity, privacy, and global scale"
    >
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#3b82f6]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#3b82f6]/15"
        aria-hidden="true"
      />

      <div className="relative rounded-2xl border border-line/90 bg-white/85 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-line dark:bg-card/80 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.65),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.07] px-2.5 py-1 text-xs font-medium text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
            <span className="h-2 w-2 shrink-0 rounded-[3px] bg-brand dark:bg-indigo-400" aria-hidden="true" />
            <span>Founded 2021 · Pune &amp; Global</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card-2/80 px-2.5 py-1 text-[11px] font-medium text-muted">
            <Globe2 className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
            <span>2,400+ Teams</span>
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1.25fr)] sm:items-center">
          {/* Live user signal */}
          <div className="relative rounded-xl border border-line bg-card-2/85 p-3.5 shadow-sm dark:bg-card-2/75">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg">
                <Sparkles className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
                User Actions
              </span>
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-300">Live</span>
            </div>
            <motion.div
              key={current.id}
              initial={reduce ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-2.5 rounded-lg border border-line/80 bg-card/80 p-2.5"
            >
              <p className="text-[11px] font-medium text-fg">{current.signalLabel}</p>
              <p className="mt-1 truncate font-mono text-[10px] text-brand dark:text-indigo-300">{current.signalCode}</p>
            </motion.div>
            <div className="mt-2.5 flex items-center justify-between text-[10px] text-subtle">
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
                PII masked
              </span>
              <span className="font-mono">4B+ / day</span>
            </div>
          </div>

          {/* Straight connector: signal -> pillars */}
          <div className="flex items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 48 12" className="h-3 w-12 rotate-90 sm:rotate-0">
              <line x1="0" y1="6" x2="40" y2="6" stroke="currentColor" className="text-line" strokeWidth="2" />
              <line x1="0" y1="6" x2="40" y2="6" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" className="i3-flow" />
              <path d="M38 1 L46 6 L38 11" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Tilting pillar stack: the active pillar lifts toward the viewer */}
          <TiltSurface max={9} idle={false} className="!h-auto">
            <div className="relative space-y-2.5 py-1 [transform-style:preserve-3d]">
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                const isActive = idx === active;
                return (
                  <motion.div
                    key={pillar.id}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.12, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                    className="[transform-style:preserve-3d]"
                  >
                  <button
                    type="button"
                    onClick={() => setActive(idx)}
                    onMouseEnter={() => setActive(idx)}
                    aria-pressed={isActive}
                    style={{ transform: isActive ? 'translateZ(36px) translateX(-4px)' : 'translateZ(0px)' }}
                    className={cn(
                      'i3-slab focus-ring group flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left',
                      isActive
                        ? 'border-brand/55 bg-card shadow-[0_16px_32px_-14px_rgba(79,70,229,0.45)] dark:border-indigo-400/55 dark:bg-[#18203f]'
                        : 'border-line/85 bg-card/80 hover:border-brand/35 dark:bg-card/70',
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
                    <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors', isActive ? pillar.badgeCls : 'border-line bg-card-2/80 text-subtle')}>
                      {pillar.tag}
                    </span>
                  </button>
                  </motion.div>
                );
              })}
            </div>
          </TiltSurface>
        </div>

        {/* Footer readout */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] text-muted">
          <div className="flex min-w-0 items-center gap-2">
            <ArrowRight className="h-3 w-3 shrink-0 text-brand dark:text-indigo-300" aria-hidden="true" />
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
                  idx === active ? 'w-5 bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] dark:from-[#a78bfa] dark:to-[#6366f1]' : 'w-1.5 bg-line hover:bg-muted',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
