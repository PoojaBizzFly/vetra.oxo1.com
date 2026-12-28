import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { ArrowRight, BookOpen, Check, ExternalLink } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { IntegrationCard } from '../components/sections/Cards';
import { CodeBlock, CopyCommand } from '../components/ui/CodeBlock';
import { Reveal } from '../components/ui/Reveal';
import { Icon } from '../components/ui/Icon';
import { LogoMark } from '../components/ui/Logo';
import { Button, ButtonLink } from '../components/ui/Button';
import { useModals } from '../hooks/useModals';
import { useToast } from '../hooks/useToast';
import { usePageMeta } from '../hooks/usePageMeta';
import { getIntegration, getIntegrationDetail, getIntegrationSnippets } from '../data/integrationsData';
import { docsData } from '../data/docsData';
import { CATEGORIES } from '../data/integrations-directory';
import { DeepDive } from '../components/sections/DeepDive';
import { integrationImages } from '../data/media';
import { hash } from '../lib/utils';
import NotFoundPage from './NotFoundPage';
import { TC } from '../lib/titleCase';

export default function IntegrationDetailPage() {
  const { slug = '' } = useParams();
  const i = getIntegration(slug);
  usePageMeta(i ? `${i.name} ${i.category.includes('SDK') ? 'SDK' : 'Integration'} for Analytics` : 'Not found', i ? `${i.summary} Install in minutes with copy-paste code, setup steps, event examples and benchmarks.` : undefined, i ? { keywords: [`${i.name} analytics`, `${i.name} event tracking`, i.category], image: integrationImages(i.category, hash(i.slug))[0] } : { noindex: true });
  const { openAuth } = useModals();
  const { toast } = useToast();
  const data = useMemo(() => (i ? { ...getIntegrationDetail(i), ...getIntegrationSnippets(i) } : null), [i]);
  if (!i || !data) return <NotFoundPage />;
  const guide = docsData.find((d) => d.section === 'SDK Guides' && d.title.toLowerCase().startsWith(i.name.toLowerCase().split(' ')[0]));
  const isSdk = i.category.includes('SDK');

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Integrations', to: '/sdks' }, { label: i.category, to: '/sdks' }, { label: i.name }]}
        eyebrow={<>{i.category}{isSdk && ' · Official SDK'}</>}
        title={<>{i.name} <span className="text-gradient">+ Vozango</span></>}
        subtitle={i.summary}
        aside={
          <div className="glass flex items-center justify-center gap-6 p-10 sm:p-14">
            <motion.span initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}
              className="flex h-20 w-20 items-center justify-center rounded-3xl text-white shadow-xl" style={{ background: `linear-gradient(135deg, ${i.color}, ${i.color}AA)` }}>
              <Icon name={i.icon} className="h-10 w-10" />
            </motion.span>
            <div className="relative h-px w-16 bg-gradient-to-r from-transparent via-pulse to-transparent sm:w-24">
              <motion.span className="absolute -top-1 h-2 w-2 rounded-full bg-pulse shadow-[0_0_12px_4px_rgba(59,130,246,.6)]" animate={{ left: ['0%', '100%'] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }} />
            </div>
            <motion.span initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="flex h-20 w-20 items-center justify-center rounded-3xl border border-line bg-card">
              <LogoMark className="h-14 w-14 rounded-[16px]" animated />
            </motion.span>
          </div>
        }
      >
        <div className="flex flex-wrap gap-3">
          {isSdk ? (
            <ButtonLink to="/docs/quickstart-in-5-minutes">
              Quickstart guide <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          ) : (
            <Button onClick={() => toast({ kind: 'success', title: `${i.name} integration preview`, description: `See the setup guide or contact our team to enable ${i.name}.` })}>
              Connect {i.name} <ArrowRight className="h-4 w-4" />
            </Button>
          )}
          <Button variant="secondary" onClick={() => openAuth('demo')}>Book a demo</Button>
          {guide && <Link to={`/docs/${guide.slug}`} className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-5 text-sm font-semibold text-fg hover:border-brand/50"><BookOpen className="h-4 w-4" /> Setup guide</Link>}
        </div>
      </PageHero>

      <section className="container-x grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <Reveal>
          <h2 className="text-2xl font-bold text-fg"><TC>Installation</TC></h2>
          <CopyCommand command={data.install.split('\n')[0]} className="mt-4" />
          {data.install.includes('\n') && <CodeBlock className="mt-3" tabs={[{ label: 'pom.xml', language: 'xml', code: data.install }]} title="pom.xml" />}
          <h2 className="mt-10 text-2xl font-bold text-fg"><TC>Usage</TC></h2>
          <CodeBlock className="mt-4" tabs={data.snippets} />
        </Reveal>
        <Reveal delay={0.1} className="space-y-4">
          <div className="flat">
            <h3 className="font-semibold text-fg"><TC>Capabilities</TC></h3>
            <ul className="mt-4 space-y-2.5">
              {data.capabilities.map((c) => <li key={c} className="flex items-start gap-2 text-sm text-muted"><Check className="mt-0.5 h-4 w-4 shrink-0 text-growth" />{c}</li>)}
            </ul>
          </div>
          <div className="flat">
            <h3 className="font-semibold text-fg"><TC>Setup in 4 steps</TC></h3>
            <ol className="mt-4 space-y-3">
              {data.setup.map((s, k) => (
                <li key={s} className="flex items-center gap-3 text-sm text-muted">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand/15 font-mono text-xs font-bold text-brand dark:text-blue-300">{k + 1}</span>{s}
                </li>
              ))}
            </ol>
          </div>
          <div className="flat grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-subtle">Category</p><p className="font-medium text-fg">{i.category}</p></div>
            <div><p className="text-subtle">Maintained by</p><p className="font-medium text-fg">Vozango</p></div>
            <div><p className="text-subtle">Latest version</p><p className="font-mono font-medium text-fg">3.4.0</p></div>
            <div><p className="text-subtle">Plans</p><p className="font-medium text-fg">All plans</p></div>
            <Link to="/docs/release-v3-4-0" className="col-span-2 flex items-center gap-1 text-xs font-semibold text-brand hover:underline">View changelog <ExternalLink className="h-3 w-3" /></Link>
          </div>
        </Reveal>
      </section>

      <DeepDive kind="integration" name={i.name} topic={i.category} slug={i.slug}
        next={[
          ...(guide ? [{ label: `${i.name} setup guide`, to: `/docs/${guide.slug}`, desc: 'Step-by-step installation and configuration.', icon: 'book' as const }] : []),
          { label: 'API reference', to: '/docs/ingest-event-batch', desc: 'Send events directly over HTTPS.', icon: 'code' },
        ]} />

      {data.related.length > 0 && (
        <section className="container-x mt-20">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1"><h2 className="text-2xl font-bold text-fg"><TC>More {i.category} integrations</TC></h2><Link to={`/sdks?category=${CATEGORIES.find((c) => c.name === i.category)?.id ?? ''}`} className="text-sm font-semibold text-brand hover:underline">All {i.category} integrations →</Link></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{data.related.map((r) => <IntegrationCard key={r.slug} i={r} />)}</div>
        </section>
      )}
      <CTASection title="Ship in minutes" />
    </>
  );
}
