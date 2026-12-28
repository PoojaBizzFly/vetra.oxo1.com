import { useState } from 'react';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { Hand, Handshake, Layers, Rocket, ShieldCheck, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { DragBoard, useInView, useTicker, type BoardNode } from '../ui/Interactive3D';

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
  /** Board position (percent of the board). */
  x: number;
  y: number;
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
    x: 24,
    y: 20,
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
    x: 76,
    y: 30,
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
    x: 30,
    y: 82,
  },
];

/**
 * "Partner ecosystem" visual for the /about/partners hero: a board of draggable partner-track nodes
 * wired to the Vozango partner hub. Drag any node (mouse or touch) and the connectors follow it; tap a
 * node to open its programme card. Auto-highlights each track while on screen and idle.
 */
export function PartnerNetworkCanvas({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const { ref, on } = useInView<HTMLDivElement>();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useTicker(on && !paused && !reduce, 4200, () => setActive((p) => (p + 1) % TRACKS.length));
  const current = TRACKS[active];

  const nodes: BoardNode[] = [
    {
      id: 'hub',
      x: 56,
      y: 56,
      content: (
        <div className="flex items-center gap-2 rounded-xl border border-brand/40 bg-card px-3 py-2 shadow-[0_14px_30px_-14px_rgba(79,70,229,0.55)] dark:border-indigo-400/45 dark:bg-[#18203f]">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white">
            <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-[11px] font-semibold leading-tight text-fg">
            Vozango Partner Hub
            <span className="block font-mono text-[9px] font-medium text-subtle">co-sell · rev share</span>
          </span>
        </div>
      ),
    },
    ...TRACKS.map((t, i) => {
      const Icon = t.icon;
      const isActive = i === active;
      return {
        id: t.id,
        x: t.x,
        y: t.y,
        content: (
          <button
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={isActive}
            aria-label={`${t.title}: ${t.subtitle}`}
            className={cn(
              'focus-ring flex max-w-[9.5rem] items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition-colors sm:max-w-[11rem] sm:gap-2 sm:px-2.5',
              isActive
                ? 'border-brand/55 bg-card shadow-[0_12px_26px_-12px_rgba(79,70,229,0.5)] dark:border-indigo-400/55 dark:bg-[#18203f]'
                : 'border-line bg-card/95 shadow-sm dark:border-white/15 dark:bg-[#151b36]',
            )}
          >
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border',
                isActive ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white' : 'border-line bg-card-2 text-muted',
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11px] font-semibold text-fg">{t.title}</span>
              <span className={cn('mt-0.5 inline-block rounded-full border px-1.5 text-[9px] font-medium', isActive ? t.badgeCls : 'border-line text-subtle')}>{t.badge}</span>
            </span>
          </button>
        ),
      };
    }),
  ];

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      className={cn('relative w-full', className)}
      aria-label="Vozango partner ecosystem diagram"
    >
      <div
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-[#7c3aed]/15 via-[#4f46e5]/12 to-[#3b82f6]/15 blur-2xl dark:from-[#a78bfa]/20 dark:via-[#6366f1]/15 dark:to-[#3b82f6]/15"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-2xl border border-line/90 bg-white/85 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.22),0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-line dark:bg-card/80 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.65),0_0_40px_-14px_rgba(99,102,241,0.22)] sm:p-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300">
            <span className="h-2 w-2 shrink-0 rounded-[3px] bg-emerald-500 dark:bg-emerald-400" aria-hidden="true" />
            <span>300+ Active Partners</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card-2/80 px-2.5 py-1 text-[11px] font-medium text-muted">
            <ShieldCheck className="h-3 w-3 text-brand dark:text-indigo-300" aria-hidden="true" />
            <span>Co-Sell · Revenue Share</span>
          </span>
        </div>

        {/* Draggable network board */}
        <div
          className="relative mt-3 h-[230px] rounded-xl border border-dashed border-line/90 bg-[linear-gradient(to_right,rgb(99_102_241/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(99_102_241/0.06)_1px,transparent_1px)] bg-[size:22px_22px] sm:h-[250px]"
        >
          <DragBoard nodes={nodes} links={[['tech', 'hub'], ['consulting', 'hub'], ['startup', 'hub']]} accent="#6366f1" />
          <span className="pointer-events-none absolute bottom-2 right-2.5 inline-flex items-center gap-1 text-[10px] font-medium text-subtle">
            <Hand className="h-3 w-3" aria-hidden="true" />
            Drag the nodes
          </span>
        </div>

        {/* Partner portal card for the selected track */}
        <div className="mt-3 rounded-xl border border-line bg-card-2/85 p-3.5 shadow-sm dark:bg-card-2/75">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-fg">
              <Sparkles className="h-3.5 w-3.5 text-brand dark:text-indigo-300" aria-hidden="true" />
              Partner Portal
            </span>
            <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold', current.badgeCls)}>{current.cardLabel}</span>
          </div>
          <div className="mt-2 min-h-[44px] [perspective:700px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={reduce ? false : { opacity: 0, rotateX: -55, y: 6 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, rotateX: 55, y: -6 }}
                transition={{ duration: reduce ? 0 : 0.32 }}
                style={{ transformOrigin: '50% 50%' }}
              >
                <p className="text-xs font-medium leading-snug text-fg">{current.cardHeadline}</p>
                <p className="mt-1.5 truncate rounded-md bg-card/85 px-2 py-1 font-mono text-[10px] text-brand dark:text-indigo-300">{current.cardCode}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Footer readout */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3 text-[11px] text-muted">
          <span className="min-w-0 truncate">{current.readout}</span>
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
                  idx === active ? 'w-5 bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] dark:from-[#a78bfa] dark:to-[#6366f1]' : 'w-1.5 bg-line hover:bg-muted',
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
