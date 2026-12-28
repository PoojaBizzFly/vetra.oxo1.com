import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CheckCircle2, MousePointer2, Pause, Play, RotateCcw, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
/** Linear interpolation across keyframes [[t, value], …] with eased segments. */
function kf(p: number, frames: [number, number][]) {
  if (p <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    const [t1, v1] = frames[i];
    const [t0, v0] = frames[i - 1];
    if (p <= t1) return v0 + (v1 - v0) * ease((p - t0) / (t1 - t0));
  }
  return frames[frames.length - 1][1];
}

function useReducedMotionPref() {
  const [r, setR] = useState(false);
  useEffect(() => { setR(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  return r;
}

/** Runs only while the element is on screen. */
function useOnScreen<T extends Element>(margin = '0px') {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return { ref, on };
}

/* ------------------------------------------------------------------------------------------ */
/* Video-style animated player: four scenes, play/pause, seekable timeline, chapters, captions. */
/* Everything is derived from one clock, so pausing and seeking are exact and frame-smooth.     */
/* ------------------------------------------------------------------------------------------ */

const SCENE_MS = 4800;
const CHAPTERS = [
  { title: 'Capture', caption: 'Auto-capture records every click and input, with no tagging.' },
  { title: 'Stream', caption: 'Events cross the edge in milliseconds, checked and labelled.' },
  { title: 'Analyze', caption: 'AI turns raw events into funnels, trends and anomalies.' },
  { title: 'Act', caption: 'Alerts and playbooks fire automatically where your team works.' },
];
const fmt = (ms: number) => `0:${String(Math.floor(ms / 1000)).padStart(2, '0')}`;

function SceneCapture({ p }: { p: number }) {
  const cx = kf(p, [[0, 12], [0.3, 62], [0.55, 62], [0.75, 30], [1, 30]]);
  const cy = kf(p, [[0, 78], [0.3, 38], [0.55, 38], [0.75, 66], [1, 66]]);
  const click1 = clamp((p - 0.3) / 0.15), click2 = clamp((p - 0.75) / 0.15);
  const events = [['PAGE_VIEWED', 0.05], ['BUTTON_CLICKED', 0.33], ['FORM_FOCUSED', 0.62], ['FIELD_CHANGED', 0.8]] as const;
  return (
    <div className="absolute inset-0 grid grid-cols-[1.5fr_1fr] gap-3 p-[4%]">
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[.04]">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
          {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/30" />)}
          <span className="ml-2 h-2 w-1/3 rounded bg-white/10" />
        </div>
        <div className="space-y-2 p-[6%]">
          <div className="h-2.5 w-2/3 rounded bg-white/20" />
          <div className="h-2 w-1/2 rounded bg-white/10" />
          <div className="mt-[8%] flex gap-2">
            <span className={cn('rounded-md px-3 py-1.5 text-[10px] font-semibold text-white @md:text-xs', click1 > 0 && click1 < 1 ? 'bg-blue-400' : 'bg-blue-600')} style={{ marginLeft: '42%' }}>Save</span>
          </div>
          <div className={cn('mt-[10%] h-6 w-3/4 rounded-md border bg-white/5 px-2 font-mono text-[10px] leading-6 text-slate-300', click2 > 0 ? 'border-sky-400/70' : 'border-white/15')}>
            {'jordan@orbit.io'.slice(0, Math.floor(clamp((p - 0.8) / 0.18) * 15))}<span className="animate-pulse">|</span>
          </div>
        </div>
        {[click1, click2].map((c, i) => c > 0 && c < 1 && (
          <span key={i} className="absolute h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-md border-2 border-sky-300" style={{ left: `${cx}%`, top: `${cy}%`, opacity: 1 - c, transform: `translate(-50%,-50%) scale(${0.4 + c * 1.6})` }} />
        ))}
        <MousePointer2 className="absolute h-5 w-5 fill-white text-slate-900 drop-shadow" style={{ left: `${cx}%`, top: `${cy}%` }} />
      </div>
      <div className="flex flex-col gap-1.5 overflow-hidden">
        <p className="font-mono text-[9px] uppercase tracking-wider text-slate-400 @md:text-[10px]">Event log</p>
        {events.map(([name, at]) => {
          const a = clamp((p - at) / 0.08);
          return (
            <div key={name} className="rounded-md border border-blue-400/30 bg-blue-400/10 px-2 py-1 font-mono text-[9px] text-blue-200 @md:text-[11px]" style={{ opacity: a, transform: `translateY(${(1 - a) * 10}px)` }}>
              {name}<span className="float-right text-blue-400/70">202</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SceneStream({ p }: { p: number }) {
  const nodes = ['SDK', 'Edge', 'Stream', 'Store'];
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-[8%] p-[6%]">
      <div className="relative flex items-center justify-between">
        <div className="absolute inset-x-[6%] top-1/2 h-0.5 -translate-y-1/2 bg-gradient-to-r from-blue-500/50 via-sky-400/50 to-blue-400/50" />
        {Array.from({ length: 7 }, (_, i) => {
          const x = ((p * 2.2 + i / 7) % 1);
          return <span key={i} className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-sky-300 shadow-[0_0_12px_3px_rgba(167, 139, 250,.7)]" style={{ left: `${6 + x * 88}%` }} />;
        })}
        {nodes.map((n, i) => {
          const lit = clamp(p * 4 - i * 0.7);
          return (
            <div key={n} className="relative z-10 flex flex-col items-center gap-1">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border bg-[#0b1226] font-mono text-[10px] font-bold text-white @md:h-14 @md:w-14 @md:text-xs"
                style={{ borderColor: `rgba(167, 139, 250,${0.2 + lit * 0.7})`, boxShadow: `0 0 ${lit * 24}px rgba(167, 139, 250,${lit * 0.45})` }}>{n}</span>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[['Median latency', (4.1 * clamp(p * 1.4)).toFixed(1) + 'ms'], ['Events / s', Math.round(12480 * clamp(p * 1.3)).toLocaleString('en-US')], ['Dropped', '0']].map(([l, v]) => (
          <div key={l} className="rounded-lg border border-white/10 bg-white/5 p-2">
            <p className="font-mono text-sm font-bold text-white @md:text-lg">{v}</p>
            <p className="text-[9px] text-slate-400 @md:text-[11px]">{l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SceneAnalyze({ p }: { p: number }) {
  const bars = [42, 58, 51, 66, 72, 61, 84, 90];
  const draw = clamp((p - 0.1) / 0.7);
  return (
    <div className="absolute inset-0 grid grid-cols-[1fr_auto] gap-3 p-[5%]">
      <div className="relative rounded-xl border border-white/10 bg-white/[.04] p-3">
        <div className="absolute inset-x-3 bottom-3 top-8 flex items-end gap-[3%]">
          {bars.map((b, i) => (
            <span key={i} className="flex-1 rounded-t bg-gradient-to-t from-blue-600 to-sky-400" style={{ height: `${b * ease(clamp(p * 2.2 - i * 0.12))}%` }} />
          ))}
        </div>
        <svg className="absolute inset-x-3 bottom-3 top-8" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: 'calc(100% - 1.5rem)', height: 'calc(100% - 2.75rem)' }}>
          <path d="M0 70 C 15 60, 25 66, 38 50 S 60 40, 70 30 S 88 18, 100 10" fill="none" stroke="#818cf8" strokeWidth="2" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        </svg>
        <p className="relative font-mono text-[9px] uppercase tracking-wider text-slate-400 @md:text-[10px]">Conversion · 8 weeks</p>
      </div>
      <div className="flex w-[30cqw] flex-col justify-center gap-2">
        <div className="rounded-xl border border-blue-400/30 bg-blue-400/10 p-2 text-center">
          <p className="font-mono text-base font-bold text-blue-300 @md:text-2xl">+{(18.4 * ease(clamp(p * 1.3))).toFixed(1)}%</p>
          <p className="text-[9px] text-blue-100/80 @md:text-[11px]">Checkout conversion</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-center" style={{ opacity: clamp((p - 0.45) / 0.15) }}>
          <p className="text-[9px] text-slate-300 @md:text-[11px]">AI insight</p>
          <p className="text-[10px] font-semibold text-white @md:text-xs">Android drop-off at step 3</p>
        </div>
      </div>
    </div>
  );
}

function SceneAct({ p }: { p: number }) {
  const a1 = clamp(p / 0.2), a2 = clamp((p - 0.3) / 0.2), a3 = clamp((p - 0.62) / 0.2);
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2.5 p-[6%] @md:gap-3.5">
      <div className="flex items-center gap-3 rounded-xl border border-rose-400/40 bg-rose-500/15 p-2.5 @md:p-3.5" style={{ opacity: a1, transform: `translateX(${(1 - a1) * -30}px)` }}>
        <Bell className="h-4 w-4 shrink-0 text-rose-300 @md:h-5 @md:w-5" />
        <p className="text-[10px] text-rose-50 @md:text-sm"><b>Anomaly:</b> checkout errors +240% on release 412</p>
      </div>
      <div className="ml-[8%] flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2.5 @md:p-3.5" style={{ opacity: a2, transform: `translateX(${(1 - a2) * 30}px)` }}>
        <Zap className="h-4 w-4 shrink-0 text-amber-300 @md:h-5 @md:w-5" />
        <p className="text-[10px] text-slate-200 @md:text-sm">Playbook <b>flag_rollback</b> running…
          <span className="ml-2 inline-block h-1.5 w-16 overflow-hidden rounded-full bg-white/10 align-middle @md:w-24"><span className="block h-full bg-amber-300" style={{ width: `${clamp((p - 0.35) / 0.3) * 100}%` }} /></span>
        </p>
      </div>
      <div className="ml-[16%] flex items-center gap-3 rounded-xl border border-blue-400/40 bg-blue-400/15 p-2.5 @md:p-3.5" style={{ opacity: a3, transform: `scale(${0.9 + a3 * 0.1})` }}>
        <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-300 @md:h-5 @md:w-5" />
        <p className="text-[10px] text-blue-50 @md:text-sm">Resolved in 38s · 1,840 users protected · posted to #incidents</p>
      </div>
    </div>
  );
}

export function MotionPlayer({ title = 'Vozango in 20 seconds', className }: { title?: string; className?: string }) {
  const total = SCENE_MS * CHAPTERS.length;
  const reduce = useReducedMotionPref();
  const { ref, on } = useOnScreen<HTMLDivElement>();
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const tRef = useRef(0);

  useEffect(() => { if (reduce) { setPlaying(false); tRef.current = SCENE_MS * 0.9; setT(SCENE_MS * 0.9); } }, [reduce]);

  useEffect(() => {
    if (!playing || !on) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      tRef.current = (tRef.current + Math.max(0, Math.min(64, now - last))) % total;
      last = now;
      setT(tRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, on, total]);

  const seek = useCallback((ms: number) => { tRef.current = clamp(ms, 0, total - 1); setT(tRef.current); }, [total]);
  const scene = Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(t / SCENE_MS)));
  const p = (t % SCENE_MS) / SCENE_MS;
  const Scene = [SceneCapture, SceneStream, SceneAnalyze, SceneAct][scene];

  return (
    <div ref={ref} className={cn('ink @container overflow-hidden rounded-2xl border border-white/10 bg-[#060a17] shadow-2xl shadow-blue-950/50', className)}>
      <div className="relative aspect-[4/3] overflow-hidden @md:aspect-video bg-[radial-gradient(ellipse_at_30%_0%,rgba(79, 70, 229,.35),transparent_60%),radial-gradient(ellipse_at_90%_100%,rgba(79, 70, 229,.18),transparent_55%)]">
        <div className="grid-bg absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="absolute left-3 top-3 z-10 flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-rose-500/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-rose-200 @md:text-[10px]"><span className="pulse-dot h-1.5 w-1.5 rounded-full bg-rose-400" />{playing ? 'Playing' : 'Paused'}</span>
          <span className="hidden text-[11px] font-medium text-slate-300 @md:inline">{title}</span>
        </div>
        <div key={scene} className="scene-in absolute inset-x-0 bottom-10 top-8 @md:bottom-8 @md:top-6" aria-hidden="true"><Scene p={p} /></div>
        <p className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/80 to-transparent px-4 pb-2.5 pt-6 text-center text-[11px] text-white @md:text-sm" aria-live="polite">
          <b className="text-sky-300">{scene + 1}. {CHAPTERS[scene].title}:</b> {CHAPTERS[scene].caption}
        </p>
        {!playing && (
          <button onClick={() => setPlaying(true)} className="absolute inset-0 z-20 flex items-center justify-center bg-black/30 backdrop-blur-[1px] transition hover:bg-black/20" aria-label="Play animation">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-xl transition hover:scale-110 @md:h-16 @md:w-16"><Play className="ml-1 h-6 w-6 fill-current" /></span>
          </button>
        )}
      </div>
      <div className="flex items-center gap-3 border-t border-white/10 px-3 py-2.5">
        <button onClick={() => setPlaying((v) => !v)} className="focus-ring flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20" aria-label={playing ? 'Pause animation' : 'Play animation'}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </button>
        <div className="flex flex-1 gap-1" role="group" aria-label="Chapters">
          {CHAPTERS.map((c, i) => {
            const fill = i < scene ? 1 : i === scene ? p : 0;
            return (
              <button key={c.title} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(i * SCENE_MS + clamp((e.clientX - r.left) / r.width) * SCENE_MS); }}
                className="group relative flex-1 py-2" aria-label={`Jump to ${c.title}`}>
                <span className="block h-1.5 overflow-hidden rounded-full bg-white/15 transition-all group-hover:h-2"><span className="block h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-300" style={{ width: `${fill * 100}%` }} /></span>
                <span className={cn('absolute left-0 top-full hidden text-[10px] @lg:block', i === scene ? 'text-sky-300' : 'text-slate-500')}>{c.title}</span>
              </button>
            );
          })}
        </div>
        <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400">{fmt(t)} / {fmt(total)}</span>
        <button onClick={() => seek(0)} className="focus-ring hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white @sm:flex" aria-label="Restart animation">
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
      <div className="hidden h-4 @lg:block" aria-hidden="true" />
    </div>
  );
}
