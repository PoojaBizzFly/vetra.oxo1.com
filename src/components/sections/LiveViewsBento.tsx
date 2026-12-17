import { useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, Database, Lock, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { Icon, type IconName } from '../ui/Icon';
import { TC } from '../../lib/titleCase';
import { Carousel } from '../ui/Carousel';
import { Depth, FlipTile, Panel, TiltSurface, useInView, useTicker } from '../ui/Interactive3D';

/**
 * "Live views" carousel: four compact product views, each with its own topic-specific interactive
 * visual (funnel steps, anomaly chart, data-residency routing, active vs. idle matrix). Built from the
 * shared Interactive3D kit: pointer tilt with layered depth, flip tiles and tap-to-pin routing.
 * Only transform / opacity animate; loops run only while the view is on screen and stay still for
 * reduced-motion users. Render output is deterministic so prerendered HTML hydrates cleanly.
 */

const FS = 'text-[clamp(9px,2.4cqw,13px)] leading-tight';
const FS_SM = 'text-[clamp(8px,2cqw,11px)] leading-tight';
const delay = (s: number) => ({ ['--d' as string]: `${s}s` }) as CSSProperties;
const chip = 'inline-flex items-center gap-[1cqw] whitespace-nowrap rounded-[1.6cqw] border px-[2cqw] py-[1cqw] font-semibold shadow-[0_1.6cqw_4cqw_-1.6cqw_rgb(15_23_42/.35)] backdrop-blur-sm';

/* ─────────────────────────── 1 · Funnel steps ─────────────────────────── */

const FUNNEL_STEPS = ['Visit', 'Cart', 'Checkout', 'Paid'];
const FUNNEL_SETS = [[100, 46, 27, 21], [100, 48, 30, 24], [100, 44, 26, 20]];

function FunnelVisual({ live }: { live: boolean }) {
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  useTicker(live && !reduce, 2400, () => setK((v) => (v + 1) % FUNNEL_SETS.length));
  const r = FUNNEL_SETS[k];
  let drop = 1;
  for (let i = 2; i < r.length; i++) if (r[i - 1] - r[i] > r[drop - 1] - r[drop]) drop = i;
  return (
    <TiltSurface max={9} label={`Checkout funnel: ${FUNNEL_STEPS.map((s, i) => `${s} ${r[i]}%`).join(', ')}`}>
      <Depth z={0} className="inset-x-[6%] bottom-[9%] top-[15%]">
        <Panel className="flex h-full w-full flex-col justify-center gap-[2.4cqw] px-[3.6cqw] py-[3cqw]">
          {FUNNEL_STEPS.map((s, i) => (
            <div key={s} className="grid grid-cols-[17cqw_1fr_9cqw] items-center gap-[2cqw]">
              <span className={`${FS} font-semibold text-muted`}>{s}</span>
              <span className="relative h-[3.6cqw] overflow-hidden rounded-[1cqw] bg-slate-200/80 dark:bg-slate-800">
                <span className="i3-growx absolute inset-0" style={delay(i * 0.12)}>
                  <span
                    className={`block h-full w-full origin-left rounded-[1cqw] bg-gradient-to-r transition-transform duration-700 ${i === drop ? 'from-rose-500 to-amber-400' : 'from-indigo-500 to-violet-500'}`}
                    style={{ transform: `scaleX(${r[i] / 100})` }}
                  />
                </span>
              </span>
              <b className={`${FS} text-right font-mono text-fg`}>{r[i]}%</b>
            </div>
          ))}
        </Panel>
      </Depth>
      <Depth z={48} className="right-[3%] top-[8%]">
        <span className={`${chip} ${FS} i3-float border-emerald-500/40 bg-emerald-50/95 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300`}>
          <TrendingUp className="h-[1em] w-[1em]" aria-hidden="true" />+18% Conv.
        </span>
      </Depth>
      <Depth z={30} className="bottom-[2%] left-[4%]">
        <span className={`${chip} ${FS_SM} border-rose-400/40 bg-white/95 text-rose-600 dark:bg-slate-900/90 dark:text-rose-300`}>
          Biggest drop: {FUNNEL_STEPS[drop - 1]} → {FUNNEL_STEPS[drop]}
        </span>
      </Depth>
    </TiltSurface>
  );
}

/* ─────────────────────────── 2 · Anomaly chart ─────────────────────────── */

const ANOM_LINE = 'M0 80 C14 76 26 82 40 78 S66 70 80 74 S108 82 122 76 S148 70 162 74 S186 78 196 72 L208 18 L220 70 S240 80 256 74 S282 72 300 76';
const ANOM_CASES = [
  { metric: 'Checkout errors', delta: '+210%', cause: 'Deploy v2.14 · iOS Safari', t: '42s' },
  { metric: 'Payment retries', delta: '+164%', cause: 'Card gateway timeouts · EU', t: '37s' },
  { metric: 'API latency p95', delta: '+3.4×', cause: 'POST /orders · eu-central-1', t: '31s' },
];

function AnomalyVisual({ live }: { live: boolean }) {
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  useTicker(live && !reduce, 6000, () => setK((v) => (v + 1) % ANOM_CASES.length));
  const c = ANOM_CASES[k];
  return (
    <TiltSurface max={9} label={`Anomaly detected: ${c.metric} ${c.delta}, likely cause ${c.cause}`}>
      <Depth z={0} className="inset-x-[5%] bottom-[8%] top-[15%]">
        <Panel className="flex h-full w-full flex-col p-[3cqw]">
          <div className={`${FS} flex items-center justify-between font-semibold text-muted`}>
            <span key={c.metric} className="i3-row-in">{c.metric}</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-300">Expected range</span>
          </div>
          <div className="relative mt-[1.5cqw] min-h-0 flex-1">
            <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              <path d="M0 64 L300 64 L300 88 L0 88 Z" className="fill-indigo-500/10 dark:fill-indigo-400/10" />
              {[25, 50, 75].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} className="stroke-slate-300/60 dark:stroke-slate-700/70" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
              <line x1="208" x2="208" y1="0" y2="100" className="stroke-rose-500/60" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
              <path key={k} d={ANOM_LINE} pathLength={1} fill="none" stroke="url(#lv-anom)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="i3-draw" />
              <defs>
                <linearGradient id="lv-anom" x1="0" x2="1"><stop offset="0" stopColor="#6366f1" /><stop offset=".62" stopColor="#8b5cf6" /><stop offset=".69" stopColor="#f43f5e" /><stop offset=".76" stopColor="#8b5cf6" /><stop offset="1" stopColor="#6366f1" /></linearGradient>
              </defs>
            </svg>
            <span className={`${FS_SM} absolute left-[69.3%] top-[18%] -translate-x-1/2 -translate-y-[130%] rounded-[1cqw] bg-rose-500 px-[1.4cqw] py-[.6cqw] font-mono font-bold text-white shadow-md`}>{c.delta}</span>
          </div>
        </Panel>
      </Depth>
      <Depth z={50} className="right-[3%] top-[8%]">
        <span className={`${chip} ${FS} i3-float border-rose-400/50 bg-rose-50/95 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300`}>
          <Sparkles className="h-[1em] w-[1em]" aria-hidden="true" />Detected in {c.t}
        </span>
      </Depth>
      <Depth z={34} className="bottom-[2%] left-[4%] max-w-[70%]">
        <span key={c.cause} className={`${chip} ${FS_SM} i3-row-in border-line bg-white/95 text-fg dark:bg-slate-900/90`}>
          <span className="text-muted">Likely cause:</span> {c.cause}
        </span>
      </Depth>
    </TiltSurface>
  );
}

/* ─────────────────────────── 3 · Data-residency routing ─────────────────────────── */

const REGIONS = [
  { code: 'EU', city: 'Frankfurt', id: 'eu-central-1', law: 'GDPR', y: 31 },
  { code: 'US', city: 'Virginia', id: 'us-east-1', law: 'SOC 2', y: 57 },
  { code: 'IN', city: 'Mumbai', id: 'ap-south-1', law: 'DPDP', y: 83 },
];
const SRC_Y = 57;

function ResidencyVisual({ live }: { live: boolean }) {
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  const [pinned, setPinned] = useState(false);
  useTicker(live && !reduce && !pinned, 2800, () => setK((v) => (v + 1) % REGIONS.length));
  const r = REGIONS[k];
  return (
    <TiltSurface max={8} label={`Data residency: events pinned to ${r.code} (${r.city}), no copies in other regions`}>
      <Depth z={0} className="inset-0">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {REGIONS.map((g, i) => (
            <g key={g.id}>
              <line x1="37" y1={SRC_Y} x2="57" y2={g.y} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              {i === k && <line x1="37" y1={SRC_Y} x2="57" y2={g.y} stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="i3-flow" />}
            </g>
          ))}
        </svg>
      </Depth>
      <Depth z={22} className="left-[5%] w-[32%]" style={{ top: `${SRC_Y}%` }}>
        <Panel className="-translate-y-1/2 p-[2.4cqw]">
          <span className={`${FS} flex items-center gap-[1cqw] font-bold`}><ShieldCheck className="h-[1.1em] w-[1.1em] text-emerald-500" aria-hidden="true" />Edge Ingest</span>
          <span className={`${FS_SM} mt-[.8cqw] block text-muted`}>PII masked · 1.2k ev/s</span>
          <span key={r.id} className={`${FS_SM} i3-row-in mt-[1.2cqw] block rounded-[1cqw] bg-indigo-500/10 px-[1.2cqw] py-[.6cqw] font-mono font-semibold text-indigo-700 dark:text-indigo-300`}>→ {r.id}</span>
        </Panel>
      </Depth>
      {REGIONS.map((g, i) => {
        const on = i === k;
        return (
          <Depth key={g.id} z={on ? 40 : 26} className="left-[57%] w-[39%]" style={{ top: `${g.y}%` }}>
            <button
              type="button"
              aria-pressed={on}
              aria-label={`Pin data to ${g.code}, ${g.city}`}
              onClick={(e) => { e.stopPropagation(); setK(i); setPinned(true); }}
              className={`flex w-full -translate-y-1/2 items-center gap-[1.6cqw] rounded-[2cqw] border p-[1.6cqw] text-left transition-[opacity,transform] duration-300 ${on ? 'scale-[1.03] border-indigo-500 bg-white shadow-lg shadow-indigo-500/20 dark:bg-slate-900' : 'border-line bg-white/85 opacity-70 hover:opacity-100 dark:bg-slate-900/80'}`}
            >
              <span className={`${FS} grid h-[6.4cqw] w-[6.4cqw] shrink-0 place-items-center rounded-[1.4cqw] font-bold ${on ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>{g.code}</span>
              <span className="min-w-0 flex-1">
                <b className={`${FS} block truncate text-fg`}>{g.city}</b>
                <span className={`${FS_SM} flex items-center gap-[.8cqw] truncate text-muted`}>
                  {on ? <><Database className="h-[1em] w-[1em] text-indigo-500" aria-hidden="true" />Stored here · {g.law}</> : <><Lock className="h-[1em] w-[1em]" aria-hidden="true" />No copy</>}
                </span>
              </span>
            </button>
          </Depth>
        );
      })}
      <Depth z={48} className="bottom-[3%] left-[5%]">
        <span className={`${chip} ${FS_SM} border-indigo-400/40 bg-white/95 text-indigo-700 dark:bg-slate-900/90 dark:text-indigo-300`}>
          {pinned ? 'Pinned · tap a region' : '3 regions · zero cross-region copies'}
        </span>
      </Depth>
    </TiltSurface>
  );
}

/* ─────────────────────────── 4 · Activity matrix ─────────────────────────── */

const CELLS = 40;
// Deterministic initial idle set (10 of 40 ≈ 26%); shuffled on the client once live.
const INITIAL_IDLE = new Set([3, 9, 12, 18, 21, 26, 30, 33, 37, 39]);

function ActivityVisual({ live }: { live: boolean }) {
  const reduce = useReducedMotion();
  const [pct, setPct] = useState(74);
  const [idle, setIdle] = useState<Set<number>>(INITIAL_IDLE);
  useTicker(live && !reduce, 2000, () => {
    const next = 71 + Math.round(Math.random() * 6);
    setPct(next);
    const count = Math.round(((100 - next) / 100) * CELLS);
    const order = Array.from({ length: CELLS }, (_, i) => i).sort(() => Math.random() - 0.5);
    setIdle(new Set(order.slice(0, count)));
  });
  return (
    <div className="lv-fill lv-activity">
      <div className="lv-iso-wrap" aria-hidden="true">
        <TiltSurface max={10}>
          <div className="grid h-full w-full place-items-center">
            <div className="lv-iso">
              {Array.from({ length: CELLS }, (_, i) => (
                <div key={i} className={idle.has(i) ? 'lv-cube is-idle' : 'lv-cube'} style={{ animationDelay: `${(i % 8) * 0.12 + Math.floor(i / 8) * 0.18}s` }}>
                  <i className="lv-face-top" /><i className="lv-face-front" /><i className="lv-face-side" />
                </div>
              ))}
            </div>
          </div>
        </TiltSurface>
      </div>
      <FlipTile
        hover
        label={`${pct}% active, ${100 - pct}% idle`}
        className="h-[62%] w-[31%] shrink-0"
        front={
          <Panel className="flex h-full w-full flex-col justify-center gap-[1.6cqw] p-[2.6cqw]">
            <span className={`${FS_SM} font-semibold uppercase tracking-wider text-muted`}>Active time</span>
            <b className="font-mono text-[clamp(16px,6cqw,30px)] leading-none text-fg">{pct}%</b>
            <span className="flex h-[2.4cqw] overflow-hidden rounded-[1cqw] bg-slate-300/70 dark:bg-slate-700">
              <span className="h-full w-full origin-left bg-gradient-to-r from-indigo-500 to-violet-500 transition-transform duration-700" style={{ transform: `scaleX(${pct / 100})` }} />
            </span>
            <span className={`${FS_SM} text-muted`}>Idle {100 - pct}% · tap for signals</span>
          </Panel>
        }
        back={
          <Panel className="flex h-full w-full flex-col justify-center gap-[1.2cqw] p-[2.6cqw]">
            <span className={`${FS_SM} font-semibold uppercase tracking-wider text-muted`}>Signals used</span>
            {['Window focus', 'Typing speed', 'Tab visibility'].map((s, i) => (
              <span key={s} className={`${FS_SM} i3-row-in flex items-center gap-[1cqw] font-semibold text-fg`} style={{ animationDelay: `${i * 0.1}s` }}>
                <span className="h-[1.4cqw] w-[1.4cqw] rounded-[.4cqw] bg-indigo-500" />{s}
              </span>
            ))}
          </Panel>
        }
      />
    </div>
  );
}

/* ─────────────────────────── Grid ─────────────────────────── */

interface View { title: string; kicker: string; text: string; url: string; to: string; icon: IconName; visual: 'funnel' | 'anomaly' | 'residency' | 'activity' }
const VIEWS: View[] = [
  { visual: 'funnel', title: 'User journeys & funnels', kicker: 'Analyze', text: 'See the exact paths users take to convert, and the step where they leave, across web and mobile.', url: 'app.vetra.oxo1.com/funnels/checkout', to: '/features/funnel-analytics', icon: 'filter' },
  { visual: 'anomaly', title: 'AI anomaly detection', kicker: 'AI Intelligence', text: 'Models learn what normal looks like and flag spikes, drops and regressions, with likely root causes ranked.', url: 'app.vetra.oxo1.com/alerts/anomalies', to: '/features/ai-anomaly-detection', icon: 'brain' },
  { visual: 'residency', title: 'Data residency routing', kicker: 'Platform', text: 'Every event is routed to US, EU or India storage and stays there, for data-residency compliance.', url: 'app.vetra.oxo1.com/infra/regions', to: '/features/data-residency-controls', icon: 'globe' },
  { visual: 'activity', title: 'Active vs. idle time', kicker: 'Engagement', text: 'Separate genuine engagement from open tabs to measure real productivity and learning time.', url: 'app.vetra.oxo1.com/engagement', to: '/features/active-vs-idle-time-tracker', icon: 'timer' },
];

function Visual({ kind, live }: { kind: View['visual']; live: boolean }) {
  if (kind === 'activity') return <ActivityVisual live={live} />;
  const V = kind === 'funnel' ? FunnelVisual : kind === 'anomaly' ? AnomalyVisual : ResidencyVisual;
  return <div className="lv-fill"><V live={live} /></div>;
}

function TiltCard({ children }: { children: ReactNode }) {
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-py * 5).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * 6).toFixed(2)}deg`);
  };
  const reset = (e: ReactPointerEvent<HTMLDivElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };
  return <div className="lv-tilt" onPointerMove={onMove} onPointerLeave={reset}>{children}</div>;
}

function ViewCard({ v }: { v: View }) {
  const { ref: screen, on: live } = useInView<HTMLDivElement>('80px');
  return (
    <TiltCard>
      <article className="lv-card">
        <figure className="lv-window">
          <div className="lv-chrome">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-blue-400/80" />
            <figcaption className="ml-2 min-w-0 flex-1 truncate font-mono text-[11px]">{v.url}</figcaption>
            <span className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-500 dark:text-rose-300"><span className="h-1.5 w-1.5 animate-pulse rounded-[2px] bg-rose-400" />Live</span>
          </div>
          <div ref={screen} className={`lv-screen lv-screen-${v.visual}`}><Visual kind={v.visual} live={live} /></div>
        </figure>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-pulse"><Icon name={v.icon} className="h-3.5 w-3.5" /><TC>{v.kicker}</TC></p>
          <h3 className="mt-1.5 truncate text-base font-semibold text-fg sm:text-lg"><TC>{v.title}</TC></h3>
          <p className="mt-1 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">{v.text}</p>
          <Link to={v.to} className="focus-ring group mt-3 inline-flex items-center gap-1 self-start rounded text-sm font-semibold text-blue-600 dark:text-blue-400">
            Open view <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            <span className="sr-only">: {v.title}</span>
          </Link>
        </div>
      </article>
    </TiltCard>
  );
}

export function LiveViewsCarousel() {
  return (
    <Carousel label="Live views" autoPlay pauseOnHover interval={5000} className="mt-12 lv-carousel"
      itemClassName="basis-[86%] sm:basis-[56%] lg:basis-[36%]">
      {VIEWS.map((v) => <ViewCard key={v.url} v={v} />)}
    </Carousel>
  );
}

/**
 * The same live visual as a compact hero banner, for the feature page each "Open view" link opens.
 * Returns null for features without a live view, so callers can fall back to their default art.
 */
const VIEW_BY_FEATURE: Record<string, View> = Object.fromEntries(VIEWS.map((v) => [v.to.replace('/features/', ''), v]));
export const hasLiveView = (slug: string) => slug in VIEW_BY_FEATURE;
export function LiveViewPreview({ slug, title }: { slug: string; title: string }) {
  const v = VIEW_BY_FEATURE[slug];
  const { ref: screen, on: live } = useInView<HTMLDivElement>('80px');
  if (!v) return null;
  return (
    <div ref={screen} className={`lv-screen lv-screen-${v.visual} lv-preview`}>
      <Visual kind={v.visual} live={live} />
      <span className="lv-preview-tag"><Icon name={v.icon} className="h-3.5 w-3.5" />{title}</span>
    </div>
  );
}
