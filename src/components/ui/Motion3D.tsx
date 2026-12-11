import { useId, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Icon, type IconName } from './Icon';
import { Counter } from './Counter';
import { cn } from '../../lib/utils';

/**
 * Mouse-reactive 3D tilt with a soft glare. Disabled for touch devices and reduced-motion users,
 * where children render flat and untouched.
 */
export function Tilt3D({ children, className, lift = true }: { children: ReactNode; className?: string; max?: number; glare?: boolean; lift?: boolean }) {
  // Calm by design: a small CSS lift on hover instead of a pointer-tracking 3D tilt with glare.
  // (max/glare are accepted for compatibility and ignored.)
  return (
    <div className={cn('h-full transition-transform duration-300 ease-out motion-reduce:transition-none', lift && 'hover:-translate-y-1', className)}>
      {children}
    </div>
  );
}

/** Rotating 3D metric cube / holographic data prism. Hover pauses it. */
export function MetricCube({ faces, size = 180, className }: { faces: { value: string; label: string; icon: IconName }[]; size?: number; className?: string }) {
  const half = size / 2;
  const transforms = [`rotateY(0deg)`, `rotateY(90deg)`, `rotateY(180deg)`, `rotateY(-90deg)`, `rotateX(90deg)`, `rotateX(-90deg)`];
  return (
    <div className={cn('cube-wrap relative flex items-center justify-center', className)} style={{ height: size * 1.7 }} role="img" aria-label={`Live metrics: ${faces.map((f) => `${f.label} ${f.value}`).join(', ')}`}>
      <div className="absolute bottom-2 h-6 rounded-[50%] bg-blue-500/30 blur-xl" style={{ width: size }} aria-hidden="true" />
      <div className="cube-float [perspective:1100px]" aria-hidden="true">
        <div className="cube-spin relative [transform-style:preserve-3d]" style={{ width: size, height: size }}>
          {transforms.map((t, i) => {
            const f = faces[i % faces.length];
            return (
              <div key={i} className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl border border-blue-400/40 bg-gradient-to-br from-blue-600/85 via-blue-600/75 to-sky-500/70 p-3 text-center text-white shadow-[inset_0_0_40px_rgba(255,255,255,.15)] backdrop-blur-sm [backface-visibility:hidden]"
                style={{ transform: `${t} translateZ(${half}px)` }}>
                <Icon name={f.icon} className="h-5 w-5 opacity-90" />
                <p className="font-mono text-2xl font-bold leading-none sm:text-3xl">{f.value}</p>
                <p className="text-[11px] font-medium uppercase tracking-wider text-blue-100">{f.label}</p>
              </div>
            );
          })}
        </div>
      </div>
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

