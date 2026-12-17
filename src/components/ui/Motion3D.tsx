import { useId, useState, type ReactNode } from 'react';
import { m as motion, useReducedMotion } from 'framer-motion';
import { TiltSurface, useInView, useTicker } from './Interactive3D';
import { Icon, type IconName } from './Icon';
import { Counter } from './Counter';
import { cn } from '../../lib/utils';

/**
 * Pointer-reactive 3D tilt (spring physics, see Interactive3D.TiltSurface) plus an optional hover lift.
 * Touch: a tap tilts toward the finger and springs back. Reduced motion: flat. `glare` is accepted for
 * compatibility and ignored.
 */
export function Tilt3D({ children, className, max = 6, lift = true }: { children: ReactNode; className?: string; max?: number; glare?: boolean; lift?: boolean }) {
  return (
    <div className={cn('h-full transition-transform duration-300 ease-out motion-reduce:transition-none', lift && 'hover:-translate-y-1', className)}>
      <TiltSurface max={max} idle={false} perspective={1400}>{children}</TiltSurface>
    </div>
  );
}

/**
 * 3D metric cube that steps (flips 90°) from face to face instead of spinning. Swipe / drag sideways or use the
 * arrow keys to turn it; a tap turns it one face. Auto-steps every few seconds while on screen until touched.
 */
export function MetricCube({ faces, size = 180, className }: { faces: { value: string; label: string; icon: IconName }[]; size?: number; className?: string }) {
  const half = size / 2;
  const reduce = useReducedMotion();
  const { ref, on } = useInView<HTMLDivElement>();
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(true);
  useTicker(on && auto && !reduce, 3200, () => setIdx((v) => v + 1));
  const turn = (d: number) => { setAuto(false); setIdx((v) => v + d); };
  const sides = [0, 1, 2, 3].map((i) => faces[i % faces.length]);
  const current = sides[((idx % 4) + 4) % 4];
  return (
    <div ref={ref} className={cn('cube-wrap relative flex items-center justify-center', className)} style={{ height: size * 1.7 }}>
      <div className="absolute bottom-2 h-6 rounded-[50%] bg-indigo-500/25 blur-xl" style={{ width: size }} aria-hidden="true" />
      <motion.div
        className="cube-float cursor-grab touch-pan-y select-none outline-none [perspective:1100px] active:cursor-grabbing"
        drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
        onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 30) turn(info.offset.x < 0 ? 1 : -1); }}
        onTap={() => turn(1)}
        tabIndex={0}
        role="button"
        aria-label={`Metric cube showing ${current.label} ${current.value}. Press arrow keys or tap to turn.`}
        onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'Enter') turn(1); if (e.key === 'ArrowLeft') turn(-1); }}
      >
        <motion.div className="relative [transform-style:preserve-3d]" style={{ width: size, height: size }}
          initial={false} animate={{ rotateX: -14, rotateY: -90 * idx }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 90, damping: 16 }}>
          {sides.map((f, i) => (
            <div key={i} className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl border border-indigo-300/40 bg-gradient-to-br from-indigo-600/90 via-indigo-600/80 to-violet-500/75 p-3 text-center text-white shadow-[inset_0_0_40px_rgba(255,255,255,.15)] [backface-visibility:hidden]"
              style={{ transform: `rotateY(${i * 90}deg) translateZ(${half}px)` }} aria-hidden="true">
              <Icon name={f.icon} className="h-5 w-5 opacity-90" />
              <p className="font-mono text-2xl font-bold leading-none sm:text-3xl">{f.value}</p>
              <p className="text-[11px] font-medium uppercase tracking-wider text-indigo-100">{f.label}</p>
            </div>
          ))}
          {[90, -90].map((x) => <div key={x} className="absolute inset-0 rounded-2xl bg-indigo-700/80" style={{ transform: `rotateX(${x}deg) translateZ(${half}px)` }} aria-hidden="true" />)}
        </motion.div>
      </motion.div>
      <p className="pointer-events-none absolute bottom-0 text-xs text-muted" aria-hidden="true">Swipe or tap to turn</p>
    </div>
  );
}

/** 3D flip card: hover flips on desktop, tap/Enter flips on touch and keyboard. */
export function FlipCard({ front, back, className, label }: { front: ReactNode; back: ReactNode; className?: string; label?: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className={cn('flip-card [perspective:1200px]', flipped && 'is-flipped', className)}>
      <div className="flip-inner relative h-full min-h-[inherit]">
        {/* Focusable front: keyboard focus flips it (CSS :focus-within), Escape flips back. */}
        <div className="absolute inset-0 rounded-2xl [backface-visibility:hidden] [-webkit-backface-visibility:hidden] focus-visible:outline-none" tabIndex={0} aria-label={label ? `${label}: focus or tap to see details` : undefined}
          onClick={() => setFlipped(true)} onKeyDown={(e) => { if (e.key === 'Escape') { setFlipped(false); (e.currentTarget as HTMLElement).blur(); } }}>{front}</div>
        <div className="flip-back absolute inset-0 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) return; setFlipped(false); }}>{back}</div>
      </div>
    </div>
  );
}

/** Isometric, layered 3D stack of pipeline stages. Layers spread apart on hover. */
export function IsoStack({ layers, className }: { layers: { name: string; icon: IconName; latency: string }[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const gap = open ? 46 : 30;
  const colors = ['from-blue-500 to-blue-500', 'from-blue-500 to-blue-500', 'from-sky-500 to-blue-500', 'from-blue-500 to-sky-500', 'from-sky-400 to-blue-400'];
  return (
    <div className={cn('relative flex h-[360px] items-center justify-center overflow-hidden [perspective:1400px] sm:h-[420px]', className)}
      onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} role="img" aria-label={`Pipeline layers: ${layers.map((l) => l.name).join(', ')}`}>
      <div className="iso-stage relative h-40 w-56 sm:h-44 sm:w-64" style={{ marginTop: layers.length * gap * 0.55 }} aria-hidden="true">
        {layers.map((l, i) => (
          <div key={l.name} className={cn('iso-layer absolute inset-0 rounded-2xl bg-gradient-to-br p-[1.5px] shadow-[0_30px_60px_-20px_rgba(79, 70, 229,.55)]', colors[i % colors.length])}
            style={{ transform: `translateZ(${i * gap}px)`, transitionDelay: reduce ? '0ms' : `${i * 40}ms` }}>
            <div className="flex h-full w-full items-center gap-3 rounded-[15px] bg-[#0b1226]/92 px-4">
              <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white', colors[i % colors.length])}><Icon name={l.icon} className="h-5 w-5" /></span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-white">{l.name}</span>
                <span className="block font-mono text-[11px] text-blue-300">{l.latency}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Glowing animated data-stream lines for backgrounds. */
export function DataStreams({ className, count = 6 }: { className?: string; count?: number }) {
  const id = useId().replace(/:/g, '');
  const paths = Array.from({ length: count }, (_, i) => {
    const y = 40 + i * (320 / count);
    return `M-20 ${y} C 220 ${y - 60 + (i % 2) * 120}, 420 ${y + 70 - (i % 3) * 50}, 640 ${y - 20} S 980 ${y + 40}, 1220 ${y - 30}`;
  });
  return (
    <svg className={cn('pointer-events-none absolute inset-0 h-full w-full', className)} viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`ds-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#6366f1" stopOpacity="0" />
          <stop offset=".5" stopColor="#818cf8" />
          <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
        <filter id={`glow-${id}`}><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {paths.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke="currentColor" strokeOpacity=".06" strokeWidth="1" />
          <path d={d} fill="none" stroke={`url(#ds-${id})`} strokeWidth="2" strokeLinecap="round" filter={`url(#glow-${id})`}
            className="stream-line" style={{ animationDelay: `${-i * 0.9}s`, animationDuration: `${4 + (i % 3)}s` }} />
        </g>
      ))}
    </svg>
  );
}

/** Animates the numeric part of a KPI string such as "+37%", "−20%", "2.4×" or "< 1ms". */
export function AnimatedValue({ value, className }: { value: string; className?: string }) {
  const m = value.match(/^([^\d]*?)(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return <span className={className}>{value}</span>;
  const [, prefix, num, suffix] = m;
  const decimals = num.includes('.') ? num.split('.')[1].length : 0;
  return <Counter value={Number(num)} decimals={decimals} prefix={prefix} suffix={suffix} className={className} />;
}

