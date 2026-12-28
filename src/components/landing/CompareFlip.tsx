/**
 * Before / After comparison for /landing_page: a 3D flip deck plus a drag-to-resolve triage tray.
 * - Four pair cards. The front is the manual way (rose/amber), the back is the Vozango way (indigo/violet).
 *   Click, tap, Enter or Space flips a card. The mode switch shows all manual, your own mix, or all Vozango.
 * - On a mouse the stage tilts toward the pointer and a soft spotlight follows it (both transform-only).
 * - The messy notes can be dragged into the "Auto-Resolve" zone (or clicked, or "Resolve All"); each one
 *   turns into a clean, locked schema pill.
 * - Auto-play: while the deck is on screen it flips the cards to Vozango one by one, holds, then flips them back.
 *   It pauses on hover, keyboard focus or a click (resuming after a short idle), and has a Pause / Play toggle.
 *   Reduced motion: no auto-play; manual flips still work.
 * Motion is transform / opacity only. Reduced motion: MotionConfig reducedMotion="user" (global) makes the
 * flips instant, and the tilt, spotlight and wobble are off.
 * Styles: .cx-* in src/styles/landing-motion.css.
 */
import { AnimatePresence, m as motion, useInView, useMotionValue, useReducedMotion, useSpring, type PanInfo } from 'framer-motion';
import { BadgeCheck, Check, Layers, Lock, Pause, Play, RotateCcw, Sparkles, TriangleAlert, Wand2, X } from 'lucide-react';
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { LogoMark } from '../ui/Logo';

const PAIRS = [
  { mess: 'Tagging backlog', metric: 'Coverage', value: '100% of clicks, routes and API calls' },
  { mess: 'SQL queue', metric: 'Latency', value: 'Ask in plain words, chart in seconds' },
  { mess: 'Naming drift', metric: 'Schema', value: 'One event name on all 3 platforms' },
  { mess: 'PII risk', metric: 'Privacy', value: 'Masked at the edge, before storage' },
];
const NOTES = [
  { mess: 'tracking_plan_final.xlsx', fix: 'autocapture.enabled', hint: 'every click, route and API call' },
  { mess: 'events (copy)', fix: 'checkout.completed', hint: 'same name on web, iOS, server' },
  { mess: 'SQL request', fix: 'ask("why did trials drop?")', hint: 'answered, no SQL' },
  { mess: 'who renamed this?', fix: 'schema.locked', hint: 'naming rules enforced' },
];
type Mode = 'manual' | 'deck' | 'vozango';
const MODES: { id: Mode; label: string }[] = [
  { id: 'manual', label: 'All Manual' }, { id: 'deck', label: '3D Flip Deck' }, { id: 'vozango', label: 'All Vozango' },
];
const SPRING = { stiffness: 150, damping: 20, mass: 0.6 };
const FLIP = { type: 'spring', stiffness: 170, damping: 19, mass: 0.9 } as const;

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches), []);
  return fine;
}

/** Auto-cycle timing (ms): one card per step, then a hold on the finished side. */
const STEP = 820;
const HOLD_VOZANGO = 2500;
const HOLD_MANUAL = 1400;
const IDLE_AFTER_HOVER = 1600;
const IDLE_AFTER_CLICK = 5000;

export function CompareFlip({ before, after }: { before: string[]; after: string[] }) {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const tilt = fine && !reduce;

  /* ---------- flip deck ---------- */
  const [mode, setMode] = useState<Mode>('deck');
  const [own, setOwn] = useState<boolean[]>(() => before.map(() => false));
  const shown = before.map((_, i) => (mode === 'manual' ? false : mode === 'vozango' ? true : own[i]));
  const flippedCount = shown.filter(Boolean).length;
  const n = before.length;
  // The pill follows what is on screen, so the auto wave lights "All Vozango" / "All Manual" when it lands there.
  const pill: Mode = flippedCount === n ? 'vozango' : flippedCount === 0 ? 'manual' : 'deck';

  /* ---------- auto-cycle ---------- */
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { amount: 0.35 });
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [cool, setCool] = useState(false);
  const coolT = useRef<number | undefined>(undefined);
  const [dir, setDir] = useState<'up' | 'down'>('up');
  const auto = playing && !reduce;
  const running = auto && inView && !hover && !focus && !cool;

  // Short pause after an interaction; a new interaction restarts it.
  const rest = (ms: number) => {
    window.clearTimeout(coolT.current);
    setCool(true);
    coolT.current = window.setTimeout(() => setCool(false), ms);
  };
  useEffect(() => () => window.clearTimeout(coolT.current), []);

  // One timeout per step, re-armed from the current state: cleanup always clears it, so StrictMode's double
  // effect run, re-renders and pauses can never stack timers or speed the wave up.
  useEffect(() => {
    if (!running) return;
    const allOn = shown.every(Boolean);
    const allOff = shown.every((v) => !v);
    const turning = (dir === 'up' && allOn) || (dir === 'down' && allOff);
    const delay = turning ? (allOn ? HOLD_VOZANGO : HOLD_MANUAL) : STEP;
    const t = window.setTimeout(() => {
      const d = turning ? (dir === 'up' ? 'down' : 'up') : dir;
      const target = d === 'up';
      const i = shown.findIndex((v) => v !== target);
      if (i < 0) return;
      if (d !== dir) setDir(d);
      setOwn(shown.map((v, j) => (j === i ? target : v)));
      setMode('deck');
    }, delay);
    return () => window.clearTimeout(t);
    // shown is derived from mode + own, which are listed.
  }, [running, dir, mode, own]);

  const flip = (i: number) => { setOwn(shown.map((v, j) => (j === i ? !v : v))); setMode('deck'); rest(IDLE_AFTER_CLICK); };
  const pick = (id: Mode) => {
    if (id === 'deck' && mode !== 'deck') setOwn(shown);
    setMode(id);
    if (id !== 'deck') setDir(id === 'vozango' ? 'up' : 'down');
    rest(IDLE_AFTER_CLICK);
  };

  /* ---------- stage tilt + spotlight (mouse only) ---------- */
  const rx = useSpring(0, SPRING);
  const ry = useSpring(0, SPRING);
  const sx = useMotionValue(0);
  const sy = useMotionValue(0);
  const [lit, setLit] = useState(false);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!tilt || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 6);
    rx.set(-(py - 0.5) * 4);
    sx.set(e.clientX - r.left);
    sy.set(e.clientY - r.top);
    if (!lit) setLit(true);
  };
  const onEnter = (e: PointerEvent<HTMLDivElement>) => { if (e.pointerType === 'mouse') setHover(true); };
  const onLeave = () => { rx.set(0); ry.set(0); setLit(false); if (hover) { setHover(false); rest(IDLE_AFTER_HOVER); } };
  // Pause while a card has keyboard focus (a mouse click focuses too, but that is handled by the click pause).
  const onFocus = (e: FocusEvent<HTMLDivElement>) => { if ((e.target as HTMLElement).matches(':focus-visible')) setFocus(true); };
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) { setFocus(false); rest(IDLE_AFTER_HOVER); }
  };

  return (
    <div className="cx">
      <div className="cx-top">
        <div className="cx-modes" role="radiogroup" aria-label="Comparison view">
          {MODES.map((md) => (
            <button key={md.id} type="button" role="radio" aria-checked={pill === md.id}
              className={`cx-mode${pill === md.id ? ' is-on' : ''}`} onClick={() => pick(md.id)}>
              {pill === md.id && <motion.span layoutId="cx-mode-pill" className="cx-mode-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <span className="cx-mode-t">{md.label}</span>
            </button>
          ))}
        </div>
        {!reduce && (
          <button type="button" className={`cx-play${running ? ' is-live' : ''}`} aria-pressed={playing}
            aria-label={playing ? 'Pause the automatic flipping' : 'Play the automatic flipping'}
            onClick={() => { setPlaying((p) => !p); setCool(false); window.clearTimeout(coolT.current); }}>
            {playing ? <Pause size={13} /> : <Play size={13} />}
            <span>{playing ? (running ? 'Auto-Play' : 'Paused') : 'Play'}</span>
          </button>
        )}
      </div>

      <div className="cx-persp" ref={stage} onPointerEnter={onEnter} onPointerMove={onMove} onPointerLeave={onLeave} onFocus={onFocus} onBlur={onBlur}>
        <motion.div className="cx-stage" data-tilt={tilt || undefined} style={tilt ? { rotateX: rx, rotateY: ry } : undefined}>
          {tilt && <motion.span className="cx-spot" aria-hidden="true" style={{ x: sx, y: sy }} animate={{ opacity: lit ? 1 : 0 }} transition={{ duration: 0.3 }} />}
          <div className="cx-status" aria-live={running ? 'off' : 'polite'}>
            <span className="cx-status-l"><TriangleAlert size={14} /> Manual <Count v={n - flippedCount} /></span>
            <span className="cx-status-track" aria-hidden="true"><i style={{ transform: `scaleX(${flippedCount / n})` }} /></span>
            <span className="cx-status-r"><LogoMark className="h-[18px] w-[18px] rounded-[6px]" /> Vozango <Count v={flippedCount} /></span>
          </div>
          <ul className="cx-grid grid grid-cols-1 sm:grid-cols-2">
            {before.map((b, i) => (
              <FlipCard key={b} i={i} front={b} back={after[i]} pair={PAIRS[i]} on={shown[i]} onFlip={() => flip(i)} />
            ))}
          </ul>
        </motion.div>
      </div>

      <Triage />
    </div>
  );
}

/** A counter digit that rolls when it changes (transform / opacity only). */
function Count({ v }: { v: number }) {
  return (
    <span className="cx-count">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.b key={v} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>{v}</motion.b>
      </AnimatePresence>
    </span>
  );
}

function FlipCard({ i, front, back, pair, on, onFlip }: {
  i: number; front: string; back: string; pair: (typeof PAIRS)[number]; on: boolean; onFlip: () => void;
}) {
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFlip(); }
  };
  return (
    <li className="cx-cell">
      <motion.div
        className="cx-card" role="button" tabIndex={0} aria-pressed={on}
        aria-label={`${on ? back : front}. ${on ? 'Showing the Vozango way' : 'Showing the manual way'}. Press to flip.`}
        onClick={onFlip} onKeyDown={onKey}
        whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }}
      >
        <motion.div className="cx-card-in" initial={false} animate={{ rotateY: on ? 180 : 0 }} transition={{ ...FLIP, delay: i * 0.04 }}>
          <div className="cx-face cx-front" aria-hidden={on}>
            <div className="cx-face-top">
              <span className="cx-num">0{i + 1}</span>
              <span className="cx-tag cx-tag-mess"><TriangleAlert size={12} /> {pair.mess}</span>
            </div>
            <p className="cx-kicker"><X size={12} strokeWidth={3} /> Manual Way</p>
            <p className="cx-title">{front}</p>
            <span className="cx-flip"><RotateCcw size={13} /> Flip To Vozango</span>
          </div>
          <div className="cx-face cx-back" aria-hidden={!on}>
            <div className="cx-face-top">
              <span className="cx-num">0{i + 1}</span>
              <span className="cx-tag cx-tag-ok"><BadgeCheck size={13} /> Verified</span>
            </div>
            <p className="cx-kicker"><Check size={12} strokeWidth={3} /> With Vozango</p>
            <p className="cx-title">{back}</p>
            <p className="cx-metric"><b>{pair.metric}</b><span>{pair.value}</span></p>
            <span className="cx-flip"><RotateCcw size={13} /> Back To Manual</span>
          </div>
        </motion.div>
      </motion.div>
    </li>
  );
}

/* ---------- drag-to-resolve triage ---------- */
const NONE = NOTES.map(() => false);

function Triage() {
  const zone = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState<boolean[]>(NONE);
  const [over, setOver] = useState(false);
  const dragged = useRef(false);
  const count = done.filter(Boolean).length;
  const resolve = (i: number) => setDone((d) => d.map((v, j) => v || j === i));

  const inZone = (info: PanInfo) => {
    const r = zone.current?.getBoundingClientRect();
    if (!r) return false;
    const x = info.point.x - window.scrollX;
    const y = info.point.y - window.scrollY;
    return x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12;
  };

  return (
    <div className="cx-triage" ref={tray}>
      <div className="cx-inbox">
        <p className="cx-tri-h"><TriangleAlert size={14} /> Messy Inbox</p>
        <div className="cx-notes">
          <AnimatePresence>
            {NOTES.map((n, i) => !done[i] && (
              <motion.button
                key={n.mess} type="button" className="cx-note" style={{ ['--i' as string]: i, rotate: (i - 1.5) * 5 }}
                aria-label={`Resolve “${n.mess}” with Vozango`}
                drag dragConstraints={tray} dragElastic={0.18} dragSnapToOrigin dragTransition={{ bounceStiffness: 420, bounceDamping: 26 }}
                onDragStart={() => { dragged.current = true; }}
                onDrag={(_, info) => { const o = inZone(info); if (o !== over) setOver(o); }}
                onDragEnd={(_, info) => { if (inZone(info)) resolve(i); setOver(false); window.setTimeout(() => { dragged.current = false; }, 0); }}
                onClick={() => { if (!dragged.current) resolve(i); }}
                whileHover={{ y: -3, scale: 1.04 }} whileDrag={{ scale: 1.1, rotate: 0, zIndex: 8 }}
                exit={{ opacity: 0, scale: 0.3, rotateX: 70, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } }}
              >
                {n.mess}
              </motion.button>
            ))}
          </AnimatePresence>
          {count === NOTES.length && <p className="cx-empty"><Check size={14} /> Inbox zero.</p>}
        </div>
      </div>

      <div className={`cx-zone${over ? ' is-over' : ''}`} ref={zone}>
        <p className="cx-tri-h cx-tri-h-ok"><Sparkles size={14} /> Vozango Auto-Resolve</p>
        <ul className="cx-pills" aria-live="polite">
          <AnimatePresence initial={false}>
            {NOTES.map((n, i) => done[i] && (
              <motion.li key={n.fix} layout className="cx-pill"
                initial={{ opacity: 0, rotateX: -90, y: -8 }} animate={{ opacity: 1, rotateX: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
                <Lock size={13} /><code>{n.fix}</code><span>{n.hint}</span>
              </motion.li>
            ))}
          </AnimatePresence>
          {count === 0 && <li className="cx-drop-hint">Drop a messy note here, or tap one.</li>}
        </ul>
        <div className="cx-tri-bar">
          <span className="cx-score"><i style={{ transform: `scaleX(${count / NOTES.length})` }} /></span>
          <span className="cx-score-t">Resolved <b>{count}/{NOTES.length}</b></span>
          {count < NOTES.length
            ? <button type="button" className="cx-btn" onClick={() => setDone(NOTES.map(() => true))}><Wand2 size={14} /> Resolve All</button>
            : <button type="button" className="cx-btn" onClick={() => setDone(NONE)}><RotateCcw size={14} /> Reset</button>}
        </div>
      </div>
      <span className="cx-arrow" aria-hidden="true"><Layers size={16} /></span>
    </div>
  );
}
