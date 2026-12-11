import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Clock, GitBranch, Headphones, MonitorPlay, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/utils';

interface RouteNode {
  id: 'sales' | 'support' | 'security';
  label: string;
  subtitle: string;
  tag: string;
  topic: string;
  senderName: string;
  senderRole: string;
  initials: string;
  message: string;
  routedStatus: string;
  icon: typeof MonitorPlay;
  accentLight: string;
  accentDark: string;
  badgeCls: string;
}

const ROUTES: RouteNode[] = [
  {
    id: 'sales',
    label: 'Sales & Demo',
    subtitle: 'Tailored walkthrough on your stack',
    tag: '30-min demo',
    topic: 'Book a demo',
    senderName: 'Rohan K.',
    senderRole: 'VP Product',
    initials: 'RK',
    message: 'Can we book a tailored walkthrough using our checkout funnel?',
    routedStatus: 'Routed to Solutions Team · Tailored demo scheduled',
    icon: MonitorPlay,
    accentLight: '#4f46e5',
    accentDark: '#818cf8',
    badgeCls: 'border-brand/25 bg-brand/10 text-brand dark:border-indigo-400/30 dark:bg-indigo-400/15 dark:text-indigo-200',
  },
  {
    id: 'support',
    label: 'Engineering Support',
    subtitle: 'Real engineers · English • Hindi',
    tag: 'EN • हिन्दी',
    topic: 'Technical support',
    senderName: 'Ananya P.',
    senderRole: 'Staff Engineer',
    initials: 'AP',
    message: 'Need help with SDK identity matching — Hindi or English call?',
    routedStatus: 'Routed to Support Engineers · English & Hindi available',
    icon: Headphones,
    accentLight: '#7c3aed',
    accentDark: '#a78bfa',
    badgeCls: 'border-growth/25 bg-growth/10 text-growth dark:border-violet-400/30 dark:bg-violet-400/15 dark:text-violet-200',
  },
  {
    id: 'security',
    label: 'Security Review',
    subtitle: 'SOC 2 Type II • DPDP • DPA',
    tag: 'Compliance',
    topic: 'Security review',
    senderName: 'Siddharth M.',
    senderRole: 'Security & Risk',
    initials: 'SM',
    message: 'Sharing our DPDP & SOC 2 questionnaire plus mutual NDA.',
    routedStatus: 'Routed to Compliance Team · Trust pack & DPA ready',
    icon: ShieldCheck,
    accentLight: '#2563eb',
    accentDark: '#60a5fa',
    badgeCls: 'border-sky-600/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-400/15 dark:text-sky-200',
  },
];

interface ConnectorGeometry {
  width: number;
  height: number;
  msgToHub: string;
  hubToDest: string[];
  destDots: { x: number; y: number }[];
  horizontal: boolean;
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
 * Interactive "Live Conversation & Demo Routing Canvas" for the /contact-us hero.
 * Shows an incoming visitor message gently routing through Vetra's human triage hub
 * to Sales & Demo, Engineering Support (English • Hindi), or Compliance/Security Review.
 */
export function ContactRoutingCanvas({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const reduce = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const destRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [geom, setGeom] = useState<ConnectorGeometry | null>(null);

  // Pause auto-cycling when offscreen so background tabs/scrolls stay idle.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle auto-cycle across the three routing destinations unless paused or reduced-motion.
  useEffect(() => {
    if (reduce || paused || !inView) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % ROUTES.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reduce, paused, inView]);

  // Measure node ports with ResizeObserver so SVG curves stay aligned across desktop, tablet, and mobile.
  useIsoLayoutEffect(() => {
    const flow = flowRef.current;
    if (!flow) return;

    const measure = () => {
      const msg = msgRef.current;
      const hub = hubRef.current;
      if (!msg || !hub) return;

      const fRect = flow.getBoundingClientRect();
      if (fRect.width <= 0 || fRect.height <= 0) return;

      const mRect = msg.getBoundingClientRect();
      const hRect = hub.getBoundingClientRect();
      const horizontal = fRect.width >= 430;

      const hubCenterX = hRect.left + hRect.width / 2 - fRect.left;
      const hubCenterY = hRect.top + hRect.height / 2 - fRect.top;

      let msgToHub = '';
      if (horizontal) {
        const x1 = mRect.right - fRect.left;
        const y1 = mRect.top + mRect.height / 2 - fRect.top;
        const x2 = hRect.left - fRect.left;
        const y2 = hubCenterY;
        const mx = (x1 + x2) / 2;
        msgToHub = `M${x1.toFixed(1)},${y1.toFixed(1)} C${mx.toFixed(1)},${y1.toFixed(1)} ${mx.toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
      } else {
        const x1 = hubCenterX;
        const y1 = mRect.bottom - fRect.top;
        const x2 = hubCenterX;
        const y2 = hRect.top - fRect.top;
        msgToHub = `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
      }

      const hubToDest: string[] = [];
      const destDots: { x: number; y: number }[] = [];

      ROUTES.forEach((_, idx) => {
        const dEl = destRefs.current[idx];
        if (!dEl) return;
        const dRect = dEl.getBoundingClientRect();
        const ex = dRect.left - fRect.left;
        const ey = dRect.top + dRect.height / 2 - fRect.top;
        destDots.push({ x: ex, y: ey });

        if (horizontal) {
          const sx = hRect.right - fRect.left;
          const sy = hubCenterY;
          const mx = (sx + ex) / 2;
          hubToDest.push(`M${sx.toFixed(1)},${sy.toFixed(1)} C${mx.toFixed(1)},${sy.toFixed(1)} ${mx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        } else {
          const sx = hubCenterX;
          const sy = hRect.bottom - fRect.top;
          const elbowY = Math.max(sy + 4, ey - 12);
          hubToDest.push(`M${sx.toFixed(1)},${sy.toFixed(1)} L${sx.toFixed(1)},${elbowY.toFixed(1)} Q${sx.toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
        }
      });

      setGeom({
        width: fRect.width,
        height: fRect.height,
        msgToHub,
        hubToDest,
        destDots,
        horizontal,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(flow);
    if (msgRef.current) ro.observe(msgRef.current);
    return () => ro.disconnect();
  }, []);

  const current = ROUTES[active];
  const gradId = `vetra-route-grad-${uid}`;
  const glowId = `vetra-route-glow-${uid}`;

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Live conversation and demo routing diagram"
    >
      {/* Subtle brand aura matching Light (lavender) and Dark (deep indigo) hero backdrop */}
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#3b82f6]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#3b82f6]/15"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-2xl border border-line/90 bg-white/85 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-line dark:bg-card/80 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.65),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        {/* Top specular hairline */}
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent dark:via-indigo-400/50"
          aria-hidden="true"
        />

        {/* Header: SLA pulse + human triage badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              {!reduce && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            </span>
            <span>Reply &lt; 1 business day</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card-2/80 px-2.5 py-1 text-[11px] font-medium text-muted">
            <Clock className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
            <span>Real team · Pune &amp; Remote</span>
          </span>
        </div>

        {/* Interactive Node Flow */}
        <div
          ref={flowRef}
          className="relative mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-[minmax(0,0.92fr)_auto_minmax(0,1.08fr)] sm:items-center sm:gap-5"
        >
          {/* SVG Signal Layer connecting Message -> Hub -> 3 Destinations */}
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

              {/* Incoming message to hub */}
              {geom.msgToHub && (
                <g>
                  <path
                    d={geom.msgToHub}
                    fill="none"
                    stroke="currentColor"
                    className="text-brand/25 dark:text-indigo-400/25"
                    strokeWidth={1.75}
                  />
                  <path
                    d={geom.msgToHub}
                    fill="none"
                    stroke={`url(#${gradId})`}
                    strokeOpacity={0.75}
                    strokeWidth={1.75}
                    className={reduce ? undefined : 'flow-dash'}
                  />
                  {!reduce && (
                    <circle r="3" fill="#6366f1" filter={`url(#${glowId})`}>
                      <animateMotion dur="1.9s" repeatCount="indefinite" path={geom.msgToHub} />
                    </circle>
                  )}
                </g>
              )}

              {/* Hub to the 3 destination specialist nodes */}
              {geom.hubToDest.map((d, idx) => {
                const isActive = idx === active;
                const dot = geom.destDots[idx];
                return (
                  <g key={ROUTES[idx].id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="currentColor"
                      className={isActive ? 'text-brand/25 dark:text-indigo-400/30' : 'text-line dark:text-line'}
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
                          strokeOpacity={0.9}
                          className={reduce ? undefined : 'flow-dash'}
                        />
                        {!reduce && (
                          <circle r="3.5" fill="#6366f1" filter={`url(#${glowId})`}>
                            <animateMotion dur="2.1s" repeatCount="indefinite" path={d} />
                          </circle>
                        )}
                      </>
                    )}
                    {dot && (
                      <circle
                        cx={dot.x}
                        cy={dot.y}
                        r={isActive ? 3.5 : 2.5}
                        className={isActive ? 'fill-brand dark:fill-indigo-400' : 'fill-line dark:fill-line'}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          )}

          {/* Column 1: Incoming Message Card */}
          <div
            ref={msgRef}
            className="relative z-10 rounded-xl border border-line bg-card-2/85 p-3.5 shadow-sm backdrop-blur-sm dark:bg-card-2/75"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-[11px] font-bold text-white shadow-sm">
                  {current.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-fg">{current.senderName}</p>
                  <p className="truncate text-[10px] text-subtle">{current.senderRole}</p>
                </div>
              </div>
              <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold', current.badgeCls)}>
                {current.topic}
              </span>
            </div>

            <div className="mt-2.5 min-h-[42px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={current.id}
                  initial={reduce ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: reduce ? 0 : 0.22 }}
                  className="text-xs leading-relaxed text-fg/90"
                >
                  “{current.message}”
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-line/70 pt-2 text-[10px] text-subtle">
              <span>Incoming request</span>
              <span className="font-mono text-brand dark:text-indigo-300">auto-triage →</span>
            </div>
          </div>

          {/* Column 2: Central Orbiting Triage Hub */}
          <div className="relative z-10 flex items-center justify-start pl-1 sm:justify-center sm:pl-0">
            <div
              ref={hubRef}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-brand/35 bg-card shadow-md dark:border-indigo-400/40 dark:bg-card-2"
            >
              {/* Gentle orbiting signal ring (stops automatically on prefers-reduced-motion) */}
              <div
                className={cn(
                  'pointer-events-none absolute -inset-2 rounded-full border border-dashed border-brand/30 dark:border-indigo-400/35',
                  !reduce && 'orbit-spin',
                )}
                aria-hidden="true"
              >
                <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-brand shadow-[0_0_8px_#6366f1] dark:bg-indigo-400" />
              </div>
              <div
                className="pointer-events-none absolute -inset-0.5 rounded-full bg-gradient-to-br from-brand/15 to-growth/15 blur-sm"
                aria-hidden="true"
              />
              <GitBranch className="relative h-4 w-4 text-brand dark:text-indigo-300" aria-hidden="true" />
            </div>
          </div>

          {/* Column 3: 3 Specialist Routing Destinations */}
          <div className="relative z-10 space-y-2.5 pl-11 sm:pl-0">
            {ROUTES.map((route, idx) => {
              const Icon = route.icon;
              const isActive = idx === active;
              return (
                <button
                  key={route.id}
                  ref={(el) => {
                    destRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setActive(idx)}
                  aria-pressed={isActive}
                  className={cn(
                    'focus-ring group flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200',
                    isActive
                      ? 'border-brand/55 bg-brand/[0.06] shadow-[0_10px_28px_-14px_rgba(79,70,229,0.4)] dark:border-indigo-400/55 dark:bg-indigo-500/[0.12] dark:shadow-[0_10px_28px_-14px_rgba(129,140,248,0.4)]'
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
                      <p className={cn('truncate text-xs font-semibold', isActive ? 'text-fg' : 'text-fg/90')}>
                        {route.label}
                      </p>
                      <p className="truncate text-[11px] text-muted">{route.subtitle}</p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors',
                      isActive
                        ? route.badgeCls
                        : 'border-line bg-card-2/80 text-subtle',
                    )}
                  >
                    {route.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer telemetry bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] text-muted">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-brand dark:bg-indigo-400" aria-hidden="true" />
            <span className="truncate">{current.routedStatus}</span>
          </div>
          <div className="flex items-center gap-1.5" aria-label="Select routing scenario">
            {ROUTES.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={idx === active}
                aria-label={`Preview ${r.label} routing`}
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
