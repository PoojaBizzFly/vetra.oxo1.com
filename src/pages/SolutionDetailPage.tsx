import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle, ArrowRight, Calendar } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { CaseStudyCard, FeatureCard, SolutionCard } from '../components/sections/Cards';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Icon } from '../components/ui/Icon';
import { Button } from '../components/ui/Button';
import { ChartTooltip, useChartTokens } from '../components/ui/ChartTooltip';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { getSolution, getSolutionDetail } from '../data/solutionsData';
import { caseStudiesData } from '../data/caseStudiesData';
import { solutionHeroImage, solutionImages } from '../data/media';
import { DeepDive } from '../components/sections/DeepDive';
import { hash } from '../lib/utils';
import NotFoundPage from './NotFoundPage';
import { Accent, TC } from '../lib/titleCase';
import { TopicScene } from '../components/ui/TopicScene';

export default function SolutionDetailPage() {
  const { slug = '' } = useParams();
  const s = getSolution(slug);
  usePageMeta(s ? `${s.name} Analytics & Automation` : 'Not found', s ? `${s.summary} See workflows, event examples, benchmarks and results from ${s.name} teams using Vetra.` : undefined, s ? { keywords: [`${s.name.toLowerCase()} analytics`, `${s.name.toLowerCase()} software`, s.group], image: solutionImages(s.slug, s.group, hash(s.slug))[0] } : { noindex: true });
  const { openAuth } = useModals();
  const t = useChartTokens();
  const d = useMemo(() => (s ? getSolutionDetail(s) : null), [s]);
  if (!s || !d) return <NotFoundPage />;
  const hero = solutionHeroImage(s.slug);
  const story = caseStudiesData.find((c) => c.solutionSlug === s.slug) ?? caseStudiesData[hash(s.slug) % caseStudiesData.length];

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Solutions', to: '/solutions' }, { label: s.group, to: '/solutions' }, { label: s.name }]}
        eyebrow={<><Icon name={s.icon} className="h-3.5 w-3.5 text-growth" />{s.kind === 'industry' ? 'Industry solution' : 'Use case'} · {s.group}</>}
        title={<>Vetra for <span className="text-gradient">{s.name}</span></>}
        subtitle={s.summary}
        aside={
          hero ? (
            <div className="relative">
              <TopicScene kind="growth" label={`${s.name} metrics: animated 3D bar chart`} className="h-64 sm:h-80 max-h-[340px] w-full rounded-2xl border border-line" />
              <div className="glass absolute -bottom-6 left-3 grid grid-cols-2 gap-3 p-3 sm:-left-6 sm:p-4">
                {d.outcomes.slice(0, 2).map((o) => (
                  <div key={o.label}><p className="font-mono text-xl font-bold text-fg">{o.value}</p><p className="text-[11px] text-muted">{o.label}</p></div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flat">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand">Typical outcomes</p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                {d.outcomes.slice(0, 4).map((o) => (
                  <div key={o.label}><p className="text-gradient font-mono text-2xl font-bold">{o.value}</p><p className="mt-1 text-xs leading-5 text-muted">{o.label}</p></div>
                ))}
              </div>
              <p className="mt-5 border-t border-line pt-4 text-sm leading-6 text-muted">Reported by {s.name} teams within their first two quarters on Activity Analytics, measured against a four-week baseline.</p>
            </div>
          )
        }
      >
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => openAuth('demo')}><Calendar className="h-4 w-4" /> Book a {s.name} demo</Button>
          <Button variant="secondary" onClick={() => openAuth('signup')}>Start free</Button>
        </div>
      </PageHero>

      <section className="container-x grid gap-10 lg:grid-cols-2">
        <Reveal>
          <h2 className="text-2xl font-bold text-fg"><TC>The challenge</TC></h2>
          <ul className="mt-5 space-y-3">
            {d.challenges.map((c) => <li key={c} className="flat flex gap-3 text-sm text-muted"><AlertCircle className="h-5 w-5 shrink-0 text-amber-500" />{c}</li>)}
          </ul>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-2xl font-bold text-fg"><TC>Typical outcomes</TC></h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {d.outcomes.map((o) => (
              <div key={o.label} className="flat"><p className="text-gradient font-mono text-2xl font-bold">{o.value}</p><p className="text-sm text-muted">{o.label}</p></div>
            ))}
          </div>
          <div className="flat mt-3">
            <p className="text-xs text-subtle">Engagement index after rollout (weeks)</p>
            <div className="mt-2 h-36">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={d.trend} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                  <defs><linearGradient id="sol-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={t.series[2]} stopOpacity={0.35} /><stop offset="100%" stopColor={t.series[2]} stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke={t.grid} vertical={false} />
                  <XAxis dataKey="week" stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area dataKey="value" name="Engagement index" stroke={t.series[2]} strokeWidth={2} fill="url(#sol-g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-center text-3xl font-bold tracking-tight text-fg"><Accent>How it works</Accent></h2>
        <Stagger className="mt-10 grid gap-4 md:grid-cols-4">
          {d.workflow.map((w, i) => (
            <StaggerItem key={w.title} className="flat relative">
              <span className="font-mono text-xs font-bold text-pulse">0{i + 1}</span>
              <h3 className="mt-2 font-semibold text-fg"><TC>{w.title}</TC></h3>
              <p className="mt-1 text-sm text-muted">{w.text}</p>
              {i < 3 && <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-subtle md:block" />}
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-2xl font-bold text-fg"><TC>Recommended features</TC></h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{d.features.map((f) => <FeatureCard key={f.slug} f={f} />)}</div>
      </section>

      <DeepDive kind="solution" name={s.name} topic={s.group} slug={s.slug}
        next={[
          { label: `${story.company} case study`, to: `/case-studies/${story.slug}`, desc: story.headline, icon: 'award' },
          { label: 'Book a tailored demo', to: '/contact-us', desc: `See Vetra configured for ${s.name}.`, icon: 'calendar' },
        ]} />

      <section className="container-x mt-24 grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal><CaseStudyCard c={story} /></Reveal>
        <Reveal delay={0.1}>
          <p className="text-sm font-semibold uppercase tracking-wider text-pulse">Customer story</p>
          <blockquote className="mt-3 text-2xl font-medium leading-snug text-fg">“{story.quote}”</blockquote>
          <p className="mt-4 text-sm text-muted">{story.person} · {story.role}, {story.company}</p>
          <Link to={`/case-studies/${story.slug}`} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">Read the full story <ArrowRight className="h-4 w-4" /></Link>
        </Reveal>
      </section>

      <section className="container-x mt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1"><h2 className="text-2xl font-bold text-fg"><TC>Related solutions</TC></h2><Link to="/solutions" className="text-sm font-semibold text-brand hover:underline">All solutions →</Link></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{d.related.map((r) => <SolutionCard key={r.slug} s={r} />)}</div>
      </section>
      <CTASection title={<>Transform <span className="text-gradient-light">{s.name}</span></>} />
    </>
  );
}
