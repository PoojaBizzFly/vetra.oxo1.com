import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { DataStreams } from './Motion3D';

/** Image with a branded gradient fallback so nothing ever renders as a broken icon. */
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

/**
 * Animated background for dark hero/CTA panels: a receding 3D grid floor, a soft static tint and
 * flowing SVG data-stream lines (no canvas, no particles, no stock footage). `index` varies the tint and
 * the number of streams so neighbouring panels don't look identical; `opacity` is kept for API compatibility.
 */
const ORB_TINTS = ['59 130 246', '56 189 248', '99 102 241', '14 165 233', '37 99 235'];
export function LoopVideo({ index = 0, className, overlay = true }: { index?: number; className?: string; overlay?: boolean; opacity?: string }) {
  const tint = ORB_TINTS[Math.abs(index) % ORB_TINTS.length];
  return (
    <div className={cn('absolute inset-0 overflow-hidden', className)} aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0b1230] via-[#0a0f24] to-[#061a2b]" />
      <div className="absolute inset-0" style={{ background: `linear-gradient(160deg, rgb(${tint} / .22), transparent 60%)` }} />
      <div className="loop-floor" />
      <DataStreams count={4 + (Math.abs(index) % 3)} className="text-white opacity-80" />
      {overlay && <div className="absolute inset-0 bg-gradient-to-t from-[#07071a] via-transparent to-transparent" />}
    </div>
  );
}

/** Framed "live view" video panel: window chrome, looping clip, glowing data streams and a live badge. */
export function VideoFrame({ index = 0, title, children, className }: { index?: number; title: string; children?: ReactNode; className?: string }) {
  return (
    <figure className={cn('ink relative overflow-hidden rounded-2xl border border-white/10 bg-[#070b18] shadow-2xl shadow-blue-950/40', className)}>
      <div className="relative z-10 flex items-center gap-2 border-b border-white/10 bg-black/40 px-3 py-2 backdrop-blur">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-blue-400/80" />
        <figcaption className="ml-2 min-w-0 flex-1 truncate font-mono text-[11px] text-slate-300">{title}</figcaption>
        <span className="flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-300"><span className="pulse-dot h-1.5 w-1.5 rounded-full bg-rose-400" />Live</span>
      </div>
      <div className="relative aspect-video">
        <LoopVideo index={index} opacity="opacity-60" />
        {children && <div className="absolute inset-0 flex items-end p-4">{children}</div>}
      </div>
    </figure>
  );
}
