import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { ArrowUpRight, Search } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { Icon } from '../components/ui/Icon';
import { usePageMeta } from '../hooks/usePageMeta';
import { featuresData, FEATURE_CATEGORIES, CATEGORY_META } from '../data/featuresData';
import type { FeatureCategory } from '../data/types';
import { cn } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { FeaturesCommandMatrix } from '../components/sections/FeaturesCommandMatrix';
import { isFirstPage } from '../lib/hydration';
import { TC } from '../lib/titleCase';

export default function FeaturesPage() {
  usePageMeta('All Features', 'Explore 48 Vozango features across capture, analysis, AI intelligence, automation, governance and platform: auto-tracking, session replay, funnels, AI anomalies and more.', { keywords: ['analytics features', 'session replay', 'funnel analytics', 'ai anomaly detection'] });
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const raw = params.get('category');
  const category = FEATURE_CATEGORIES.includes(raw as FeatureCategory) ? (raw as FeatureCategory) : null;

  const filtered = useMemo(() => featuresData.filter((f) =>
    (!category || f.category === category) && `${f.name} ${f.summary}`.toLowerCase().includes(q.toLowerCase())), [category, q]);

  const setCat = (c: FeatureCategory | null) => setParams(c ? { category: c } : {}, { replace: true });

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Features' }]}
        eyebrow={`${featuresData.length} Features · 6 Categories`}
        title={<>The complete <span className="text-gradient">behaviour analytics</span> platform</>}
        subtitle="Capture every interaction, analyse it in seconds, let AI explain what changed, and automate the response."
        scene={false}
        aside={<FeaturesCommandMatrix selectedCategory={category} onSelectCategory={(c) => setCat(c)} />}
      />

      <section className="container-x">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter features by category">
            <button
              type="button"
              role="tab"
              aria-selected={!category}
              onClick={() => setCat(null)}
              className={cn(
                'focus-ring relative isolate shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                !category ? 'border-transparent text-white' : 'border-line bg-card/60 text-muted hover:border-brand/40 hover:text-fg',
              )}
            >
              {!category && (
                <motion.span
                  layoutId="features-filter-pill"
                  aria-hidden="true"
                  className="absolute -inset-px -z-10 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] shadow-md shadow-brand/25"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              All
            </button>
            {FEATURE_CATEGORIES.map((c) => {
              const isActive = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCat(c)}
                  className={cn(
                    'focus-ring relative isolate flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                    isActive ? 'border-transparent text-white' : 'border-line bg-card/60 text-muted hover:border-brand/40 hover:text-fg',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="features-filter-pill"
                      aria-hidden="true"
                      className="absolute -inset-px -z-10 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] shadow-md shadow-brand/25"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon name={CATEGORY_META[c].icon} className="h-4 w-4" />
                  <span>{c}</span>
                </button>
              );
            })}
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                    <Icon name={CATEGORY_META[c].icon} className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-fg"><TC>{c}</TC></h2>
                    <p className="text-sm text-muted">{CATEGORY_META[c].blurb}</p>
                  </div>
                </div>
                <span className="rounded-full border border-line bg-card-2/80 px-2.5 py-0.5 font-mono text-xs text-muted">
                  {items.length} features
                </span>
              </div>

              <motion.div
                initial={isFirstPage() ? false : 'hidden'}
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
                className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                {items.map((f) => (
                  <motion.div key={f.slug} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }} className="h-full">
                    <Link
                      to={`/features/${f.slug}`}
                      className="glass focus-ring group relative flex h-full flex-col overflow-hidden p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-[0_18px_40px_-22px_rgba(79,70,229,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/45"
                    >
                      <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.22] bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                        aria-hidden="true"
                      />
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand transition-all duration-300 group-hover:scale-105 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#7c3aed] group-hover:to-[#4f46e5] group-hover:text-white group-hover:shadow-sm motion-reduce:transition-none dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                          <Icon name={f.icon} className="h-5 w-5" />
                        </span>
                        <span className="rounded-md border border-line bg-card-2/80 px-2 py-0.5 font-mono text-[10px] font-medium text-subtle">
                          {f.stat}
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                        <TC>{f.name}</TC>
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-muted">{f.summary}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand dark:text-indigo-300">
                        Learn more
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="py-20 text-center text-muted">No features match “{q}”.</p>}
      </section>

      <DeepDive kind="platform" name="behaviour analytics" topic="data" slug="hub-features" />
      <CTASection />
    </>
  );
}
