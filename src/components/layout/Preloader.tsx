import { useEffect, useRef, useState } from 'react';
import { lockScroll } from '../../lib/smoothScroll';
import { LogoMark } from '../ui/Logo';

/**
 * "Neural Particle Swarm" preloader: a canvas constellation that spirals into a vortex as loading
 * progresses, implodes with a shockwave at 100%, then exits through a radial iris.
 *
 * - Prerendered into every page's HTML so it covers the page from the first paint. Hydration-safe:
 *   the markup is static and all animation starts in an effect.
 * - Plays once per browser session. A head script in index.html marks repeat visits so CSS hides it
 *   before paint; a CSS failsafe hides it after 5s even if JavaScript never runs.
 * - prefers-reduced-motion: no particles or spinning; a short fade once the page has loaded.
 */

const PRELOADER_KEY = 'vozango:preloaded';

const PROGRESS_MS = 3600; // 0% → 100%
const HOLD_MS = 250; // shockwave implosion at 100%
const EXIT_MS = 650; // iris-portal exit
const FORCE_MS = 4200 - HOLD_MS; // never let the exit start later than 4.2s
/** Indigo, electric blue and cyan-blue: the brand palette. */
// The logo's gradient: violet, indigo, blue.
const COLORS = ['#a78bfa', '#6366f1', '#3b82f6'];
const LINK_DIST = 115;
const STATUSES: [number, string][] = [
  [0, 'Preparing analytics'],
  [0.3, 'Mapping event nodes'],
  [0.62, 'Syncing streams'],
  [0.97, 'Workspace ready'],
];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

interface Particle { x: number; y: number; vx: number; vy: number; r: number; c: string }

export function Preloader() {
  const [phase, setPhase] = useState<'run' | 'exit' | 'done'>('run');
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Only read the flag here; it is written when the animation finishes. (Writing it on start broke
    // dev: StrictMode runs this effect twice, and the second run saw the flag and skipped the preloader.)
    // Add ?preloader to any URL to replay it.
    let seen = false;
    try { seen = sessionStorage.getItem(PRELOADER_KEY) === '1' && !new URLSearchParams(location.search).has('preloader'); } catch { /* storage blocked: play */ }
    if (seen) { setPhase('done'); return; }

    lockScroll(true);
    let loaded = document.readyState === 'complete';
    const onLoad = () => { loaded = true; };
    window.addEventListener('load', onLoad);
    const timers: number[] = [];
    const cleanup = () => { window.removeEventListener('load', onLoad); timers.forEach(clearTimeout); lockScroll(false); };

    // Reduced motion: no swarm; fade out once loaded (never later than 1s).
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (pctRef.current) pctRef.current.textContent = '100%';
      if (statusRef.current) statusRef.current.textContent = STATUSES[3][1];
      const start = performance.now();
      const check = () => {
        if (loaded || performance.now() - start > 1000) setPhase('exit');
        else timers.push(window.setTimeout(check, 100));
      };
      check();
      return cleanup;
    }

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, cx = 0, cy = 0, maxR = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const e = emblemRef.current?.getBoundingClientRect();
      cx = e ? e.left + e.width / 2 : w / 2; cy = e ? e.top + e.height / 2 : h / 2;
      maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    };
    resize();
    window.addEventListener('resize', resize);

    const count = w < 480 ? 70 : 95;
    const ps: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6,
      r: 1.2 + Math.random() * 1.8, c: COLORS[i % 3],
    }));

    const pointer = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => { pointer.x = e.clientX; pointer.y = e.clientY; };
    const onLeave = () => { pointer.x = pointer.y = -9999; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    const start = performance.now();
    let last = start, raf = 0, doneAt = 0, statusIdx = -1, shownPct = -1;

    const frame = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.67); last = now;
      const elapsed = now - start;

      // Progress: eased over 3.6s, held at 96% until the window has loaded, forced by 3.95s.
      let p = easeInOut(Math.min(1, elapsed / PROGRESS_MS));
      if (!loaded && elapsed < FORCE_MS) p = Math.min(p, 0.96);
      if (elapsed >= FORCE_MS) p = 1;
      if (p >= 1 && !doneAt) {
        doneAt = now;
        timers.push(window.setTimeout(() => setPhase('exit'), HOLD_MS));
      }

      const pct = Math.round(p * 100);
      if (pct !== shownPct && pctRef.current) { shownPct = pct; pctRef.current.textContent = `${String(pct).padStart(2, '0')}%`; }
      let si = 0; STATUSES.forEach(([at], i) => { if (p >= at) si = i; });
      if (si !== statusIdx && statusRef.current) {
        statusIdx = si;
        statusRef.current.textContent = STATUSES[si][1];
        statusRef.current.classList.remove('vp-status-in'); void statusRef.current.offsetWidth; statusRef.current.classList.add('vp-status-in');
      }

      const vortex = smooth(0.45, 0.92, p);
      const implode = doneAt ? Math.min(1, (now - doneAt) / (HOLD_MS + EXIT_MS)) : 0;
      const dark = document.documentElement.classList.contains('dark');

      for (const q of ps) {
        const dx = q.x - cx, dy = q.y - cy, d = Math.hypot(dx, dy) || 1;
        // Cursor repulsion (fades out as the vortex takes over).
        const px = q.x - pointer.x, py = q.y - pointer.y, pd = Math.hypot(px, py);
        if (pd < 130 && pd > 0.1) { const f = (1 - pd / 130) * 0.9 * (1 - vortex); q.vx += (px / pd) * f * dt; q.vy += (py / pd) * f * dt; }
        if (vortex > 0) {
          // Spiral: tangential swirl plus an inward pull, both growing with progress.
          const spin = 1.2 + 5 * vortex, pull = 0.35 + 2.2 * vortex * (d / maxR) * 4;
          const tx = (-dy / d) * spin - (dx / d) * pull, ty = (dx / d) * spin - (dy / d) * pull;
          const k = 0.1 * vortex * dt;
          q.vx += (tx - q.vx) * k; q.vy += (ty - q.vy) * k;
          if (d < 34 + 30 * (1 - vortex)) { // re-seed nodes that reach the core so the swarm stays full
            const a = Math.random() * Math.PI * 2, rr = maxR * (0.55 + Math.random() * 0.4);
            q.x = cx + Math.cos(a) * rr; q.y = cy + Math.sin(a) * rr;
          }
        } else {
          const sp = Math.hypot(q.vx, q.vy); // ease back to a gentle drift speed after a push
          if (sp > 0.6) { q.vx *= 0.96; q.vy *= 0.96; }
        }
        if (implode > 0) { q.x += (cx - q.x) * Math.min(1, 0.16 * dt); q.y += (cy - q.y) * Math.min(1, 0.16 * dt); }
        else { q.x += q.vx * dt; q.y += q.vy * dt; }
        if (q.x < -20) q.x = w + 20; else if (q.x > w + 20) q.x = -20;
        if (q.y < -20) q.y = h + 20; else if (q.y > h + 20) q.y = -20;
      }

      ctx.clearRect(0, 0, w, h);
      const fade = 1 - implode;
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      ctx.lineWidth = 1;
      for (let i = 0; i < ps.length; i++) {
        const a = ps[i];
        for (let j = i + 1; j < ps.length; j++) {
          const b = ps[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          if (Math.abs(dx) > LINK_DIST || Math.abs(dy) > LINK_DIST) continue;
          const d = Math.hypot(dx, dy);
          if (d < LINK_DIST) {
            ctx.globalAlpha = (1 - d / LINK_DIST) * (dark ? 0.32 : 0.4) * fade;
            ctx.strokeStyle = a.c;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const q of ps) {
        ctx.fillStyle = q.c;
        ctx.globalAlpha = 0.14 * fade; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.95 * fade; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
      }
      if (implode > 0) { // expanding shockwave ring + core flash
        const e = 1 - Math.pow(1 - implode, 3);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = (1 - implode) * 0.9;
        ctx.lineWidth = 2.5 * (1 - implode) + 0.5;
        ctx.strokeStyle = '#6366f1';
        ctx.beginPath(); ctx.arc(cx, cy, 20 + e * maxR * 0.9, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = (1 - implode) * 0.5; ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, 10 + e * maxR * 0.6, 0, Math.PI * 2); ctx.stroke();
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 120);
        g.addColorStop(0, `rgba(99, 102, 241,${0.45 * (1 - implode)})`); g.addColorStop(1, 'rgba(99, 102, 241,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 120, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cleanup();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    if (phase === 'exit') {
      lockScroll(false);
      try { sessionStorage.setItem(PRELOADER_KEY, '1'); } catch { /* storage blocked */ }
      // Lets the home hero start its GSAP entrance exactly as the iris opens.
      window.dispatchEvent(new Event('vozango:preloader-exit'));
      const t = window.setTimeout(() => setPhase('done'), EXIT_MS + 80); // in case animationend never fires
      return () => clearTimeout(t);
    }
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      ref={rootRef}
      className={`vp-root${phase === 'exit' ? ' vp-exit' : ''}`}
      role="status"
      aria-label="Loading Vozango"
      onAnimationEnd={(e) => { if (e.target === rootRef.current && phase === 'exit') setPhase('done'); }}
    >
      <canvas ref={canvasRef} className="vp-canvas" aria-hidden="true" />
      <div className="vp-center" aria-hidden="true">
        <div ref={emblemRef} className="vp-hud">
          <svg className="vp-ring vp-ring-outer" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="96" fill="none" stroke="url(#vp-g1)" strokeWidth="1.2" strokeDasharray="2 7" strokeLinecap="round" />
            <circle cx="100" cy="100" r="96" fill="none" stroke="url(#vp-g1)" strokeWidth="2" strokeDasharray="60 543" strokeLinecap="round" />
            <defs>
              <linearGradient id="vp-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a78bfa" /><stop offset=".5" stopColor="#6366f1" /><stop offset="1" stopColor="#3b82f6" /></linearGradient>
              <linearGradient id="vp-g2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a78bfa" /><stop offset="1" stopColor="#3b82f6" stopOpacity="0" /></linearGradient>
            </defs>
          </svg>
          <svg className="vp-ring vp-ring-inner" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="80" fill="none" stroke="url(#vp-g2)" strokeWidth="1.6" strokeDasharray="250 253" strokeLinecap="round" />
            <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeOpacity=".18" strokeWidth=".8" strokeDasharray="1 5" />
          </svg>
          <div className="vp-badge">
            <LogoMark className="vp-mark rounded-[22%]" />
          </div>
        </div>
        <p className="vp-word">VOZANGO</p>
        <div className="vp-readout">
          <span ref={pctRef} className="vp-pct">00%</span>
          <span className="vp-eq">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: `${i * -0.17}s` }} />)}</span>
        </div>
        <span ref={statusRef} className="vp-status">{STATUSES[0][1]}</span>
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
