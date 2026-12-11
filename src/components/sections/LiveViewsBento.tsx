import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Icon, type IconName } from '../ui/Icon';
import { TC } from '../../lib/titleCase';
import { Carousel } from '../ui/Carousel';

/**
 * "Live views" carousel: four compact product views, each with its own topic-specific live
 * visual (funnel, anomaly scope, holo-globe, activity matrix). Pure SVG, CSS 3D and canvas: no
 * 3D library. Loops only run while a card is on screen, and stay still for reduced-motion users.
 * Render output is deterministic (no randomness or clock reads) so prerendered HTML hydrates.
 */

const isDark = () => document.documentElement.classList.contains('dark');
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useInView<T extends Element>(ref: RefObject<T | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '80px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

/** Size a canvas to its box at device pixel ratio; returns a getter for the CSS size. */
function useCanvas(ref: RefObject<HTMLCanvasElement | null>) {
  const size = useRef({ w: 0, h: 0 });
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = c.getBoundingClientRect();
      size.current = { w: r.width, h: r.height };
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      c.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** rAF loop that only runs while `active`; draws one still frame when motion is reduced. */
function useLoop(active: boolean, draw: (t: number, dt: number) => void) {
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useEffect(() => {
    if (reducedMotion()) { drawRef.current(1.2, 0); return; }
    if (!active) return;
    let raf = 0, last = performance.now();
    const start = last;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      drawRef.current((now - start) / 1000, dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

/* ─────────────────────────── 1 · Funnel ─────────────────────────── */

const TIERS = [
  { y: 34, h: 40, top: 92, bot: 68 },
  { y: 88, h: 36, top: 63, bot: 44 },
  { y: 138, h: 32, top: 41, bot: 24 },
];
const CX = 120;
const throughPath = (dx: number) => `M${CX + dx} 30 C${CX + dx * 0.8} 80 ${CX + dx * 0.4} 120 ${CX + dx * 0.15} 150 S${CX} 178 ${CX} 196`;
const dropPath = (dx: number, tier: number, side: number) => {
  const y = TIERS[tier].y + TIERS[tier].h;
  const x = CX + side * TIERS[tier].bot * 0.8;
  return `M${CX + dx} 30 C${CX + dx} ${y - 30} ${x} ${y - 10} ${x} ${y} S${x + side * 40} ${y + 6} ${x + side * 70} ${y + 4}`;
};
const PARTICLES = [
  ...[-50, -22, 4, 30, 54, -8].map((dx, i) => ({ d: throughPath(dx), dur: 3.2, begin: i * 0.55, c: i % 2 ? '#6366f1' : '#a78bfa' })),
  { d: dropPath(-60, 0, -1), dur: 2.4, begin: 0.3, c: '#94a3b8' },
  { d: dropPath(62, 0, 1), dur: 2.4, begin: 1.5, c: '#94a3b8' },
  { d: dropPath(-30, 1, -1), dur: 2.8, begin: 0.9, c: '#94a3b8' },
  { d: dropPath(36, 1, 1), dur: 2.8, begin: 2.1, c: '#94a3b8' },
];

function FunnelVisual({ live }: { live: boolean }) {
  const [rates, setRates] = useState([100, 46, 27]);
  const [still, setStill] = useState(false);
  useEffect(() => { setStill(reducedMotion()); }, []);
  useEffect(() => {
    if (!live || still) return;
    const t = window.setInterval(() => setRates([100, 44 + Math.round(Math.random() * 5), 25 + Math.round(Math.random() * 4)]), 2200);
    return () => window.clearInterval(t);
  }, [live, still]);
  const labels = ['Visit', 'Cart', 'Checkout'];
  return (
    <svg viewBox="0 0 320 200" className="lv-fill" role="img" aria-label="Checkout funnel: visit, cart, checkout">
      <defs>
        <linearGradient id="lv-tier" x1="0" x2="1"><stop offset="0" stopColor="#6366f1" stopOpacity=".55" /><stop offset=".5" stopColor="#a78bfa" stopOpacity=".28" /><stop offset="1" stopColor="#6366f1" stopOpacity=".5" /></linearGradient>
      </defs>
      {TIERS.map((t, i) => (
        <g key={i} className="lv-tier" style={{ animationDelay: `${i * 0.4}s` }}>
          <path d={`M${CX - t.top} ${t.y} L${CX - t.bot} ${t.y + t.h} A${t.bot} ${t.bot * 0.16} 0 0 0 ${CX + t.bot} ${t.y + t.h} L${CX + t.top} ${t.y} Z`} fill="url(#lv-tier)" />
          <ellipse cx={CX} cy={t.y} rx={t.top} ry={t.top * 0.16} className="lv-tier-top" />
          <ellipse cx={CX} cy={t.y + t.h} rx={t.bot} ry={t.bot * 0.16} className="lv-tier-rim" />
          <line x1={CX + t.top + 6} y1={t.y + t.h / 2} x2={238} y2={t.y + t.h / 2} className="lv-leader" />
          <text x={244} y={t.y + t.h / 2 - 3} className="lv-label">{labels[i]}</text>
          <text x={244} y={t.y + t.h / 2 + 12} className="lv-value">{rates[i]}%</text>
        </g>
      ))}
      <g transform="translate(12 170)">
        <rect width="76" height="22" rx="11" className="lv-up-pill" />
        <text x="38" y="15" textAnchor="middle" className="lv-up">+18% Conv.</text>
      </g>
      {!still && PARTICLES.map((p, i) => (
        <circle key={i} r={2.4} fill={p.c} className="lv-particle">
          <animateMotion dur={`${p.dur}s`} begin={`${p.begin}s`} repeatCount="indefinite" path={p.d} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.8;1" dur={`${p.dur}s`} begin={`${p.begin}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}

/* ─────────────────────────── 2 · Anomaly scope ─────────────────────────── */

function AnomalyVisual({ live }: { live: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reticle = useRef<HTMLDivElement>(null);
  const size = useCanvas(canvas);
  const hitUntil = useRef(0);
  useLoop(live, (t) => {
    const c = canvas.current, ctx = c?.getContext('2d');
    const { w, h } = size.current;
    if (!ctx || !w) return;
    const dark = isDark();
    ctx.clearRect(0, 0, w, h);
    // perspective floor grid
    const horizon = h * 0.18, vp = w * 0.5;
    ctx.lineWidth = 1;
    ctx.strokeStyle = dark ? 'rgba(148,163,184,.13)' : 'rgba(71,85,105,.14)';
    for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(vp + i * 6, horizon); ctx.lineTo(vp + i * w * 0.16, h); ctx.stroke(); }
    const scroll = (t * 0.35) % 1;
    for (let k = 0; k < 9; k++) {
      const p = (k + scroll) / 9, y = horizon + (h - horizon) * p * p;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    // waves: 3 depth layers; a spike travels right→left through the detector line
    const detectX = w * 0.62, speed = w * 0.22, period = w * 1.9;
    const spikeX = w * 1.25 - ((t * speed) % period);
    const base = h * 0.6;
    for (let layer = 2; layer >= 0; layer--) {
      const dy = -layer * 13, dx = layer * 10, alpha = 1 - layer * 0.32, amp = (h * 0.07) * (1 - layer * 0.18);
      ctx.beginPath();
      let peakY = base;
      for (let x = 0; x <= w; x += 3) {
        const g = Math.exp(-Math.pow((x - spikeX) / (w * 0.035), 2));
        const y = base + dy + Math.sin(x * 0.045 + t * 2.4 + layer) * amp + Math.sin(x * 0.11 - t * 1.6) * amp * 0.35 - g * h * 0.34 * (layer === 0 ? 1 : 0.55);
        if (layer === 0 && g > 0.98) peakY = y;
        if (x === 0) ctx.moveTo(x + dx, y); else ctx.lineTo(x + dx, y);
      }
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      const s = Math.max(0, Math.min(1, spikeX / w));
      grad.addColorStop(0, '#a78bfa'); grad.addColorStop(Math.max(0, s - 0.09), '#6366f1');
      grad.addColorStop(s, layer === 0 ? '#f43f5e' : '#f59e0b'); grad.addColorStop(Math.min(1, s + 0.09), '#6366f1'); grad.addColorStop(1, '#a78bfa');
      ctx.globalAlpha = alpha; ctx.strokeStyle = grad; ctx.lineWidth = layer === 0 ? 2.4 : 1.4;
      ctx.shadowColor = layer === 0 ? 'rgba(167, 139, 250,.6)' : 'transparent'; ctx.shadowBlur = layer === 0 && dark ? 8 : 0;
      ctx.stroke();
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      if (layer === 0 && Math.abs(spikeX - detectX) < 14) {
        hitUntil.current = t + 1.6;
        if (reticle.current) { reticle.current.style.left = `${(detectX / w) * 100}%`; reticle.current.style.top = `${(peakY / h) * 100}%`; }
      }
    }
    // detector line
    ctx.setLineDash([3, 5]); ctx.strokeStyle = dark ? 'rgba(244,63,94,.35)' : 'rgba(225,29,72,.35)';
    ctx.beginPath(); ctx.moveTo(detectX, horizon); ctx.lineTo(detectX, h); ctx.stroke(); ctx.setLineDash([]);
    reticle.current?.classList.toggle('is-hit', t < hitUntil.current || reducedMotion());
  });
  return (
    <div className="lv-fill">
      <canvas ref={canvas} className="lv-fill" aria-hidden="true" />
      <div ref={reticle} className="lv-reticle" style={{ left: '62%', top: '30%' }} aria-hidden="true"><span /><span /></div>
      <span className="lv-badge lv-badge-alert" aria-hidden="true">Detected In 42s</span>
    </div>
  );
}

/* ─────────────────────────── 3 · Holo-globe ─────────────────────────── */

type V3 = [number, number, number];
const ll = (lat: number, lon: number): V3 => {
  const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180;
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
};
const SPHERE_N = 460;
const SPHERE: V3[] = Array.from({ length: SPHERE_N }, (_, i): V3 => {
  const y = 1 - (i / (SPHERE_N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
  return [Math.cos(th) * r, y, Math.sin(th) * r];
});
const HUBS = [
  { name: 'India', p: ll(20, 78), main: true },
  { name: 'EU', p: ll(50, 9), main: true },
  { name: 'US', p: ll(39, -98), main: true },
  { name: '', p: ll(1, 104), main: false },
  { name: '', p: ll(-23, -46), main: false },
  { name: '', p: ll(-33, 151), main: false },
  { name: '', p: ll(35, 139), main: false },
];
const ARCS: [number, number][] = [[0, 1], [1, 2], [0, 3], [2, 4], [0, 6], [3, 5]];
const slerp = (a: V3, b: V3, s: number): V3 => {
  const d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) || 1e-6;
  const k1 = Math.sin((1 - s) * d) / Math.sin(d), k2 = Math.sin(s * d) / Math.sin(d);
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
};

function GlobeVisual({ live }: { live: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = useCanvas(canvas);
  const rot = useRef(-0.85); // starts with India and the EU facing the viewer
  const drag = useRef<{ x: number; r: number } | null>(null);
  useLoop(live, (t, dt) => {
    const c = canvas.current, ctx = c?.getContext('2d');
    const { w, h } = size.current;
    if (!ctx || !w) return;
    const dark = isDark();
    if (!drag.current) rot.current += dt * 0.28;
    const a = rot.current, tilt = 0.32, R = Math.min(w, h) * 0.4, cx = w / 2, cy = h / 2 + 4;
    const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
    const proj = ([x, y, z]: V3, k = 1): [number, number, number] => {
      const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      return [cx + x1 * R * k, cy - y2 * R * k, z2];
    };
    ctx.clearRect(0, 0, w, h);
    const halo = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.25);
    halo.addColorStop(0, dark ? 'rgba(99, 102, 241,.16)' : 'rgba(99, 102, 241,.1)'); halo.addColorStop(1, 'rgba(99, 102, 241,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fill();
    // wireframe: equator + 2 latitude rings + 4 meridians
    ctx.lineWidth = 0.8;
    const ring = (pts: V3[]) => {
      ctx.beginPath();
      pts.forEach((p, i) => { const [x, y, z] = proj(p); ctx.strokeStyle = dark ? 'rgba(129,140,248,.22)' : 'rgba(79,70,229,.18)'; if (i === 0 || z < -0.05) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.stroke();
    };
    [-35, 0, 35].forEach((lat) => ring(Array.from({ length: 73 }, (_, i) => ll(lat, i * 5 - 180))));
    [0, 45, 90, 135].forEach((lon) => ring(Array.from({ length: 73 }, (_, i) => ll(i * 5 - 180, lon))));
    // dotted surface
    for (const p of SPHERE) {
      const [x, y, z] = proj(p);
      if (z < -0.25) continue;
      ctx.globalAlpha = z > 0 ? 0.35 + z * 0.55 : 0.12;
      ctx.fillStyle = dark ? '#a5b4fc' : '#4f46e5';
      ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
    }
    ctx.globalAlpha = 1;
    // routing arcs with a travelling pulse
    ARCS.forEach(([i, j], n) => {
      const A = HUBS[i].p, B = HUBS[j].p, pts: [number, number, number][] = [];
      for (let k = 0; k <= 40; k++) { const s = k / 40; pts.push(proj(slerp(A, B, s), 1 + 0.16 * Math.sin(Math.PI * s))); }
      ctx.lineWidth = 1.2; ctx.strokeStyle = dark ? 'rgba(167, 139, 250,.28)' : 'rgba(8,145,178,.3)';
      ctx.beginPath(); pts.forEach(([x, y, z], k) => { if (k === 0 || z < -0.15) ctx.moveTo(x, y); else ctx.lineTo(x, y); }); ctx.stroke();
      const head = ((t * 0.45 + n * 0.37) % 1.3) / 1.0;
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#a78bfa'; ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = dark ? 8 : 0;
      ctx.beginPath();
      let started = false;
      pts.forEach(([x, y, z], k) => { const s = k / 40; if (s > head - 0.18 && s < head && z > -0.15) { if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y); } });
      ctx.stroke(); ctx.shadowBlur = 0;
    });
    // hubs
    HUBS.forEach((hb) => {
      const [x, y, z] = proj(hb.p);
      if (z < -0.05) return;
      const pulse = 1 + 0.5 * ((Math.sin(t * 3 + x) + 1) / 2);
      ctx.fillStyle = hb.main ? '#f59e0b' : '#a78bfa';
      ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(x, y, (hb.main ? 7 : 4.5) * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, hb.main ? 3.2 : 2.2, 0, Math.PI * 2); ctx.fill();
      if (hb.name && z > 0.15) { ctx.font = '600 10px ui-sans-serif, system-ui'; ctx.fillStyle = dark ? '#e2e8f0' : '#1e293b'; ctx.fillText(hb.name, x + 7, y - 6); }
    });
  });
  const onDown = (e: ReactPointerEvent<HTMLCanvasElement>) => { drag.current = { x: e.clientX, r: rot.current }; e.currentTarget.setPointerCapture(e.pointerId); };
  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => { if (drag.current) rot.current = drag.current.r + (e.clientX - drag.current.x) * 0.012; };
  const onUp = () => { drag.current = null; };
  return (
    <div className="lv-fill">
      <canvas ref={canvas} className="lv-fill lv-grab" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} aria-hidden="true" />
      <span className="lv-badge" aria-hidden="true">42 Edge Locations • 3 Regions</span>
    </div>
  );
}

/* ─────────────────────────── 4 · Activity matrix ─────────────────────────── */

const CELLS = 40;
// Deterministic initial idle set (10 of 40 ≈ 26%); shuffled on the client once live.
const INITIAL_IDLE = new Set([3, 9, 12, 18, 21, 26, 30, 33, 37, 39]);

function ActivityVisual({ live }: { live: boolean }) {
  const [pct, setPct] = useState(74);
  const [idle, setIdle] = useState<Set<number>>(INITIAL_IDLE);
  useEffect(() => {
    if (!live || reducedMotion()) return;
    const t = window.setInterval(() => {
      const next = 71 + Math.round(Math.random() * 6);
      setPct(next);
      const count = Math.round(((100 - next) / 100) * CELLS);
      const order = Array.from({ length: CELLS }, (_, i) => i).sort(() => Math.random() - 0.5);
      setIdle(new Set(order.slice(0, count)));
    }, 2000);
    return () => window.clearInterval(t);
  }, [live]);
  return (
    <div className="lv-fill lv-activity">
      <div className="lv-iso-wrap" aria-hidden="true">
        <div className="lv-iso">
          {Array.from({ length: CELLS }, (_, i) => (
            <div key={i} className={idle.has(i) ? 'lv-cube is-idle' : 'lv-cube'} style={{ animationDelay: `${(i % 8) * 0.12 + Math.floor(i / 8) * 0.18}s` }}>
              <i className="lv-face-top" /><i className="lv-face-front" /><i className="lv-face-side" />
            </div>
          ))}
        </div>
      </div>
      <div className="lv-gauge" role="img" aria-label={`${pct}% active, ${100 - pct}% idle`}>
        <div className="lv-gauge-dial">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" className="lv-gauge-track" />
            <circle cx="50" cy="50" r="40" className="lv-gauge-idle" pathLength={100} />
            <circle cx="50" cy="50" r="40" className="lv-gauge-fill" pathLength={100} style={{ strokeDasharray: `${pct} 100` }} />
          </svg>
          <span className="lv-gauge-center"><b>{pct}%</b><small>Active</small></span>
        </div>
        <span className="lv-legend"><i className="is-on" />Active <i />Idle {100 - pct}%</span>
      </div>
    </div>
  );
}

/* ─────────────────────────── Grid ─────────────────────────── */

interface View { title: string; kicker: string; text: string; url: string; to: string; icon: IconName; visual: 'funnel' | 'anomaly' | 'globe' | 'activity' }
const VIEWS: View[] = [
  { visual: 'funnel', title: 'User journeys & funnels', kicker: 'Analyze', text: 'See the exact paths users take to convert, and the step where they leave, across web and mobile.', url: 'app.vetra.oxo1.com/funnels/checkout', to: '/features/funnel-analytics', icon: 'filter' },
  { visual: 'anomaly', title: 'AI anomaly detection', kicker: 'AI Intelligence', text: 'Models learn what normal looks like and flag spikes, drops and regressions, with likely root causes ranked.', url: 'app.vetra.oxo1.com/alerts/anomalies', to: '/features/ai-anomaly-detection', icon: 'brain' },
  { visual: 'globe', title: 'Global traffic & residency', kicker: 'Platform', text: 'A live map of traffic by region, pinned to US, EU or India storage for data-residency compliance.', url: 'app.vetra.oxo1.com/infra/regions', to: '/features/data-residency-controls', icon: 'globe' },
  { visual: 'activity', title: 'Active vs. idle time', kicker: 'Engagement', text: 'Separate genuine engagement from open tabs to measure real productivity and learning time.', url: 'app.vetra.oxo1.com/engagement', to: '/features/active-vs-idle-time-tracker', icon: 'timer' },
];

function Visual({ kind, live }: { kind: View['visual']; live: boolean }) {
  if (kind === 'funnel') return <FunnelVisual live={live} />;
  if (kind === 'anomaly') return <AnomalyVisual live={live} />;
  if (kind === 'globe') return <GlobeVisual live={live} />;
  return <ActivityVisual live={live} />;
}

function TiltCard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-py * 5).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * 6).toFixed(2)}deg`);
  };
  const reset = () => { ref.current?.style.setProperty('--rx', '0deg'); ref.current?.style.setProperty('--ry', '0deg'); };
  return <div ref={ref} className="lv-tilt" onPointerMove={onMove} onPointerLeave={reset}>{children}</div>;
}

function ViewCard({ v }: { v: View }) {
  const screen = useRef<HTMLDivElement>(null);
  const live = useInView(screen);
  return (
    <TiltCard>
      <article className="lv-card">
        <figure className="lv-window">
          <div className="lv-chrome">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-blue-400/80" />
            <figcaption className="ml-2 min-w-0 flex-1 truncate font-mono text-[11px]">{v.url}</figcaption>
            <span className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-500 dark:text-rose-300"><span className="pulse-dot h-1.5 w-1.5 rounded-full bg-rose-400" />Live</span>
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
  const screen = useRef<HTMLDivElement>(null);
  const live = useInView(screen);
  if (!v) return null;
  return (
    <div ref={screen} className={`lv-screen lv-screen-${v.visual} lv-preview`}>
      <Visual kind={v.visual} live={live} />
      <span className="lv-preview-tag"><Icon name={v.icon} className="h-3.5 w-3.5" />{title}</span>
    </div>
  );
}
