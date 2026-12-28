import { useState } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { LiveSimulator } from '../components/sections/LiveSimulator';
import { CTASection } from '../components/sections/CTASection';
import { SectionHeading } from '../components/ui/SectionHeading';
import { CodeBlock } from '../components/ui/CodeBlock';
import { Reveal } from '../components/ui/Reveal';
import { Icon, type IconName } from '../components/ui/Icon';
import { ButtonLink } from '../components/ui/Button';
import { usePageMeta } from '../hooks/usePageMeta';
import { cn } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { MotionPlayer } from '../components/ui/Scenes3D';
import { Tilt3D } from '../components/ui/Motion3D';
import { TC } from '../lib/titleCase';

const STEPS: { icon: IconName; title: string; text: string; points: string[]; code: string; lang: string; link: string }[] = [
  {
    icon: 'code', title: 'Install & capture', link: '/docs/quickstart-in-5-minutes', lang: 'ts',
    text: 'Add the SDK once. Auto-tracking captures clicks, routes, forms and errors immediately, and you can add explicit events for business-critical actions.',
    points: ['9KB gzipped, async boot', 'Offline buffer with ordered replay', 'PII masked at the edge'],
    code: `import { Vozango } from '@vozango/analytics-sdk';

export const tracker = Vozango.init({ apiKey: 'vt_live_xxxx', autoTrack: true });

tracker.track({ action: 'SAVE_EMPLOYEE', properties: { dept: 'finance' } });`,
  },
  {
    icon: 'zap', title: 'Collect at the edge', link: '/docs/ingest-event-batch', lang: 'bash',
    text: 'Batches reach the nearest of 30+ edge locations, are checked against your schema and confirmed with 202 Accepted in about 4ms.',
    points: ['Idempotency keys & duplicate removal', 'Schema validation', 'Regional data residency'],
    code: `POST /api/v1/events/batch HTTP/2
Authorization: Bearer vt_live_xxxx
Content-Type: application/json

HTTP/2 202 Accepted
{ "accepted": 50, "rejected": 0, "latencyMs": 4.1 }`,
  },
  {
    icon: 'brain', title: 'Add context & understand with AI', link: '/features/ai-anomaly-detection', lang: 'json',
    text: 'Events get identity, device and location details, are grouped into sessions, classified as active or idle, and scored by anomaly and churn models.',
    points: ['Identity resolution', 'Active vs. idle classification', 'Anomaly & churn scoring'],
    code: `{
  "action": "SAVE_EMPLOYEE",
  "user": { "id": "u_8f2a", "role": "admin", "account": "acme" },
  "session": { "id": "s_91c", "activeMs": 184000, "idleMs": 22000 },
  "ai": { "anomalyScore": 0.03, "intent": "update_record" }
}`,
  },
  {
    icon: 'workflow', title: 'Visualise & automate', link: '/features/workflow-automation-builder', lang: 'yaml',
    text: 'Insights land on dashboards in under a second and can trigger alerts, webhooks, CRM syncs or multi-step workflows automatically.',
    points: ['Real-time dashboards', 'Slack, Jira, PagerDuty alerts', 'No-code workflow builder'],
    code: `workflow: idle-spike-response
trigger:
  metric: active_time.idle_ratio
  team: "HR Ops"
  above: 0.4
actions:
  - slack: "#hr-ops"
  - jira: { project: OPS, type: Task }`,
  },
];

export default function HowItWorksPage() {
  usePageMeta('How Vozango Works', 'From one line of code to automated workflows in four steps: capture, add context, analyse and act. Send a test event in the live simulator and watch it land in 4ms.', { keywords: ['how event tracking works', 'analytics pipeline', 'live event simulator'] });
  const [active, setActive] = useState(0);
  const s = STEPS[active];
  return (
    <>
      <PageHero crumbs={[{ label: 'How It Works' }]} eyebrow="4 Steps · Under 5 Minutes" title={<>How <span className="text-gradient">Vozango</span> works</>}
        subtitle="Capture, collect, understand and automate: a single pipeline from the first click to the workflow that acts on it." />

      <section className="container-x">
        <Reveal className="mx-auto max-w-5xl">
          <Tilt3D max={4} lift={false}><div className="shine-border rounded-2xl"><MotionPlayer title="How Vozango works · 20s" /></div></Tilt3D>
        </Reveal>
      </section>

      <section className="container-x mt-20">
        <Reveal><LiveSimulator /></Reveal>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Step By Step" title="The four stages of the pipeline" />
        <div className="mt-12 grid gap-8 lg:grid-cols-[340px_1fr]">
          <ol className="space-y-2" role="tablist" aria-label="Pipeline steps">
            {STEPS.map((st, i) => (
              <li key={st.title}>
                <button role="tab" aria-selected={active === i} onClick={() => setActive(i)}
                  className={cn('relative flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition',
                    active === i ? 'border-brand/50 bg-brand/10' : 'border-line hover:border-brand/30')}>
                  <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold',
                    active === i ? 'bg-gradient-to-br from-brand to-pulse text-white' : 'bg-card-2 text-muted')}>{i + 1}</span>
                  <span>
                    <span className="block font-semibold text-fg">{st.title}</span>
                    <span className="mt-0.5 block text-xs text-muted">{st.points.join(' · ')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="flat">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pulse/15 text-pulse"><Icon name={s.icon} className="h-6 w-6" /></span>
              <h3 className="mt-4 text-2xl font-bold text-fg"><TC>{s.title}</TC></h3>
              <p className="mt-2 text-muted">{s.text}</p>
              <CodeBlock className="mt-6" tabs={[{ label: s.lang, language: s.lang, code: s.code }]} title={`step-${active + 1}.${s.lang}`} />
              <ButtonLink to={s.link} variant="ghost" className="mt-4 px-0">Learn more <ArrowRight className="h-4 w-4" /></ButtonLink>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
      <DeepDive kind="platform" name="the pipeline" topic="developer" slug="how-it-works" sections={['guide', 'workflows', 'benchmarks', 'comparison', 'faq', 'next']} />
      <CTASection />
    </>
  );
}
