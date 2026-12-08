import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { VIDEOS } from '../../data/media';
import { DataStreams } from './Motion3D';

/** Image with a branded gradient fallback so nothing ever renders as a broken icon. */
/** Responsive widths for Unsplash- and Pexels-hosted images, so phones never download desktop-size photos. */
function srcSetFor(src: string) {
  if (!/images\.(unsplash|pexels)\.com/.test(src) || !/[?&]w=\d+/.test(src)) return undefined;
  return [480, 800, 1200, 1600].map((w) => `${src.replace(/([?&])w=\d+/, `$1w=${w}`)} ${w}w`).join(', ');
}

export function SmartImage({ src, alt, className, priority = false, sizes = '(min-width: 1024px) 50vw, 100vw', position = 'object-[50%_22%]' }: {
  src: string; alt: string; className?: string; priority?: boolean; sizes?: string;
  /** Tailwind object-position class; the default keeps faces in portrait photos in frame. */
  position?: string;
}) {
  const img = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  // Images are visible from the first paint (no fade gate waiting on hydration); the gradient
  // behind them is the placeholder. Only a genuinely broken image is swapped for the fallback.
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth === 0 && el.currentSrc) setFailed(true);
  }, []);
  return (
    <div className={cn('relative overflow-hidden bg-gradient-to-br from-brand/30 via-cobalt/20 to-pulse/30', className)}>
      {!failed && (
        <img
          ref={img}
          src={src}
          srcSet={srcSetFor(src)}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn('h-full w-full object-cover', position)}
        />
      )}
      {failed && <div className="grid-bg absolute inset-0 opacity-60" aria-hidden="true" />}
    </div>
  );
}

/** Animated particle network drawn on canvas: always present, sits underneath any video. */
export function ParticleField({ className, density = 0.00012, color = '59,130,246' }: { className?: string; density?: number; color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, visible = true;
    type P = { x: number; y: number; vx: number; vy: number };
    let pts: P[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(18, Math.min(110, Math.floor(w * h * density)));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = dx * dx + dy * dy;
          if (d < 12000) {
            ctx.strokeStyle = `rgba(${color},${0.16 * (1 - d / 12000)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        ctx.fillStyle = `rgba(${color},0.7)`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };
    resize();
    draw();
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [density, color]);
  return <canvas ref={ref} className={cn('pointer-events-none absolute inset-0 h-full w-full', className)} aria-hidden="true" />;
}

/**
 * Muted, looping background video with a canvas fallback. The clip only loads once it is near the
 * viewport and pauses when scrolled away. If it errors or isn't playable within 8s, only the
 * animated particle field shows, so a frame never looks broken.
 */
export function LoopVideo({ index = 0, className, overlay = true, opacity = 'opacity-40' }: { index?: number; className?: string; overlay?: boolean; opacity?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [ok, setOk] = useState(false);
  const [dead, setDead] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Phones, data-saver and reduced-motion users get the lightweight canvas only (no MP4 download).
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (window.innerWidth < 768 || conn?.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setDead(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setNear(true);
      const v = vid.current;
      if (v) { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near || ok) return;
    const t = window.setTimeout(() => setDead(true), 8000);
    return () => window.clearTimeout(t);
  }, [near, ok]);
  return (
    <div ref={box} className={cn('absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0b1230] via-[#0a0f24] to-[#061a2b]" />
      <ParticleField />
      {near && !dead && (
        <video
          ref={vid}
          className={cn('absolute inset-0 h-full w-full object-cover mix-blend-screen transition-opacity duration-1000', ok ? opacity : 'opacity-0')}
          src={VIDEOS[index % VIDEOS.length]}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          onCanPlay={() => setOk(true)}
          onError={() => setDead(true)}
        />
      )}
      {overlay && <div className="absolute inset-0 bg-gradient-to-t from-[#060B19] via-transparent to-transparent" />}
    </div>
  );
}

/** Framed "live view" video panel: window chrome, looping clip, glowing data streams and a live badge. */
export function VideoFrame({ index = 0, title, children, className }: { index?: number; title: string; children?: ReactNode; className?: string }) {
  return (
    <figure className={cn('relative overflow-hidden rounded-2xl border border-white/10 bg-[#070b18] shadow-2xl shadow-blue-950/40', className)}>
      <div className="relative z-10 flex items-center gap-2 border-b border-white/10 bg-black/40 px-3 py-2 backdrop-blur">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-blue-400/80" />
        <figcaption className="ml-2 min-w-0 flex-1 truncate font-mono text-[11px] text-slate-300">{title}</figcaption>
        <span className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-300"><span className="pulse-dot h-1.5 w-1.5 rounded-full bg-rose-400" />Live</span>
      </div>
      <div className="relative aspect-video">
        <LoopVideo index={index} opacity="opacity-60" />
        <DataStreams className="text-white opacity-70" count={5} />
        {children && <div className="absolute inset-0 flex items-end p-4">{children}</div>}
      </div>
    </figure>
  );
}
