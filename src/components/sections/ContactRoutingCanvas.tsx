import { useRef, useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { CheckCircle2, Clock, GripVertical, Headphones, MonitorPlay, ShieldCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FlipTile, useInView, useTicker } from '../ui/Interactive3D';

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
  team: string;
  icon: typeof MonitorPlay;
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
    team: 'Solutions Team',
    icon: MonitorPlay,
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
    team: 'Support Engineers',
    icon: Headphones,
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
    team: 'Compliance Team',
    icon: ShieldCheck,
    badgeCls: 'border-sky-600/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-400/15 dark:text-sky-200',
  },
];

/**
 * "Live conversation routing" visual for /contact-us. An incoming request card can be dragged
 * (mouse or touch) onto one of three team lanes, or a lane tapped; the receiving lane flips over
 * (3D rotateY) to show the routed ticket. While idle and on screen it routes each sample request to
 * its team on its own. Straight connectors join the request to the lanes; no orbits or particles.
 */
export function ContactRoutingCanvas({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const { ref, on } = useInView<HTMLDivElement>();
  const laneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [msg, setMsg] = useState(0);
  const [routed, setRouted] = useState<number | null>(null);
  const [hoverLane, setHoverLane] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  // Idle loop: route the current request to its own team, then bring in the next request.
  useTicker(on && !paused && !reduce, 2400, () => {
    if (routed === null) setRouted(msg);
    else { setRouted(null); setMsg((m) => (m + 1) % ROUTES.length); }
  });

  const current = ROUTES[msg];
  const status = routed === null ? 'Incoming request · drag it to a team or tap a lane' : routed === msg ? ROUTES[routed].routedStatus : `Re-routed to ${ROUTES[routed].team} · context kept`;

  const laneAt = (x: number, y: number) =>
    laneRefs.current.findIndex((el) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });

  const onDrag = (_: unknown, info: PanInfo) => {
    const i = laneAt(info.point.x - window.scrollX, info.point.y - window.scrollY);
    setHoverLane(i >= 0 ? i : null);
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const i = laneAt(info.point.x - window.scrollX, info.point.y - window.scrollY);
    setHoverLane(null);
    if (i >= 0) setRouted(i);
  };

  const route = (i: number) => { setPaused(true); setRouted((r) => (r === i ? null : i)); };

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={cn('relative w-full', className)}
      aria-label="Live conversation and demo routing diagram"
    >
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#3b82f6]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#3b82f6]/15"
        aria-hidden="true"
      />

      <div className="relative rounded-2xl border border-line/90 bg-white/85 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-line dark:bg-card/80 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.65),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
            <Clock className="h-3 w-3" aria-hidden="true" />
            <span>Reply &lt; 1 business day</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card-2/80 px-2.5 py-1 text-[11px] font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-[2px] bg-brand dark:bg-indigo-400" aria-hidden="true" />
            <span>Real team · Pune &amp; Remote</span>
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] md:items-center md:gap-5">
          {/* Incoming request: draggable */}
          <div className="relative">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={current.id}
                drag={!reduce}
                dragSnapToOrigin
                dragElastic={0.6}
                dragMomentum={false}
                onDragStart={() => setPaused(true)}
                onDrag={onDrag}
                onDragEnd={onDragEnd}
                whileDrag={{ scale: 1.04, rotate: -2, zIndex: 30, boxShadow: '0 24px 40px -18px rgba(79,70,229,0.55)' }}
                initial={reduce ? false : { opacity: 0, x: -24, rotateY: -25 }}
                animate={{ opacity: routed === null ? 1 : 0.55, x: 0, rotateY: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: 40 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 cursor-grab touch-none select-none rounded-xl border border-line bg-card p-3.5 shadow-sm active:cursor-grabbing dark:bg-[#151b36]"
                aria-label={`Incoming request from ${current.senderName}: ${current.message}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-[11px] font-bold text-white shadow-sm">
                      {current.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">{current.senderName}</p>
                      <p className="truncate text-[10px] text-subtle">{current.senderRole}</p>
                    </div>
                  </div>
                  <GripVertical className="h-4 w-4 shrink-0 text-subtle" aria-hidden="true" />
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-fg/90">“{current.message}”</p>
                <div className="mt-2.5 flex items-center justify-between border-t border-line/70 pt-2 text-[10px] text-subtle">
                  <span className={cn('rounded-full border px-2 py-0.5 font-semibold', current.badgeCls)}>{current.topic}</span>
                  <span className="font-mono text-brand dark:text-indigo-300">drag to route →</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Team lanes; the receiving lane flips to its ticket */}
          <div className="relative">
            {/* straight connector: request -> lanes (beside on desktop, above on mobile) */}
            <svg className="pointer-events-none absolute -left-5 top-1/2 hidden h-3 w-5 -translate-y-1/2 md:block" viewBox="0 0 20 12" aria-hidden="true">
              <line x1="0" y1="6" x2="16" y2="6" stroke="#6366f1" strokeWidth="2" className="i3-flow" />
              <path d="M13 2 L18 6 L13 10" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <svg className="mx-auto mb-2 block h-4 w-3 md:hidden" viewBox="0 0 12 16" aria-hidden="true">
              <line x1="6" y1="0" x2="6" y2="12" stroke="#6366f1" strokeWidth="2" className="i3-flow" />
              <path d="M2 9 L6 14 L10 9" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {ROUTES.map((r, i) => {
                const Icon = r.icon;
                const isRouted = routed === i;
                const target = hoverLane === i;
                return (
                  <div
                    key={r.id}
                    ref={(el) => { laneRefs.current[i] = el; }}
                    className="relative"
                  >
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 16, rotateX: -30 }}
                      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.1 + i * 0.12, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                    >
                      <FlipTile
                        flipped={isRouted}
                        onToggle={() => route(i)}
                        label={`Route to ${r.label}`}
                        className="h-[96px] sm:h-[132px]"
                        front={
                          <div
                            className={cn(
                              'flex h-full flex-col justify-between rounded-xl border p-3 transition-colors',
                              target
                                ? 'border-brand bg-brand/[0.08] dark:border-indigo-400 dark:bg-indigo-500/[0.16]'
                                : 'border-line/85 bg-card/80 dark:bg-card/60',
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-card-2 text-brand dark:text-indigo-300">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <span className="shrink-0 rounded-full border border-line bg-card-2/80 px-2 py-0.5 text-[10px] font-medium text-subtle">{r.tag}</span>
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-fg">{r.label}</p>
                              <p className="truncate text-[11px] text-muted">{r.subtitle}</p>
                            </div>
                          </div>
                        }
                        back={
                          <div className="flex h-full flex-col justify-between rounded-xl border border-brand/55 bg-gradient-to-br from-brand/[0.1] via-card to-growth/[0.08] p-3 shadow-[0_12px_28px_-14px_rgba(79,70,229,0.45)] dark:border-indigo-400/55 dark:from-indigo-500/[0.2] dark:via-[#151b36] dark:to-violet-500/[0.14]">
                            <div className="flex items-center justify-between gap-2">
                              <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-semibold', r.badgeCls)}>{r.label}</span>
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-fg">Ticket from {current.senderName}</p>
                              <p className="truncate text-[11px] text-muted">{r.team} · reply &lt; 1 day</p>
                            </div>
                          </div>
                        }
                      />
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer status */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] text-muted">
          <span className="min-w-0 truncate" aria-live="polite">{status}</span>
          <div className="flex items-center gap-1.5" aria-label="Select routing scenario">
            {ROUTES.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={idx === msg}
                aria-label={`Preview ${r.label} request`}
                onClick={() => { setPaused(true); setMsg(idx); setRouted(null); }}
                className={cn(
                  'focus-ring h-1.5 rounded-full transition-all',
                  idx === msg ? 'w-5 bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] dark:from-[#a78bfa] dark:to-[#6366f1]' : 'w-1.5 bg-line hover:bg-muted',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
