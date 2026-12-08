import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { SolutionCard } from '../components/sections/Cards';
import { CTASection } from '../components/sections/CTASection';
import { usePageMeta } from '../hooks/usePageMeta';
import { solutionsData, INDUSTRY_GROUPS, USE_CASE_GROUPS } from '../data/solutionsData';
import type { SolutionKind } from '../data/types';
import { cn } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { IMAGES } from '../data/media';

export default function SolutionsPage() {
  usePageMeta('Industry Solutions & Use Cases', 'Vetra for 36 industries and 49 use cases: SaaS, fintech, healthcare, e-commerce, EdTech, logistics, HR, security, operations and customer experience.', { keywords: ['industry analytics', 'analytics use cases', 'fintech analytics', 'healthcare analytics'] });
  const [kind, setKind] = useState<SolutionKind | 'all'>('all');
  const [q, setQ] = useState('');
  const filtered = useMemo(() => solutionsData.filter((s) => (kind === 'all' || s.kind === kind) && `${s.name} ${s.summary} ${s.group}`.toLowerCase().includes(q.toLowerCase())), [kind, q]);
  const groups = [...(kind !== 'use-case' ? INDUSTRY_GROUPS.map((g) => ['industry', g] as const) : []), ...(kind !== 'industry' ? USE_CASE_GROUPS.map((g) => ['use-case', g] as const) : [])];

  return (
    <>
      <PageHero crumbs={[{ label: 'Solutions' }]} eyebrow={`${solutionsData.length} industry & use-case solutions`} title={<>Solutions for <span className="text-gradient">every team and industry</span></>}
        subtitle="Pre-built metrics, dashboards and workflows tailored to how your organisation works." />
      <section className="container-x">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex rounded-xl border border-line bg-card p-1" role="radiogroup" aria-label="Solution type">
            {([['all', 'All'], ['industry', 'Industries'], ['use-case', 'Use cases']] as const).map(([k, l]) => (
              <button key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className={cn('rounded-lg px-4 py-1.5 text-sm font-medium transition', kind === k ? 'bg-brand text-white' : 'text-muted hover:text-fg')}>{l}</button>
            ))}
          </div>
          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter solutions…" aria-label="Filter solutions"
              className="h-10 w-full rounded-xl border border-line bg-card pl-9 pr-3 text-sm text-fg focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
          </div>
        </div>
        {groups.map(([k, g]) => {
          const items = filtered.filter((s) => s.kind === k && s.group === g);
          if (!items.length) return null;
          return (
            <div key={`${k}-${g}`} className="mt-12">
              <h2 className="flex items-center gap-3 text-lg font-bold text-fg">{g}<span className="rounded-md bg-fg/5 px-2 py-0.5 text-xs font-medium text-subtle">{k === 'industry' ? 'Industry' : 'Use case'}</span></h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((s) => <SolutionCard key={s.slug} s={s} />)}</div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="py-20 text-center text-muted">No solutions match “{q}”.</p>}
      </section>
      <DeepDive kind="platform" name="industry analytics" topic="saas" slug="hub-solutions" image={IMAGES.meetingRoom} />
      <CTASection />
    </>
  );
}
