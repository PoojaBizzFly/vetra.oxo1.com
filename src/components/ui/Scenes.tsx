/**
 * A library of distinct 3D scenes so every page gets its own motion signature.
 * - 12 canvas point-cloud scenes share one tiny projection engine (no WebGL, ~1–2k points).
 * - 2 CSS-3D scenes (isometric bar city, rotating card ring) + the interactive globe.
 * Scenes are paused offscreen, respect reduced motion and follow the pointer with gentle parallax.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Activity, BarChart3, BrainCircuit, Gauge, Globe2, MousePointerClick, ShieldCheck, Zap, type LucideIcon } from 'lucide-react';
import { cn, hash, seeded } from '../../lib/utils';
import { Globe3D } from './Scenes3D';

export const SCENES = ['globe', 'helix', 'torus', 'wave', 'galaxy', 'funnel', 'lattice', 'dome', 'gyro', 'blob', 'discs', 'knot', 'cubes', 'bars', 'cards'] as const;
export type SceneName = (typeof SCENES)[number];

export const SCENE_LABEL: Record<SceneName, string> = {
  globe: 'Global edge network', helix: 'Event DNA helix', torus: 'Usage torus', wave: 'Behaviour wavefield', galaxy: 'User galaxy',
  funnel: 'Conversion funnel', lattice: 'Data lattice', dome: 'Security dome', gyro: 'Realtime gyroscope', blob: 'Living metric sphere',
  discs: 'Storage tiers', knot: 'Integration knot', cubes: 'Nested data cubes', bars: 'Metric city', cards: 'Insight carousel',
};

export const PALETTES = [
  ['#3b82f6', '#60a5fa', '#1d4ed8'],
  ['#2563eb', '#93c5fd', '#38bdf8'],
  ['#1d4ed8', '#3b82f6', '#bfdbfe'],
  ['#60a5fa', '#2563eb', '#0ea5e9'],
  ['#38bdf8', '#3b82f6', '#1e40af'],
  ['#1e40af', '#60a5fa', '#93c5fd'],
] as const;
type Palette = (typeof PALETTES)[number];

/** Hand-picked scenes for the core pages; everything else is derived from its path. */
const PATH_SCENES: Record<string, [SceneName, number]> = {
  '/features': ['wave', 0], '/solutions': ['cards', 2], '/integrations': ['helix', 4], '/docs': ['discs', 0],
  '/case-studies': ['bars', 1], '/pricing': ['torus', 2], '/about': ['galaxy', 2], '/careers': ['blob', 3],
  '/security': ['dome', 1], '/architecture': ['lattice', 0], '/how-it-works': ['funnel', 4], '/demo': ['cubes', 2],
  '/contact-us': ['globe', 0], '/partners': ['knot', 3], '/status': ['gyro', 1], '/sitemap': ['lattice', 5], '/recognition': ['dome', 3], '/deals': ['knot', 1], '/ama': ['globe', 2],
};

export function sceneFor(key: string, offset = 0): { scene: SceneName; palette: number } {
  const fixed = PATH_SCENES[key];
  if (fixed && offset === 0) return { scene: fixed[0], palette: fixed[1] };
  const h = hash(key);
  return { scene: SCENES[(h + offset * 7) % SCENES.length], palette: ((h >>> 5) + offset) % PALETTES.length };
}

/* ------------------------------------------------------------------------------------------ */
/* Shared lifecycle: on-screen flag, reduced motion, pointer parallax                           */
/* ------------------------------------------------------------------------------------------ */

function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => { setR(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);
  return r;
}

function useInView<T extends Element>(margin = '80px') {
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
/* Point-cloud engine                                                                           */
/* ------------------------------------------------------------------------------------------ */

const TAU = Math.PI * 2;
const GOLD = Math.PI * (3 - Math.sqrt(5));
type P = [number, number, number, number, number]; // x, y (up), z (toward viewer), colour slot, size
interface Shape { n: number; tilt: number; spin: number; zoom?: number; at: (i: number, n: number, t: number, r: Float32Array, o: P) => void }

const set = (o: P, x: number, y: number, z: number, c: number, s: number) => { o[0] = x; o[1] = y; o[2] = z; o[3] = c; o[4] = s; };
const rotX = (o: number[], a: number) => { const c = Math.cos(a), s = Math.sin(a), y = o[1] * c - o[2] * s; o[2] = o[1] * s + o[2] * c; o[1] = y; };
const rotY = (o: number[], a: number) => { const c = Math.cos(a), s = Math.sin(a), x = o[0] * c + o[2] * s; o[2] = -o[0] * s + o[2] * c; o[0] = x; };
const rotZ = (o: number[], a: number) => { const c = Math.cos(a), s = Math.sin(a), x = o[0] * c - o[1] * s; o[1] = o[0] * s + o[1] * c; o[0] = x; };

const CUBE = (() => {
  const v: number[][] = [];
  for (let a = 0; a < 8; a++) v.push([a & 1 ? 1 : -1, a & 2 ? 1 : -1, a & 4 ? 1 : -1]);
  const e: [number[], number[]][] = [];
  for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const d = a ^ b; if (d === 1 || d === 2 || d === 4) e.push([v[a], v[b]]); }
  return { v, e };
})();
const tmp = [0, 0, 0];

const SHAPES: Record<Exclude<SceneName, 'globe' | 'bars' | 'cards'>, Shape> = {
  helix: { n: 560, tilt: 0.25, spin: 0.3, at(i, _n, t, _r, o) {
    const strands = 320;
    if (i < strands) {
      const s = i % 2, k = Math.floor(i / 2) / (strands / 2), a = k * TAU * 2.4 + t * 0.9 + s * Math.PI;
      set(o, Math.cos(a) * 0.48, k * 2 - 1, Math.sin(a) * 0.48, s, 1.5); return;
    }
    const j = i - strands, k = (Math.floor(j / 10) + 0.5) / 24, f = (j % 10) / 9, a = k * TAU * 2.4 + t * 0.9;
    const pulse = Math.abs(((t * 0.3) % 1) - k) < 0.05;
    set(o, Math.cos(a) * 0.48 * (1 - 2 * f), k * 2 - 1, Math.sin(a) * 0.48 * (1 - 2 * f), 2, pulse ? 2.4 : 0.8);
  } },
  torus: { n: 1400, tilt: 1.0, spin: 0.15, at(i, _n, t, _r, o) {
    const a = i % 70, b = Math.floor(i / 70), u = (a / 70) * TAU + t * 0.35 + b * 0.05, v = (b / 20) * TAU, R = 0.66 + 0.26 * Math.cos(v);
    set(o, R * Math.cos(u), 0.26 * Math.sin(v), R * Math.sin(u), b % 4 === 0 ? 2 : Math.floor(a / 35), 1.1);
  } },
  wave: { n: 44 * 44, tilt: 0.6, spin: 0.12, zoom: 1.1, at(i, _n, t, _r, o) {
    const x = ((i % 44) / 43 * 2 - 1) * 1.05, z = (Math.floor(i / 44) / 43 * 2 - 1) * 1.05, d = Math.hypot(x, z);
    const y = 0.14 * Math.sin(d * 7 - t * 2.2) * (1.2 - d * 0.5) + 0.05 * Math.sin(x * 4 + t);
    set(o, x, y, z, y > 0.07 ? 2 : y > -0.03 ? 0 : 1, 1 + Math.max(0, y) * 7);
  } },
  galaxy: { n: 1700, tilt: 1.0, spin: 0.04, zoom: 1.1, at(i, _n, t, r, o) {
    const arm = i % 3, rr = Math.pow(r[i * 3], 0.65) * 1.05;
    const th = arm * TAU / 3 + rr * 3.3 + (r[i * 3 + 1] - 0.5) * 0.55 * (1.1 - rr) - t * 0.35 * (1.3 - rr);
    set(o, Math.cos(th) * rr, (r[i * 3 + 2] - 0.5) * 0.14 * (1.1 - rr), Math.sin(th) * rr, rr < 0.22 ? 2 : arm === 1 ? 1 : 0, rr < 0.22 ? 1.6 : 1);
  } },
  funnel: { n: 930, tilt: 0.42, spin: 0.25, at(i, _n, t, r, o) {
    if (i < 630) {
      const k = Math.floor(i / 90), a = ((i % 90) / 90) * TAU, rad = 1 - k * 0.115;
      set(o, Math.cos(a) * rad, 0.9 - k * 0.3, Math.sin(a) * rad, k < 2 ? 0 : k < 5 ? 1 : 2, 1); return;
    }
    const q = i - 630, p = (r[q * 3] + t * 0.1) % 1, rad = (1 - p * 0.69) * (0.15 + r[q * 3 + 1] * 0.8), a = r[q * 3 + 2] * TAU + p * 5;
    set(o, Math.cos(a) * rad, 0.9 - p * 1.8, Math.sin(a) * rad, 2, 1.7);
  } },
  lattice: { n: 343, tilt: 0.5, spin: 0.3, at(i, _n, t, _r, o) {
    const x = ((i % 7) - 3) / 3 * 0.62, y = ((Math.floor(i / 7) % 7) - 3) / 3 * 0.62, z = (Math.floor(i / 49) - 3) / 3 * 0.62;
    const d = Math.hypot(x, y, z), s = 1 + 0.12 * Math.sin(t * 2.2 - d * 6);
    set(o, x * s, y * s, z * s, d < 0.4 ? 2 : d < 0.75 ? 1 : 0, 1.8 + (s - 1) * 10);
    rotX(o, t * 0.2);
  } },
  dome: { n: 1100, tilt: 0.3, spin: 0.2, at(i, _n, t, _r, o) {
    if (i < 900) {
      const y = i / 900, rad = Math.sqrt(1 - y * y), th = i * GOLD, scan = 0.5 + 0.5 * Math.sin(t * 1.3), hit = Math.abs(y - scan) < 0.05;
      set(o, Math.cos(th) * rad * 0.95, y * 0.95 - 0.35, Math.sin(th) * rad * 0.95, hit ? 2 : 0, hit ? 2 : 1); return;
    }
    const j = i - 900, a = (j / 200) * TAU - t * 0.8;
    set(o, Math.cos(a) * 1.12, -0.35, Math.sin(a) * 1.12, 1, j % 10 === 0 ? 2.4 : 1);
  } },
  gyro: { n: 650, tilt: 0.2, spin: 0.2, at(i, _n, t, _r, o) {
    if (i < 450) {
      const m = Math.floor(i / 150), j = i % 150, a = (j / 150) * TAU, rad = 0.95 - m * 0.14;
      set(o, Math.cos(a) * rad, Math.sin(a) * rad, 0, m, j % 15 === 0 ? 2.4 : 1.1);
      if (m === 0) rotX(o, t * 0.9);
      else if (m === 1) { rotY(o, Math.PI / 2); rotX(o, t * 0.7 + 1); }
      else { rotX(o, Math.PI / 2); rotZ(o, t * 0.5); rotY(o, t * 0.6); }
      return;
    }
    const j = i - 450, y = 1 - (j / 199) * 2, rr = Math.sqrt(Math.max(0, 1 - y * y)), th = j * GOLD, s = 0.22 * (1 + 0.12 * Math.sin(t * 3));
    set(o, Math.cos(th) * rr * s, y * s, Math.sin(th) * rr * s, 2, 1.3);
  } },
  blob: { n: 1300, tilt: 0.3, spin: 0.25, at(i, n, t, _r, o) {
    const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(Math.max(0, 1 - y * y)), th = i * GOLD, x = Math.cos(th) * rr, z = Math.sin(th) * rr;
    const d = Math.sin(3 * x + t * 1.6) * Math.sin(3 * y + t * 1.1) * Math.sin(3 * z + t * 1.3), s = 0.78 * (1 + 0.22 * d);
    set(o, x * s, y * s, z * s, d > 0.15 ? 2 : d > -0.15 ? 0 : 1, 1 + Math.max(0, d) * 1.6);
  } },
  discs: { n: 1100, tilt: 0.42, spin: 0.3, at(i, _n, t, _r, o) {
    // Five stacked storage tiers: a bright rim ring plus a faint sunflower-filled platter, breathing apart.
    const d = Math.floor(i / 220), k = i % 220, y = (d - 2) * (0.4 + 0.08 * Math.sin(t * 1.4 + d * 0.7)), spinA = t * (0.3 + d * 0.1) * (d % 2 ? -1 : 1);
    if (k < 90) { const a = (k / 90) * TAU + spinA; set(o, Math.cos(a) * 0.85, y, Math.sin(a) * 0.85, d % 3, k % 9 === 0 ? 2.6 : 1.5); return; }
    const q = k - 90, rad = Math.sqrt((q + 0.5) / 130) * 0.78, th = q * GOLD + spinA;
    set(o, Math.cos(th) * rad, y, Math.sin(th) * rad, (d + 1) % 3, 0.8);
  } },
  knot: { n: 1000, tilt: 0.3, spin: 0.25, at(i, n, t, r, o) {
    const u = (i / n) * TAU + t * 0.2, head = ((i / n + t * 0.08) % 1) < 0.03;
    set(o,
      (Math.sin(u) + 2 * Math.sin(2 * u)) / 3.1 + (r[i * 3] - 0.5) * 0.07,
      (Math.cos(u) - 2 * Math.cos(2 * u)) / 3.1 + (r[i * 3 + 1] - 0.5) * 0.07,
      -Math.sin(3 * u) / 3.1 + (r[i * 3 + 2] - 0.5) * 0.07,
      head ? 2 : Math.floor((i / n) * 2), head ? 2.4 : 1.2);
  } },
  cubes: { n: 672, tilt: 0.45, spin: 0.3, zoom: 0.8, at(i, _n, t, _r, o) {
    const inner = (v: number[]) => { tmp[0] = v[0] * 0.32; tmp[1] = v[1] * 0.32; tmp[2] = v[2] * 0.32; rotX(tmp, t * 0.9); rotY(tmp, -t * 1.2); return tmp; };
    if (i < 576) {
      const c = Math.floor(i / 288), j = i % 288, [a, b] = CUBE.e[Math.floor(j / 24)], f = (j % 24) / 23, s = c ? 0.32 : 0.72;
      set(o, (a[0] + (b[0] - a[0]) * f) * s, (a[1] + (b[1] - a[1]) * f) * s, (a[2] + (b[2] - a[2]) * f) * s, c, f === 0 || f === 1 ? 2.6 : 1.1);
      if (c) { rotX(o, t * 0.9); rotY(o, -t * 1.2); }
      return;
    }
    const q = i - 576, v = CUBE.v[Math.floor(q / 12)], f = (q % 12) / 11, w = inner(v);
    set(o, w[0] + (v[0] * 0.72 - w[0]) * f, w[1] + (v[1] * 0.72 - w[1]) * f, w[2] + (v[2] * 0.72 - w[2]) * f, 2, 0.8);
  } },
};

function PointScene({ shape, palette, className, label }: { shape: Shape; palette: Palette; className?: string; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { ref, on } = useInView<HTMLDivElement>();
  const onRef = useRef(false);
  const startRef = useRef<() => void>(() => {});
  const reduce = useReduced();

  useEffect(() => { onRef.current = on; if (on) startRef.current(); }, [on]);

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rand = seeded(hash(String(shape.n) + shape.tilt));
    const r = new Float32Array(shape.n * 3).map(() => rand());
    const o: P = [0, 0, 0, 0, 0];
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    let w = 0, h = 0, raf = 0, running = false, last = 0, t = 2;

    const resize = () => {
      const b = c.getBoundingClientRect();
      w = b.width; h = b.height;
      c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      par.x += (par.tx - par.x) * 0.05; par.y += (par.ty - par.y) * 0.05;
      const R = Math.min(w, h) * 0.4 * (shape.zoom ?? 1), cx = w / 2, cy = h / 2;
      const ay = t * shape.spin + par.x * 0.6, ax = shape.tilt + par.y * 0.35;
      const cY = Math.cos(ay), sY = Math.sin(ay), cX = Math.cos(ax), sX = Math.sin(ax);
      const dark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      for (let i = 0; i < shape.n; i++) {
        shape.at(i, shape.n, t, r, o);
        const x1 = o[0] * cY + o[2] * sY, z1 = -o[0] * sY + o[2] * cY;
        const y2 = o[1] * cX - z1 * sX, z2 = o[1] * sX + z1 * cX;
        const p = 3 / (3 - z2), depth = Math.min(1, Math.max(0, (z2 + 1.2) / 2.4));
        const sx = cx + x1 * R * p, sy = cy - y2 * R * p, size = o[4] * 1.25 * p * (R > 140 ? 1.15 : 0.9);
        ctx.globalAlpha = (dark ? 0.2 : 0.3) + depth * (dark ? 0.8 : 0.7);
        ctx.fillStyle = palette[o[3]];
        if (size > 2.4) { ctx.beginPath(); ctx.arc(sx, sy, size / 2, 0, TAU); ctx.fill(); }
        else ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };
    const loop = (now: number) => {
      t += Math.max(0, Math.min(64, now - last)) / 1000; last = now;
      draw();
      if (onRef.current && !reduce) raf = requestAnimationFrame(loop); else running = false;
    };
    const start = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); };
    startRef.current = start;

    const fine = window.matchMedia('(pointer: fine)').matches;
    const move = (e: PointerEvent) => { par.tx = e.clientX / window.innerWidth - 0.5; par.ty = e.clientY / window.innerHeight - 0.5; };
    if (fine && !reduce) window.addEventListener('pointermove', move, { passive: true });
    resize();
    const ro = new ResizeObserver(() => { resize(); draw(); });
    ro.observe(c);
    if (onRef.current) start(); else draw();
    return () => { cancelAnimationFrame(raf); running = false; ro.disconnect(); window.removeEventListener('pointermove', move); };
  }, [shape, palette, reduce]);

  return (
    <div ref={ref} className={cn('relative aspect-square w-full', className)}>
      <div className="pointer-events-none absolute inset-[18%] rounded-full opacity-30 blur-3xl" style={{ background: `radial-gradient(circle, ${palette[0]}, transparent 70%)` }} aria-hidden="true" />
      <canvas ref={canvas} role="img" aria-label={label} className="relative h-full w-full" />
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* CSS 3D: isometric metric city                                                                */
/* ------------------------------------------------------------------------------------------ */

function BarCity({ palette, className, label }: { palette: Palette; className?: string; label: string }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReduced();
  const [hs, setHs] = useState(() => Array.from({ length: 25 }, (_, i) => 14 + ((i * 37) % 52)));
  useEffect(() => {
    if (!on || reduce) return;
    const id = window.setInterval(() => setHs((p) => p.map((v) => Math.min(78, Math.max(8, v + (Math.random() - 0.45) * 30)))), 1700);
    return () => window.clearInterval(id);
  }, [on, reduce]);

  return (
    <div ref={ref} role="img" aria-label={label} className={cn('@container relative flex aspect-square w-full items-center justify-center [perspective:1600px]', className)}>
      <div className="relative [transform-style:preserve-3d] [transform:rotateX(58deg)_rotateZ(-45deg)]" style={{ width: '58cqw', height: '58cqw' }}>
        <div className="absolute -inset-[6%] rounded-xl border border-line bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:20%_20%] opacity-80" />
        {hs.map((v, i) => {
          const c = palette[v > 55 ? 2 : v > 30 ? 0 : 1];
          return (
            <div key={i} className="bar3d" style={{ '--hv': v, '--c': c, left: `${(i % 5) * 20 + 3}%`, top: `${Math.floor(i / 5) * 20 + 3}%`, width: '14%', height: '14%' } as CSSProperties}>
              <span className="bar-front" /><span className="bar-side" /><span className="bar-top" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* CSS 3D: rotating ring of insight cards                                                       */
/* ------------------------------------------------------------------------------------------ */

const RING_CARDS: [LucideIcon, string, string][] = [
  [Activity, 'Active users', '24.8k'], [BarChart3, 'Conversion', '+18%'], [BrainCircuit, 'AI insight', '3 new'], [Gauge, 'Ingest p50', '4.1ms'],
  [ShieldCheck, 'PII masked', '100%'], [Zap, 'Workflows', '412'], [Globe2, 'Regions', '3'], [MousePointerClick, 'Clicks / s', '9.2k'],
];

function CardRing({ palette, className, label }: { palette: Palette; className?: string; label: string }) {
  return (
    <div role="img" aria-label={label} className={cn('ring-wrap @container relative flex aspect-square w-full items-center justify-center [perspective:1200px]', className)}>
      <div className="[transform-style:preserve-3d] [transform:rotateX(-14deg)]">
        <div className="ring-spin relative [transform-style:preserve-3d]" style={{ width: '25cqw', height: '32cqw' }}>
          {RING_CARDS.map(([Ico, l, v], i) => (
            <div key={l} className="absolute inset-0 flex flex-col justify-between rounded-[3cqw] border bg-card/80 p-[2.4cqw] shadow-xl backdrop-blur-sm"
              style={{ transform: `rotateY(${i * 45}deg) translateZ(38cqw)`, borderColor: `${palette[i % 3]}80` }}>
              <span className="flex h-[7cqw] w-[7cqw] items-center justify-center rounded-[1.6cqw] text-white" style={{ background: palette[i % 3] }}><Ico className="h-[4cqw] w-[4cqw]" /></span>
              <div>
                <p className="text-[2.6cqw] leading-tight text-muted">{l}</p>
                <p className="font-mono text-[4.6cqw] font-bold leading-tight text-fg">{v}</p>
              </div>
              <div className="flex h-[5cqw] items-end gap-[0.8cqw]">
                {[40, 65, 50, 85, 70].map((b, k) => <span key={k} className="flex-1 rounded-sm" style={{ height: `${(b + i * 7) % 100}%`, background: palette[(i + k) % 3], opacity: 0.85 }} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */

export function Scene3D({ scene, palette = 0, className }: { scene: SceneName; palette?: number; className?: string }) {
  const pal = PALETTES[palette % PALETTES.length];
  const label = `Animated 3D illustration: ${SCENE_LABEL[scene]}`;
  if (scene === 'globe') return <Globe3D className={className} label={label} />;
  if (scene === 'bars') return <BarCity palette={pal} className={className} label={label} />;
  if (scene === 'cards') return <CardRing palette={pal} className={className} label={label} />;
  return <PointScene shape={SHAPES[scene]} palette={pal} className={className} label={label} />;
}
