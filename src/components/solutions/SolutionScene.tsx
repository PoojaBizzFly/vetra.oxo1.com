import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Check, Download, Flame, Pause, Play, RotateCcw, ShieldAlert, ShieldCheck, Trophy } from 'lucide-react';
import { Icon, type IconName } from '../ui/Icon';
import { TiltSurface } from '../ui/Interactive3D';
import { cn, hash } from '../../lib/utils';
import { sceneFor, type SceneSpec } from '../../data/solutionScenes';

/**
 * Animated, interactive hero visual for a solution page. Each industry / use case gets the scene that matches its
 * content (a checkout funnel for e-commerce, an alert triage board for fraud, an audit trail for compliance…),
 * labelled with that solution's own steps and signals (data/solutionScenes.ts).
 *
 * - Deterministic first render (no randomness, tick 0) so prerendered HTML hydrates cleanly.
 * - Animations run only while the scene is on screen, and not at all for reduced-motion users.
 * - The whole frame tilts toward the pointer (or a tapping finger) on a spring.
 * - Every scene has something to try: toggles, hover details, click-to-pin, replay.
 * - No spinning, orbiting, pulsing-ring or particle motion: bars, lines, rows and flowing connectors only.
 */

const ActiveCtx = createContext(false);
const useActive = () => useContext(ActiveCtx);
const FrameCtx = createContext<{ spec: SceneSpec; icon: IconName }>({ spec: { kind: 'dashboard', title: '', items: [] }, icon: 'activity' });

function useTick(ms: number) {
  const active = useActive();
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setT((x) => x + 1), ms);
    return () => window.clearInterval(id);
  }, [ms, active]);
  return t;
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const mod = (a: number, n: number) => ((a % n) + n) % n;

export function SolutionScene({ slug, group, name, icon, className }: { slug: string; group: string; name: string; icon: IconName; className?: string }) {
  const spec = sceneFor(slug, group, name);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const active = ready && inView && !reduce;
  const seed = hash(slug);
  const Body = SCENES[spec.kind];
  return (
    <div ref={ref} className={cn(!active && 'sol-paused', className)}>
      <ActiveCtx.Provider value={active}>
        <FrameCtx.Provider value={{ spec, icon }}>
          <Body key={slug} spec={spec} seed={seed} />
        </FrameCtx.Provider>
      </ActiveCtx.Provider>
    </div>
  );
}

/* ─────────────────────────── shared frame ─────────────────────────── */

function Frame({ children, footer, label }: { children: ReactNode; footer?: ReactNode; label: string }) {
  const { spec, icon } = useContext(FrameCtx);
  return (
    <TiltSurface max={5} idle={false} perspective={1300} className="!h-auto">
    <figure
      className="glass relative overflow-hidden !rounded-2xl text-left shadow-2xl shadow-brand/10"
      aria-label={label}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-pulse/20 blur-3xl" aria-hidden="true" />
      <div className="relative flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="flex gap-1" aria-hidden="true"><i className="h-2.5 w-2.5 rounded-full bg-rose-400/80" /><i className="h-2.5 w-2.5 rounded-full bg-amber-400/80" /><i className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" /></span>
        <span className="ml-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-brand/10 text-brand dark:text-indigo-300"><Icon name={icon} className="h-3.5 w-3.5" /></span>
        <span className="min-w-0 truncate text-xs font-semibold text-fg sm:text-[13px]">{spec.title}</span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          <i className="sol-live h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />Live
        </span>
      </div>
      <div className="relative">{children}</div>
      {footer && <div className="relative flex flex-wrap items-center justify-between gap-2 border-t border-line bg-fg/[0.02] px-4 py-2.5">{footer}</div>}
    </figure>
    </TiltSurface>
  );
}

function Seg<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-line bg-bg/70 p-0.5 text-[11px] font-semibold">
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)}
          className={cn('rounded-full px-2.5 py-1 transition', value === o ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-fg')}>{o}</button>
      ))}
    </div>
  );
}

function Pill({ children, onClick, icon }: { children: ReactNode; onClick: () => void; icon?: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/70 px-3 py-1 text-[11px] font-semibold text-fg transition hover:border-brand/50 hover:text-brand active:scale-95">
      {icon}{children}
    </button>
  );
}

const Stat = ({ label, value, tone = 'text-fg' }: { label: string; value: ReactNode; tone?: string }) => (
  <span className="text-[11px] text-muted">{label} <b className={cn('font-mono font-semibold', tone)}>{value}</b></span>
);

/* ─────────────────────────── funnel ─────────────────────────── */

const FUNNEL_BEFORE = [100, 68, 44, 31, 22];
const FUNNEL_AFTER = [100, 79, 63, 52, 43];

function Funnel({ spec, seed }: SceneProps) {
  const active = useActive();
  const [mode, setMode] = useState<'Before' | 'With Vozango'>('With Vozango');
  const [hover, setHover] = useState<number | null>(null);
  const after = mode === 'With Vozango';
  const vals = after ? FUNNEL_AFTER : FUNNEL_BEFORE;
  const visitors = 8000 + (seed % 9) * 1000;
  const drops = vals.map((v, i) => (i ? vals[i - 1] - v : 0));
  const leak = drops.indexOf(Math.max(...drops));
  return (
    <Frame label={`${spec.title}: animated conversion funnel`} footer={<>
      <Seg label="Compare funnel" options={['Before', 'With Vozango'] as const} value={mode} onChange={setMode} />
      <Stat label={`${spec.items[4]}`} value={`${vals[4]}%`} tone={after ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'} />
    </>}>
      <div className="flex flex-col gap-2.5 px-4 py-5">
        {spec.items.slice(0, 5).map((label, i) => (
          <div key={label} tabIndex={0} className="group relative flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
            <span className="w-24 shrink-0 truncate text-[11px] font-medium text-muted sm:w-28 sm:text-xs">{label}</span>
            <div className="relative h-7 flex-1 overflow-hidden rounded-md bg-fg/[0.05]">
              <motion.div
                className={cn('absolute inset-y-0 left-0 overflow-hidden rounded-md bg-gradient-to-r', i === leak && !after ? 'from-amber-500 to-rose-500' : 'from-brand to-pulse', hover === i && 'brightness-110')}
                initial={false} animate={{ width: `${vals[i]}%` }} transition={{ type: 'spring', stiffness: 110, damping: 18, delay: i * 0.05 }}>
                {active && <i className="i3-sheen absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent" style={{ animationDelay: `${i * 0.3}s` }} aria-hidden="true" />}
              </motion.div>
              <span className="absolute inset-y-0 right-2 flex items-center font-mono text-[11px] font-semibold text-fg">{vals[i]}%</span>
            </div>
            <AnimatePresence>
              {(hover === i || (i === leak && !after && hover === null)) && i > 0 && (
                <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className={cn('pointer-events-none absolute -top-5 right-0 z-10 whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-semibold text-white shadow', i === leak && !after ? 'bg-rose-500' : 'bg-fg/80')}>
                  {hover === i ? `${fmt((visitors * vals[i]) / 100)} users · −${drops[i]} pts` : `Biggest leak · −${drops[i]} pts`}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* ─────────────────────────── dashboard ─────────────────────────── */

function Dashboard({ spec, seed }: SceneProps) {
  const t = useTick(1600);
  const [sel, setSel] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const kpis = spec.items.slice(0, 3);
  const cats = spec.items.slice(3, 7);
  const base = [1200 + (seed % 40) * 37, 40 + (seed % 30), 12 + (seed % 20)];
  const value = (k: number) => (k === 0 ? fmt(base[0] + ((t * 53) % 97)) : k === 1 ? `${base[1] + (t % 3)}%` : `+${(base[2] + (t % 4) * 0.3).toFixed(1)}%`);
  const series = Array.from({ length: 14 }, (_, i) => 30 + 16 * Math.sin((i + t) * 0.55 + sel * 1.7) + i * 2.6 + ((i * 7 + sel * 3) % 5) * 2);
  const lo = Math.min(...series), hi = Math.max(...series);
  const pts = series.map((v, i) => [(i / 13) * 280, 70 - ((v - lo) / (hi - lo || 1)) * 60] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L280 80 L0 80 Z`;
  const bars = cats.map((_, i) => 30 + mod(i * 29 + seed + t * (i + 1) * 7, 62));
  return (
    <Frame label={`${spec.title}: live dashboard`} footer={<>
      <span className="text-[11px] text-muted">Tap a KPI to chart it</span>
      <Stat label="Updated" value="just now" />
    </>}>
      <div className="space-y-3 px-4 py-4">
        <div className="grid grid-cols-3 gap-2">
          {kpis.map((k, i) => (
            <button key={k} type="button" aria-pressed={sel === i} onClick={() => setSel(i)}
              className={cn('rounded-xl border p-2.5 text-left transition sm:p-3', sel === i ? 'border-brand/60 bg-brand/10 ring-1 ring-brand/30' : 'border-line bg-bg/60 hover:border-brand/40')}>
              <span className="block truncate text-[10px] font-medium text-muted sm:text-[11px]">{k}</span>
              <motion.span key={value(i)} initial={{ opacity: 0.4, y: 3 }} animate={{ opacity: 1, y: 0 }} className="mt-1 block font-mono text-sm font-bold text-fg sm:text-lg">{value(i)}</motion.span>
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-line bg-bg/60 p-3">
          <p className="text-[10px] font-medium uppercase tracking-wider text-subtle">{kpis[sel]} · last 14 days</p>
          <svg viewBox="0 0 280 80" className="mt-1 h-20 w-full" preserveAspectRatio="none" aria-hidden="true">
            <defs><linearGradient id={`dg-${seed}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-pulse)" stopOpacity="0.35" /><stop offset="100%" stopColor="var(--color-pulse)" stopOpacity="0" /></linearGradient></defs>
            <motion.path initial={false} animate={{ d: area }} transition={{ duration: 0.8 }} fill={`url(#dg-${seed})`} />
            <motion.path initial={false} animate={{ d: line }} transition={{ duration: 0.8 }} fill="none" stroke="var(--color-brand)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <div className="grid grid-cols-4 items-end gap-2" style={{ height: 64 }}>
          {cats.map((c, i) => (
            <div key={c} className="relative flex h-full flex-col justify-end" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              {hover === i && <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded bg-fg/80 px-1.5 text-[10px] font-semibold text-white">{bars[i]}%</span>}
              <motion.div initial={false} animate={{ height: `${bars[i]}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }}
                className={cn('rounded-t-md bg-gradient-to-t from-brand/70 to-pulse', hover === i && 'from-growth to-pulse')} />
              <span className="mt-1 truncate text-center text-[10px] text-muted">{c}</span>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── triage ─────────────────────────── */

const sevTone = (v: number) => (v >= 75 ? { bar: 'bg-gradient-to-r from-rose-400 to-rose-600', text: 'text-rose-600 dark:text-rose-400', tag: 'High' }
  : v >= 50 ? { bar: 'bg-gradient-to-r from-amber-300 to-amber-500', text: 'text-amber-600 dark:text-amber-400', tag: 'Medium' }
    : { bar: 'bg-gradient-to-r from-brand/60 to-pulse', text: 'text-brand dark:text-indigo-300', tag: 'Low' });

/** Alert triage board: each threat / event type has a live severity bar; the hottest one is triaged in the feed. */
function Triage({ spec, seed }: SceneProps) {
  const t = useTick(1800);
  const [auto, setAuto] = useState<'Auto-block' | 'Review'>('Auto-block');
  const [pin, setPin] = useState<number | null>(null);
  const rows = spec.items.map((label, i) => ({ label, sev: 18 + mod(seed * (i * 7 + 3) + i * 29 + t * (i * 13 + 5), 78) }));
  const hottest = rows.reduce((best, r, i) => (r.sev > rows[best].sev ? i : best), 0);
  const sel = pin ?? hottest;
  const events = [0, 1, 2].map((k) => ({ id: t - k, label: spec.items[mod(t - k, spec.items.length)], ago: k === 0 ? 'now' : `${k * 2}s ago` }));
  const blocked = 1200 + (seed % 500) + t;
  return (
    <Frame label={`${spec.title}: live alert triage board`} footer={<>
      <Seg label="Response mode" options={['Auto-block', 'Review'] as const} value={auto} onChange={setAuto} />
      <Stat label="Stopped today" value={fmt(blocked)} tone="text-emerald-600 dark:text-emerald-400" />
    </>}>
      <div className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="space-y-1.5">
          <p className="flex justify-between text-[10px] font-semibold uppercase tracking-wider text-subtle"><span>Signal</span><span>Severity</span></p>
          {rows.map((r, i) => {
            const tone = sevTone(r.sev);
            const on = i === sel;
            return (
              <button key={r.label} type="button" onClick={() => setPin(pin === i ? null : i)} aria-pressed={pin === i}
                className={cn('block w-full rounded-lg border px-2.5 py-1.5 text-left transition', on ? 'border-brand/50 bg-brand/5 shadow-sm' : 'border-transparent hover:border-line')}>
                <span className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="min-w-0 truncate font-medium text-fg">{r.label}</span>
                  <b className={cn('shrink-0 font-mono text-[10px]', tone.text)}>{tone.tag} · {r.sev}</b>
                </span>
                <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-fg/[0.07]">
                  <motion.span className={cn('block h-full rounded-full', tone.bar)} initial={false} animate={{ width: `${r.sev}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} />
                </span>
              </button>
            );
          })}
          <p className="px-1 text-[11px] text-muted">
            {rows[sel].label}: {rows[sel].sev >= 75 ? (auto === 'Auto-block' ? 'blocked automatically' : 'escalated to an analyst') : 'watching, below the action threshold'}
          </p>
        </div>
        <ul className="space-y-2" aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            {events.map((e, k) => (
              <motion.li key={e.id} layout initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1 - k * 0.22, y: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-2.5 rounded-lg border border-line bg-bg/70 px-3 py-2">
                {auto === 'Auto-block' ? <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" /> : <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-fg">{e.label}</span>
                  <span className="text-[10px] text-subtle">{auto === 'Auto-block' ? 'Blocked automatically' : 'Sent to analyst queue'} · {e.ago}</span>
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── flow ─────────────────────────── */

function Flow({ spec, seed }: SceneProps) {
  const n = spec.items.length;
  const t = useTick(1500);
  const [pin, setPin] = useState<number | null>(null);
  const cur = pin ?? mod(t, n);
  const neck = 1 + (seed % (n - 1));
  const stat = (i: number) => ({ median: (((i * 13 + seed) % 40) / 10 + 0.4).toFixed(1), auto: 90 + ((i * 7 + seed) % 10), runs: 400 + ((i * 131 + seed) % 900) });
  const s = stat(cur);
  const edge = `${50 / n}%`;
  return (
    <Frame label={`${spec.title}: animated workflow`} footer={<>
      <span className="text-[11px] text-muted">{pin === null ? 'Click a step to inspect it' : <button type="button" className="font-semibold text-brand hover:underline" onClick={() => setPin(null)}>Resume live view</button>}</span>
      <Stat label="Runs today" value={fmt(4800 + (seed % 3000) + t * 3)} />
    </>}>
      <div className="px-4 py-5">
        <div className="relative">
          <div className="absolute top-5 h-0.5 bg-line" style={{ left: edge, right: edge }} aria-hidden="true">
            <motion.div className="h-full bg-gradient-to-r from-brand to-pulse" initial={false} animate={{ width: `${(cur / (n - 1)) * 100}%` }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} />
          </div>
          <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {spec.items.map((label, i) => {
              const done = i < cur, on = i === cur;
              return (
                <li key={label} className="flex flex-col items-center text-center">
                  <button type="button" onClick={() => setPin(i)} aria-pressed={on} aria-label={`Step ${i + 1}: ${label}`}
                    className={cn('relative flex h-10 w-10 items-center justify-center rounded-xl border-2 text-xs font-bold transition-all duration-300',
                      on ? '-translate-y-1 border-brand bg-brand text-white shadow-lg shadow-brand/30' : done ? 'border-brand/50 bg-card text-brand dark:text-indigo-300' : 'border-line bg-card text-muted hover:border-brand/40')}>
                    {done ? <Check className="h-4 w-4" /> : i + 1}
                    {i === neck && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-[4px] border-2 border-card bg-amber-500" title="Bottleneck" />}
                  </button>
                  <span className={cn('mt-2 line-clamp-2 px-0.5 text-[10px] leading-tight sm:text-[11px]', on ? 'font-semibold text-fg' : 'text-muted')}>{label}</span>
                </li>
              );
            })}
          </ol>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={cur} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}
            className={cn('mt-5 rounded-xl border p-3', cur === neck ? 'border-amber-500/40 bg-amber-500/10' : 'border-line bg-bg/60')}>
            <p className="text-xs font-semibold text-fg">Step {cur + 1} · {spec.items[cur]}</p>
            {cur === neck
              ? <p className="mt-1 flex items-start gap-1.5 text-[11px] leading-5 text-amber-700 dark:text-amber-300"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />Bottleneck: work waits 3.2 h here. Vozango now routes it automatically.</p>
              : <div className="mt-1.5 grid grid-cols-3 gap-2 text-[11px]">
                  <span className="text-muted">Median <b className="block font-mono text-sm text-fg">{s.median}s</b></span>
                  <span className="text-muted">Automated <b className="block font-mono text-sm text-emerald-600 dark:text-emerald-400">{s.auto}%</b></span>
                  <span className="text-muted">Runs <b className="block font-mono text-sm text-fg">{fmt(s.runs)}</b></span>
                </div>}
          </motion.div>
        </AnimatePresence>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── gauge ─────────────────────────── */

function Gauge({ spec, seed }: SceneProps) {
  const t = useTick(1700);
  const [risk, setRisk] = useState(false);
  const score = risk ? 38 + (t % 3) : 82 + (t % 4);
  const tone = score >= 70 ? '#10b981' : score >= 50 ? '#f59e0b' : '#f43f5e';
  const signals = spec.items.map((label, i) => {
    const bad = risk && (i === 0 || i === 2);
    // Bar = how healthy the signal is: long and green when fine, short and red when it drags the score down.
    return { label, bad, health: bad ? 18 + ((seed + i * 7) % 12) : 72 + ((seed + i * 11) % 24) };
  });
  return (
    <Frame label={`${spec.title}: live score meter`} footer={<>
      <Pill onClick={() => setRisk((r) => !r)} icon={risk ? <RotateCcw className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}>{risk ? 'Reset' : 'Simulate risk'}</Pill>
      <Stat label="Accounts scored" value={fmt(2400 + (seed % 900))} />
    </>}>
      <div className="grid items-center gap-4 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="w-full">
          <div className="flex items-end justify-between gap-2">
            <motion.p key={score} initial={{ opacity: 0.5, y: 4 }} animate={{ opacity: 1, y: 0 }} className="font-mono text-3xl font-bold leading-none" style={{ color: tone }}>{score}</motion.p>
            <p className="pb-0.5 text-right text-[11px] font-medium text-muted">{spec.metric ?? 'Score'}<span className="block text-[10px] text-subtle">out of 100</span></p>
          </div>
          {/* Horizontal score meter: risk / watch / healthy zones with the action threshold marked */}
          <div className="relative mt-3 h-3.5 overflow-hidden rounded-md bg-fg/[0.06]" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 w-1/2 bg-rose-500/10" />
            <span className="absolute inset-y-0 left-1/2 w-1/5 bg-amber-500/10" />
            <motion.span className="absolute inset-y-0 left-0 rounded-md" initial={false} animate={{ width: `${score}%`, backgroundColor: tone }} transition={{ type: 'spring', stiffness: 60, damping: 14 }} />
            {[25, 50, 75].map((x) => <i key={x} className="absolute inset-y-0 w-px bg-card/70" style={{ left: `${x}%` }} />)}
          </div>
          <div className="relative mt-1 h-3 text-[9px] font-medium text-subtle" aria-hidden="true">
            <span className="absolute left-0">0</span>
            <span className="absolute left-[70%] -translate-x-1/2 text-fg">▲ 70</span>
            <span className="absolute right-0">100</span>
          </div>
        </div>
        <div className="space-y-2">
          {signals.map((s) => (
            <div key={s.label} className="text-[11px]">
              <div className="flex justify-between gap-2"><span className="truncate text-muted">{s.label}</span><b className={cn('shrink-0 text-[10px] font-semibold uppercase tracking-wide', s.bad ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400')}>{s.bad ? 'At risk' : 'Healthy'}</b></div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-fg/[0.07]">
                <motion.div className={cn('h-full rounded-full', s.bad ? 'bg-rose-500' : 'bg-gradient-to-r from-emerald-500 to-brand')} initial={false} animate={{ width: `${s.health}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} />
              </div>
            </div>
          ))}
          <AnimatePresence>
            {risk && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="flex items-start gap-1.5 overflow-hidden rounded-lg bg-rose-500/10 px-2.5 py-2 text-[11px] font-medium text-rose-600 dark:text-rose-300">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />Below threshold: playbook triggered and the owner notified.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── heatmap ─────────────────────────── */

const HEAT = [
  { x: 25, y: 52, s: 30, o: 0.95 }, { x: 61, y: 52, s: 22, o: 0.7 }, { x: 21, y: 80, s: 18, o: 0.55 }, { x: 36, y: 25, s: 24, o: 0.35 },
];

function Heatmap({ spec, seed }: SceneProps) {
  const active = useActive();
  const [mode, setMode] = useState<'Clicks' | 'Heatmap' | 'Scroll'>('Heatmap');
  const friction = /trap|contrast|confus/i.test(spec.items[3] ?? '');
  const clicks = [412 + (seed % 90), 198 + (seed % 40), 57 + (seed % 20)];
  return (
    <Frame label={`${spec.title}: session heatmap with an animated cursor`} footer={<>
      <Seg label="Overlay" options={['Clicks', 'Heatmap', 'Scroll'] as const} value={mode} onChange={setMode} />
      <Stat label="Sessions" value={fmt(1200 + (seed % 800))} />
    </>}>
      <div className="p-4">
        <div className="relative h-[230px] overflow-hidden rounded-lg border border-line bg-bg/80 sm:h-[250px]">
          <div className="flex h-7 items-center gap-1.5 border-b border-line px-2.5">
            <i className="h-1.5 w-1.5 rounded-full bg-fg/20" /><i className="h-1.5 w-1.5 rounded-full bg-fg/20" />
            <span className="ml-1 truncate text-[10px] font-semibold text-fg">{spec.items[0]}</span>
            <span className="ml-auto hidden h-1.5 w-16 rounded-full bg-fg/10 sm:block" />
          </div>
          <span className="absolute left-[8%] top-[20%] h-3 w-[55%] rounded bg-fg/15" />
          <span className="absolute left-[8%] top-[30%] h-2 w-[40%] rounded bg-fg/10" />
          <span className="absolute left-[8%] top-[46%] flex h-[13%] w-[34%] items-center justify-center truncate rounded-md bg-brand px-1 text-[10px] font-semibold text-white">{spec.items[1]}</span>
          <span className="absolute left-[46%] top-[46%] flex h-[13%] w-[30%] items-center justify-center truncate rounded-md border border-line bg-card px-1 text-[10px] font-semibold text-fg">{spec.items[2]}</span>
          {[8, 38, 68].map((l, i) => (
            <span key={l} className="absolute top-[69%] flex h-[22%] w-[26%] items-end rounded-md bg-fg/[0.05] p-1.5 text-[9px] font-medium text-muted" style={{ left: `${l}%` }}>{i === 0 ? spec.items[3] : ''}</span>
          ))}

          <AnimatePresence>
            {mode === 'Heatmap' && HEAT.map((h, i) => (
              <motion.span key={i} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: h.o, scale: 1 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.08 }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-multiply dark:mix-blend-screen"
                style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.s}%`, aspectRatio: '1', background: 'radial-gradient(circle, rgb(239 68 68 / .75), rgb(250 204 21 / .45) 40%, transparent 70%)' }} />
            ))}
            {mode === 'Clicks' && [[25, 52], [61, 52], [21, 80]].map(([x, y], i) => (
              <motion.span key={`c${i}`} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.08 }}
                className={cn('pointer-events-none absolute -translate-x-1/2 -translate-y-[160%] rounded-full px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow', i === 2 && friction ? 'bg-rose-500' : 'bg-brand')}
                style={{ left: `${x}%`, top: `${y}%` }}>{i === 2 && friction ? `Rage ×${6 + (seed % 5)}` : clicks[i]}</motion.span>
            ))}
            {mode === 'Scroll' && [[0, 40, '100%', 0], [40, 66, '72%', 0.15], [66, 100, '38%', 0.32]].map(([a, b, l, o], i) => (
              <motion.span key={`s${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.08 }}
                className="pointer-events-none absolute inset-x-0 flex items-start justify-end border-t border-dashed border-brand/40 px-2 pt-0.5 text-[10px] font-semibold text-brand dark:text-indigo-300"
                style={{ top: `${a}%`, height: `${(b as number) - (a as number)}%`, background: `rgb(15 23 42 / ${o})` }}>{l} reached</motion.span>
            ))}
          </AnimatePresence>

          {active && (
            <motion.span className="pointer-events-none absolute z-10" initial={{ left: '20%', top: '30%' }}
              animate={{ left: ['20%', '25%', '25%', '61%', '61%', '21%', '21%', '20%'], top: ['30%', '52%', '52%', '52%', '52%', '80%', '80%', '30%'] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', times: [0, 0.18, 0.28, 0.45, 0.55, 0.72, 0.82, 1] }}>
              <svg viewBox="0 0 24 24" className="h-5 w-5 drop-shadow" aria-hidden="true"><path d="M4 2l16 9-7 2-3 7z" fill="white" stroke="#0f172a" strokeWidth="1.5" strokeLinejoin="round" /></svg>
            </motion.span>
          )}
        </div>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── activity ─────────────────────────── */

function Activity({ spec, seed }: SceneProps) {
  const [range, setRange] = useState<'Today' | 'This week'>('Today');
  const [hover, setHover] = useState<number | null>(null);
  const legend = spec.legend ?? ['Active', 'Idle', 'Away'];
  const off = range === 'Today' ? 0 : 5;
  const COLS = ['bg-gradient-to-b from-pulse to-brand', 'bg-amber-400/70', 'bg-fg/15'];
  const rows = spec.items.map((label, r) => {
    const segs = Array.from({ length: 16 }, (_, s) => { const v = mod(r * 7 + s * 3 + seed + off + (s * r) % 4, 9); return v < 6 ? 0 : v < 8 ? 1 : 2; });
    return { label, segs, pct: Math.round((segs.filter((x) => x === 0).length / 16) * 100) };
  });
  return (
    <Frame label={`${spec.title}: animated activity timeline`} footer={<>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {legend.map((l, i) => <span key={l} className="inline-flex items-center gap-1 text-[10px] text-muted"><i className={cn('h-2 w-2 rounded-sm', COLS[i])} />{l}</span>)}
      </div>
      <Seg label="Range" options={['Today', 'This week'] as const} value={range} onChange={setRange} />
    </>}>
      <div className="px-4 py-4">
        <div className="mb-1.5 ml-[30%] flex justify-between text-[9px] text-subtle sm:ml-[26%]"><span>{range === 'Today' ? '09:00' : 'Mon'}</span><span>{range === 'Today' ? '13:00' : 'Wed'}</span><span>{range === 'Today' ? '17:00' : 'Fri'}</span></div>
        <div className="relative space-y-2.5">
          {rows.map((row, r) => (
            <div key={row.label} className={cn('flex items-center gap-2 rounded-md transition', hover === r && 'bg-brand/5')} onMouseEnter={() => setHover(r)} onMouseLeave={() => setHover(null)}>
              <span className="w-[28%] shrink-0 truncate text-[11px] font-medium text-fg sm:w-[24%]">{row.label}</span>
              <div className="relative flex h-6 flex-1 gap-[2px] overflow-hidden rounded">
                {row.segs.map((st, s) => (
                  <motion.i key={`${range}-${s}`} className={cn('h-full flex-1 rounded-[2px]', COLS[st])} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: s * 0.02 + r * 0.05, duration: 0.25 }} />
                ))}
              </div>
              <span className="w-10 shrink-0 text-right font-mono text-[11px] font-semibold text-fg">{row.pct}%</span>
            </div>
          ))}
          <span className="sol-scan pointer-events-none absolute -bottom-1 -top-1 left-[30%] w-px bg-rose-500/80 sm:left-[26%]" aria-hidden="true"><i className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-rose-500" /></span>
        </div>
        <p className="mt-3 min-h-4 text-[11px] text-muted">
          {hover === null ? `Average ${legend[0].toLowerCase()}: ${Math.round(rows.reduce((a, r) => a + r.pct, 0) / rows.length)}%` : `${rows[hover].label}: ${legend[0].toLowerCase()} ${rows[hover].pct}% · ${rows[hover].segs.filter((x) => x === 1).length} ${legend[1].toLowerCase()} blocks`}
        </p>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── media ─────────────────────────── */

const retention = (x: number) => 100 - x * 0.32 - (x > 50 ? 16 : x > 46 ? (x - 46) * 4 : 0);

function Media({ spec, seed }: SceneProps) {
  const active = useActive();
  const read = spec.variant === 'read';
  const [playing, setPlaying] = useState(true);
  const [pos, setPos] = useState(18);
  useEffect(() => {
    if (!active || !playing) return;
    const id = window.setInterval(() => setPos((p) => (p + 0.5) % 100), 120);
    return () => window.clearInterval(id);
  }, [active, playing]);
  const chapter = Math.min(3, Math.floor(pos / 25));
  const curve = Array.from({ length: 21 }, (_, i) => `${i ? 'L' : 'M'}${i * 15} ${(100 - retention(i * 5)) * 0.9 + 4}`).join(' ');
  const my = (100 - retention(pos)) * 0.9 + 4;
  return (
    <Frame label={`${spec.title}: animated ${read ? 'reading' : 'playback'} retention`} footer={<>
      <Pill onClick={() => setPlaying((p) => !p)} icon={playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}>{playing ? 'Pause' : 'Play'}</Pill>
      <Stat label="Still engaged" value={`${Math.round(retention(pos))}%`} tone="text-brand dark:text-indigo-300" />
    </>}>
      <div className="space-y-3 px-4 py-4">
        <div className={cn('relative h-28 overflow-hidden rounded-xl sm:h-32', read ? 'border border-line bg-bg/80 p-3' : 'bg-gradient-to-br from-obsidian via-blue-950 to-growth/70')}>
          {read ? (
            <>
              <p className={cn('rounded px-1 text-xs font-bold transition-colors', chapter === 0 ? 'bg-brand/15 text-brand dark:text-indigo-200' : 'text-fg')}>{spec.items[0]}</p>
              {[92, 78].map((w) => <span key={w} className={cn('ml-1 mt-1.5 block h-1.5 rounded transition-colors', chapter === 1 ? 'bg-brand/60' : 'bg-fg/15')} style={{ width: `${w}%` }} />)}
              <span className={cn('my-2.5 block border-t-2 border-dashed text-center transition-colors', chapter === 2 ? 'border-rose-500' : 'border-amber-500')}>
                <b className={cn('relative -top-2.5 rounded px-1.5 text-[9px] text-white', chapter === 2 ? 'bg-rose-500' : 'bg-amber-500')}>{spec.items[2]}</b>
              </span>
              {[86, 64].map((w) => <span key={w} className={cn('-mt-1 mb-2.5 ml-1 block h-1.5 rounded blur-[1.5px] transition-colors', chapter === 3 ? 'bg-brand/50' : 'bg-fg/15')} style={{ width: `${w}%` }} />)}
            </>
          ) : (
            <>
              <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'}
                className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-obsidian shadow-lg transition hover:scale-110">
                {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
              </button>
              <span className="absolute left-3 top-2.5 rounded bg-black/40 px-1.5 py-0.5 text-[10px] font-semibold text-white">{spec.items[chapter]}</span>
              <span className="absolute right-3 top-2.5 text-[10px] font-medium text-white/80">{fmt(1.2e6 + (seed % 9) * 1e5)} views</span>
            </>
          )}
        </div>
        <div>
          <div className="relative h-2 cursor-pointer rounded-full bg-fg/10" role="slider" aria-label="Position" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} tabIndex={0}
            onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos(((e.clientX - r.left) / r.width) * 100); }}
            onKeyDown={(e) => { if (e.key === 'ArrowRight') setPos((p) => Math.min(99, p + 5)); if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5)); }}>
            <div className="h-full rounded-full bg-gradient-to-r from-brand to-pulse" style={{ width: `${pos}%` }} />
            {[25, 50, 75].map((c) => <i key={c} className="absolute top-0 h-2 w-0.5 bg-card" style={{ left: `${c}%` }} />)}
          </div>
          <div className="mt-1.5 grid grid-cols-4 gap-1">
            {spec.items.map((c, i) => (
              <button key={c} type="button" onClick={() => setPos(i * 25 + 1)} className={cn('truncate rounded px-1 py-0.5 text-left text-[10px] transition', chapter === i ? 'bg-brand/10 font-semibold text-brand dark:text-indigo-300' : 'text-muted hover:text-fg')}>{c}</button>
            ))}
          </div>
        </div>
        <div className="relative">
          <svg viewBox="0 0 300 70" className="h-16 w-full" preserveAspectRatio="none" aria-hidden="true">
            <path d={`${curve} L300 70 L0 70 Z`} fill="var(--color-pulse)" fillOpacity="0.12" />
            <path d={curve} fill="none" stroke="var(--color-brand)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <line x1={pos * 3} x2={pos * 3} y1="0" y2="70" stroke="var(--color-brand)" strokeOpacity="0.4" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-brand" style={{ left: `${pos}%`, top: `${(my / 70) * 100}%` }} />
          <span className="absolute right-0 top-0 rounded bg-rose-500/10 px-1.5 text-[10px] font-semibold text-rose-500">Drop-off at {spec.items[2]}</span>
        </div>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── map ─────────────────────────── */

const PLACES: [number, number][] = [[70, 150], [165, 72], [255, 128], [338, 62]];
const route = (a: [number, number], b: [number, number]) => `M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${Math.min(a[1], b[1]) - 48} ${b[0]} ${b[1]}`;
const ROUTES: [number, number][] = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3]];

function MapScene({ spec, seed }: SceneProps) {
  const active = useActive();
  const [mode, setMode] = useState<'Live' | 'Delays'>('Live');
  const [hover, setHover] = useState<number | null>(null);
  const delayed = 1 + (seed % 3);
  return (
    <Frame label={`${spec.title}: animated live route map`} footer={<>
      <Seg label="Map layer" options={['Live', 'Delays'] as const} value={mode} onChange={setMode} />
      <Stat label="On time" value={`${(94 + (seed % 50) / 10).toFixed(1)}%`} tone="text-emerald-600 dark:text-emerald-400" />
    </>}>
      <div className="relative px-2 py-3">
        <svg viewBox="0 28 400 172" className="w-full" aria-hidden="true">
          <defs>
            <pattern id={`dots-${seed}`} width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="var(--color-pulse)" fillOpacity="0.35" /></pattern>
          </defs>
          {[[95, 110, 90, 70], [210, 95, 70, 55], [300, 120, 80, 75], [190, 180, 40, 22]].map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#dots-${seed})`} />)}
          {ROUTES.map(([a, b], i) => {
            const d = route(PLACES[a], PLACES[b]);
            const late = mode === 'Delays' && i === delayed;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke={late ? '#f59e0b' : 'var(--color-pulse)'} strokeOpacity={late ? 0.95 : 0.75} strokeWidth={late ? 2.5 : 1.75} strokeDasharray="4 4" className={active ? 'sol-dash' : ''} />
              </g>
            );
          })}
          {PLACES.map(([x, y], i) => (
            <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="cursor-pointer">
              <rect x={x - 12} y={y - 12} width="24" height="24" fill="transparent" />
              <rect x={x - 6} y={y - 6} width="12" height="12" rx="3" className={cn('stroke-white transition-colors', hover === i ? 'fill-growth' : 'fill-brand')} strokeWidth="2" />
              <text x={x} y={y + 19} textAnchor="middle" fontSize="9" fontWeight="600" className="fill-fg">{spec.items[i]}</text>
            </g>
          ))}
        </svg>
        {hover !== null && (
          <span className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-fg/85 px-2 py-1 text-[10px] font-semibold text-white"
            style={{ left: `${(PLACES[hover][0] / 400) * 100}%`, top: `${((PLACES[hover][1] - 28) / 172) * 100 - 2}%` }}>
            {spec.items[hover]} · {12 + ((seed + hover * 17) % 40)} active · ETA {5 + ((hover * 7 + seed) % 20)} min
          </span>
        )}
        <AnimatePresence>
          {mode === 'Delays' && (
            <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />{spec.items[ROUTES[delayed][0]]} → {spec.items[ROUTES[delayed][1]]}: +18 min, rerouted
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── A/B ─────────────────────────── */

function AB({ spec, seed }: SceneProps) {
  const active = useActive();
  const t = useTick(900);
  const [start, setStart] = useState(-10);
  const k = active ? mod(t - start, 18) : 10;
  const p = Math.min(1, k / 10);
  const a = 3.1 + (seed % 5) * 0.1, b = a + 0.9;
  const conf = Math.round(50 + 49 * p);
  const won = conf >= 95;
  const days = (base: number, off: number) => Array.from({ length: 7 }, (_, i) => base * (0.75 + (((i * 5 + off + seed) % 7) / 14)));
  return (
    <Frame label={`${spec.title}: animated A/B test`} footer={<>
      <Pill onClick={() => setStart(t)} icon={<RotateCcw className="h-3.5 w-3.5" />}>Restart test</Pill>
      <Stat label="Sample" value={fmt(240 + p * 9600)} />
    </>}>
      <div className="space-y-3 px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          {[[spec.items[0], a, 0], [spec.items[1], b, 3]].map(([name, rate, off], i) => {
            const win = i === 1 && won;
            return (
              <div key={String(name)} className={cn('relative rounded-xl border p-3 transition-colors', win ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-line bg-bg/60')}>
                <AnimatePresence>
                  {win && (
                    <motion.span initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}
                      className="absolute -right-2 -top-2 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow"><Trophy className="h-3 w-3" />Winner</motion.span>
                  )}
                </AnimatePresence>
                <p className="truncate text-[11px] font-semibold text-muted">{i === 0 ? 'A' : 'B'} · {name}</p>
                <p className="mt-1 font-mono text-xl font-bold text-fg">{((rate as number) * (0.85 + 0.15 * p)).toFixed(2)}%</p>
                <p className="text-[10px] text-subtle">{spec.metric}</p>
                <div className="mt-2 flex h-12 items-end gap-1">
                  {days(rate as number, off as number).map((v, d) => (
                    <motion.i key={d} className={cn('flex-1 rounded-t-sm', i === 1 ? 'bg-gradient-to-t from-brand to-pulse' : 'bg-fg/25')} initial={false}
                      animate={{ height: `${d / 7 < p ? (v / 5) * 100 : 6}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div>
          <div className="flex justify-between text-[11px]"><span className="text-muted">Statistical confidence</span><b className={cn('font-mono', won ? 'text-emerald-600 dark:text-emerald-400' : 'text-fg')}>{conf}%</b></div>
          <div className="relative mt-1 h-2 overflow-hidden rounded-full bg-fg/10">
            <motion.div className={cn('h-full rounded-full', won ? 'bg-emerald-500' : 'bg-gradient-to-r from-brand to-pulse')} initial={false} animate={{ width: `${conf}%` }} />
            <i className="absolute inset-y-0 left-[95%] w-0.5 bg-fg/40" />
          </div>
          <p className="mt-1.5 text-[11px] text-muted">{won ? `${spec.items[1]} lifts ${spec.metric?.toLowerCase()} by ${Math.round(((b - a) / a) * 100)}%. Safe to ship.` : 'Collecting data… guardrail metrics healthy.'}</p>
        </div>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── chat ─────────────────────────── */

function Chat({ spec, seed }: SceneProps) {
  const active = useActive();
  const t = useTick(1500);
  const [off, setOff] = useState(0);
  const shown = active ? Math.min(4, mod(t - off + 4, 7)) : 4;
  return (
    <Frame label={`${spec.title}: animated conversation`} footer={<>
      <Pill onClick={() => setOff(t + 4)} icon={<RotateCcw className="h-3.5 w-3.5" />}>Replay</Pill>
      <Stat label="Resolved by self-service" value={`${38 + (seed % 20)}%`} tone="text-emerald-600 dark:text-emerald-400" />
    </>}>
      <div className="flex min-h-[250px] flex-col justify-end gap-2.5 px-4 py-4" aria-live="polite">
        <AnimatePresence initial={false}>
          {spec.items.slice(0, shown).map((msg, i) => {
            const system = /✓$/.test(msg) || (i === 3 && /^Linked|Retained/.test(msg));
            const mine = i % 2 === 1;
            return (
              <motion.div key={`${i}-${msg}`} layout initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                className={cn('w-fit max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-5 shadow-sm',
                  system ? 'mx-auto flex items-center gap-1.5 rounded-full bg-emerald-500/10 font-semibold text-emerald-700 dark:text-emerald-300'
                    : mine ? 'ml-auto rounded-br-sm bg-gradient-to-br from-brand to-pulse text-white' : 'rounded-bl-sm border border-line bg-bg/80 text-fg')}>
                {system && <Check className="h-3.5 w-3.5" />}{msg.replace(/ ✓$/, '')}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {shown < 4 && (
          <div className={cn('flex w-14 gap-1 rounded-2xl border border-line bg-bg/80 px-3 py-2.5', shown % 2 === 1 && 'ml-auto')} aria-label="Typing">
            {[0, 1, 2].map((d) => <i key={d} className="sol-typing h-1.5 w-1.5 rounded-full bg-muted" style={{ animationDelay: `${d * 0.15}s` }} />)}
          </div>
        )}
      </div>
    </Frame>
  );
}

/* ─────────────────────────── audit ─────────────────────────── */

const USERS = ['priya.sharma', 'marco.rossi', 'lena.vogel', 'sam.okafor', 'aiko.tanaka', 'diego.ruiz'];
const maskName = (u: string) => u.split('.').map((p) => `${p[0]}${'•'.repeat(Math.max(2, p.length - 2))}${p[p.length - 1]}`).join('.');

function Audit({ spec, seed }: SceneProps) {
  const t = useTick(1600);
  const [mask, setMask] = useState(true);
  const [exported, setExported] = useState(false);
  useEffect(() => { if (!exported) return; const id = window.setTimeout(() => setExported(false), 2600); return () => window.clearTimeout(id); }, [exported]);
  const rows = [0, 1, 2, 3].map((k) => {
    const e = t - k;
    const secs = 9 * 3600 + 14 * 60 + mod(e * 7 + seed, 3000);
    const ts = [Math.floor(secs / 3600), Math.floor(secs / 60) % 60, secs % 60].map((x) => String(x).padStart(2, '0')).join(':');
    const user = USERS[mod(e * 3 + seed, USERS.length)];
    return { e, ts, label: spec.items[mod(e, spec.items.length)], user, ip: `10.${mod(e * 7, 255)}.${mod(e * 13, 255)}.${mod(e * 29 + 4, 255)}` };
  });
  const checks = ['Tamper-proof log', 'PII masked', 'Retention policy', 'Data stays in region'];
  return (
    <Frame label={`${spec.title}: live audit log`} footer={<>
      <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-fg">
        <button type="button" role="switch" aria-checked={mask} onClick={() => setMask((m) => !m)} className={cn('relative h-5 w-9 rounded-full transition', mask ? 'bg-brand' : 'bg-fg/20')}>
          <motion.i className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow" initial={false} animate={{ left: mask ? 18 : 2 }} />
        </button>Mask PII
      </label>
      <Pill onClick={() => setExported(true)} icon={exported ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Download className="h-3.5 w-3.5" />}>{exported ? 'Evidence pack ready' : 'Export evidence'}</Pill>
    </>}>
      <div className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ul className="space-y-1.5 font-mono" aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((r, k) => (
              <motion.li key={r.e} layout initial={{ opacity: 0, y: -10, backgroundColor: 'rgba(99,102,241,0.18)' }} animate={{ opacity: 1 - k * 0.15, y: 0, backgroundColor: 'rgba(99,102,241,0)' }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
                className="rounded-lg border border-line px-2.5 py-1.5 text-[10px] leading-4">
                <span className="flex items-center gap-1.5 text-fg"><Check className="h-3 w-3 shrink-0 text-emerald-500" /><b className="truncate font-sans text-[11px] font-semibold">{r.label}</b><span className="ml-auto shrink-0 text-subtle">{r.ts}</span></span>
                <span className="block truncate text-muted">{mask ? maskName(r.user) : r.user}@corp · {mask ? `10.••.••.${r.ip.split('.')[3]}` : r.ip}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <ul className="hidden space-y-2 rounded-xl border border-line bg-bg/60 p-3 sm:block">
          <li className="text-[10px] font-semibold uppercase tracking-wider text-subtle">Controls</li>
          {checks.map((c) => {
            const ok = c !== 'PII masked' || mask;
            return (
              <li key={c} className="flex items-center gap-2 text-[11px] text-fg">
                <motion.span initial={false} animate={{ scale: ok ? 1 : 0.9 }} className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded-full', ok ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white')}>
                  {ok ? <Check className="h-2.5 w-2.5" /> : <AlertTriangle className="h-2.5 w-2.5" />}
                </motion.span>{c}
              </li>
            );
          })}
        </ul>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── market ─────────────────────────── */

const PAIRS: [number, number][] = [[0, 1], [1, 0], [2, 2], [0, 2], [1, 1], [2, 0]];
const Y = [17, 50, 83];

function Market({ spec, seed }: SceneProps) {
  const t = useTick(1400);
  const [hover, setHover] = useState<number | null>(null);
  const cur = mod(t, PAIRS.length);
  const sides = spec.sides ?? ['Buyers', 'Sellers'];
  const node = (label: string, i: number, left: boolean) => {
    const lit = left ? hover === i || PAIRS[cur][0] === i : PAIRS[cur][1] === i || (hover !== null && PAIRS.some(([a, b]) => a === hover && b === i));
    return (
      <button key={label} type="button" onMouseEnter={() => left && setHover(i)} onMouseLeave={() => left && setHover(null)} onFocus={() => left && setHover(i)} onBlur={() => left && setHover(null)}
        className={cn('w-full truncate rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition-all sm:text-xs', lit ? 'border-brand bg-brand text-white shadow-lg shadow-brand/25' : 'border-line bg-bg/70 text-fg')}>{label}</button>
    );
  };
  return (
    <Frame label={`${spec.title}: animated matching between ${sides[0]} and ${sides[1]}`} footer={<>
      <span className="text-[11px] text-muted">Hover a {sides[0].toLowerCase().replace(/s$/, '')} to see matches</span>
      <Stat label="Match rate" value={`${84 + (seed % 9) + (t % 3)}%`} tone="text-emerald-600 dark:text-emerald-400" />
    </>}>
      <div className="px-4 py-4">
        <div className="mb-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-subtle"><span>{sides[0]}</span><span>{sides[1]}</span></div>
        <div className="relative grid h-[200px] grid-cols-[1fr_1.1fr_1fr] items-stretch">
          <div className="flex flex-col justify-around">{spec.items.slice(0, 3).map((l, i) => node(l, i, true))}</div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
            {PAIRS.map(([a, b], i) => {
              const on = i === cur || hover === a;
              return <path key={i} d={`M0 ${Y[a]} C50 ${Y[a]} 50 ${Y[b]} 100 ${Y[b]}`} fill="none" stroke={on ? 'var(--color-brand)' : 'var(--color-pulse)'} strokeOpacity={on ? 1 : 0.2} strokeWidth={on ? 2.5 : 1.2} vectorEffect="non-scaling-stroke" strokeDasharray={on ? '6 4' : undefined} className={on ? 'sol-dash' : ''} />;
            })}
          </svg>
          <div className="flex flex-col justify-around">{spec.items.slice(3, 6).map((l, i) => node(l, i, false))}</div>
        </div>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── progress ─────────────────────────── */

function Progress({ spec, seed }: SceneProps) {
  const t = useTick(1300);
  const [sel, setSel] = useState(2);
  const base = [100, 84, 57, 26];
  const vals = base.map((b, i) => (i === 0 ? 100 : Math.min(100, b + mod(t * (i + 2) * 2, 14))));
  const overall = Math.round(vals.reduce((a, v) => a + v, 0) / vals.length);
  const people = 1200 + (seed % 700);
  return (
    <Frame label={`${spec.title}: animated progress tracker`} footer={<>
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400"><Flame className="h-3.5 w-3.5" />{9 + (seed % 12)}-day streak</span>
      <Stat label="Completion" value={`${overall}%`} tone="text-brand dark:text-indigo-300" />
    </>}>
      <div className="grid items-center gap-4 px-4 py-4 sm:grid-cols-[auto_minmax(0,1fr)]">
        {/* Overall completion with one column per module (tap a column or a row to inspect it) */}
        <div className="mx-auto flex w-full max-w-[220px] items-end gap-3 sm:w-32">
          <span className="shrink-0 sm:hidden"><b className="block font-mono text-2xl font-bold text-fg">{overall}%</b><span className="text-[10px] text-muted">overall</span></span>
          <div className="flex-1">
            <span className="hidden sm:block"><b className="font-mono text-2xl font-bold text-fg">{overall}%</b> <span className="text-[10px] text-muted">overall</span></span>
            <div className="mt-2 flex h-20 items-end gap-1.5">
              {vals.map((v, i) => (
                <button key={spec.items[i]} type="button" onClick={() => setSel(i)} aria-label={`${spec.items[i]}: ${v}%`}
                  className={cn('relative h-full flex-1 overflow-hidden rounded-md bg-fg/[0.07] transition', sel === i && 'ring-2 ring-brand/50')}>
                  <motion.span className={cn('absolute inset-x-0 bottom-0 block rounded-md', v >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-t from-brand to-pulse')} initial={false} animate={{ height: `${v}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-2">
          {spec.items.map((m, i) => (
            <button key={m} type="button" onClick={() => setSel(i)} aria-pressed={sel === i}
              className={cn('block w-full rounded-lg border px-2.5 py-1.5 text-left transition', sel === i ? 'border-brand/50 bg-brand/5' : 'border-transparent hover:border-line')}>
              <span className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-fg">{vals[i] >= 100 && <Check className="h-3 w-3 shrink-0 text-emerald-500" />}{m}</span>
                <b className="font-mono text-muted">{vals[i]}%</b>
              </span>
              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-fg/[0.07]">
                <motion.span className={cn('block h-full rounded-full', vals[i] >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-brand to-pulse')} initial={false} animate={{ width: `${vals[i]}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }} />
              </span>
            </button>
          ))}
          <AnimatePresence mode="wait">
            <motion.p key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-1 text-[11px] text-muted">
              {spec.items[sel]}: {fmt((people * vals[sel]) / 100)} of {fmt(people)} done{vals[sel] < 100 ? ` · ${12 + ((seed + sel * 7) % 30)} stuck on step 2` : ''}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </Frame>
  );
}

/* ─────────────────────────── registry ─────────────────────────── */

type SceneProps = { spec: SceneSpec; seed: number };

const SCENES: Record<SceneSpec['kind'], (p: SceneProps) => ReactNode> = {
  funnel: Funnel, dashboard: Dashboard, triage: Triage, flow: Flow, gauge: Gauge, heatmap: Heatmap, activity: Activity,
  media: Media, map: MapScene, ab: AB, chat: Chat, audit: Audit, market: Market, progress: Progress,
};
