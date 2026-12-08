import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, m as motion } from 'framer-motion';
import { ArrowRight, Check, CircleCheck, CircleX, ShieldCheck } from 'lucide-react';
import { getDeepDive, type DeepKind } from '../../data/deepDive';
import { FaqList } from './FaqList';
import { CodeBlock } from '../ui/CodeBlock';
import { Icon, type IconName } from '../ui/Icon';
import { SmartImage } from '../ui/Media';
import { Reveal, Stagger, StaggerItem } from '../ui/Reveal';
import { AnimatedValue, DataStreams, IsoStack } from '../ui/Motion3D';
import { MotionPlayer } from '../ui/Scenes3D';
import { Scene3D, SCENE_LABEL, sceneFor } from '../ui/Scenes';
import { cn, hash } from '../../lib/utils';

/** A framed, live 3D model with floating KPI chips and a cycling stage indicator. Varies per page. */
function ScenePanel({ seedKey, heroKey, title, kpis, stages }: { seedKey: string; heroKey: string; title: string; kpis: { label: string; value: string }[]; stages: string[] }) {
  // Pick a scene that differs from the one already used in this page's hero.
  const hero = sceneFor(heroKey).scene;
  let pick = sceneFor(seedKey, 1);
  for (let k = 2; pick.scene === hero && k < 6; k++) pick = sceneFor(seedKey, k);
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setStage((v) => (v + 1) % stages.length), 2600);
    return () => window.clearInterval(id);
  }, [stages.length]);
  const chips = kpis.slice(0, 3);
  const spots = ['left-3 top-14 sm:left-5', 'right-3 top-1/3 sm:right-5', 'bottom-16 left-1/4'];
  return (
    <div className="shine-border overflow-hidden rounded-2xl border border-line bg-card/60 shadow-2xl shadow-black/10 backdrop-blur">
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        {[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full bg-fg/15" />)}
        <span className="ml-2 truncate text-xs font-medium text-muted">{title} · {SCENE_LABEL[pick.scene]}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-300"><span className="pulse-dot h-1.5 w-1.5 rounded-full bg-blue-500 text-blue-500" />Live 3D</span>
      </div>
      <div className="relative grid-bg">
        <div className="mx-auto w-full max-w-[480px] p-4 sm:p-6"><Scene3D scene={pick.scene} palette={pick.palette} /></div>
        {chips.map((k, i) => (
          <div key={k.label} className={cn('float-chip glass absolute hidden px-3 py-2 sm:block', spots[i])} style={{ animationDelay: `${i * -1.6}s` }}>
            <p className="text-[10px] text-subtle">{k.label}</p>
            <p className="font-mono text-sm font-bold text-fg">{k.value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
        {stages.map((st, i) => (
          <button key={st} type="button" onClick={() => setStage(i)} className={cn('relative bg-card px-3 py-2.5 text-left text-xs transition-colors', i === stage ? 'text-fg' : 'text-subtle hover:text-muted')}>
            <span className="font-mono text-[10px] opacity-60">0{i + 1}</span> <span className="font-medium">{st}</span>
            {i === stage && <motion.span layoutId={`stage-${seedKey}`} className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-blue-500 to-sky-400" />}
          </button>
        ))}
      </div>
    </div>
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
  { label: 'Explore the live demo', to: '/demo', desc: 'Click through a real Vetra workspace.', icon: 'dashboard' },
  { label: 'Browse 70+ integrations', to: '/integrations', desc: 'Connect your stack in minutes.', icon: 'plug' },
  { label: 'Estimate your price', to: '/pricing', desc: 'Usage-based pricing with a free tier.', icon: 'banknote' },
];

function Heading({ id, eyebrow, title, subtitle }: { id: string; eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div id={id} className="max-w-3xl scroll-mt-36">
      <p className="text-xs font-semibold uppercase tracking-wider text-pulse">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-fg sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
    </div>
  );
}

export function DeepDive({ kind, name, topic, slug, image, sections = ALL, omit = [], next = [], extraFaqs = [], className }: {
  kind: DeepKind; name: string; topic: string; slug: string; image?: string;
  sections?: DeepSection[]; omit?: DeepSection[]; next?: NextLink[]; extraFaqs?: { q: string; a: string }[]; className?: string;
}) {
  const d = useMemo(() => getDeepDive(kind, name, topic, slug), [kind, name, topic, slug]);
  const { pathname } = useLocation();
  const usePlayer = hash(slug + kind) % 4 === 0;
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
              <Heading id={sid('overview')} eyebrow="Overview" title={kind === 'doc' ? 'What this covers' : `Why ${name} matters`} />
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
              {image && (
                <SmartImage src={image} alt={`${name}: ${d.profileLabel} in practice`} className="h-60 w-full rounded-2xl border border-line sm:h-72" sizes="(min-width: 1024px) 24rem, 100vw" />
              )}
              <div className="flat">
                <h3 className="font-semibold text-fg">At a glance</h3>
                <dl className="mt-4 space-y-4 text-sm leading-7">
                  <div><dt className="font-medium text-fg">Where it is used</dt><dd className="text-muted">Across the {d.surfaces}, with one shared event schema so every team reads the same numbers.</dd></div>
                  <div><dt className="font-medium text-fg">Who relies on it</dt><dd className="text-muted">{d.actors.charAt(0).toUpperCase() + d.actors.slice(1)}, plus engineering and data teams who own the tracking plan.</dd></div>
                  <div><dt className="font-medium text-fg">Time to value</dt><dd className="text-muted">First events in about ten minutes, production dashboards within a day, and automated workflows within two to four weeks.</dd></div>
                  <div><dt className="font-medium text-fg">Compliance</dt><dd className="text-muted">{d.compliance.join(' · ')}, with on-device masking and immutable audit logs.</dd></div>
                </dl>
              </div>
            </Reveal>
          </section>
        )}

        {has('guide') && (
          <section className="container-x">
            <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
              <Reveal>
                <Heading id={sid('guide')} eyebrow="In-depth guide" title={d.guide.title} />
                <div className="mt-6 space-y-5 text-[15px] leading-8 text-muted sm:text-base">
                  {d.guide.intro.map((para, i) => <p key={i} className={i === 0 ? 'text-fg/90' : undefined}>{para}</p>)}
                </div>
                <h3 className="mt-10 text-xl font-semibold text-fg">Step-by-step implementation</h3>
                <ol className="mt-5 space-y-5">
                  {d.guide.steps.map((st, i) => (
                    <li key={st.title} className="flex gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-cobalt font-mono text-xs font-bold text-white">{i + 1}</span>
                      <div><h4 className="font-semibold text-fg">{st.title}</h4><p className="mt-1 text-sm leading-7 text-muted">{st.text}</p></div>
                    </li>
                  ))}
                </ol>
              </Reveal>
              <Reveal delay={0.1} className="space-y-4 self-start lg:sticky lg:top-36">
                <div className="flat">
                  <h3 className="font-semibold text-fg">Go-live checklist</h3>
                  <ul className="mt-4 space-y-2.5">
                    {d.guide.checklist.map((c) => <li key={c} className="flex gap-2 text-sm leading-6 text-muted"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" />{c}</li>)}
                  </ul>
                </div>
              </Reveal>
            </div>
            <h3 className="mt-14 text-xl font-semibold text-fg">Business benefits</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {d.guide.benefits.map((b) => (
                <div key={b.title} className="flat h-full">
                  <h4 className="font-semibold text-fg">{b.title}</h4>
                  <p className="mt-2 text-sm leading-7 text-muted">{b.text}</p>
                </div>
              ))}
            </div>
            <h3 className="mt-14 text-xl font-semibold text-fg">What each team gets</h3>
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
          <section className="container-x">
            <Heading id={sid('how')} eyebrow="How it works" title="From raw interaction to automated action" subtitle="Four stages run continuously in the background, so insight is always seconds old." />
            <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {d.how.map((h, i) => (
                <StaggerItem key={h.title} className="h-full"><div className="flat relative h-full">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-pulse text-white"><Icon name={h.icon} className="h-5 w-5" /></span>
                    <span className="font-mono text-3xl font-bold text-fg/10">0{i + 1}</span>
                  </div>
                  <h3 className="mt-5 font-semibold text-fg">{h.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{h.text}</p>
                </div></StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mx-auto mt-10 max-w-4xl">
              {usePlayer
                ? <div className="shine-border rounded-2xl"><MotionPlayer title={`${name} · walkthrough`} /></div>
                : <ScenePanel seedKey={`${kind}:${slug}`} heroKey={pathname.replace(/\/+$/, '') || '/'} title={name} kpis={d.overview.kpis} stages={d.how.map((h) => h.title)} />}
            </Reveal>
          </section>
        )}

        {has('capabilities') && (
          <section className="container-x">
            <Heading id={sid('capabilities')} eyebrow="Core capabilities" title={`Everything ${d.profileLabel} teams need`} />
            <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {d.capabilities.map((c) => (
                <StaggerItem key={c.title} className="h-full"><div className="flat group h-full transition-colors hover:border-brand/40">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card-2 text-pulse transition group-hover:border-brand/50"><Icon name={c.icon} className="h-5 w-5" /></span>
                  <h3 className="mt-4 font-semibold text-fg">{c.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.text}</p>
                </div></StaggerItem>
              ))}
            </Stagger>
          </section>
        )}

        {has('workflows') && (
          <section className="container-x">
            <Heading id={sid('workflows')} eyebrow="Real-world workflows" title="Workflows and event examples" subtitle="Three workflows teams run every day, with the exact event payload each one produces." />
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
            <Heading id={sid('architecture')} eyebrow="Architecture & data flow" title="Built for billions of events a day" subtitle="Each stage scales independently and is observable end to end." />
            <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
              <Reveal className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-[#0a1430] via-[#070c1d] to-[#04121f]">
                <DataStreams className="text-white opacity-60" count={5} />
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
                        <h3 className="text-sm font-semibold text-fg"><span className="mr-1.5 font-mono text-xs text-subtle">0{i + 1}</span>{a.name}</h3>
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
              <Heading id={sid('benchmarks')} eyebrow="Performance & security" title="Benchmarks you can hold us to" />
              <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
                <table className="w-full min-w-[460px] text-sm">
                  <caption className="sr-only">Performance benchmarks compared with an industry baseline</caption>
                  <thead className="bg-card-2 text-left text-xs text-subtle">
                    <tr><th className="px-4 py-3 font-medium">Metric</th><th className="px-4 py-3 text-right font-medium">Vetra</th><th className="px-4 py-3 text-right font-medium">Industry baseline</th></tr>
                  </thead>
                  <tbody>
                    {d.benchmarks.map((b) => (
                      <tr key={b.metric} className="border-t border-line">
                        <td className="px-4 py-3 text-muted">{b.metric}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-fg">{b.vetra}</td>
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
              <Link to="/security" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">Security overview <ArrowRight className="h-4 w-4" /></Link>
            </Reveal>
          </section>
        )}

        {has('comparison') && (
          <section className="container-x">
            <Heading id={sid('comparison')} eyebrow="Comparison & best practices" title="How Vetra compares, and how to get the most from it" />
            <div className="mt-8 overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[620px] text-sm">
                <caption className="sr-only">Vetra compared with manual tagging and legacy analytics</caption>
                <thead className="bg-card-2 text-left text-xs text-subtle">
                  <tr><th className="px-4 py-3 font-medium">Capability</th><th className="px-4 py-3 font-medium text-fg">Vetra</th><th className="px-4 py-3 font-medium">Manual tagging</th><th className="px-4 py-3 font-medium">Legacy analytics</th></tr>
                </thead>
                <tbody>
                  {d.comparison.map((c) => (
                    <tr key={c.capability} className="border-t border-line">
                      <td className="px-4 py-3 text-muted">{c.capability}</td>
                      <td className="px-4 py-3 font-medium text-fg"><span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 shrink-0 text-growth" />{c.vetra}</span></td>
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
          <section className="container-x">
            <Heading id={sid('faq')} eyebrow="FAQ" title="Frequently asked questions" subtitle={`Answers to the questions ${d.profileLabel} teams ask most often.`} />
            <FaqList className="mt-8" items={[...extraFaqs, ...d.faqs]} />
          </section>
        )}

        {has('next') && (
          <section className="container-x">
            <Heading id={sid('next')} eyebrow="Next steps" title="Keep exploring" />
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
