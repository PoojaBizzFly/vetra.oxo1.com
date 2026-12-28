import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { AnimatePresence, m as motion, useReducedMotion, useSpring, useTransform, type MotionValue } from 'framer-motion';
import { RotateCcw, RotateCw, ShieldCheck, Timer } from 'lucide-react';
import { Icon as SiteIcon } from '../ui/Icon';

/* "How the engine works" stage deck for /landing_page (styles: .ed-* in styles/landing-motion.css).
   - Mouse-controlled 3D: the card tilts toward the pointer (rotateX / rotateY, spring-damped) with a
     cursor-tracked spotlight; header, body and footer sit on separate translateZ planes and every card
     inside a stage has its own depth, so the layers part as the card turns. Fine pointers only: touch and
     pen get a flat card (the stage flips and taps still work).
   - Stage change (tab, progress segment or scroll): the body turns over in 3D (AnimatePresence), the tab
     highlight springs across (layoutId) and the progress segments follow the scroll of the stage list.
   - Stage 04 fires glowing connectors (pathLength) from the trigger bar into Slack, Webhook and Salesforce.
   All screens are illustrations with sample data. Transform / opacity only; reduced motion = no tilt. */

export const ENGINE_STAGES = [
  { key: 'capture', step: '01', title: 'Edge Auto-Capture', sub: 'Zero manual tagging across clicks, inputs and routes', metric: 'Ingest Latency', value: '4.1 ms' },
  { key: 'analyze', step: '02', title: 'Real-Time Funnels & Cohorts', sub: 'Query conversion drop-offs without writing SQL', metric: 'Step Retention', value: '41.8%' },
  { key: 'ai', step: '03', title: 'AI Anomaly & Root Cause', sub: 'Detects spikes and pinpoints the exact UI failure', metric: 'Confidence', value: '96%' },
  { key: 'automate', step: '04', title: 'Instant Workflow Dispatch', sub: 'Routes alerts, webhooks and CRM actions in real time', metric: 'Execution Time', value: '180 ms' },
] as const;

const TILT = { stiffness: 140, damping: 18, mass: 0.6 };
const FLIP = { type: 'spring', stiffness: 170, damping: 22, mass: 0.8 } as const;

/** One layer of the deck at its own depth (px). */
const Z = ({ z, className, children, i = 0 }: { z: number; className?: string; children: ReactNode; i?: number }) => (
  <motion.div className={className} style={{ z }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </motion.div>
);

const CAPTURE = [
  { ev: 'route_change', d: '/checkout/payment', b: 'Auto', schema: '{ path, referrer, ts }', batch: '250 ms window', rule: 'Query strings stripped' },
  { ev: 'button_click', d: '#pay-now-cta', b: 'Auto', schema: '{ selector, text, x, y }', batch: '250 ms window', rule: 'Button text kept, inputs never' },
  { ev: 'api_response', d: 'POST /orders 200', b: '42 ms', schema: '{ method, route, status, ms }', batch: '1 s window', rule: 'Bodies dropped, status kept' },
  { ev: 'field_masked', d: 'email → [redacted]', b: 'Edge PII', ok: true, schema: '{ field, hash }', batch: 'Sent with next batch', rule: 'Masked on device, before send' },
];

/** Stage 01: four capture signals as 3D cards. Click, tap, Enter or Space turns one over to show its payload. */
function Capture() {
  const [open, setOpen] = useState<boolean[]>(() => CAPTURE.map(() => false));
  const flip = (i: number) => setOpen((o) => o.map((v, j) => (j === i ? !v : v)));
  return (
    <>
      <div className="ed-grid2 ed-flipgrid">
        {CAPTURE.map((r, i) => (
          <Z key={r.ev} z={30 + i * 8} i={i} className="ed-fc">
            <div className="ed-fc-btn" role="button" tabIndex={0} aria-pressed={open[i]}
              aria-label={`${r.ev}: ${open[i] ? 'showing payload details' : 'showing capture preview'}. Press to flip.`}
              onClick={() => flip(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); } }}>
              <motion.div className="ed-fc-in" initial={false} animate={{ rotateY: open[i] ? 180 : 0 }} transition={FLIP}>
                <span className="ed-tile ed-fc-face" aria-hidden={open[i]}>
                  <span className="ed-tile-top"><b className="ed-mono">{r.ev}</b><em className={r.ok ? 'ok' : ''}>{r.b}</em></span>
                  <span className="ed-mono ed-faint">{r.d}</span>
                  <span className="ed-fc-hint"><RotateCw size={11} /> Payload</span>
                </span>
                <span className="ed-tile ed-fc-face ed-fc-back" aria-hidden={!open[i]}>
                  <span className="ed-mono ed-fc-schema">{r.schema}</span>
                  <span className="ed-fc-row"><Timer size={11} />{r.batch}</span>
                  <span className="ed-fc-row ed-ok"><ShieldCheck size={11} />{r.rule}</span>
                  <span className="ed-fc-hint"><RotateCcw size={11} /> Flip Back</span>
                </span>
              </motion.div>
            </div>
          </Z>
        ))}
      </div>
      <Z z={22} i={4} className="ed-strip ed-fc-note">
        <span className="ed-strip-k">Tap a card</span>
        <span className="ed-mono ed-faint">See the payload, batch window and masking rule</span>
      </Z>
    </>
  );
}

function Analyze() {
  const steps = [
    { l: 'Product Page Viewed', p: 100, c: '24,810' },
    { l: 'Started Trial Form', p: 68, c: '16,870' },
    { l: 'SDK Key Generated', p: 49, c: '12,156' },
    { l: 'First Event Verified', p: 41.8, c: '10,370' },
  ];
  return (
    <>
      <Z z={40} className="ed-panel">
        {steps.map((s, i) => (
          <div key={s.l} className="ed-fun">
            <span className="ed-fun-l"><b>{i + 1}.</b> {s.l}<em className="ed-mono">{s.p}% · {s.c}</em></span>
            <span className="ed-track"><motion.i style={{ width: `${s.p}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.2 + i * 0.1, ...FLIP }} /></span>
          </div>
        ))}
      </Z>
      <Z z={58} i={3} className="ed-strip">
        <span className="ed-strip-k">Biggest drop</span>
        <span className="ed-chipset"><span className="ed-chip">Step 1 → 2 · −32%</span><span className="ed-chip">Mobile Safari</span><span className="ed-chip">Pricing → Trial</span></span>
      </Z>
    </>
  );
}

const AFFECTED: [string, number][] = [['iOS Safari', 71], ['Android Chrome', 18], ['Desktop', 11]];

function Ai() {
  const line = 'M 8 56 C 48 54, 72 52, 112 50 C 148 49, 170 46, 196 14 C 218 44, 250 48, 312 46';
  return (
    <>
      <Z z={36} className="ed-panel">
        <span className="ed-alert"><SiteIcon name="sparkles" className="h-3.5 w-3.5" />Anomaly detected · +210% drop-off<em className="ed-mono">iOS Safari · &lt; 390px</em></span>
        <svg viewBox="0 0 320 74" className="ed-chart" role="img" aria-label="Chart with a sharp spike in drop-offs">
          <defs><linearGradient id="edFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c3aed" stopOpacity=".3" /><stop offset="100%" stopColor="#7c3aed" stopOpacity="0" /></linearGradient></defs>
          <motion.path d={`${line} L 312 70 L 8 70 Z`} fill="url(#edFill)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.5 }} />
          <motion.path d={line} fill="none" stroke="url(#edStroke)" strokeWidth="2.6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }} />
          <defs><linearGradient id="edStroke" x1="0" x2="1"><stop offset="0" stopColor="#4f46e5" /><stop offset="1" stopColor="#a855f7" /></linearGradient></defs>
          <motion.circle cx="196" cy="14" r="5" fill="#7c3aed" stroke="#fff" strokeWidth="2" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, ...FLIP }} style={{ transformOrigin: '196px 14px' }} />
        </svg>
        <div className="ed-seglist">
          {AFFECTED.map(([l, p], i) => (
            <span key={l} className="ed-segrow">{l}<span className="ed-track"><motion.i style={{ width: `${p}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.9 + i * 0.1, ...FLIP }} /></span><em className="ed-mono">{p}%</em></span>
          ))}
        </div>
      </Z>
      <Z z={60} i={2} className="ed-strip ed-strip-col">
        <span className="ed-strip-k">Root cause</span>
        <span className="ed-sum">Pay button covered by the sticky footer on small iOS screens after release v2.14.</span>
      </Z>
    </>
  );
}

const NODES = [
  { t: 'Slack #ops', s: 'Posted in 90 ms', icon: 'chat', z: 58, x: 50 },
  { t: 'Webhook', s: '200 OK · signed', icon: 'code', z: 34, x: 150 },
  { t: 'Salesforce', s: 'Account flagged', icon: 'cloud', z: 46, x: 250 },
] as const;

function Automate() {
  return (
    <>
      <Z z={44} className="ed-trigger">
        <span><i className="ed-live" />Trigger: Checkout Anomaly &gt; 2σ</span>
        <em className="ed-mono">Rule #14</em>
      </Z>
      <svg className="ed-wires" viewBox="0 0 300 48" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="edWire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6366f1" /><stop offset="1" stopColor="#10b981" /></linearGradient>
        </defs>
        {NODES.map((n, i) => {
          const d = `M150 0 C150 26, ${n.x} 20, ${n.x} 48`;
          return (
            <g key={n.t}>
              <path d={d} className="ed-wire-base" />
              <motion.path d={d} className="ed-wire" stroke="url(#edWire)" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ delay: 0.25 + i * 0.16, duration: 0.7, ease: [0.65, 0, 0.35, 1] }} />
              <motion.path d={d} className="ed-wire-pulse" initial={{ pathLength: 0.12, pathOffset: 0, opacity: 0 }} animate={{ pathOffset: [0, 0.88], opacity: [0, 1, 0] }} transition={{ delay: 1 + i * 0.25, duration: 1.4, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }} />
            </g>
          );
        })}
      </svg>
      <div className="ed-nodes">
        {NODES.map((n, i) => (
          <Z key={n.t} z={n.z} i={i + 1} className="ed-node">
            <span className="ed-node-t"><span className="ed-node-ic"><SiteIcon name={n.icon} className="h-3.5 w-3.5" /></span>{n.t}</span>
            <span className="ed-mono ed-ok">{n.s}</span>
          </Z>
        ))}
      </div>
      <Z z={24} i={4} className="ed-strip">
        <span className="ed-strip-k">Run log</span>
        <span className="ed-mono ed-faint">3 actions · 3 succeeded · 0 retries</span>
        <span className="ed-strip-v"><i className="ed-live" />180 ms end to end</span>
      </Z>
    </>
  );
}

const VIEWS = [Capture, Analyze, Ai, Automate];

export function EngineDeck({ stage, onSelectStage, progress }: { stage: number; onSelectStage: (i: number) => void; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(matchMedia('(hover: hover) and (pointer: fine)').matches), []);
  const rx = useSpring(0, TILT);
  const ry = useSpring(0, TILT);
  const tilt = fine && !reduce;
  const cur = Math.max(0, Math.min(ENGINE_STAGES.length - 1, stage));
  const s = ENGINE_STAGES[cur];
  const View = VIEWS[cur];
  const prev = useRef(cur);
  const dir = cur >= prev.current ? 1 : -1;
  useEffect(() => { prev.current = cur; }, [cur]);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const el = box.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);
    if (tilt) { ry.set((nx - 0.5) * 14); rx.set(-(ny - 0.5) * 10); }
  };
  const leave = () => { rx.set(0); ry.set(0); };

  return (
    <div ref={box} className="ed" data-tilt={tilt || undefined} onPointerMove={move} onPointerLeave={leave}>
      <motion.div className="ed-card" style={tilt ? { rotateX: rx, rotateY: ry } : undefined}>
        <span className="ed-floor" aria-hidden="true" />
        <span className="ed-spot" aria-hidden="true" />

        <div className="ed-head">
          <span className="ed-stage"><AnimatePresence mode="popLayout" initial={false}><motion.b key={s.step} initial={{ y: 12 * dir, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12 * dir, opacity: 0 }}>Stage {s.step}</motion.b></AnimatePresence></span>
          <span className="ed-title">{s.title}</span>
          <span className="ed-metric"><i className="ed-live" />{s.metric}: <b className="ed-mono">{s.value}</b></span>
        </div>

        <div className="ed-stagebox">
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div key={s.key} className="ed-body" custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, rotateY: -32 * d, x: 46 * d, z: -80 }),
                show: { opacity: 1, rotateY: 0, x: 0, z: 0, transition: FLIP },
                leave: (d: number) => ({ opacity: 0, rotateY: 26 * d, x: -46 * d, z: -60, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }),
              }}
              initial="enter" animate="show" exit="leave">
              <p className="ed-sub">{s.sub}</p>
              <View />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="ed-foot">
          <div className="ed-tabs" role="tablist" aria-label="Engine stages">
            {ENGINE_STAGES.map((t, i) => (
              <button key={t.key} type="button" role="tab" aria-selected={i === cur} className="ed-tab" data-on={i === cur} onClick={() => onSelectStage(i)}>
                {i === cur && <motion.span layoutId="ed-tab-pill" className="ed-tab-pill" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                <span className="ed-tab-l">{t.step} · {t.key === 'ai' ? 'AI' : t.key.toUpperCase()}</span>
              </button>
            ))}
          </div>
          <div className="ed-prog" aria-hidden="true">
            {ENGINE_STAGES.map((t, i) => <Segment key={t.key} i={i} n={ENGINE_STAGES.length} progress={progress} onClick={() => onSelectStage(i)} />)}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/** One progress segment: fills as the stage list scrolls through its quarter; a click jumps to that stage. */
function Segment({ i, n, progress, onClick }: { i: number; n: number; progress: MotionValue<number>; onClick: () => void }) {
  const fill = useTransform(progress, (p) => Math.min(1, Math.max(0, p * n - i)));
  return <span className="ed-seg" onClick={onClick}><motion.i style={{ scaleX: fill }} /></span>;
}
