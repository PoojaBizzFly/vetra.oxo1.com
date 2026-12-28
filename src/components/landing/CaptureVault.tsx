/**
 * Stage 01 (Capture) visual for /landing_page, in place of the "Active Vs. Idle Time" screen.
 * A browser-style vault that tilts toward the mouse (rotateX / rotateY springs, softer on touch) and holds raw
 * signal chips. Drag a chip into the "Masked / Verified" tray, tap it, or press "Capture All": personal data
 * comes out masked, everything else verified. A telemetry strip shows active time, PII sent and throughput
 * bars that breathe with scaleX. Sample data only.
 * Motion is transform / opacity only; reduced motion (MotionConfig "user", global) turns the tilt and loops off.
 * Styles: .cv-* in src/styles/landing-motion.css.
 */
import { AnimatePresence, m as motion, useReducedMotion, useSpring, type PanInfo } from 'framer-motion';
import { BadgeCheck, EyeOff, Lock, RotateCcw, ShieldCheck, Wand2 } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';

const CHIPS = [
  { raw: 'email: maya@acme.io', pii: true, out: 'email: m•••@•••.io' },
  { raw: 'click #pay-now-cta', pii: false, out: 'button_click · #pay-now-cta' },
  { raw: 'card: 4242 4242 4242 4242', pii: true, out: 'card: •••• 4242' },
  { raw: 'route /checkout/payment', pii: false, out: 'route_change · /checkout/payment' },
  { raw: 'phone: +44 7700 900123', pii: true, out: 'phone: +44 •••• ••0123' },
];
const LANES = [
  { k: 'Web', v: 0.86 }, { k: 'iOS', v: 0.64 }, { k: 'Server', v: 0.72 },
];
const NONE = CHIPS.map(() => false);
const TILT = { stiffness: 140, damping: 18, mass: 0.6 };

export function CaptureVault() {
  const reduce = useReducedMotion();
  const [touch, setTouch] = useState(false);
  useEffect(() => setTouch(!matchMedia('(hover: hover) and (pointer: fine)').matches), []);
  const rx = useSpring(0, TILT);
  const ry = useSpring(0, TILT);
  const amp = reduce ? 0 : touch ? 0.35 : 1;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!amp || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 12 * amp);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 9 * amp);
  };
  const onLeave = () => { rx.set(0); ry.set(0); };

  const tray = useRef<HTMLDivElement>(null);
  const vault = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState<boolean[]>(NONE);
  const [over, setOver] = useState(false);
  const dragged = useRef(false);
  const count = done.filter(Boolean).length;
  const masked = CHIPS.filter((c, i) => c.pii && done[i]).length;
  const take = (i: number) => setDone((d) => d.map((v, j) => v || j === i));
  const inTray = (info: PanInfo) => {
    const r = tray.current?.getBoundingClientRect();
    if (!r) return false;
    const x = info.point.x - window.scrollX, y = info.point.y - window.scrollY;
    return x > r.left - 10 && x < r.right + 10 && y > r.top - 10 && y < r.bottom + 10;
  };

  return (
    <div className="cv" onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div className="cv-frame" ref={vault} style={amp ? { rotateX: rx, rotateY: ry } : undefined}>
        <div className="cv-chrome"><i /><i /><i /><span>app.vozango.com/engagement</span></div>

        <div className="cv-tele" aria-live="polite">
          <span className="cv-tele-k">Active Time <b>74%</b></span>
          <span className="cv-meter" aria-hidden="true"><i /></span>
          <span className="cv-tele-ok"><ShieldCheck size={13} /> <b>0</b> PII fields sent</span>
        </div>

        <div className="cv-body grid grid-cols-1 lg:grid-cols-12">
          <div className="cv-raw lg:col-span-6">
            <div className="cv-h">Raw Signals</div>
            <div className="cv-chips">
              <AnimatePresence>
                {CHIPS.map((c, i) => !done[i] && (
                  <motion.button key={c.raw} type="button" className={`cv-chip${c.pii ? ' is-pii' : ''}`}
                    style={{ ['--i' as string]: i, z: 18 + (i % 3) * 10 }}
                    aria-label={`Capture “${c.raw}”${c.pii ? ', masked at the edge' : ''}`}
                    drag dragConstraints={vault} dragElastic={0.22} dragSnapToOrigin dragTransition={{ bounceStiffness: 380, bounceDamping: 22 }}
                    onDragStart={() => { dragged.current = true; }}
                    onDrag={(_, info) => { const o = inTray(info); if (o !== over) setOver(o); }}
                    onDragEnd={(_, info) => { if (inTray(info)) take(i); setOver(false); window.setTimeout(() => { dragged.current = false; }, 0); }}
                    onClick={() => { if (!dragged.current) take(i); }}
                    whileHover={{ y: -3 }} whileDrag={{ scale: 1.08, zIndex: 9 }}
                    exit={{ opacity: 0, scale: 0.6, x: 40, transition: { duration: 0.28, ease: [0.4, 0, 1, 1] } }}>
                    {c.pii && <EyeOff size={12} />}<span className="cv-mono">{c.raw}</span>
                  </motion.button>
                ))}
              </AnimatePresence>
              {count === CHIPS.length && <div className="cv-empty"><BadgeCheck size={14} /> Every signal captured.</div>}
            </div>
          </div>

          <div className={`cv-tray lg:col-span-6${over ? ' is-over' : ''}`} ref={tray}>
            <div className="cv-h cv-h-ok"><Lock size={12} /> Masked / Verified</div>
            <ul className="cv-out">
              <AnimatePresence initial={false}>
                {CHIPS.map((c, i) => done[i] && (
                  <motion.li key={c.out} layout className={`cv-pill${c.pii ? ' is-pii' : ''}`}
                    initial={{ opacity: 0, x: -24, scale: 0.94 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 26 }}>
                    <em>{c.pii ? 'Masked' : 'Verified'}</em><span className="cv-mono">{c.out}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
              {count === 0 && <li className="cv-hint">Drag a signal here, or tap one.</li>}
            </ul>
          </div>
        </div>

        <div className="cv-foot">
          <div className="cv-lanes" aria-label="Events per second by platform (sample data)">
            {LANES.map((l, i) => (
              <span key={l.k} className="cv-lane">
                <b>{l.k}</b>
                <span className="cv-track"><motion.i style={{ scaleX: l.v }}
                  animate={reduce ? undefined : { scaleX: [l.v, l.v - 0.14, l.v + 0.06, l.v] }}
                  transition={{ duration: 3.2 + i * 0.6, repeat: Infinity, ease: 'easeInOut' }} /></span>
              </span>
            ))}
          </div>
          <div className="cv-act">
            <span className="cv-count">Captured <b>{count}/{CHIPS.length}</b> · Masked <b>{masked}</b></span>
            {count < CHIPS.length
              ? <button type="button" className="cv-btn" onClick={() => setDone(CHIPS.map(() => true))}><Wand2 size={13} /> Capture All</button>
              : <button type="button" className="cv-btn" onClick={() => setDone(NONE)}><RotateCcw size={13} /> Reset</button>}
          </div>
        </div>
      </motion.div>
      <div className="l3-note">Illustration with sample data. Personal data is masked on the device, before it is sent.</div>
    </div>
  );
}
