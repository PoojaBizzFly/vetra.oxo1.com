import { PageHero } from '../components/sections/PageHero';
import { PipelineFlow } from '../components/sections/PipelineFlow';
import { CTASection } from '../components/sections/CTASection';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Icon, type IconName } from '../components/ui/Icon';
import { Counter } from '../components/ui/Counter';
import { usePageMeta } from '../hooks/usePageMeta';
import { DeepDive } from '../components/sections/DeepDive';
import { Accent, TC } from '../lib/titleCase';
import { TopicScene } from '../components/ui/TopicScene';

const LAYERS: { icon: IconName; title: string; tech: string; text: string }[] = [
  { icon: 'code', title: 'Collection SDKs', tech: 'TypeScript · Swift · Kotlin · Go', text: 'Auto-capture, batching, offline IndexedDB/SQLite queues and edge PII masking on every platform.' },
  { icon: 'globe', title: 'Edge Collection', tech: 'Rust collectors · 30+ PoPs', text: 'Stateless collectors check schemas, remove duplicates with idempotency keys and confirm receipt in about 4ms.' },
  { icon: 'network', title: 'Streaming Backbone', tech: 'Kafka · exactly-once', text: 'Partitioned by project and user for ordered processing with 7-day replay.' },
  { icon: 'brain', title: 'AI Engine', tech: 'Seasonal models · LLM layer', text: 'Session grouping, active/idle classification, anomaly detection, churn scoring and natural-language queries.' },
  { icon: 'database', title: 'Analytical Store', tech: 'Columnar · tiered storage', text: 'Funnels and cohorts in under a second across billions of rows, with hot/warm/cold tiers.' },
  { icon: 'workflow', title: 'Automation Runtime', tech: 'Durable workflows', text: 'Triggers, retries, dead-letter queues and full run history for every automation.' },
];

export default function ArchitecturePage() {
  usePageMeta('Platform Architecture', 'How Vozango collects billions of events a day: edge SDKs, gateways in 42 locations, stream processing, a columnar event store, AI models and warehouse sync, explained.', { keywords: ['analytics architecture', 'event pipeline', 'stream processing', 'data warehouse sync'] });
  return (
    <>
      <PageHero crumbs={[{ label: 'Architecture' }]} eyebrow="Platform Architecture" title={<>Built for <span className="text-gradient">billions of events</span></>}
        subtitle="A globally distributed, privacy-first pipeline built for low latency, high durability and real-time insights." />
      <section className="container-x">
        <Reveal className="glass p-4 sm:p-8"><PipelineFlow /></Reveal>
      </section>

      <section className="container-x mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[[4.1, 1, 'ms', 'Median (p50) collection'], [18, 0, 'ms', 'p99 collection'], [30, 0, '+', 'Edge locations'], [99.99, 2, '%', 'Uptime']].map(([v, d, s, l]) => (
          <div key={l as string} className="flat text-center">
            <Counter value={v as number} decimals={d as number} suffix={s as string} className="text-gradient font-mono text-3xl font-bold" />
            <p className="mt-1 text-sm text-muted">{l as string}</p>
          </div>
        ))}
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Layers" title="Six layers. One pipeline." />
        <Stagger className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {LAYERS.map((l, i) => (
            <StaggerItem key={l.title} className="flat relative">
              <span className="absolute right-5 top-5 font-mono text-4xl font-bold text-fg/5">0{i + 1}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand dark:text-blue-300"><Icon name={l.icon} className="h-5 w-5" /></span>
              <h3 className="mt-4 font-semibold text-fg"><TC>{l.title}</TC></h3>
              <p className="font-mono text-xs text-pulse">{l.tech}</p>
              <p className="mt-2 text-sm text-muted">{l.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24 grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <TopicScene kind="servers" className="h-64 sm:h-80 max-h-[340px] w-full rounded-2xl border border-line" />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-3xl font-bold tracking-tight text-fg"><Accent>Resilient by default</Accent></h2>
          <ul className="mt-6 space-y-4">
            {[
              ['Multi-AZ, multi-region', 'Every region runs across three availability zones with automated failover.'],
              ['Saved before confirmed', 'Events are copied to three brokers (message servers) before 202 Accepted is returned.'],
              ['Regional isolation', 'EU, US and India data never leaves its region, including backups.'],
              ['Failure-tested weekly', 'We create failures in production on purpose to check that recovery works.'],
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
