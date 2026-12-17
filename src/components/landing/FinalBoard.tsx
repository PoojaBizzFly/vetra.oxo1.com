import { useEffect, useState, type RefObject } from 'react';
import { m as motion, useReducedMotion, useSpring } from 'framer-motion';
import { Activity, MousePointerClick, Sparkles, Workflow } from 'lucide-react';
import { Depth, Panel, useInView, useTicker } from '../ui/Interactive3D';

/* Final CTA backdrop for /landing_page (replaces the WebGL particle globe): two product panels at the
   section edges (a live event feed and an activation bar chart) that tilt toward the pointer with layered
   parallax depth, plus three signal chips you can drag around the section. Wide screens only; narrower
   screens get the compact signal row rendered by <FinalSignals />. Deterministic render, transform /
   opacity animation only, paused off screen, still for reduced motion. */

const FEED = [
  { e: 'click · #start-trial', t: 'Web' },
  { e: 'route · /pricing', t: 'Web' },
  { e: 'api · POST /orders', t: 'Server' },
  { e: 'tap · Checkout', t: 'iOS' },
  { e: 'form · signup_submit', t: 'Web' },
  { e: 'api · PATCH /seats', t: 'Server' },
];
const BARS = [42, 55, 48, 63, 58, 72, 81];
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const SPRING = { stiffness: 150, damping: 20, mass: 0.7 };

const CHIPS = [
  { cls: 'l3-cf-a', icon: MousePointerClick, label: 'Event captured' },
  { cls: 'l3-cf-b', icon: Sparkles, label: 'Anomaly flagged' },
  { cls: 'l3-cf-c', icon: Workflow, label: 'Workflow triggered' },
];

export function FinalBoard({ host }: { host: RefObject<HTMLElement | null> }) {
  const reduce = useReducedMotion();
  const { ref, on } = useInView<HTMLDivElement>('80px');
  const [n, setN] = useState(0);
  useTicker(on && !reduce, 1800, () => setN((v) => v + 1));
  const rx = useSpring(0, SPRING);
  const ry = useSpring(0, SPRING);

  useEffect(() => {
    const el = host.current;
    if (!el || reduce) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      ry.set(((e.clientX - r.left) / r.width - 0.5) * 16);
      rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
    };
    const leave = () => { rx.set(0); ry.set(0); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [host, reduce, rx, ry]);

  const rows = [0, 1, 2, 3].map((i) => FEED[(n + FEED.length - i) % FEED.length]);
  return (
    <>
      <div ref={ref} className="l3-fb" aria-hidden="true" style={{ perspective: 1200 }}>
        <motion.div className="l3-fb-tilt" style={{ rotateX: rx, rotateY: ry }}>
          <Depth z={30} className="l3-fb-left">
            <Panel className="rounded-2xl! p-4 shadow-[0_24px_48px_-24px_rgb(15_23_42/.35)]! dark:shadow-[0_24px_48px_-20px_rgb(0_0_0/.7)]!">
              <div className="flex items-center justify-between text-[12px] font-bold">
                <span className="flex items-center gap-1.5"><Activity className="h-3.5 w-3.5 text-indigo-500" />Live Events</span>
                <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Masked</span>
              </div>
              <ul className="mt-3 space-y-1.5">
                {rows.map((r, i) => (
                  <li key={`${n - i}`} className={`flex items-center justify-between gap-2 rounded-lg border border-line px-2.5 py-1.5 text-[11px] ${i === 0 ? 'i3-row-in bg-indigo-500/10' : 'bg-white/60 dark:bg-slate-800/50'}`} style={{ opacity: 1 - i * 0.18 }}>
                    <code className="truncate font-mono font-semibold text-fg">{r.e}</code>
                    <span className="shrink-0 text-muted">{r.t}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </Depth>
          <Depth z={10} className="l3-fb-right">
            <Panel className="rounded-2xl! p-4 shadow-[0_24px_48px_-24px_rgb(15_23_42/.35)]! dark:shadow-[0_24px_48px_-20px_rgb(0_0_0/.7)]!">
              <div className="flex items-center justify-between text-[12px] font-bold">
                <span>Activation · This Week</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-300">81%</span>
              </div>
              <div className="mt-3 flex h-24 items-end gap-1.5">
                {BARS.map((b, i) => (
                  <span key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <span className="i3-grow block w-full rounded-t-[5px] bg-gradient-to-t from-indigo-500 to-violet-400" style={{ height: `${b}%`, ['--d' as string]: `${i * 0.15}s` }} />
                    <span className="text-[9px] font-semibold text-muted">{DAYS[i]}</span>
                  </span>
                ))}
              </div>
            </Panel>
          </Depth>
          <Depth z={60} className="l3-fb-badge">
            <span className="i3-float inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-50/95 px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-md dark:bg-emerald-950/85 dark:text-emerald-300">+12.4% vs last week</span>
          </Depth>
        </motion.div>
      </div>
      {CHIPS.map(({ cls, icon: I, label }) => (
        <motion.div
          key={cls}
          drag={!reduce}
          dragConstraints={host}
          dragElastic={0.1}
          dragMomentum={false}
          whileDrag={{ scale: 1.08 }}
          className={`l3-chip-float l3-chip-drag ${cls}`}
          title="Drag me"
          aria-hidden="true"
        >
          <I className="h-3.5 w-3.5" /> {label}
        </motion.div>
      ))}
    </>
  );
}

/* Narrow screens: the same three signals as a compact row under the buttons, entering one after another. */
export function FinalSignals() {
  return (
    <ol className="l3-fsig" aria-label="What happens after you install">
      {CHIPS.map(({ cls, icon: I, label }, i) => (
        <li key={cls} className="i3-row-in" style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
          <I className="h-3.5 w-3.5" aria-hidden="true" />{label}
        </li>
      ))}
    </ol>
  );
}
