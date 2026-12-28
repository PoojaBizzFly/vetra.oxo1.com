import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Handshake,
  Headphones,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { PageCopy } from '../../data/pageContent';
import type { PageStory } from '../../data/pageStories';
import { cn } from '../../lib/utils';
import { TC } from '../../lib/titleCase';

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
 * One-shot scroll reveal:
 * - Renders visible ('ssr') in static/prerendered HTML so nothing is trapped hidden without JS.
 * - Sets 'hidden' synchronously before paint only if below the viewport, then transitions to 'shown'
 *   via IntersectionObserver (plus fast-scroll fallback) using GPU-friendly transform/opacity/filter.
 * - Immediately settles to 'shown' when prefers-reduced-motion is active.
 */
function useSectionReveal(ref: RefObject<HTMLElement | null>, reduce: boolean) {
  const [phase, setPhase] = useState<'ssr' | 'hidden' | 'shown'>('ssr');

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduce) {
      setPhase('shown');
      return;
    }

    const inOrAboveView = () => el.getBoundingClientRect().top <= window.innerHeight * 0.92;
    if (inOrAboveView()) {
      setPhase('shown');
      return;
    }

    setPhase('hidden');
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      setPhase('shown');
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
    };

    const onScroll = () => {
      if (inOrAboveView()) show();
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting) || inOrAboveView()) show();
            },
            { threshold: 0.06, rootMargin: '0px 0px -32px 0px' },
          )
        : null;

    io?.observe(el);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [ref, reduce]);

  return phase !== 'hidden';
}

/* ------------------------------------------------------------------------------------------ */
/* Section 2: "How We Work With You" / "A TEAM THAT ANSWERS" (SLA & Checklist Bento)          */
/* ------------------------------------------------------------------------------------------ */

const SLA_PILLS = [
  { icon: Clock, label: '< 1 business day', detail: 'Sales & demos' },
  { icon: Headphones, label: '< 4h support', detail: 'Ticket ack' },
  { icon: Zap, label: '24/7 paid incidents', detail: 'Immediate pickup' },
] as const;

const CAPABILITY_ACCENTS = [
  'from-[#7c3aed] to-[#4f46e5] dark:from-[#a78bfa] dark:to-[#6366f1]',
  'from-[#6366f1] to-[#3b82f6] dark:from-[#818cf8] dark:to-[#60a5fa]',
  'from-[#7c3aed] to-[#6366f1] dark:from-[#a78bfa] dark:to-[#818cf8]',
  'from-[#4f46e5] to-[#2563eb] dark:from-[#818cf8] dark:to-[#60a5fa]',
] as const;

export function ContactHowWeWork({ copy, className }: { copy: PageCopy; className?: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const visible = useSectionReveal(sectionRef, reduce);
  const [checked, setChecked] = useState<boolean[]>(() => (copy.checklist ?? []).map(() => false));

  const toggleItem = (idx: number) => {
    setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const readyCount = checked.filter(Boolean).length;
  const words = ['A', 'team', 'that'];

  return (
    <section
      ref={sectionRef}
      className={cn('container-x mt-24', className)}
      aria-labelledby="contact-how-we-work-title"
    >
      {/* Top SLA & Checklist Bento */}
      <div className="grid gap-6 lg:grid-cols-[1.34fr_1fr] lg:items-stretch">
        {/* Left: Subtle Editorial Surface Card */}
        <div className="relative overflow-hidden rounded-2xl border border-line bg-card/75 p-6 shadow-[0_18px_48px_-28px_rgba(79,70,229,0.2)] backdrop-blur-md dark:bg-card/70 dark:shadow-[0_24px_56px_-28px_rgba(0,0,0,0.65)] sm:p-8">
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-brand/10 blur-3xl dark:bg-indigo-500/15"
            aria-hidden="true"
          />
          <div className="relative">
            <span className="eyebrow">
              <span className="h-1.5 w-1.5 rounded-full bg-pulse" />
              <TC>{copy.eyebrow}</TC>
            </span>

            {/* Staggered word reveal + accent underline draw on ANSWERS (position: static, .no-fx) */}
            <h2
              id="contact-how-we-work-title"
              className="no-fx static mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
            >
              {words.map((w, i) => (
                <span
                  key={w}
                  style={{ transitionDelay: reduce ? '0ms' : `${i * 65}ms` } as CSSProperties}
                  className={cn(
                    'mr-[0.26em] inline-block transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                    visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                  )}
                >
                  {w}
                </span>
              ))}
              <span
                style={{ transitionDelay: reduce ? '0ms' : `${words.length * 65}ms` } as CSSProperties}
                className={cn(
                  'relative inline-block transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                )}
              >
                <span className="text-gradient">answers</span>
                <span
                  aria-hidden="true"
                  style={{ transitionDelay: reduce ? '0ms' : '300ms' } as CSSProperties}
                  className={cn(
                    'pointer-events-none absolute -bottom-1.5 left-0 right-0 h-[3px] origin-left rounded-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]',
                    visible ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </span>
            </h2>

            {/* SLA Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {SLA_PILLS.map(({ icon: Icon, label, detail }, idx) => (
                <div
                  key={label}
                  style={{ transitionDelay: reduce ? '0ms' : `${220 + idx * 60}ms` } as CSSProperties}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/[0.06] px-3 py-1 text-xs transition-[transform,opacity] duration-500 motion-reduce:transition-none dark:border-indigo-400/25 dark:bg-indigo-500/[0.12]',
                    visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-brand dark:text-indigo-300" aria-hidden="true" />
                  <span className="font-semibold text-fg">{label}</span>
                  <span className="hidden text-muted sm:inline">· {detail}</span>
                </div>
              ))}
            </div>

            {/* Editorial Paragraphs */}
            <div className="mt-5 space-y-4 text-[15px] leading-7 text-muted sm:text-base">
              {copy.intro.map((p, i) => (
                <p key={i} className={i === 0 ? 'text-fg/90' : undefined}>
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Interactive Message Prep Checklist */}
        {copy.checklist && (
          <div className="no-fx flex flex-col justify-between rounded-2xl border border-line bg-gradient-to-b from-card/90 to-card-2/80 p-6 shadow-[0_18px_48px_-28px_rgba(79,70,229,0.16)] backdrop-blur-md dark:from-card/85 dark:to-card-2/55 dark:shadow-[0_24px_56px_-28px_rgba(0,0,0,0.6)] sm:p-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/80 pb-3.5">
                <h3
                  style={{ transitionDelay: reduce ? '0ms' : '100ms' } as CSSProperties}
                  className={cn(
                    'text-sm font-bold tracking-wide text-fg transition-[opacity,filter,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                    visible ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-2 opacity-0 blur-[4px]',
                  )}
                >
                  <TC>{copy.checklistTitle ?? 'Checklist'}</TC>
                </h3>
                <span className="rounded-full border border-line bg-card px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted">
                  {readyCount}/{copy.checklist.length} prepped
                </span>
              </div>

              <ul className="mt-4 space-y-2">
                {copy.checklist.map((item, idx) => {
                  const isChecked = checked[idx];
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => toggleItem(idx)}
                        aria-pressed={isChecked}
                        className={cn(
                          'focus-ring group flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-[border-color,background-color,transform] duration-200',
                          isChecked
                            ? 'border-brand/45 bg-brand/[0.07] dark:border-indigo-400/45 dark:bg-indigo-500/[0.14]'
                            : 'border-transparent bg-card/55 hover:border-line hover:bg-card dark:bg-card/45 dark:hover:bg-card/75',
                        )}
                      >
                        <span
                          style={{ transitionDelay: reduce ? '0ms' : `${160 + idx * 70}ms` } as CSSProperties}
                          className={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-[transform,opacity,background-color,border-color] duration-300 motion-reduce:transition-none',
                            visible ? 'scale-100 opacity-100' : 'scale-75 opacity-0',
                            isChecked
                              ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm'
                              : 'border-brand/35 bg-brand/[0.06] text-brand group-hover:border-brand/60 dark:border-indigo-400/40 dark:bg-indigo-500/10 dark:text-indigo-300',
                          )}
                          aria-hidden="true"
                        >
                          <Check className={cn('h-3.5 w-3.5 transition-transform duration-200', isChecked ? 'scale-105' : 'scale-90 opacity-80')} />
                        </span>
                        <span className={cn('text-sm leading-6 transition-colors', isChecked ? 'font-medium text-fg' : 'text-muted group-hover:text-fg/90')}>
                          {item}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="mt-4 border-t border-line/70 pt-3 text-xs text-subtle">
              Tip: Tick items as you prepare your note — even partial details help us route faster.
            </p>
          </div>
        )}
      </div>

      {/* Bottom 4-Column Capability Strip: Compact Tinted Tiles with Top Accent Progress Bars */}
      <div className="no-fx mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {copy.highlights.map((h, idx) => (
          <div
            key={h.title}
            style={{ transitionDelay: reduce ? '0ms' : `${120 + idx * 70}ms` } as CSSProperties}
            className={cn(
              'group relative flex h-full flex-col overflow-hidden rounded-xl border border-line/90 bg-card/70 p-5 shadow-sm transition-[transform,opacity,border-color,background-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-card hover:shadow-[0_14px_34px_-22px_rgba(79,70,229,0.35)] motion-reduce:hover:translate-y-0 dark:bg-card/60 dark:hover:border-indigo-400/40 dark:hover:bg-card-2/60',
              visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
            )}
          >
            {/* Top accent progress bar */}
            <div className="absolute inset-x-0 top-0 h-[3px] bg-line/60" aria-hidden="true">
              <div
                style={{ transitionDelay: reduce ? '0ms' : `${220 + idx * 80}ms` } as CSSProperties}
                className={cn(
                  'h-full w-full origin-left bg-gradient-to-r transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  CAPABILITY_ACCENTS[idx % CAPABILITY_ACCENTS.length],
                  visible ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <h3
                style={{ transitionDelay: reduce ? '0ms' : `${180 + idx * 60}ms` } as CSSProperties}
                className={cn(
                  'text-sm font-semibold text-fg transition-[color,opacity,filter] duration-300 group-hover:text-brand motion-reduce:transition-none dark:group-hover:text-indigo-300',
                  visible ? 'opacity-100 blur-0' : 'opacity-0 blur-[4px]',
                )}
              >
                <TC>{h.title}</TC>
              </h3>
              <span
                className="h-1.5 w-3 rounded-full bg-brand/30 transition-[width,background-color] duration-300 group-hover:w-5 group-hover:bg-brand dark:bg-indigo-400/35 dark:group-hover:bg-indigo-400"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 text-sm leading-6 text-muted">{h.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Section 1: "Before You Reach Out" / "THE RIGHT ANSWER FIRST TIME" (Interactive Routing)    */
/* ------------------------------------------------------------------------------------------ */

interface RoutingMeta {
  topic: string;
  badge: string;
  icon: typeof MonitorPlay;
}

const ROUTING_META: Record<string, RoutingMeta> = {
  'Sales and demos': { topic: 'Product Demo', badge: 'Solutions Engineer', icon: MonitorPlay },
  'Technical support': { topic: 'Technical Support', badge: 'India Support', icon: Headphones },
  'Security and legal': { topic: 'Security & Compliance', badge: 'Compliance Lead', icon: ShieldCheck },
  Partnerships: { topic: 'Partnership', badge: 'Partner Manager', icon: Handshake },
};

export function ContactBeforeReachOut({
  story,
  selectedTopic,
  onSelectTopic,
  className,
}: {
  story: PageStory;
  selectedTopic?: string;
  onSelectTopic: (topic: string) => void;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const visible = useSectionReveal(sectionRef, reduce);

  return (
    <section
      ref={sectionRef}
      className={cn('container-x mt-28', className)}
      aria-labelledby="contact-reach-out-title"
    >
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.25fr] lg:items-center">
        {/* Left: Editorial Copy + Masked Line Slide-Up Heading + Docs CTA */}
        <div>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-pulse" />
            <TC>{story.eyebrow}</TC>
          </span>

          {/* Masked line slide-up with smooth gradient sweep across FIRST TIME (.no-fx, position: static) */}
          <h2
            id="contact-reach-out-title"
            className="no-fx static mt-4 text-3xl font-bold leading-[1.15] tracking-tight text-fg sm:text-4xl"
          >
            <span className="block overflow-hidden pb-0.5">
              <span
                className={cn(
                  'inline-block transition-[transform,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0',
                )}
              >
                <TC>{story.title[0]}</TC>
              </span>
            </span>
            <span className="block overflow-hidden pb-0.5">
              <span
                style={{
                  transitionDelay: reduce ? '0ms' : '110ms',
                  backgroundSize: '220% 100%',
                  backgroundPosition: visible ? '0% 50%' : '100% 50%',
                } as CSSProperties}
                className={cn(
                  'inline-block bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#2563eb] bg-clip-text text-transparent transition-[transform,opacity,background-position] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]',
                  visible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0',
                )}
              >
                <TC>{story.title[1]}</TC>
              </span>
            </span>
          </h2>

          <p className="mt-5 leading-8 text-muted">{story.paras[0]}</p>
          <p className="mt-4 leading-8 text-muted">{story.paras[1]}</p>

          <Link
            to={story.link.to}
            className="focus-ring group mt-7 inline-flex items-center gap-2 rounded-xl border border-brand/30 bg-brand/[0.07] px-4 py-2.5 text-sm font-semibold text-brand transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand/60 hover:bg-brand/[0.12] hover:shadow-[0_10px_28px_-16px_rgba(79,70,229,0.5)] motion-reduce:hover:translate-y-0 dark:border-indigo-400/35 dark:bg-indigo-500/[0.12] dark:text-indigo-200 dark:hover:border-indigo-400/60 dark:hover:bg-indigo-500/[0.2]"
          >
            <span>{story.link.label}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        {/* Right: Interactive 2x2 Elevated Routing Cards */}
        <div className="no-fx grid gap-4 sm:grid-cols-2">
          {story.items.map((item, idx) => {
            const meta = ROUTING_META[item.title] ?? {
              topic: 'General Inquiry',
              badge: 'Vozango Specialist',
              icon: Sparkles,
            };
            const Icon = meta.icon;
            const isSelected = selectedTopic === meta.topic;

            return (
              <button
                key={item.title}
                type="button"
                onClick={() => onSelectTopic(meta.topic)}
                aria-pressed={isSelected}
                style={{ transitionDelay: reduce ? '0ms' : `${80 + idx * 65}ms` } as CSSProperties}
                className={cn(
                  'focus-ring group relative flex h-full flex-col justify-between rounded-2xl border p-5 text-left transition-[transform,opacity,border-color,box-shadow,background-color] duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0',
                  visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                  isSelected
                    ? 'border-brand/65 bg-gradient-to-br from-brand/[0.08] via-card to-growth/[0.06] shadow-[0_16px_38px_-20px_rgba(79,70,229,0.45)] ring-1 ring-brand/25 dark:border-indigo-400/65 dark:from-indigo-500/[0.16] dark:via-card/90 dark:to-violet-500/[0.12] dark:ring-indigo-400/25'
                    : 'border-brand/20 bg-gradient-to-br from-card/90 via-card/80 to-brand/[0.04] shadow-[0_10px_28px_-20px_rgba(79,70,229,0.2)] hover:border-brand/45 hover:shadow-[0_18px_40px_-20px_rgba(79,70,229,0.35)] dark:border-indigo-400/20 dark:from-card/85 dark:via-card/75 dark:to-indigo-500/[0.08] dark:hover:border-indigo-400/50 dark:hover:shadow-[0_18px_40px_-18px_rgba(99,102,241,0.3)]',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors',
                        isSelected
                          ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-sm'
                          : 'border-brand/20 bg-brand/[0.08] text-brand group-hover:border-brand/35 group-hover:bg-brand/[0.14] dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300',
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-brand/20 bg-brand/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-brand dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-200">
                      {meta.badge}
                    </span>
                  </div>

                  <h3
                    style={{ transitionDelay: reduce ? '0ms' : `${140 + idx * 60}ms` } as CSSProperties}
                    className={cn(
                      'mt-4 text-sm font-semibold text-fg transition-[color,opacity,filter] duration-300 group-hover:text-brand motion-reduce:transition-none dark:group-hover:text-indigo-300',
                      visible ? 'opacity-100 blur-0' : 'opacity-0 blur-[4px]',
                    )}
                  >
                    <TC>{item.title}</TC>
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3 text-xs font-medium">
                  <span className={cn('transition-colors', isSelected ? 'text-brand dark:text-indigo-300' : 'text-subtle group-hover:text-fg')}>
                    {isSelected ? `Selected: ${meta.topic}` : `Select “${meta.topic}”`}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-brand transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 dark:text-indigo-300"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
