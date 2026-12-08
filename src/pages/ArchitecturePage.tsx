import { PageHero } from '../components/sections/PageHero';
import { PipelineFlow } from '../components/sections/PipelineFlow';
import { CTASection } from '../components/sections/CTASection';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Icon, type IconName } from '../components/ui/Icon';
import { SmartImage } from '../components/ui/Media';
import { Counter } from '../components/ui/Counter';
import { usePageMeta } from '../hooks/usePageMeta';
import { IMAGES } from '../data/media';
import { DeepDive } from '../components/sections/DeepDive';

const LAYERS: { icon: IconName; title: string; tech: string; text: string }[] = [
  { icon: 'code', title: 'Collection SDKs', tech: 'TypeScript · Swift · Kotlin · Go', text: 'Auto-capture, batching, offline IndexedDB/SQLite queues and edge PII masking on every platform.' },
  { icon: 'globe', title: 'Edge Ingest', tech: 'Rust collectors · 30+ PoPs', text: 'Stateless collectors validate schemas, dedupe with idempotency keys and acknowledge in ~4ms.' },
  { icon: 'network', title: 'Streaming Backbone', tech: 'Kafka · exactly-once', text: 'Partitioned by project and user for ordered processing with 7-day replay.' },
  { icon: 'brain', title: 'AI Engine', tech: 'Seasonal models · LLM layer', text: 'Sessionisation, active/idle classification, anomaly detection, churn scoring and NL queries.' },
  { icon: 'database', title: 'Analytical Store', tech: 'Columnar · tiered storage', text: 'Sub-second funnels and cohorts across billions of rows with hot/warm/cold tiers.' },
  { icon: 'workflow', title: 'Automation Runtime', tech: 'Durable workflows', text: 'Triggers, retries, dead-letter queues and full run history for every automation.' },
];

export default function ArchitecturePage() {
  usePageMeta('Platform Architecture', 'How Vetra ingests billions of events a day: edge SDKs, 42-PoP ingest gateways, stream processing, a columnar event store, AI models and warehouse sync, explained.', { keywords: ['analytics architecture', 'event pipeline', 'stream processing', 'data warehouse sync'] });
  return (
    <>
      <PageHero crumbs={[{ label: 'Architecture' }]} eyebrow="Platform architecture" title={<>Built for <span className="text-gradient">billions of events</span> a day</>}
        subtitle="A globally distributed, privacy-first pipeline engineered for low latency, high durability and real-time intelligence." />
      <section className="container-x">
        <Reveal className="glass p-4 sm:p-8"><PipelineFlow /></Reveal>
      </section>

      <section className="container-x mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[[4.1, 1, 'ms', 'p50 ingest'], [18, 0, 'ms', 'p99 ingest'], [30, 0, '+', 'Edge PoPs'], [99.99, 2, '%', 'Uptime']].map(([v, d, s, l]) => (
          <div key={l as string} className="flat text-center">
            <Counter value={v as number} decimals={d as number} suffix={s as string} className="text-gradient font-mono text-3xl font-bold" />
            <p className="mt-1 text-sm text-muted">{l as string}</p>
          </div>
        ))}
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Layers" title="Six layers, one pipeline" />
        <Stagger className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {LAYERS.map((l, i) => (
            <StaggerItem key={l.title} className="flat relative">
              <span className="absolute right-5 top-5 font-mono text-4xl font-bold text-fg/5">0{i + 1}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand dark:text-blue-300"><Icon name={l.icon} className="h-5 w-5" /></span>
              <h3 className="mt-4 font-semibold text-fg">{l.title}</h3>
              <p className="font-mono text-xs text-pulse">{l.tech}</p>
              <p className="mt-2 text-sm text-muted">{l.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24 grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <SmartImage src={IMAGES.networkCables} alt="Data centre network switches and cabling" className="h-64 sm:h-80 max-h-[340px] w-full rounded-2xl border border-line" />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-3xl font-bold tracking-tight text-fg">Resilient by default</h2>
          <ul className="mt-6 space-y-4">
            {[
              ['Multi-AZ, multi-region', 'Every region runs across three availability zones with automated failover.'],
              ['Durable before acknowledged', 'Events are replicated to three brokers before 202 Accepted is returned.'],
              ['Regional isolation', 'EU, US and India data never leaves its region — including backups.'],
              ['Chaos-tested weekly', 'We inject failures in production to validate recovery paths.'],
            ].map(([t, d]) => (
              <li key={t} className="border-l-2 border-brand/50 pl-4">
                <p className="font-semibold text-fg">{t}</p>
                <p className="text-sm text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
      <DeepDive kind="platform" name="the architecture" topic="data" slug="architecture" sections={['guide', 'workflows', 'benchmarks', 'comparison', 'faq', 'next']} />
      <CTASection />
    </>
  );
}
