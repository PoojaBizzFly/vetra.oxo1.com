import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Handshake, Layers, Rocket, ShieldCheck, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';

type PartnerTrackId = 'tech' | 'consulting' | 'startup';

interface PartnerTrack {
  id: PartnerTrackId;
  title: string;
  subtitle: string;
  badge: string;
  cardLabel: string;
  cardHeadline: string;
  cardCode: string;
  readout: string;
  icon: typeof Layers;
  badgeCls: string;
}

const TRACKS: PartnerTrack[] = [
  {
    id: 'tech',
    title: 'Technology Partners',
    subtitle: 'Build native SDKs & integrations',
    badge: 'Marketplace',
    cardLabel: 'Native Integration',
    cardHeadline: 'Connect APIs & list in 78+ integrations',
    cardCode: 'oauth2 + webhook · marketplace_listed: true',
    readout: 'Co-marketing, sandbox workspaces & directory listing for your integration',
    icon: Layers,
    badgeCls: 'border-brand/25 bg-brand/10 text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200',
  },
  {
    id: 'consulting',
    title: 'Consulting Partners',
    subtitle: 'Implement & co-sell across regions',
    badge: 'Deal Reg',
    cardLabel: 'Joint Delivery',
    cardHeadline: 'Certified rollout & partner revenue share',
    cardCode: 'deal_reg: active · dpdp_ready · ist_support',
    readout: 'Deal registration, partner pricing, certification & dedicated partner manager',
    icon: Handshake,
    badgeCls: 'border-growth/25 bg-growth/10 text-growth dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-200',
  },
  {
    id: 'startup',
    title: 'Startup Programme',
    subtitle: '$50K credits & founder advisory',
    badge: '$50K Credits',
    cardLabel: 'Founder Track',
    cardHeadline: 'Scale early behaviour analytics with credits',
    cardCode: 'credits: "$50,000" · advisory: "1:1"',
    readout: 'Eligible startups receive $50K in credits + regular solutions sessions',
    icon: Rocket,
    badgeCls: 'border-sky-600/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/15 dark:text-sky-200',
  },
];

interface NetworkGeometry {
  width: number;
  height: number;
  cardToHub: string;
  hubToTrack: string[];
  trackDots: { x: number; y: number }[];
}

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * Interactive "Partner Ecosystem & Co-Sell Flow" visual for the /partners hero.
 * Replaces the generic 3D knot with a content-aligned diagram showing how Technology,
 * Consulting, and Startup partners connect into Vetra's partner network.
 */
export function PartnerNetworkCanvas({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const reduce = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const srcRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const destRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [geom, setGeom] = useState<NetworkGeometry | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || paused || !inView) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % TRACKS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reduce, paused, inView]);

  useIsoLayoutEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;

    const measure = () => {
      const src = srcRef.current;
      const hub = hubRef.current;
      if (!src || !hub) return;
      const fRect = flow.getBoundingClientRect();
      if (fRect.width <= 0 || fRect.height <= 0) return;

      const sRect = src.getBoundingClientRect();
      const hRect = hub.getBoundingClientRect();
      const horizontal = fRect.width >= 420;
      const hubCenterX = hRect.left + hRect.width / 2 - fRect.left;
      const hubCenterY = hRect.top + hRect.height / 2 - fRect.top;

      let cardToHub = '';
      if (horizontal) {
        const x1 = sRect.right - fRect.left;
        const y1 = sRect.top + sRect.height / 2 - fRect.top;
        const x2 = hRect.left - fRect.left;
        const y2 = hubCenterY;
        const mx = (x1 + x2) / 2;
        cardToHub = `M${x1.toFixed(1)},${y1.toFixed(1)} C${mx.toFixed(1)},${y1.toFixed(1)} ${mx.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
      } else {
        const x1 = hubCenterX;
        const y1 = sRect.bottom - fRect.top;
        const x2 = hubCenterX;
        const y2 = hRect.top - fRect.top;
        cardToHub = `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
      }

      const hubToTrack: string[] = [];
      const trackDots: { x: number; y: number }[] = [];

      TRACKS.forEach((_, idx) => {
        const el = destRefs.current[idx];
        if (!el) return;
        const r = el.getBoundingClientRect();
        const ex = r.left - fRect.left;
        const ey = r.top + r.height / 2 - fRect.top;
        trackDots.push({ x: ex, y: ey });

        if (horizontal) {
          const sx = hRect.right - fRect.left;
          const sy = hubCenterY;
          const mx = (sx + ex) / 2;
          hubToTrack.push(`M${sx.toFixed(1)},${sy.toFixed(1)} C${mx.toFixed(1)},${sy.toFixed(1)} ${mx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        } else {
          const sx = hubCenterX;
          const sy = hRect.bottom - fRect.top;
          const elbowY = Math.max(sy + 4, ey - 12);
          hubToTrack.push(`M${sx.toFixed(1)},${sy.toFixed(1)} L${sx.toFixed(1)},${elbowY.toFixed(1)} Q${sx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        }
      });

      setGeom({ width: fRect.width, height: fRect.height, cardToHub, hubToTrack, trackDots });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(flow);
    if (srcRef.current) ro.observe(srcRef.current);
    return () => ro.disconnect();
  }, []);

  const current = TRACKS[active];
  const gradId = `partner-net-grad-${uid}`;
  const glowId = `partner-net-glow-${uid}`;

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Vetra partner ecosystem diagram"
    >
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#3b82f6]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#3b82f6]/15"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-2xl border border-line/90 bg-white/85 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-line dark:bg-card/80 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.65),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent dark:via-indigo-400/50"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {!reduce && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            </span>
            <span>300+ Active Partners</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card-2/80 px-2.5 py-1 text-[11px] font-medium text-muted">
            <ShieldCheck className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
            <span>Co-Sell · Revenue Share</span>
          </span>
        </div>

        {/* Interactive Flow */}
        <div
          ref={flowRef}
          className="relative mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1.1fr)] sm:items-center sm:gap-5"
        >
          {geom && (
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              viewBox={`0 0 ${geom.width} ${geom.height}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7c3aed" />
                  <stop offset="50%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
                <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {geom.cardToHub && (
                <g>
                  <path
                    d={geom.cardToHub}
                    fill="none"
                    stroke="currentColor"
                    className="text-brand/25 dark:text-indigo-400/25"
                    strokeWidth={1.75}
                  />
                  <path
                    d={geom.cardToHub}
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeWidth={1.75}
                    strokeOpacity={0.8}
                    className={reduce ? undefined : 'flow-dash'}
                  />
                  {!reduce && (
                    <circle r="3" fill="#6366f1" filter={`url(#${glowId})`}>
                      <animateMotion dur="1.8s" repeatCount="indefinite" path={geom.cardToHub} />
                    </circle>
                  )}
                </g>
              )}

              {geom.hubToTrack.map((d, idx) => {
                const isActive = idx === active;
                const dot = geom.trackDots[idx];
                return (
                  <g key={TRACKS[idx].id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      className={isActive ? 'text-brand/25 dark:text-indigo-400/30' : 'text-line'}
                      strokeWidth={isActive ? 2 : 1.35}
                      strokeDasharray={isActive ? undefined : '4 5'}
                    />
                    {isActive && (
                      <>
                        <path
                          d={d}
                          fill="none"
                          stroke={`url(#${gradId})`}
                          strokeWidth={2}
                          strokeOpacity={0.92}
                          className={reduce ? undefined : 'flow-dash'}
                        />
                        {!reduce && (
                          <circle r="3.5" fill="#6366f1" filter={`url(#${glowId})`}>
                            <animateMotion dur="2s" repeatCount="indefinite" path={d} />
                          </circle>
                        )}
                      </>
                    )}
                    {dot && (
                      <circle
                        cx={dot.x}
                        cy={dot.y}
                        r={isActive ? 3.5 : 2.5}
                        className={isActive ? 'fill-brand dark:fill-indigo-400' : 'fill-line'}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {/* Left: Partner Portal Card */}
          <div
            ref={srcRef}
            className="relative z-10 rounded-xl border border-line bg-card-2/85 p-3.5 shadow-sm backdrop-blur-sm dark:bg-card-2/75"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg">
                <Sparkles className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
                Partner Portal
              </span>
              <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold', current.badgeCls)}>
                {current.cardLabel}
              </span>
            </div>

            <div className="mt-2.5 min-h-[44px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={reduce ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: reduce ? 0 : 0.22 }}
                >
                  <p className="text-xs font-medium leading-snug text-fg">{current.cardHeadline}</p>
                  <p className="mt-1.5 truncate rounded-md bg-card/85 px-2 py-1 font-mono text-[10px] text-brand dark:text-indigo-300">
                    {current.cardCode}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-line/70 pt-2 text-[10px] text-subtle">
              <span>Sandbox + Certs</span>
              <span className="font-mono text-brand dark:text-indigo-300">IST &amp; Global</span>
            </div>
          </div>

          {/* Center: Partner Network Hub */}
          <div className="relative z-10 flex items-center justify-start pl-1 sm:justify-center sm:pl-0">
            <div
              ref={hubRef}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-brand/40 bg-card shadow-md dark:border-indigo-400/45 dark:bg-card-2"
              title="Vetra Partner Network Hub"
            >
              <div
                className={cn(
                  'pointer-events-none absolute -inset-2 rounded-full border border-dashed border-brand/30 dark:border-indigo-400/35',
                  !reduce && 'orbit-spin',
                )}
                aria-hidden="true"
              >
                <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-brand shadow-[0_0_8px_#6366f1] dark:bg-indigo-400" />
              </div>
              <Handshake className="relative h-4 w-4 text-brand dark:text-indigo-300" aria-hidden="true" />
            </div>
          </div>

          {/* Right: 3 Partner Programme Tracks */}
          <div className="relative z-10 space-y-2.5 pl-11 sm:pl-0">
            {TRACKS.map((track, idx) => {
              const Icon = track.icon;
              const isActive = idx === active;
              return (
                <button
                  key={track.id}
                  ref={(el) => {
                    destRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setActive(idx)}
                  onMouseEnter={() => setActive(idx)}
                  aria-pressed={isActive}
                  className={cn(
                    'focus-ring group flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200',
                    isActive
                      ? 'border-brand/55 bg-brand/[0.06] shadow-[0_10px_28px_-14px_rgba(79,70,229,0.4)] dark:border-indigo-400/55 dark:bg-indigo-500/[0.12]'
                      : 'border-line/85 bg-card/70 hover:border-brand/35 hover:bg-card-2/75 dark:bg-card/60 dark:hover:bg-card-2/65',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
                        isActive
                          ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm'
                          : 'border-line bg-card-2 text-muted group-hover:text-brand dark:group-hover:text-indigo-300',
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">{track.title}</p>
                      <p className="truncate text-[11px] text-muted">{track.subtitle}</p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors',
                      isActive ? track.badgeCls : 'border-line bg-card-2/80 text-subtle',
                    )}
                  >
                    {track.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Readout */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] text-muted">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-brand dark:bg-indigo-400" aria-hidden="true" />
            <span className="truncate">{current.readout}</span>
          </div>
          <div className="flex items-center gap-1.5" aria-label="Select partner track">
            {TRACKS.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={idx === active}
                aria-label={`Preview ${t.title}`}
                onClick={() => setActive(idx)}
                className={cn(
                  'focus-ring h-1.5 rounded-full transition-all',
                  idx === active
                    ? 'w-5 bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] dark:from-[#a78bfa] dark:to-[#6366f1]'
                    : 'w-1.5 bg-line hover:bg-muted',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
