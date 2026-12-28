import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  Globe2,
  HeartHandshake,
  Rocket,
  Sparkles,
  Users,
} from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { Counter } from '../components/ui/Counter';
import { usePageMeta } from '../hooks/usePageMeta';
import { DeepDive } from '../components/sections/DeepDive';
import { AboutMissionCanvas } from '../components/sections/AboutMissionCanvas';
import { AwardsRecognition, CompanyExcellence } from '../components/sections/CompanyCredibility';
import { TC } from '../lib/titleCase';
import { useScrollProgress } from '../lib/motion';
import { cn } from '../lib/utils';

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

function useSectionVisible(ref: RefObject<HTMLElement | null>, reduce: boolean) {
  const [phase, setPhase] = useState<'ssr' | 'hidden' | 'shown'>('ssr');
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduce) {
      setPhase('shown');
      return;
    }
    const inView = () => el.getBoundingClientRect().top <= window.innerHeight * 0.92;
    if (inView()) {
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
      if (inView()) show();
    };
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting) || inView()) show();
            },
            { threshold: 0.06, rootMargin: '0px 0px -30px 0px' },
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

const STATS = [
  { id: 'customers', value: 2400, suffix: '+', label: 'Customers', icon: Users, hint: 'Teams worldwide' },
  { id: 'team', value: 180, suffix: '', label: 'Team members', icon: Sparkles, hint: 'Pune & remote' },
  { id: 'countries', value: 27, suffix: '', label: 'Countries', icon: Globe2, hint: '3 data regions' },
  { id: 'events', value: 4, suffix: 'B+', label: 'Events / day', icon: Activity, hint: '< 5ms at edge' },
] as const;

const VALUES = [
  {
    id: 'clarity',
    icon: Eye,
    badge: 'Decision-first',
    practice: 'Every chart maps to a clear next action',
    bar: 'from-[#7c3aed] to-[#4f46e5]',
    iconAnim: 'group-hover:scale-110',
    title: 'Clarity over noise',
    text: 'We turn overwhelming data into answers people can act on. Every dashboard, alert and AI summary we ship has to answer one question: what should someone do next? If a chart does not help a product manager, an engineer or an operations lead make a better decision, it does not belong in the product.',
  },
  {
    id: 'privacy',
    icon: HeartHandshake,
    badge: 'Zero-trust privacy',
    practice: 'Sensitive fields masked on the device before ingestion',
    bar: 'from-[#6366f1] to-[#3b82f6]',
    iconAnim: 'group-hover:scale-110',
    title: 'Privacy is a feature',
    text: 'We protect end users as seriously as we serve customers. Sensitive fields are masked at the source, data stays in the region you choose (including India), and every access is logged. Compliance with SOC 2, ISO 27001, GDPR and the DPDP Act is built into the platform, not added later.',
  },
  {
    id: 'ship',
    icon: Rocket,
    badge: 'Weekly cadence',
    practice: 'Ship weekly, measure results, document every lesson',
    bar: 'from-[#8b5cf6] to-[#6366f1]',
    iconAnim: 'group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
    title: 'Ship. Learn. Repeat.',
    text: 'Small teams, fast feedback, measurable outcomes. We release improvements every week, talk to customers every day and measure each change against the result it was meant to deliver. What works stays, what does not is removed, and the reasoning is written down so everyone learns from it.',
  },
  {
    id: 'outcome',
    icon: Compass,
    badge: 'Result-driven',
    practice: 'Measured by onboarding lift & ticket deflection',
    bar: 'from-[#4f46e5] to-[#06b6d4]',
    iconAnim: 'group-hover:rotate-12',
    title: 'Own the outcome',
    text: 'We measure success by customer results, not activity. A launch is only finished when a customer has faster onboarding, higher conversion or fewer support tickets to show for it. Our success and support teams in India and abroad stay with each account until those results are visible.',
  },
];

const TIMELINE = [
  {
    year: '2021',
    phase: 'Origin',
    metric: 'First internal IT prototype',
    headline: 'Started inside an enterprise IT team',
    text: 'Founded to fix analytics for internal enterprise tools.',
  },
  {
    year: '2022',
    phase: 'Auto-Capture',
    metric: 'Zero-code SDK v1',
    headline: 'Zero-code tracking & active time',
    text: 'Launched auto-event tracking and active vs. idle time.',
  },
  {
    year: '2023',
    phase: 'Series A',
    metric: '500 customers · SOC 2 Type I',
    headline: 'Enterprise trust & rapid adoption',
    text: 'Series A · first 500 customers · SOC 2 Type I.',
  },
  {
    year: '2024',
    phase: 'AI & Workflows',
    metric: 'Real-time anomaly + playbooks',
    headline: 'From passive charts to automated action',
    text: 'AI anomaly detection and the workflow builder launch.',
  },
  {
    year: '2025',
    phase: 'Global Scale',
    metric: 'IN · EU regions · ISO 27001',
    headline: 'Regional residency across three continents',
    text: 'Series B · EU & India regions · ISO 27001.',
  },
  {
    year: '2026',
    phase: 'Today',
    metric: '2,400+ customers · 4B+ events/day',
    headline: 'Natural-language intelligence for every team',
    text: 'Natural-language analytics generally available · 2,400+ customers.',
  },
] as const;

function StatVisual({ id, active, reduce }: { id: (typeof STATS)[number]['id']; active: boolean; reduce: boolean }) {
  if (id === 'customers') {
    return (
      <div className="mt-3 flex h-5 items-end justify-center gap-1" aria-hidden="true">
        {[35, 52, 68, 82, 100].map((h, i) => (
          <span
            key={h}
            style={{
              height: active ? `${h}%` : '22%',
              transitionDelay: reduce ? '0ms' : `${160 + i * 55}ms`,
            }}
            className="w-1.5 rounded-full bg-gradient-to-t from-brand/55 to-pulse transition-[height] duration-500 ease-out motion-reduce:transition-none dark:from-indigo-500/60 dark:to-indigo-300"
          />
        ))}
      </div>
    );
  }
  if (id === 'team') {
    return (
      <div className="mt-3 flex h-5 items-center justify-center gap-1.5" aria-hidden="true">
        {['Pune', 'Remote'].map((hub, i) => (
          <span
            key={hub}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-card-2/80 px-2 py-0.5 text-[10px] font-medium text-muted"
          >
            <span className={cn('h-1.5 w-1.5 rounded-full', i === 0 ? 'bg-brand dark:bg-indigo-400' : 'bg-emerald-500')} />
            {hub}
          </span>
        ))}
      </div>
    );
  }
  if (id === 'countries') {
    return (
      <div className="mt-3 flex h-5 items-center justify-center gap-1" aria-hidden="true">
        {['IN', 'EU', 'US'].map((reg) => (
          <span
            key={reg}
            className="rounded border border-brand/20 bg-brand/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-brand transition-colors group-hover:border-brand/45 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-200"
          >
            {reg}
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="mt-3 flex h-5 items-center justify-center gap-1.5" aria-hidden="true">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-line">
        <span
          className={cn(
            'block h-full w-full origin-left rounded-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-700 motion-reduce:transition-none',
            active ? 'scale-x-100' : 'scale-x-0',
          )}
        />
      </span>
      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">live</span>
    </div>
  );
}

export default function AboutPage() {
  usePageMeta('About Vozango', 'Meet the team behind Vozango Activity Analytics: our mission to make behaviour insights accessible, our values, milestones and company story.', { keywords: ['about vozango', 'analytics company', 'behavioural intelligence'] });

  const reduce = usePrefersReducedMotion();
  const statsRef = useRef<HTMLElement>(null);
  const valuesRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLOListElement>(null);

  const statsVisible = useSectionVisible(statsRef, reduce);
  const valuesVisible = useSectionVisible(valuesRef, reduce);
  const storyVisible = useSectionVisible(storyRef, reduce);
  useScrollProgress(timelineRef, 'y');

  const [selectedValue, setSelectedValue] = useState<string>('clarity');
  const [selectedIdx, setSelectedIdx] = useState<number>(TIMELINE.length - 1);
  const activeMilestone = TIMELINE[selectedIdx];

  return (
    <>
      <PageHero
        crumbs={[{ label: 'About' }]}
        eyebrow="Our Mission"
        title={<>Making every user action <span className="text-gradient">understood</span></>}
        subtitle="We believe software should adapt to the people who use it. Vozango gives teams the behaviour insights to make that happen, responsibly."
        scene={false}
        aside={<AboutMissionCanvas />}
      />

      {/* SECTION 1: INTERACTIVE KPI BENTO STRIP */}
      <section ref={statsRef} className="container-x" aria-label="Company highlights">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map(({ id, value, suffix, label, icon: StatIcon, hint }, idx) => (
            <div
              key={label}
              style={{ transitionDelay: reduce ? '0ms' : `${idx * 65}ms` } as CSSProperties}
              className={cn(
                'glass group relative flex h-full flex-col items-center overflow-hidden p-5 text-center transition-[transform,opacity,border-color,box-shadow] duration-500 hover:-translate-y-1 hover:border-brand/45 hover:shadow-[0_20px_44px_-24px_rgba(79,70,229,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/45 sm:p-6',
                statsVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
              )}
            >
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.25] bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                aria-hidden="true"
              />
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/20 bg-brand/[0.08] text-brand transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                <StatIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <Counter value={value} suffix={suffix} className="text-gradient mt-3 font-mono text-3xl font-bold sm:text-4xl" />
              <p className="mt-1 text-sm font-medium text-fg">{label}</p>
              <p className="mt-0.5 text-xs text-subtle">{hint}</p>
              <StatVisual id={id} active={statsVisible} reduce={reduce} />
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: INTERACTIVE VALUES ("WHAT WE BELIEVE") */}
      <section ref={valuesRef} className="container-x mt-24" aria-labelledby="about-values-title">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-pulse" />
            Values
          </span>
          <h2
            id="about-values-title"
            className="no-fx static mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
          >
            <span className="block overflow-hidden pb-1">
              <span
                className={cn(
                  'inline-block transition-[transform,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  valuesVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0',
                )}
              >
                What we{' '}
                <span className="relative inline-block text-gradient">
                  believe
                  <span
                    aria-hidden="true"
                    style={{ transitionDelay: reduce ? '0ms' : '240ms' } as CSSProperties}
                    className={cn(
                      'pointer-events-none absolute -bottom-1 left-0 right-0 h-[3px] origin-center rounded-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]',
                      valuesVisible ? 'scale-x-100' : 'scale-x-0',
                    )}
                  />
                </span>
              </span>
            </span>
          </h2>
          <p className="mt-3 text-sm text-muted sm:text-base">
            Click or hover any principle to inspect how we apply it across product, privacy, and customer outcomes.
          </p>
        </div>

        <div className="no-fx mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, idx) => {
            const isSelected = selectedValue === v.id;
            return (
              <button
                key={v.title}
                type="button"
                onClick={() => setSelectedValue(v.id)}
                onMouseEnter={() => setSelectedValue(v.id)}
                aria-pressed={isSelected}
                style={{ transitionDelay: reduce ? '0ms' : `${80 + idx * 70}ms` } as CSSProperties}
                className={cn(
                  'glass focus-ring group relative flex h-full flex-col justify-between overflow-hidden p-6 text-left transition-[transform,opacity,border-color,box-shadow] duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
                  valuesVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
                  isSelected
                    ? 'border-brand/55 shadow-[0_22px_50px_-24px_rgba(79,70,229,0.42)] ring-1 ring-brand/20 dark:border-indigo-400/55 dark:ring-indigo-400/20'
                    : 'hover:border-brand/40 dark:hover:border-indigo-400/40',
                )}
              >
                <div>
                  <div
                    className={cn(
                      'pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                      v.bar,
                      isSelected ? 'scale-x-100' : 'scale-x-[0.28] group-hover:scale-x-100',
                    )}
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute right-4 top-2 select-none font-mono text-5xl font-bold text-fg/[0.04] dark:text-white/[0.05]"
                    aria-hidden="true"
                  >
                    0{idx + 1}
                  </span>

                  <div className="relative flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-300 motion-reduce:transition-none',
                        isSelected
                          ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-md'
                          : 'border-brand/20 bg-brand/10 text-brand dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300',
                      )}
                    >
                      <v.icon className={cn('h-5 w-5 transition-transform duration-300 motion-reduce:transition-none', v.iconAnim)} aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors',
                        isSelected
                          ? 'border-brand/30 bg-brand/10 text-brand dark:border-indigo-400/35 dark:bg-indigo-500/15 dark:text-indigo-200'
                          : 'border-line bg-card-2/80 text-muted',
                      )}
                    >
                      {v.badge}
                    </span>
                  </div>

                  <h3
                    className={cn(
                      'relative mt-4 text-lg font-semibold transition-[color,opacity,filter] duration-300 motion-reduce:transition-none',
                      valuesVisible ? 'opacity-100 blur-0' : 'opacity-0 blur-[4px]',
                      isSelected ? 'text-brand dark:text-indigo-300' : 'text-fg group-hover:text-brand dark:group-hover:text-indigo-300',
                    )}
                  >
                    <TC>{v.title}</TC>
                  </h3>
                  <p className="relative mt-2 text-sm leading-7 text-muted">{v.text}</p>
                </div>

                <div
                  className={cn(
                    'mt-5 rounded-xl border px-3 py-2 text-xs transition-colors',
                    isSelected
                      ? 'border-brand/30 bg-brand/[0.06] text-fg dark:border-indigo-400/30 dark:bg-indigo-500/[0.12]'
                      : 'border-line/70 bg-card-2/60 text-muted',
                  )}
                >
                  <span className="font-semibold text-brand dark:text-indigo-300">In practice:</span> {v.practice}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: COMPANY EXCELLENCE (engineering standards, reliability metrics, customer impact) */}
      <CompanyExcellence />

      {/* SECTION 4: INTERACTIVE STORY TIMELINE ("FROM PAIN POINT TO PLATFORM", 2021-2026) */}
      <section ref={storyRef} className="container-x mt-24 max-w-4xl" aria-labelledby="about-story-title">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-pulse" />
            Our Story
          </span>
          <h2
            id="about-story-title"
            className="no-fx static mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
          >
            {['From', 'pain', 'point', 'to'].map((w, i) => (
              <span
                key={w}
                style={{ transitionDelay: reduce ? '0ms' : `${i * 55}ms` } as CSSProperties}
                className={cn(
                  'mr-[0.26em] inline-block transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  storyVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
                )}
              >
                {w}
              </span>
            ))}
            <span
              style={{ transitionDelay: reduce ? '0ms' : '220ms' } as CSSProperties}
              className={cn(
                'relative inline-block transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                storyVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
              )}
            >
              <span className="text-gradient">platform</span>
              <span
                aria-hidden="true"
                style={{ transitionDelay: reduce ? '0ms' : '320ms' } as CSSProperties}
                className={cn(
                  'pointer-events-none absolute -bottom-1 left-0 right-0 h-[3px] origin-center rounded-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]',
                  storyVisible ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </span>
          </h2>
        </div>

        {/* Interactive Year Scrubber + Spotlight Card */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="scrollbar-thin flex flex-1 items-center gap-1.5 overflow-x-auto pb-1" aria-label="Select milestone year">
              {TIMELINE.map((m, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={m.year}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    aria-pressed={isSelected}
                    className={cn(
                      'focus-ring shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-all duration-200',
                      isSelected
                        ? 'border-transparent bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] text-white shadow-sm'
                        : 'border-line bg-card/70 text-muted hover:border-brand/40 hover:text-fg',
                    )}
                  >
                    {m.year}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
                disabled={selectedIdx === 0}
                aria-label="Previous milestone"
                className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card/80 text-muted transition hover:border-brand/40 hover:text-fg disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedIdx((i) => Math.min(TIMELINE.length - 1, i + 1))}
                disabled={selectedIdx === TIMELINE.length - 1}
                aria-label="Next milestone"
                className="focus-ring flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card/80 text-muted transition hover:border-brand/40 hover:text-fg disabled:opacity-40"
              >
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="glass relative mt-4 overflow-hidden p-5 sm:p-6">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-line/60"
              aria-hidden="true"
            >
              <div
                className="h-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-[width] duration-400 ease-out motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                style={{ width: `${((selectedIdx + 1) / TIMELINE.length) * 100}%` }}
              />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeMilestone.year}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: reduce ? 0 : 0.22 }}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-gradient font-mono text-2xl font-bold sm:text-3xl">{activeMilestone.year}</span>
                    <span className="rounded-full border border-brand/25 bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                      {activeMilestone.phase}
                    </span>
                  </div>
                  <p className="mt-1.5 text-base font-semibold text-fg">{activeMilestone.headline}</p>
                  <p className="mt-1 text-sm text-muted">{activeMilestone.text}</p>
                </div>
                <div className="shrink-0 rounded-xl border border-line bg-card-2/85 px-3.5 py-2.5 sm:text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-subtle">Milestone</p>
                  <p className="mt-0.5 font-mono text-xs font-semibold text-fg">{activeMilestone.metric}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Scroll-Progressed Full Timeline */}
        <ol ref={timelineRef} className="relative mt-8 space-y-4 pl-10">
          <span className="absolute bottom-3 left-[15px] top-3 w-0.5 rounded-full bg-line" aria-hidden="true" />
          <span
            data-sp-line
            className="absolute bottom-3 left-[15px] top-3 w-0.5 rounded-full bg-gradient-to-b from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] shadow-[0_0_12px_rgba(99,102,241,0.6)]"
            aria-hidden="true"
          />

          {TIMELINE.map(({ year, phase, text }, i) => {
            const isSelected = selectedIdx === i;
            return (
              <li key={year} data-sp-step className="relative">
                <span
                  className={cn(
                    'sp-node absolute -left-[33px] top-4 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-bg transition-colors',
                    isSelected ? 'border-brand ring-4 ring-brand/20 dark:border-indigo-400 dark:ring-indigo-400/20' : 'border-brand/70 dark:border-indigo-400/70',
                  )}
                  aria-hidden="true"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-pulse" />
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  aria-pressed={isSelected}
                  className={cn(
                    'glass focus-ring group flex w-full flex-col gap-1 p-4 text-left transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4',
                    isSelected
                      ? 'border-brand/55 shadow-[0_14px_34px_-20px_rgba(79,70,229,0.4)] dark:border-indigo-400/55'
                      : 'hover:border-brand/40 dark:hover:border-indigo-400/40',
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-brand dark:text-indigo-300">{year}</span>
                    <span className="text-sm text-fg/90 sm:text-[15px]">{text}</span>
                  </div>
                  <span
                    className={cn(
                      'w-fit shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors',
                      isSelected
                        ? 'border-brand/30 bg-brand/10 text-brand dark:border-indigo-400/35 dark:bg-indigo-500/15 dark:text-indigo-200'
                        : 'border-line bg-card-2/80 text-subtle',
                    )}
                  >
                    {phase}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* SECTION 5: AWARDS & RECOGNITION (verified awards only, certifications, milestones) */}
      <AwardsRecognition milestones={TIMELINE.map(({ year, phase, metric }) => ({ year, phase, text: metric }))} />

      <DeepDive kind="platform" name="behaviour intelligence" topic="saas" slug="about" scene="stack" sections={['overview', 'guide', 'how', 'architecture', 'benchmarks', 'faq', 'next']} />
      <CTASection />
    </>
  );
}
