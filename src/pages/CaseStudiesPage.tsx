import { useMemo, useState } from 'react';
import { PageHero } from '../components/sections/PageHero';
import { CaseStudyCard } from '../components/sections/Cards';
import { CTASection } from '../components/sections/CTASection';
import { Stagger, StaggerItem } from '../components/ui/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { caseStudiesData } from '../data/caseStudiesData';
import { cn } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { IMAGES } from '../data/media';

export default function CaseStudiesPage() {
  usePageMeta('Customer Case Studies', 'Real results from teams using Vetra: higher activation, lower churn, fraud stopped in minutes and millions saved through behaviour analytics and automation.', { keywords: ['analytics case studies', 'customer stories', 'product analytics results'] });
  const [ind, setInd] = useState('All');
  const industries = ['All', ...Array.from(new Set(caseStudiesData.map((c) => c.industry)))];
  const list = useMemo(() => caseStudiesData.filter((c) => ind === 'All' || c.industry === ind), [ind]);
  return (
    <>
      <PageHero crumbs={[{ label: 'Case Studies' }]} eyebrow={`${caseStudiesData.length} customer stories`} title={<>Real teams. <span className="text-gradient">Measurable results.</span></>}
        subtitle="See how companies across industries use Vetra to understand behaviour, automate operations and stay secure." />
      <section className="container-x">
        <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-2">
          {industries.map((i) => (
            <button key={i} onClick={() => setInd(i)} className={cn('shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition', ind === i ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>{i}</button>
          ))}
        </div>
        <Stagger key={ind} className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c) => <StaggerItem key={c.slug}><CaseStudyCard c={c} /></StaggerItem>)}
        </Stagger>
      </section>
      <DeepDive kind="platform" name="customer outcomes" topic="cx" slug="hub-cases" image={IMAGES.teamWin} />
      <CTASection title="Become our next success story" />
    </>
  );
}
