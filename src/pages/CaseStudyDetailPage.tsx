import { Link, useParams } from 'react-router-dom';
import { Quote } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { CaseStudyCard, FeatureCard } from '../components/sections/Cards';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { caseStudiesData, getCaseStudy } from '../data/caseStudiesData';
import { getFeature } from '../data/featuresData';
import { getSolution } from '../data/solutionsData';
import type { Feature } from '../data/types';
import { DeepDive } from '../components/sections/DeepDive';
import { SITE, absoluteUrl, useJsonLd } from '../lib/seo';
import NotFoundPage from './NotFoundPage';
import { TC } from '../lib/titleCase';
import { shortHeadline } from '../lib/titleCase';
import { TopicScene } from '../components/ui/TopicScene';

export default function CaseStudyDetailPage() {
  const { slug = '' } = useParams();
  const c = getCaseStudy(slug);
  usePageMeta(c ? `${c.company} Case Study: ${c.industry}` : 'Not found', c ? `${c.headline}. ${c.summary}` : undefined, c ? { keywords: [`${c.industry} case study`, c.company, 'customer story'], image: c.image, type: 'article' } : { noindex: true });
  useJsonLd('article', c ? {
    '@type': 'Article', headline: `${c.company}: ${c.headline}`, description: c.summary, image: absoluteUrl(c.image), url: absoluteUrl(`/case-studies/${c.slug}`),
    about: c.industry, author: { '@type': 'Organization', name: SITE.brand }, publisher: { '@type': 'Organization', name: SITE.brand },
  } : null);
  if (!c) return <NotFoundPage />;
  const features = c.features.map(getFeature).filter((f): f is Feature => Boolean(f));
  const solution = getSolution(c.solutionSlug);
  const more = caseStudiesData.filter((x) => x.slug !== c.slug).slice(0, 3);

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Case Studies', to: '/case-studies' }, { label: c.company }]}
        eyebrow={<><span className="h-3 w-3 rounded-sm" style={{ background: c.logoColor }} />{c.company} · {c.industry}</>}
        title={shortHeadline(c.headline)}
        subtitle={c.summary}
        aside={<TopicScene kind="growth" label={`${c.company} results: animated 3D bar chart of metrics rising`} className="h-64 sm:h-80 max-h-[340px] w-full rounded-2xl border border-line" />}
      />
      <section className="container-x">
        <Stagger className="grid gap-4 sm:grid-cols-3">
          {c.metrics.map((m) => (
            <StaggerItem key={m.label} className="flat text-center">
              <p className="text-gradient font-mono text-4xl font-bold">{m.value}</p>
              <p className="mt-1 text-sm text-muted">{m.label}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-20 grid gap-12 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          {[
            ['The challenge', `${c.company} had grown quickly, but its teams lacked a reliable view of how people actually used its product. Analytics relied on manual tagging that broke with every release, and questions took days to answer.`],
            ['The solution', `${c.company} rolled out Vozango in under two weeks. Auto-event tracking delivered complete coverage on day one, while ${features.map((f) => f.name).join(', ')} gave each team the specific capabilities it needed.`],
            ['The results', `${c.summary} Today, Vozango dashboards are part of every weekly business review at ${c.company}.`],
          ].map(([h, p], i) => (
            <Reveal key={h} delay={i * 0.05}>
              <h2 className="text-2xl font-bold text-fg"><TC>{h}</TC></h2>
              <p className="mt-3 leading-relaxed text-muted">{p}</p>
            </Reveal>
          ))}
          <Reveal className="flat relative">
            <Quote className="absolute right-6 top-6 h-12 w-12 text-brand/15" />
            <p className="text-xl font-medium leading-relaxed text-fg">“{c.quote}”</p>
            <p className="mt-4 text-sm text-muted"><span className="font-semibold text-fg">{c.person}</span> · {c.role}, {c.company}</p>
          </Reveal>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="flat text-sm">
            <p className="text-subtle">Industry</p><p className="font-medium text-fg">{c.industry}</p>
            {solution && <><p className="mt-3 text-subtle">Solution</p><Link to={`/solutions/${solution.slug}`} className="font-medium text-brand hover:underline">{solution.name}</Link></>}
            <p className="mt-3 text-subtle">Products used</p>
            <ul className="mt-1 space-y-1">{features.map((f) => <li key={f.slug}><Link to={`/features/${f.slug}`} className="text-fg hover:text-brand">{f.name}</Link></li>)}</ul>
          </div>
        </aside>
      </section>

      <DeepDive kind="case" name={c.company} topic={solution?.group ?? 'Technology'} slug={c.slug}
        next={[
          ...(solution ? [{ label: `Vozango for ${solution.name}`, to: `/solutions/${solution.slug}`, desc: solution.summary, icon: solution.icon }] : []),
          { label: 'All customer stories', to: '/case-studies', desc: 'See how other teams use Vozango.', icon: 'award' as const },
        ]} />

      <section className="container-x mt-24">
        <h2 className="text-2xl font-bold text-fg"><TC>Features in this story</TC></h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">{features.map((f) => <FeatureCard key={f.slug} f={f} />)}</div>
        <h2 className="mt-16 text-2xl font-bold text-fg"><TC>More customer stories</TC></h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">{more.map((m) => <CaseStudyCard key={m.slug} c={m} />)}</div>
      </section>
      <CTASection />
    </>
  );
}
