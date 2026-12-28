import { useId } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

/** Shared geometry, also used by public/favicon.svg. */
const BARS = [
  { x: 15, y: 39, h: 10 },
  { x: 26.5, y: 33, h: 16 },
  { x: 38, y: 27, h: 22 },
];
const TREND = 'M13 33 L24 25 L32 29 L48 16';
const ARROW = 'M41 15.5 H48.5 V23';

/** Brand mark: rounded app badge, diagonal violet → indigo → blue gradient, white rising bars with a growth arrow. */
export function LogoMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" className={cn('h-9 w-9 shrink-0', className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`lg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A78BFA" />
          <stop offset=".45" stopColor="#6366F1" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id={`hl-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".3" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#lg-${id})`} />
      <rect width="64" height="64" rx="15" fill={`url(#hl-${id})`} />
      {BARS.map((b) => <rect key={b.x} x={b.x} y={b.y} width="7.5" height={b.h} rx="2" fill="#fff" fillOpacity=".92" />)}
      <g fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className={animated ? 'logo-pulse' : undefined}>
        <path d={TREND} pathLength={100} />
        <path d={ARROW} pathLength={100} />
      </g>
    </svg>
  );
}

function Wordmark({ className }: { className?: string }) {
  return <span className={cn('text-xl font-bold tracking-tight', className)} translate="no">Vozango</span>;
}

/** `compact`: hide the wordmark at 1360–1499px, where the one-row desktop nav needs the room. */
export function Logo({ className, tagline = true, compact = false }: { className?: string; tagline?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className={cn('focus-ring group flex shrink-0 items-center gap-2.5 rounded-lg', className)} aria-label="Vozango Activity Analytics, home">
      <LogoMark className="rounded-[14px] shadow-lg shadow-indigo-600/30 transition-transform duration-300 group-hover:scale-105" animated />
      {tagline && <Wordmark className={cn('hidden text-fg min-[380px]:block', compact && 'min-[1360px]:max-[1499px]:hidden')} />}
    </Link>
  );
}

/** Non-link lockup for panels, modals and loaders. */
export function BrandLockup({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className="rounded-[14px] shadow-lg shadow-indigo-600/30" animated />
      <Wordmark className={onDark ? 'text-white' : 'text-fg'} />
    </span>
  );
}
