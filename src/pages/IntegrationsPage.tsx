import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { IntegrationCard } from '../components/sections/Cards';
import { CTASection } from '../components/sections/CTASection';
import { CopyCommand } from '../components/ui/CodeBlock';
import { usePageMeta } from '../hooks/usePageMeta';
import { integrationsData, INTEGRATION_CATEGORIES } from '../data/integrationsData';
import type { IntegrationCategory } from '../data/types';
import { cn } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { IMAGES } from '../data/media';

export default function IntegrationsPage() {
  usePageMeta('SDKs & Integrations', 'Connect Vetra to your stack with 70+ SDKs and integrations: React, Next.js, Node.js, Python, Java, Flutter, Snowflake, BigQuery, Slack, Jira, AWS and more.', { keywords: ['analytics sdk', 'analytics integrations', 'react analytics sdk'] });
  const [cat, setCat] = useState<IntegrationCategory | 'All'>('All');
  const [q, setQ] = useState('');
  const filtered = useMemo(() => integrationsData.filter((i) => (cat === 'All' || i.category === cat) && `${i.name} ${i.summary}`.toLowerCase().includes(q.toLowerCase())), [cat, q]);

  return (
    <>
      <PageHero crumbs={[{ label: 'Integrations' }]} eyebrow={`${integrationsData.length} SDKs & integrations`} title={<>Connect Vetra to <span className="text-gradient">your entire stack</span></>}
        subtitle="Typed SDKs for every framework and language, plus native connections to warehouses, clouds, identity providers and collaboration tools.">
        <CopyCommand command="npm install @vetra/analytics-sdk" className="max-w-md" />
      </PageHero>
      <section className="container-x grid gap-8 lg:grid-cols-[230px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search integrations…" aria-label="Search integrations"
              className="h-10 w-full rounded-xl border border-line bg-card pl-9 pr-3 text-sm text-fg focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
          </div>
          <nav className="scrollbar-thin mt-4 flex gap-1 overflow-x-auto lg:flex-col" aria-label="Integration categories">
            {(['All', ...INTEGRATION_CATEGORIES] as const).map((c) => {
              const count = c === 'All' ? integrationsData.length : integrationsData.filter((i) => i.category === c).length;
              return (
                <button key={c} onClick={() => setCat(c)} className={cn('flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition', cat === c ? 'bg-brand/10 font-medium text-fg' : 'text-muted hover:text-fg')}>
                  {c}<span className="font-mono text-xs text-subtle">{count}</span>
                </button>
              );
            })}
          </nav>
        </aside>
        <div>
          {(cat === 'All' ? INTEGRATION_CATEGORIES : [cat]).map((c) => {
            const items = filtered.filter((i) => i.category === c);
            if (!items.length) return null;
            return (
              <div key={c} className="mb-12">
                <h2 className="text-lg font-bold text-fg">{c}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((i) => <IntegrationCard key={i.slug} i={i} />)}</div>
              </div>
            );
          })}
          {filtered.length === 0 && <p className="py-20 text-center text-muted">No integrations match “{q}”.</p>}
        </div>
      </section>
      <DeepDive kind="platform" name="developer-first analytics" topic="developer" slug="hub-integrations" image={IMAGES.devDualMonitor} />
      <CTASection title="Don’t see your stack?" subtitle="Use the REST API, webhooks or request an integration — we ship new ones every month." />
    </>
  );
}
