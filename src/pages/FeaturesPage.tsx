import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { FeatureCard } from '../components/sections/Cards';
import { CTASection } from '../components/sections/CTASection';
import { Icon } from '../components/ui/Icon';
import { usePageMeta } from '../hooks/usePageMeta';
import { featuresData, FEATURE_CATEGORIES, CATEGORY_META } from '../data/featuresData';
import type { FeatureCategory } from '../data/types';
import { cn } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { IMAGES } from '../data/media';
import { isFirstPage } from '../lib/hydration';

export default function FeaturesPage() {
  usePageMeta('All Features', 'Explore 48 Vetra features across capture, analysis, AI intelligence, automation, governance and platform: auto-tracking, session replay, funnels, AI anomalies and more.', { keywords: ['analytics features', 'session replay', 'funnel analytics', 'ai anomaly detection'] });
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const raw = params.get('category');
  const category = FEATURE_CATEGORIES.includes(raw as FeatureCategory) ? (raw as FeatureCategory) : null;

  const filtered = useMemo(() => featuresData.filter((f) =>
    (!category || f.category === category) && `${f.name} ${f.summary}`.toLowerCase().includes(q.toLowerCase())), [category, q]);

  const setCat = (c: FeatureCategory | null) => setParams(c ? { category: c } : {}, { replace: true });

  return (
    <>
      <PageHero crumbs={[{ label: 'Features' }]} eyebrow={`${featuresData.length} features · 6 categories`} title={<>The complete <span className="text-gradient">behaviour intelligence</span> platform</>}
        subtitle="Capture every interaction, analyse it in seconds, let AI explain what changed, and automate the response." />
      <section className="container-x">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setCat(null)} className={cn('shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition', !category ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>All</button>
            {FEATURE_CATEGORIES.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={cn('flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition', category === c ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>
                <Icon name={CATEGORY_META[c].icon} className="h-4 w-4" />{c}
              </button>
            ))}
          </div>
          <div className="relative lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter features…" aria-label="Filter features"
              className="h-10 w-full rounded-xl border border-line bg-card pl-9 pr-3 text-sm text-fg focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
          </div>
        </div>

        {(category ? [category] : FEATURE_CATEGORIES).map((c) => {
          const items = filtered.filter((f) => f.category === c);
          if (!items.length) return null;
          return (
            <div key={c} className="mt-12">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/15 text-brand dark:text-blue-300"><Icon name={CATEGORY_META[c].icon} className="h-4 w-4" /></span>
                <div><h2 className="text-xl font-bold text-fg">{c}</h2><p className="text-sm text-muted">{CATEGORY_META[c].blurb}</p></div>
              </div>
              <motion.div initial={isFirstPage() ? false : 'hidden'} animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((f) => <motion.div key={f.slug} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}><FeatureCard f={f} /></motion.div>)}
              </motion.div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="py-20 text-center text-muted">No features match “{q}”.</p>}
      </section>
      <DeepDive kind="platform" name="behaviour analytics" topic="data" slug="hub-features" image={IMAGES.dashboards} />
      <CTASection />
    </>
  );
}
