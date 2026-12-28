import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, Check, PlayCircle } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { FeatureCard, SolutionCard } from '../components/sections/Cards';
import { CodeBlock } from '../components/ui/CodeBlock';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Icon } from '../components/ui/Icon';
import { BrowserFrame } from '../components/ui/BrowserFrame';
import { LoopVideo } from '../components/ui/Media';
import { Button, ButtonLink } from '../components/ui/Button';
import { ChartTooltip, useChartTokens } from '../components/ui/ChartTooltip';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { getFeature, getFeatureDetail } from '../data/featuresData';
import { solutionsData } from '../data/solutionsData';
import { hash, pickMany } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { featureImages } from '../data/media';
import NotFoundPage from './NotFoundPage';
import { Accent, TC } from '../lib/titleCase';
import { LiveViewPreview, hasLiveView } from '../components/sections/LiveViewsBento';

export default function FeatureDetailPage() {
  const { slug = '' } = useParams();
  const f = getFeature(slug);
  usePageMeta(f ? `${f.name}: ${f.category} Feature` : 'Not found', f ? `${f.summary} See how ${f.name} works, real event examples, benchmarks and FAQs.` : undefined, f ? { keywords: [f.name, `${f.name.toLowerCase()} software`, f.category], image: featureImages(f.category, hash(f.slug))[0], type: 'product' } : { noindex: true });
  const { openAuth } = useModals();
  const t = useChartTokens();
  const detail = useMemo(() => (f ? getFeatureDetail(f) : null), [f]);
  const solutions = useMemo(() => (f ? pickMany(solutionsData, 3, hash(f.slug) + 2) : []), [f]);
  if (!f || !detail) return <NotFoundPage />;

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Features', to: '/features' }, { label: f.category, to: `/features?category=${encodeURIComponent(f.category)}` }, { label: f.name }]}
        eyebrow={<><Icon name={f.icon} className="h-3.5 w-3.5 text-pulse" />{f.category} · {f.stat}</>}
        title={f.name}
        subtitle={f.summary}
        aside={
          <BrowserFrame url={`app.vetra.oxo1.com/${f.slug}`}>
            {hasLiveView(f.slug) ? <div className="h-64 sm:h-72"><LiveViewPreview slug={f.slug} title={f.name} /></div> : (
            <div className="ink relative h-72 overflow-hidden bg-[#0A0F1F] sm:h-80">
              <LoopVideo index={hash(f.slug) % 3} />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <motion.span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-sky-300 backdrop-blur">
                  <Icon name={f.icon} className="h-8 w-8" />
                </motion.span>
                <p className="text-lg font-semibold text-white">{f.name}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {detail.metrics.slice(0, 2).map((m) => (
                    <span key={m.label} className="rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono text-xs text-slate-200 backdrop-blur">{m.value} · {m.label}</span>
                  ))}
                </div>
              </div>
            </div>
            )}
          </BrowserFrame>
        }
      >
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => openAuth('demo')}>Book a {f.name} demo <ArrowRight className="h-4 w-4" /></Button>
          <ButtonLink to="/analytics" variant="secondary"><PlayCircle className="h-4 w-4" /> See it in the demo</ButtonLink>
        </div>
      </PageHero>

      <section className="container-x">
        <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {detail.metrics.map((m) => (
            <StaggerItem key={m.label} className="flat">
              <p className="text-gradient font-mono text-3xl font-bold">{m.value}</p>
              <p className="mt-1 text-sm text-muted">{m.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-20 grid gap-10 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight text-fg"><Accent>Why teams choose it</Accent></h2>
          <ul className="mt-6 space-y-3">
            {detail.benefits.map((b) => (
              <li key={b} className="flex items-start gap-3"><span className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-growth/15"><Check className="h-3.5 w-3.5 text-growth" /></span><span className="text-muted">{b}</span></li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1} className="flat">
          <p className="text-sm font-semibold text-fg">Impact after adopting {f.name}</p>
          <p className="text-xs text-subtle">Index of weekly engaged users, illustrative customer cohort</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={detail.chart} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barGap={2}>
                <CartesianGrid stroke={t.grid} vertical={false} />
                <XAxis dataKey="label" stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke={t.axis} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: t.grid }} />
                <Legend wrapperStyle={{ fontSize: 12, color: t.axis }} iconType="circle" iconSize={8} />
                <Bar dataKey="before" name="Before" fill={t.series[1]} radius={[4, 4, 0, 0]} />
                <Bar dataKey="after" name="With Vozango" fill={t.series[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Reveal>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-center text-3xl font-bold tracking-tight text-fg"><Accent>Get started in four steps</Accent></h2>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <ol className="space-y-4">
            {detail.steps.map(([title, text], i) => (
              <Reveal key={title} delay={i * 0.05}>
                <li className="flat flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-pulse font-mono text-sm font-bold text-white">{i + 1}</span>
                  <div><p className="font-semibold text-fg">{title}</p><p className="mt-0.5 text-sm text-muted">{text}</p></div>
                </li>
              </Reveal>
            ))}
          </ol>
          <Reveal delay={0.1}><CodeBlock tabs={[{ label: 'enable.ts', language: 'ts', code: detail.code }]} title={`${f.slug}.ts`} /></Reveal>
        </div>
      </section>

      <DeepDive kind="feature" name={f.name} topic={f.category} slug={f.slug} extraFaqs={detail.faqs}
        next={[
          { label: `More ${f.category} features`, to: `/features?category=${encodeURIComponent(f.category)}`, desc: `Browse every capability in ${f.category}.`, icon: f.icon },
          { label: 'See how Vozango works', to: '/analytics/how-it-works', desc: 'Run the live event simulator.', icon: 'workflow' },
        ]} />

      <section className="container-x mt-20">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1"><h2 className="text-2xl font-bold text-fg"><TC>Used by teams in</TC></h2><Link to="/solutions" className="text-sm font-semibold text-brand hover:underline">All solutions →</Link></div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{solutions.map((s) => <SolutionCard key={s.slug} s={s} />)}</div>
        <div className="mt-14 flex flex-wrap items-end justify-between gap-x-4 gap-y-1"><h2 className="text-2xl font-bold text-fg"><TC>Related features</TC></h2><Link to="/features" className="text-sm font-semibold text-brand hover:underline">All features →</Link></div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{detail.related.map((r) => <FeatureCard key={r.slug} f={r} />)}</div>
      </section>
      <CTASection title="Start using it today" />
    </>
  );
}
