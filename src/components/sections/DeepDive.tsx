import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m as motion } from 'framer-motion';
import { ArrowRight, Braces, Check, CircleCheck, CircleX, Fingerprint, LayoutDashboard, PackagePlus, RefreshCcw, ShieldCheck, Target, TrendingUp, Wrench, Zap, type LucideIcon } from 'lucide-react';
import { getDeepDive, type DeepKind } from '../../data/deepDive';
import { SectionHeading } from '../ui/SectionHeading';
import { FaqList } from './FaqList';
import { CodeBlock } from '../ui/CodeBlock';
import { Icon, type IconName } from '../ui/Icon';
import { TopicScene, type SceneKind } from '../ui/TopicScene';
import { Reveal, Stagger, StaggerItem } from '../ui/Reveal';
import { AnimatedValue, IsoStack } from '../ui/Motion3D';
import { BehaviourPipelinePanel } from './BehaviourPipelinePanel';
import { cn } from '../../lib/utils';
import { Accent, TC } from '../../lib/titleCase';

/* ── In-depth guide: implementation timeline and business-benefit cards ── */
const STEP_ICONS: LucideIcon[] = [Target, PackagePlus, Braces, Fingerprint, LayoutDashboard, RefreshCcw];
const PHASES = [
  { name: 'Plan', hint: 'Outcomes & setup' },
  { name: 'Build', hint: 'Schemas & identity' },
  { name: 'Scale', hint: 'Automate & review' },
];

function ImplementationSteps({ steps }: { steps: { title: string; text: string }[] }) {
  // Full-width, one column per phase (Plan / Build / Scale), so the section has no empty side column.
  const per = Math.ceil(steps.length / PHASES.length);
  const bars = ['from-indigo-500 to-violet-500', 'from-violet-500 to-sky-500', 'from-sky-500 to-emerald-500'];
  return (
    <div className="mt-14">
      <h3 className="text-xl font-semibold text-fg"><TC>Step-by-step implementation</TC></h3>
      <Stagger className="mt-6 grid gap-6 lg:grid-cols-3">
        {PHASES.map((ph, pi) => (
          <StaggerItem key={ph.name} className="min-w-0">
            <div className="flex items-center gap-3">
              <span className={cn('h-1.5 flex-1 rounded-full bg-gradient-to-r', bars[pi])} aria-hidden="true" />
              <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-fg">{ph.name}</span>
            </div>
            <p className="mt-1 text-xs text-subtle">{ph.hint}</p>
            <div className="mt-4 space-y-4" role="list" aria-label={`${ph.name} steps`}>
              {steps.slice(pi * per, pi * per + per).map((st, j) => {
                const i = pi * per + j;
                const StepIcon = STEP_ICONS[i % STEP_ICONS.length];
                return (
                  <div key={st.title} role="listitem" className="group rounded-2xl border border-line bg-card/70 p-5 transition-[border-color,box-shadow] duration-300 hover:border-brand/40 hover:shadow-[0_16px_36px_-24px_rgb(79_70_229/0.55)] dark:border-white/10 dark:bg-white/[0.025] dark:hover:border-indigo-400/35">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-cobalt font-mono text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgb(79_70_229/0.8)]">{i + 1}</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand dark:bg-indigo-500/15 dark:text-indigo-300"><StepIcon className="h-4 w-4" aria-hidden="true" /></span>
                      <span className="ml-auto font-mono text-[11px] text-subtle">Step {String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <h4 className="mt-4 font-semibold text-fg"><TC>{st.title}</TC></h4>
                    <p className="mt-1.5 text-sm leading-7 text-muted">{st.text}</p>
                  </div>
                );
              })}
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}

const BENEFIT_STYLES: { icon: LucideIcon; bar: string; tile: string }[] = [
  { icon: Zap, bar: 'from-indigo-500 to-violet-500', tile: 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300' },
  { icon: TrendingUp, bar: 'from-emerald-500 to-teal-400', tile: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
  { icon: Wrench, bar: 'from-sky-500 to-cyan-400', tile: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300' },
  { icon: ShieldCheck, bar: 'from-violet-500 to-fuchsia-500', tile: 'bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300' },
];

function BenefitCards({ benefits }: { benefits: { title: string; text: string }[] }) {
  return (
    <div className="mt-14">
      <h3 className="text-xl font-semibold text-fg"><TC>Business benefits</TC></h3>
      <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">What teams typically gain once the rollout is live.</p>
      <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map((b, i) => {
          const st = BENEFIT_STYLES[i % BENEFIT_STYLES.length];
          const BIcon = st.icon;
          return (
            <StaggerItem key={b.title} className="h-full">
              <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card/70 p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-[0_22px_44px_-26px_rgb(79_70_229/0.55)] motion-reduce:hover:translate-y-0 dark:border-white/10 dark:bg-white/[0.025]">
                <span aria-hidden="true" className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', st.bar)} />
                <span aria-hidden="true" className="pointer-events-none absolute -right-1 -top-3 select-none font-mono text-6xl font-bold text-fg/[0.04] dark:text-white/[0.05]">{String(i + 1).padStart(2, '0')}</span>
                <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105', st.tile)}><BIcon className="h-5 w-5" aria-hidden="true" /></span>
                <h4 className="mt-4 font-semibold text-fg"><TC>{b.title}</TC></h4>
                <p className="mt-2 flex-1 text-sm leading-7 text-muted">{b.text}</p>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
    </div>
  );
}

/** Interactive 4-stage "How it works" cards synced with the BehaviourPipelinePanel below. */
function HowItWorksBlock({
  id,
  seedKey,
  title,
  how,
  kpis,
  surfaces,
  actors,
}: {
  id: string;
  seedKey: string;
  title: string;
  how: { icon: IconName; title: string; text: string }[];
  kpis: { label: string; value: string }[];
  surfaces: string;
  actors: string;
}) {
  const [stage, setStage] = useState(0);
  return (
    <section className="container-x">
      <Heading id={id} eyebrow="How It Works" title="From raw interaction to automated action" subtitle="Four stages run continuously in the background, so insight is always seconds old." />
      <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {how.map((h, i) => {
          const isActive = stage === i;
          return (
            <StaggerItem key={h.title} className="h-full">
              <button
                type="button"
                onClick={() => setStage(i)}
                onMouseEnter={() => setStage(i)}
                aria-pressed={isActive}
                className={cn(
                  'glass focus-ring group relative flex h-full w-full flex-col overflow-hidden p-5 text-left transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
                  isActive
                    ? 'border-brand/55 shadow-[0_18px_40px_-22px_rgba(79,70,229,0.42)] ring-1 ring-brand/20 dark:border-indigo-400/55 dark:ring-indigo-400/20'
                    : 'hover:border-brand/40 dark:hover:border-indigo-400/40',
                )}
              >
                <div
                  className={cn(
                    'pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                    isActive ? 'scale-x-100' : 'scale-x-[0.25] group-hover:scale-x-100',
                  )}
                  aria-hidden="true"
                />
                <div className="flex w-full items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-pulse text-white shadow-sm">
                    <Icon name={h.icon} className="h-5 w-5" />
                  </span>
                  <span className={cn('font-mono text-3xl font-bold transition-colors', isActive ? 'text-brand/25 dark:text-indigo-400/30' : 'text-fg/10')}>
                    0{i + 1}
                  </span>
                </div>
                <h3 className={cn('mt-5 font-semibold transition-colors', isActive ? 'text-brand dark:text-indigo-300' : 'text-fg group-hover:text-brand dark:group-hover:text-indigo-300')}>
                  <TC>{h.title}</TC>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{h.text}</p>
              </button>
            </StaggerItem>
          );
        })}
      </Stagger>
      <Reveal className="mx-auto mt-10 max-w-4xl">
        <BehaviourPipelinePanel
          seedKey={seedKey}
          title={title}
          kpis={kpis}
          stageNames={how.map((h) => h.title)}
          surfaces={surfaces}
          actors={actors}
          stage={stage}
          onStageChange={setStage}
        />
      </Reveal>
    </section>
  );
}

export type DeepSection = 'overview' | 'guide' | 'how' | 'capabilities' | 'workflows' | 'architecture' | 'benchmarks' | 'comparison' | 'faq' | 'next';
const ALL: DeepSection[] = ['overview', 'guide', 'how', 'capabilities', 'workflows', 'architecture', 'benchmarks', 'comparison', 'faq', 'next'];
const LABELS: Record<DeepSection, string> = {
  overview: 'Overview', guide: 'Guide', how: 'How it works', capabilities: 'Capabilities', workflows: 'Workflows & events', architecture: 'Architecture',
  benchmarks: 'Benchmarks', comparison: 'Best practices', faq: 'FAQ', next: 'Next steps',
};

export interface NextLink { label: string; to: string; desc: string; icon?: IconName }
const DEFAULT_NEXT: NextLink[] = [
  { label: 'Quickstart in 5 minutes', to: '/docs/quickstart-in-5-minutes', desc: 'Install the SDK and send your first event.', icon: 'rocket' },
  { label: 'Explore the live demo', to: '/analytics', desc: 'Click through a real Vozango workspace.', icon: 'dashboard' },
  { label: 'Browse 70+ integrations', to: '/sdks', desc: 'Connect your stack in minutes.', icon: 'plug' },
  { label: 'Find your plan', to: '/pricing', desc: 'Monthly plans with a free trial.', icon: 'banknote' },
];

function Heading({ id, eyebrow, title, subtitle }: { id: string; eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div id={id} className="max-w-3xl scroll-mt-36">
      <p className="text-xs font-semibold uppercase tracking-wider text-pulse"><TC>{eyebrow}</TC></p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-fg sm:text-3xl"><Accent>{title}</Accent></h2>
      {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
    </div>
  );
}

export function DeepDive({ kind, name, topic, slug, scene, sections = ALL, omit = [], next = [], extraFaqs = [], className }: {
  kind: DeepKind; name: string; topic: string; slug: string; scene?: SceneKind;
  sections?: DeepSection[]; omit?: DeepSection[]; next?: NextLink[]; extraFaqs?: { q: string; a: string }[]; className?: string;
}) {
  const d = useMemo(() => getDeepDive(kind, name, topic, slug), [kind, name, topic, slug]);
  const [tab, setTab] = useState(0);
  const show = sections.filter((s) => !omit.includes(s));
  const has = (s: DeepSection) => show.includes(s);
  const sid = (s: DeepSection) => `dd-${s}`;
  const nextLinks = [...next, ...DEFAULT_NEXT].filter((l, i, a) => a.findIndex((x) => x.to === l.to) === i).slice(0, 6);
  const wf = d.workflows[tab];

  return (
    <div className={cn('mt-20', className)}>
      {show.length > 3 && (
        <nav aria-label="On this page" className="sticky top-16 z-30 lg:top-[72px] border-y border-line bg-bg/85 backdrop-blur-xl">
          <div className="container-x scrollbar-thin flex gap-1 overflow-x-auto py-2">
            {show.map((s) => (
              <a key={s} href={`#${sid(s)}`} className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-fg/5 hover:text-fg">{LABELS[s]}</a>
            ))}
          </div>
        </nav>
      )}

      <div className="space-y-24 pt-16">
        {has('overview') && (
          <section className="container-x grid gap-10 lg:grid-cols-[1.5fr_1fr]">
            <Reveal>
              <Heading id={sid('overview')} eyebrow="Overview" title={kind === 'doc' ? 'What this covers' : 'Why it matters'} />
              <p className="mt-4 text-lg leading-relaxed text-fg/90">{d.overview.lead}</p>
              <p className="mt-4 leading-relaxed text-muted">{d.overview.body}</p>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {d.overview.kpis.map((k) => (
                  <div key={k.label} className="flat h-full">
                    <AnimatedValue value={k.value} className="text-gradient block font-mono text-2xl font-bold sm:text-3xl" />
                    <p className="mt-1 text-xs text-muted sm:text-sm">{k.label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-subtle">Typical results reported by {d.profileLabel} customers in their first two quarters.</p>
            </Reveal>
            <Reveal delay={0.1} className="space-y-4 lg:self-start">
              {scene && (
                <TopicScene kind={scene} className="h-60 w-full rounded-2xl border border-line sm:h-72" />
              )}
              <div className="flat">
                <h3 className="font-semibold text-fg"><TC>At a glance</TC></h3>
                <dl className="mt-4 space-y-4 text-sm leading-7">
                  <div><dt className="font-medium text-fg">Where it is used</dt><dd className="text-muted">Across the {d.surfaces}, with one shared event schema so every team reads the same numbers.</dd></div>
                  <div><dt className="font-medium text-fg">Who relies on it</dt><dd className="text-muted">{d.actors.charAt(0).toUpperCase() + d.actors.slice(1)}, plus engineering and data teams who own the tracking plan.</dd></div>
                  <div><dt className="font-medium text-fg">Time to value</dt><dd className="text-muted">First events in about ten minutes, production dashboards within a day, and automated workflows within two to four weeks.</dd></div>
                  <div><dt className="font-medium text-fg">Compliance</dt><dd className="text-muted">{d.compliance.join(' · ')}, with on-device masking and tamper-proof audit logs.</dd></div>
                </dl>
              </div>
            </Reveal>
          </section>
        )}

        {has('guide') && (
          <section className="container-x">
            <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
              <Reveal>
                <Heading id={sid('guide')} eyebrow="In-Depth Guide" title={d.guide.title} />
                <div className="mt-6 space-y-5 text-[15px] leading-8 text-muted sm:text-base">
                  {d.guide.intro.map((para, i) => <p key={i} className={i === 0 ? 'text-fg/90' : undefined}>{para}</p>)}
                </div>
              </Reveal>
              <Reveal delay={0.1} className="space-y-4 self-start">
                <div className="flat">
                  <h3 className="font-semibold text-fg"><TC>Go-live checklist</TC></h3>
                  <ul className="mt-4 space-y-2.5">
                    {d.guide.checklist.map((c) => <li key={c} className="flex gap-2 text-sm leading-6 text-muted"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" />{c}</li>)}
                  </ul>
                </div>
              </Reveal>
            </div>
            <ImplementationSteps steps={d.guide.steps} />
            <BenefitCards benefits={d.guide.benefits} />
            <h3 className="mt-14 text-xl font-semibold text-fg"><TC>What each team gets</TC></h3>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[620px] text-sm">
                <caption className="sr-only">What each role gets from {name}</caption>
                <thead className="bg-card-2 text-left text-xs text-subtle">
                  <tr><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">What they get</th><th className="px-4 py-3 font-medium">Typical first dashboard</th></tr>
                </thead>
                <tbody>
                  {d.guide.roles.map((row) => (
                    <tr key={row.role} className="border-t border-line">
                      <td className="px-4 py-3 font-medium text-fg">{row.role}</td>
                      <td className="px-4 py-3 leading-6 text-muted">{row.gets}</td>
                      <td className="px-4 py-3 text-muted">{row.first}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-8 max-w-4xl leading-8 text-muted">{d.guide.closing}</p>
          </section>
        )}

        {has('how') && (
          <HowItWorksBlock
            id={sid('how')}
            seedKey={`${kind}:${slug}`}
            title={name}
            how={d.how}
            kpis={d.overview.kpis}
            surfaces={d.surfaces}
            actors={d.actors}
          />
        )}

        {has('capabilities') && (
          <section className="container-x">
            <Heading id={sid('capabilities')} eyebrow="Core Capabilities" title="Everything your team needs" />
            <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {d.capabilities.map((c) => (
                <StaggerItem key={c.title} className="h-full"><div className="flat group h-full transition-colors hover:border-brand/40">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card-2 text-pulse transition group-hover:border-brand/50"><Icon name={c.icon} className="h-5 w-5" /></span>
                  <h3 className="mt-4 font-semibold text-fg"><TC>{c.title}</TC></h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.text}</p>
                </div></StaggerItem>
              ))}
            </Stagger>
          </section>
        )}

        {has('workflows') && (
          <section className="container-x">
            <Heading id={sid('workflows')} eyebrow="Real-World Workflows" title="Workflows and event examples" subtitle="Three workflows teams run every day, with the exact event payload each one produces." />
            <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Workflows">
              {d.workflows.map((w, i) => (
                <button key={w.title} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
                  className={cn('relative rounded-full border px-4 py-2 text-sm font-medium transition', tab === i ? 'border-transparent text-white' : 'border-line text-muted hover:text-fg')}>
                  {tab === i && <motion.span layoutId={`wf-${slug}`} className="absolute inset-0 rounded-full bg-gradient-to-r from-brand to-cobalt" transition={{ type: 'spring', damping: 30, stiffness: 350 }} />}
                  <span className="relative">{w.title}</span>
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="flat">
                  <p className="text-xs font-semibold uppercase tracking-wider text-subtle">{wf.actor}</p>
                  <ol className="mt-4 space-y-4">
                    {wf.steps.map((s, i) => (
                      <li key={s} className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand/40 bg-brand/10 font-mono text-xs font-bold text-brand dark:text-blue-300">{i + 1}</span>
                        <span className="pt-0.5 text-sm text-fg/90">{s}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="mt-6 flex items-start gap-2 rounded-xl border border-growth/30 bg-growth/10 p-3 text-sm text-fg">
                    <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-growth" /> {wf.outcome}
                  </div>
                </div>
                <CodeBlock tabs={[{ label: 'event.json', language: 'json', code: wf.code }]} title="event.json" />
              </motion.div>
            </AnimatePresence>
          </section>
        )}

        {has('architecture') && (
          <section className="container-x">
            <Heading id={sid('architecture')} eyebrow="Architecture & Data Flow" title="Built for billions of events" subtitle="Each stage scales on its own and can be monitored end to end." />
            <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
              <Reveal className="ink relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-[#0a1430] via-[#070c1d] to-[#04121f]">
                <IsoStack layers={d.architecture.map((a) => ({ name: a.name, icon: a.icon, latency: a.latency }))} />
                <p className="absolute bottom-3 left-4 text-[11px] font-medium uppercase tracking-wider text-blue-200/70">Hover to expand the stack</p>
              </Reveal>
              <Stagger className="relative space-y-3">
                <span className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-blue-500 via-sky-400 to-blue-400 opacity-50" aria-hidden="true" />
                {d.architecture.map((a, i) => (
                  <StaggerItem key={a.name} className="flat relative flex items-start gap-4">
                    <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-sky-500 text-white shadow-lg shadow-blue-500/30"><Icon name={a.icon} className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <h3 className="text-sm font-semibold text-fg"><TC><span className="mr-1.5 font-mono text-xs text-subtle">0{i + 1}</span>{a.name}</TC></h3>
                        <span className="rounded-md bg-growth/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-300">{a.latency}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{a.detail}</p>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
            <ul className="mt-6 grid gap-3 md:grid-cols-3">
              {d.archNotes.map((n) => <li key={n} className="flex gap-2 text-sm text-muted"><Check className="mt-0.5 h-4 w-4 shrink-0 text-growth" />{n}</li>)}
            </ul>
          </section>
        )}

        {has('benchmarks') && (
          <section className="container-x grid gap-8 lg:grid-cols-[1.5fr_1fr]">
            <Reveal>
              <Heading id={sid('benchmarks')} eyebrow="Performance & Security" title="Benchmarks you can hold us to" />
              <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
                <table className="w-full min-w-[460px] text-sm">
                  <caption className="sr-only">Performance benchmarks compared with an industry baseline</caption>
                  <thead className="bg-card-2 text-left text-xs text-subtle">
                    <tr><th className="px-4 py-3 font-medium">Metric</th><th className="px-4 py-3 text-right font-medium">Vozango</th><th className="px-4 py-3 text-right font-medium">Industry baseline</th></tr>
                  </thead>
                  <tbody>
                    {d.benchmarks.map((b) => (
                      <tr key={b.metric} className="border-t border-line">
                        <td className="px-4 py-3 text-muted">{b.metric}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-fg">{b.vozango}</td>
                        <td className="px-4 py-3 text-right font-mono text-subtle">{b.baseline}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-subtle">Measured on production traffic, November 2026. Baseline: median of tag-manager and batch-ETL stacks.</p>
            </Reveal>
            <Reveal delay={0.1} className="flat self-start">
              <p className="flex items-center gap-2 font-semibold text-fg"><ShieldCheck className="h-5 w-5 text-growth" /> Security & compliance</p>
              <p className="mt-2 text-sm text-muted">Controls that satisfy {d.profileLabel} security reviews on day one.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {d.security.map((s) => <span key={s} className="rounded-full border border-line bg-card-2 px-3 py-1 text-xs font-medium text-fg">{s}</span>)}
              </div>
              <Link to="/about/security" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">Security overview <ArrowRight className="h-4 w-4" /></Link>
            </Reveal>
          </section>
        )}

        {has('comparison') && (
          <section className="container-x">
            <Heading id={sid('comparison')} eyebrow="Comparison & Best Practices" title="How Vozango compares" />
            <div className="mt-8 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[620px] text-sm">
                <caption className="sr-only">Vozango compared with manual tagging and legacy analytics</caption>
                <thead className="bg-card-2 text-left text-xs text-subtle">
                  <tr><th className="px-4 py-3 font-medium">Capability</th><th className="px-4 py-3 font-medium text-fg">Vozango</th><th className="px-4 py-3 font-medium">Manual tagging</th><th className="px-4 py-3 font-medium">Legacy analytics</th></tr>
                </thead>
                <tbody>
                  {d.comparison.map((c) => (
                    <tr key={c.capability} className="border-t border-line">
                      <td className="px-4 py-3 text-muted">{c.capability}</td>
                      <td className="px-4 py-3 font-medium text-fg"><span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 shrink-0 text-growth" />{c.vozango}</span></td>
                      <td className="px-4 py-3 text-subtle">{c.manual}</td>
                      <td className="px-4 py-3 text-subtle">{c.legacy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <Reveal className="flat">
                <p className="flex items-center gap-2 font-semibold text-fg"><CircleCheck className="h-5 w-5 text-growth" /> Best practices</p>
                <ul className="mt-4 space-y-3">{d.practices.do.map((x) => <li key={x} className="flex gap-2 text-sm text-muted"><Check className="mt-0.5 h-4 w-4 shrink-0 text-growth" />{x}</li>)}</ul>
              </Reveal>
              <Reveal delay={0.1} className="flat">
                <p className="flex items-center gap-2 font-semibold text-fg"><CircleX className="h-5 w-5 text-rose-500" /> Common pitfalls</p>
                <ul className="mt-4 space-y-3">{d.practices.avoid.map((x) => <li key={x} className="flex gap-2 text-sm text-muted"><CircleX className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />{x}</li>)}</ul>
              </Reveal>
            </div>
          </section>
        )}

        {has('faq') && (
          <section className="container-x" aria-labelledby={`${sid('faq')}-h`}>
            {/* Same centred FAQ layout as every other page (components/sections/PageContent.tsx PageFaq). */}
            <div id={sid('faq')} className="scroll-mt-36">
              <SectionHeading eyebrow="FAQ" title={<span id={`${sid('faq')}-h`}>Frequently asked questions</span>} subtitle={`Answers to the questions ${d.profileLabel} teams ask most often. Can’t find yours? Our team is one message away.`} />
            </div>
            <FaqList className="mt-10" items={[...extraFaqs, ...d.faqs]} />
          </section>
        )}

        {has('next') && (
          <section className="container-x">
            <Heading id={sid('next')} eyebrow="Next Steps" title="Keep exploring" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {nextLinks.map((l) => (
                <Link key={l.to} to={l.to} className="flat group flex items-start gap-4 transition hover:border-brand/40">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand dark:text-blue-300"><Icon name={l.icon ?? 'compass'} className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 font-semibold text-fg">{l.label}<ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-1" /></span>
                    <span className="mt-1 block text-sm text-muted">{l.desc}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
