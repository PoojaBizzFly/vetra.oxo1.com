import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { CaseStudyCard, FeatureCard, SolutionCard } from '../components/sections/Cards';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Icon } from '../components/ui/Icon';
import { Button, ButtonLink } from '../components/ui/Button';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { getSolution, getSolutionDetail } from '../data/solutionsData';
import { caseStudiesData } from '../data/caseStudiesData';
import { solutionImages } from '../data/media';
import { DeepDive } from '../components/sections/DeepDive';
import { hash } from '../lib/utils';
import NotFoundPage from './NotFoundPage';
import { Accent, TC } from '../lib/titleCase';
import { SolutionScene } from '../components/solutions/SolutionScene';
import { ChallengeCards, OutcomeTiles, TrendChart, WorkflowStepper } from '../components/solutions/SolutionSections';

export default function SolutionDetailPage() {
  const { slug = '' } = useParams();
  const s = getSolution(slug);
  usePageMeta(s ? `${s.name} Analytics & Automation` : 'Not found', s ? `${s.summary} See workflows, event examples, benchmarks and results from ${s.name} teams using Vozango.` : undefined, s ? { keywords: [`${s.name.toLowerCase()} analytics`, `${s.name.toLowerCase()} software`, s.group], image: solutionImages(s.slug, s.group, hash(s.slug))[0] } : { noindex: true });
  const { openAuth } = useModals();
  const d = useMemo(() => (s ? getSolutionDetail(s) : null), [s]);
  if (!s || !d) return <NotFoundPage />;
  const story = caseStudiesData.find((c) => c.solutionSlug === s.slug) ?? caseStudiesData[hash(s.slug) % caseStudiesData.length];

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Solutions', to: '/solutions' }, { label: s.group, to: '/solutions' }, { label: s.name }]}
        eyebrow={<><Icon name={s.icon} className="h-3.5 w-3.5 text-growth" />{s.kind === 'industry' ? 'Industry solution' : 'Use case'} · {s.group}</>}
        title={<>Vozango for <span className="text-gradient">{s.name}</span></>}
        subtitle={s.summary}
        aside={
          <div className="relative">
            <SolutionScene slug={s.slug} group={s.group} name={s.name} icon={s.icon} />
            <div className="mt-3 grid grid-cols-2 gap-3">
              {d.outcomes.slice(0, 2).map((o) => (
                <div key={o.label} className="glass flex min-w-0 items-center gap-3 px-4 py-3">
                  <p className="text-gradient font-mono text-xl font-bold">{o.value}</p>
                  <p className="min-w-0 text-[11px] leading-4 text-muted">{o.label}</p>
                </div>
              ))}
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button onClick={() => openAuth('demo')} className="w-full sm:w-auto"><Calendar className="h-4 w-4" /> Book a {s.name} demo</Button>
          <ButtonLink to="/analytics" variant="secondary" className="w-full sm:w-auto">Explore live demo</ButtonLink>
        </div>
      </PageHero>

      <section className="container-x grid gap-10 lg:grid-cols-2">
        <Reveal>
          <h2 className="text-2xl font-bold text-fg"><TC>The challenge</TC></h2>
          <p className="mt-1 text-sm text-subtle">Hover or tap a challenge to see how Vozango solves it.</p>
          <ChallengeCards items={d.challenges} />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-2xl font-bold text-fg"><TC>Typical outcomes</TC></h2>
          <p className="mt-1 text-sm text-subtle">Reported by {s.name} teams within two quarters.</p>
          <OutcomeTiles items={d.outcomes} />
          <TrendChart data={d.trend} />
        </Reveal>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-center text-3xl font-bold tracking-tight text-fg"><Accent>How it works</Accent></h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted">From the first event to an automated action, set up for {s.name.toLowerCase()} teams.</p>
        <WorkflowStepper steps={d.workflow} name={s.name} />
      </section>

      <section className="container-x mt-20">
        <h2 className="text-2xl font-bold text-fg"><TC>Recommended features</TC></h2>
        <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {d.features.map((f) => <StaggerItem key={f.slug} className="h-full transition-transform duration-300 hover:-translate-y-1"><FeatureCard f={f} /></StaggerItem>)}
        </Stagger>
      </section>

      <DeepDive kind="solution" name={s.name} topic={s.group} slug={s.slug}
        next={[
          { label: `${story.company} case study`, to: `/case-studies/${story.slug}`, desc: story.headline, icon: 'award' },
          { label: 'Book a tailored demo', to: '/contact-us', desc: `See Vozango configured for ${s.name}.`, icon: 'calendar' },
        ]} />

      <section className="container-x mt-24 grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal><CaseStudyCard c={story} /></Reveal>
        <Reveal delay={0.1}>
          <p className="text-sm font-semibold uppercase tracking-wider text-pulse">Customer story</p>
          <blockquote className="mt-3 text-xl font-medium leading-snug text-fg sm:text-2xl">“{story.quote}”</blockquote>
          <p className="mt-4 text-sm text-muted">{story.person} · {story.role}, {story.company}</p>
          <Link to={`/case-studies/${story.slug}`} className="group mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">Read the full story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Link>
        </Reveal>
      </section>

      <section className="container-x mt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1"><h2 className="text-2xl font-bold text-fg"><TC>Related solutions</TC></h2><Link to="/solutions" className="text-sm font-semibold text-brand hover:underline">All solutions →</Link></div>
        <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {d.related.map((r) => <StaggerItem key={r.slug} className="h-full transition-transform duration-300 hover:-translate-y-1"><SolutionCard s={r} /></StaggerItem>)}
        </Stagger>
      </section>
      <CTASection title={<>Transform <span className="text-gradient-light">{s.name}</span></>} />
    </>
  );
}
