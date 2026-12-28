import { useEffect, useId, useState } from 'react';
import { BarChart3, CheckCircle2, Code2, Globe2, GraduationCap, HeartPulse, Headphones, Palette, Sparkles, Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SquadNode {
  id: string;
  name: string;
  mode: string;
  members: string;
  icon: typeof Code2;
}

const SQUADS: SquadNode[] = [
  { id: 'eng', name: 'Engineering', mode: 'Pune · Remote', members: 'Rust · TS', icon: Code2 },
  { id: 'design', name: 'Design', mode: 'Hybrid · EU', members: 'Systems · UI', icon: Palette },
  { id: 'ds', name: 'Data Science', mode: 'Hybrid · Global', members: 'AI · ML', icon: BarChart3 },
  { id: 'cs', name: 'Customer Success', mode: 'India · Global', members: 'IST · EMEA', icon: Headphones },
];

const HIRING_STAGES = [
  { id: 'apply', label: 'Application', day: 'Day 1', detail: 'Reviewed by the hiring manager — no automated rejections' },
  { id: 'review', label: 'Scoped Review', day: 'Day 2–3', detail: 'Practical exercise reflecting real product engineering' },
  { id: 'panel', label: 'Panel & Feedback', day: 'Day 4–5', detail: 'Team conversation with transparent feedback at every stage' },
  { id: 'offer', label: 'Offer (≤ 1 week)', day: '≤ 1 week', detail: 'Clear hiring decision and offer within one week' },
] as const;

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
 * Interactive "Hybrid Team & 1-Week Hiring Flow" card for the /careers hero.
 * Displays Vozango's 4 core squads on a hybrid grid, a 4-stage 1-week hiring progress wave,
 * and a subtle cycling perks micro-badge strip.
 */
export function CareersPipelineCard({ openRolesCount = 12, className }: { openRolesCount?: number; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const reduce = usePrefersReducedMotion();
  const [activeSquad, setActiveSquad] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [activePerk, setActivePerk] = useState(0);
  const [paused, setPaused] = useState(false);

  const perks = [
    { icon: Sparkles, label: `${openRolesCount} Open Roles` },
    { icon: GraduationCap, label: 'Learning Budget' },
    { icon: HeartPulse, label: 'Health Cover' },
    { icon: Clock, label: 'Flexible Hours' },
  ] as const;

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => {
      setActiveStage((s) => (s + 1) % HIRING_STAGES.length);
      setActiveSquad((q) => (q + 1) % SQUADS.length);
      setActivePerk((p) => (p + 1) % perks.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [reduce, paused, perks.length]);

  const stageProgressPct = (activeStage / (HIRING_STAGES.length - 1)) * 100;
  const currentStage = HIRING_STAGES[activeStage];
  const gradId = `careers-wave-grad-${uid}`;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Hybrid team squads and 1-week hiring pipeline"
    >
      {/* Subtle brand aura matching Light (lavender) and Dark (indigo) hero */}
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#3b82f6]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#3b82f6]/15"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-2xl border border-line/90 bg-white/85 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-line dark:bg-card/80 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.65),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent dark:via-indigo-400/50"
          aria-hidden="true"
        />

        {/* Header: Team size + Hybrid badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.07] px-2.5 py-1 text-xs font-medium text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {!reduce && (
                <span className="absolute inline-flex h-full w-full animate-pulse rounded-full bg-brand opacity-40 dark:bg-indigo-400" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand dark:bg-indigo-400" />
            </span>
            <span>180 Team Members · Hybrid</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card-2/80 px-2.5 py-1 text-[11px] font-medium text-muted">
            <Globe2 className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
            <span>Pune Hub + Remote</span>
          </span>
        </div>

        {/* Squad Nodes on a subtle hybrid map grid */}
        <div className="relative mt-4 overflow-hidden rounded-xl border border-line/80 bg-card-2/60 p-3.5 dark:bg-card-2/45">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />

          {/* Soft SVG connection lines linking squads */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            viewBox="0 0 400 140"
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
              d="M95,38 C165,38 235,102 305,102"
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="1.5"
              strokeOpacity="0.45"
              className={reduce ? undefined : 'flow-dash'}
            />
            <path
              d="M305,38 C235,38 165,102 95,102"
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="1.5"
              strokeOpacity="0.45"
              className={reduce ? undefined : 'flow-dash'}
            />
          </svg>

          <div className="relative grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SQUADS.map((sq, idx) => {
              const Icon = sq.icon;
              const isSelected = idx === activeSquad;
              return (
                <button
                  key={sq.id}
                  type="button"
                  onClick={() => setActiveSquad(idx)}
                  onMouseEnter={() => setActiveSquad(idx)}
                  aria-pressed={isSelected}
                  className={cn(
                    'focus-ring group flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all duration-200',
                    isSelected
                      ? 'border-brand/50 bg-card/95 shadow-sm dark:border-indigo-400/50 dark:bg-card/90'
                      : 'border-line/85 bg-card/70 hover:border-brand/30 dark:bg-card/60',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
                        isSelected
                          ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm'
                          : 'border-line bg-card-2 text-muted group-hover:text-brand dark:group-hover:text-indigo-300',
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">{sq.name}</p>
                      <p className="truncate text-[10px] text-muted">{sq.mode}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-line bg-card-2/80 px-2 py-0.5 font-mono text-[10px] text-subtle">
                    {sq.members}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 1-Week Hiring Timeline */}
        <div className="mt-4 rounded-xl border border-line/85 bg-card/75 p-3.5 dark:bg-card/65">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-fg">
              Hiring Process
            </span>
            <span className="rounded-full border border-brand/25 bg-brand/[0.08] px-2 py-0.5 font-mono text-[10px] font-semibold text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
              {currentStage.day}
            </span>
          </div>

          {/* Stepped progress wave */}
          <div className="relative mt-3.5">
            <div className="absolute left-3 right-3 top-3 h-0.5 rounded-full bg-line" aria-hidden="true">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                style={{ width: `${stageProgressPct}%` }}
              />
            </div>

            <div className="relative grid grid-cols-4 gap-1.5">
              {HIRING_STAGES.map((stage, idx) => {
                const isActive = idx === activeStage;
                const isDone = idx <= activeStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    onMouseEnter={() => setActiveStage(idx)}
                    aria-pressed={isActive}
                    className="focus-ring group flex flex-col items-center text-center"
                  >
                    <span
                      className={cn(
                        'relative flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-bold transition-all duration-300 motion-reduce:transition-none',
                        isActive
                          ? 'scale-110 border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-[0_0_14px_rgba(99,102,241,0.55)]'
                          : isDone
                            ? 'border-brand/50 bg-brand/15 text-brand dark:border-indigo-400/50 dark:bg-indigo-500/20 dark:text-indigo-200'
                            : 'border-line bg-card text-subtle group-hover:border-brand/40',
                      )}
                    >
                      {isActive ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : idx + 1}
                    </span>
                    <span
                      className={cn(
                        'mt-1.5 text-[10px] font-medium leading-tight transition-colors sm:text-[11px]',
                        isActive ? 'font-semibold text-fg' : 'text-muted group-hover:text-fg',
                      )}
                    >
                      {stage.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 truncate border-t border-line/70 pt-2 text-[11px] text-muted">
            {currentStage.detail}
          </p>
        </div>

        {/* Perks Ticker Strip */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5" aria-label="Team perks highlights">
          {perks.map((perk, idx) => {
            const PerkIcon = perk.icon;
            const isHighlighted = idx === activePerk;
            return (
              <button
                key={perk.label}
                type="button"
                onClick={() => setActivePerk(idx)}
                className={cn(
                  'focus-ring inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all duration-300 motion-reduce:transition-none',
                  isHighlighted
                    ? 'border-brand/40 bg-brand/[0.08] text-brand shadow-sm dark:border-indigo-400/45 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'border-line/85 bg-card-2/70 text-muted hover:text-fg',
                )}
              >
                <PerkIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{perk.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
