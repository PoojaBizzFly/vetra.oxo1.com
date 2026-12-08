import { useId } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

/** Brand mark: rounded cobalt badge with a white heartbeat / activity pulse. */
export function LogoMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 64 64" className={cn('h-9 w-9 shrink-0', className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`lg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={`hl-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#lg-${id})`} />
      <rect width="64" height="64" rx="15" fill={`url(#hl-${id})`} />
      <path
        d="M9 33.5h11.5l4.5-9 7 22 6.5-30 5.5 17h11"
        fill="none" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round"
        pathLength={100}
        className={animated ? 'logo-pulse' : undefined}
      />
    </svg>
  );
}

export function Logo({ className, tagline = true }: { className?: string; tagline?: boolean }) {
  return (
    <Link to="/" className={cn('focus-ring group flex shrink-0 items-center gap-2.5 rounded-lg', className)} aria-label="Activity Analytics — home">
      <LogoMark className="shadow-lg shadow-blue-600/30 transition-transform duration-300 group-hover:scale-105 rounded-[14px]" animated />
      <span className="flex flex-col leading-none">
        {tagline && <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400 min-[380px]:block" translate="no">Activity Analytics</span>}
      </span>
    </Link>
  );
}

/** Non-link lockup for panels, modals and loaders. */
export function BrandLockup({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className="rounded-[14px] shadow-lg shadow-blue-600/30" animated />
      <span className="flex flex-col leading-none">
        <span className={cn('text-[10px] font-semibold uppercase tracking-[0.14em]', onDark ? 'text-blue-200' : 'text-blue-600 dark:text-blue-400')}>Activity Analytics</span>
      </span>
    </span>
  );
}
