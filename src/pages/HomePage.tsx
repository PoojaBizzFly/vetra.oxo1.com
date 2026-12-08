import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, type Variants } from 'framer-motion';
import { Activity, ArrowRight, BrainCircuit, CheckCircle2, EyeOff, MessageCircleQuestion, MousePointerClick, PlayCircle, ShieldCheck, Sparkles, Timer, Zap, Quote } from 'lucide-react';
import { Button, ButtonLink } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Counter } from '../components/ui/Counter';
import { CodeBlock } from '../components/ui/CodeBlock';
import { LoopVideo, SmartImage } from '../components/ui/Media';
import { Icon } from '../components/ui/Icon';
import { PipelineFlow } from '../components/sections/PipelineFlow';
import { CaseStudyCard, FeatureCard } from '../components/sections/Cards';
import { CTASection } from '../components/sections/CTASection';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { featuresData, FEATURE_CATEGORIES, CATEGORY_META } from '../data/featuresData';
import { solutionsData } from '../data/solutionsData';
import { integrationsData } from '../data/integrationsData';
import { caseStudiesData } from '../data/caseStudiesData';
import { IMAGES } from '../data/media';
import { Carousel } from '../components/ui/Carousel';
import { FlipCard, MetricCube, Tilt3D } from '../components/ui/Motion3D';
import { Globe3D, MotionPlayer, Orbit3D } from '../components/ui/Scenes3D';
import { VideoFrame } from '../components/ui/Media';
import { softwareLd, useJsonLd } from '../lib/seo';
import type { IconName } from '../components/ui/Icon';
import { PAGE_COUNTS } from '../data/pagesRegistry';
import { cn } from '../lib/utils';
import { isFirstPage } from '../lib/hydration';
import { PageContent } from '../components/sections/PageContent';
import { HomeComparison, HomeIndia, HomeProblems, HomeRoles, HomeSteps, HomeTimeline } from '../components/sections/HomeContent';
import { PAGE_COPY } from '../data/pageContent';

const heroContainer: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } };
const heroItem: Variants = { hidden: { opacity: 0, y: 24, filter: 'blur(6px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } };

// Chart-heavy sections load on demand, so the charts library is not downloaded before the page is usable.
const AnalyticsShowcase = lazy(() => import('../components/sections/AnalyticsShowcase').then((m) => ({ default: m.AnalyticsShowcase })));
const LiveSimulator = lazy(() => import('../components/sections/LiveSimulator').then((m) => ({ default: m.LiveSimulator })));
const SectionLoader = ({ h }: { h: string }) => <div className={cn('glass flex items-center justify-center text-xs text-subtle', h)} role="status">Loading interactive preview…</div>;

const LOGOS = ['Northwind', 'Lumen', 'Kestrel', 'Carebridge', 'Quanta', 'Meridian', 'Atlas', 'Orbit', 'Helix', 'Pulse', 'Granite', 'Voyage'];

const SPARK = Array.from({ length: 20 }, (_, i) => ({ v: 30 + Math.sin(i / 2) * 10 + i * 2.2 + (i % 3) * 3 }));

/** Lightweight SVG sparkline (no chart library needed above the fold). */
function Sparkline({ values }: { values: number[] }) {
  const min = Math.min(...values), max = Math.max(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * 100, 38 - ((v - min) / (max - min || 1)) * 32] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="hero-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93C5FD" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line} L100,40 L0,40 Z`} fill="url(#hero-g)" />
      <path d={line} fill="none" stroke="#93C5FD" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function HeroVisual() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-brand/30 via-cobalt/10 to-pulse/30 blur-2xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0A0F1F] shadow-2xl">
        <div className="relative h-[300px] sm:h-[350px]">
          <LoopVideo index={0} />
          {/* Mini dashboard overlay */}
          <div className="absolute inset-x-4 bottom-4 top-4 flex flex-col gap-3 sm:inset-x-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span className="pulse-dot h-2 w-2 rounded-full bg-blue-400 text-blue-400" /> Live · HR Portal
              </div>
              <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-300">app.vetra.oxo1.com</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[['Active now', 2481, ''], ['Events / s', 4128, ''], ['Active time', 74, '%']].map(([l, v, s]) => (
                <div key={l as string} className="rounded-xl border border-white/10 bg-white/5 p-2.5 backdrop-blur">
                  <p className="text-[10px] text-slate-400">{l}</p>
                  <Counter value={v as number} suffix={s as string} className="font-mono text-base font-semibold text-white sm:text-lg" />
                </div>
              ))}
            </div>
            <div className="flex-1 rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur">
              <p className="text-[10px] text-slate-400">Sessions · last 20 min</p>
              <div className="h-[calc(100%-16px)] min-h-20">
                <Sparkline values={SPARK.map((p) => p.v)} />
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/40 p-2.5 font-mono text-[11px] text-slate-300 backdrop-blur">
              <span className="text-blue-300">tracker</span>.<span className="text-sky-300">track</span>({'{'} action: <span className="text-blue-300">'SAVE_EMPLOYEE'</span> {'}'})
              <span className="ml-2 text-blue-400">→ 202 · 4.1ms</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating metric badges */}
      <motion.div className="glass absolute -left-6 top-[48%] z-10 hidden items-center !bg-card/95 shadow-xl shadow-black/30 gap-2.5 px-3 py-2.5 sm:flex" animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-growth/15 text-growth"><Activity className="h-4 w-4" /></span>
        <div><p className="text-[10px] text-subtle">Conversion</p><p className="text-sm font-bold text-fg">+37.2%</p></div>
      </motion.div>
      <motion.div className="glass absolute -right-4 top-1/3 z-10 hidden items-center !bg-card/95 shadow-xl shadow-black/30 gap-2.5 px-3 py-2.5 sm:flex" animate={{ y: [0, 12, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500"><BrainCircuit className="h-4 w-4" /></span>
        <div><p className="text-[10px] text-subtle">AI anomaly</p><p className="text-sm font-bold text-fg">Checkout spike</p></div>
      </motion.div>
      <motion.div className="glass absolute -bottom-5 left-10 z-10 hidden items-center !bg-card/95 shadow-xl shadow-black/30 gap-2.5 px-3 py-2.5 sm:flex" animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pulse/15 text-pulse"><Timer className="h-4 w-4" /></span>
        <div><p className="text-[10px] text-subtle">Idle detected</p><p className="text-sm font-bold text-fg">HR Ops · 41%</p></div>
      </motion.div>
    </div>
  );
}

const LIVE_VIEWS: { title: string; kicker: string; text: string; metric: string; url: string; to: string; icon: IconName }[] = [
  { title: 'Real-time event stream', kicker: 'Live ingest', text: 'Watch every click, page view and API call land in milliseconds, validated and enriched at the edge.', metric: 'p50 4.1ms · 12,480 ev/s', url: 'app.vetra.oxo1.com/live/events', to: '/how-it-works', icon: 'activity' },
  { title: 'User journeys & funnels', kicker: 'Analyze', text: 'See the exact paths users take to convert, and the step where they leave, across web and mobile.', metric: 'Checkout funnel +18%', url: 'app.vetra.oxo1.com/funnels/checkout', to: '/features/funnel-analytics', icon: 'filter' },
  { title: 'AI anomaly detection', kicker: 'AI intelligence', text: 'Models learn your baselines and flag spikes, drops and regressions with a ranked root cause.', metric: 'Detected in 42s', url: 'app.vetra.oxo1.com/alerts/anomalies', to: '/features/ai-anomaly-detection', icon: 'brain' },
  { title: 'Global traffic & residency', kicker: 'Platform', text: 'A live map of traffic by region, pinned to US, EU or India storage for data-residency compliance.', metric: '42 PoPs · 3 regions', url: 'app.vetra.oxo1.com/infra/regions', to: '/features/data-residency-controls', icon: 'globe' },
  { title: 'Active vs. idle time', kicker: 'Engagement', text: 'Separate genuine engagement from open tabs to measure real productivity and learning time.', metric: '74% active · 26% idle', url: 'app.vetra.oxo1.com/engagement/active', to: '/features/active-vs-idle-time-tracker', icon: 'timer' },
];

const CODE_TABS = [
  { label: 'React', language: 'tsx', code: `import { VetraProvider, useTrack } from '@vetra/react';

<VetraProvider apiKey="vt_live_xxxx" autoTrack maskPII>
  <App />
</VetraProvider>

const track = useTrack();
track({ action: 'SAVE_EMPLOYEE', properties: { dept: 'finance' } });` },
  { label: 'Node.js', language: 'ts', code: `import { VetraClient } from '@vetra/node';

const vetra = new VetraClient({ apiKey: process.env.VETRA_KEY });

vetra.track({ userId: user.id, action: 'APPROVE_PAYROLL', properties: { runId } });
await vetra.flush(); // → 202 Accepted (4.1ms)` },
  { label: 'Python', language: 'python', code: `from vetra import Vetra

vetra = Vetra(api_key=os.environ["VETRA_KEY"])
vetra.track(user_id=user.id, action="EXPORT_REPORT", properties={"format": "csv"})` },
  { label: 'cURL', language: 'bash', code: `curl -X POST https://api.vetra.oxo1.com/api/v1/events/batch \\
  -H "Authorization: Bearer $VETRA_KEY" \\
  -d '{"events":[{"action":"SAVE_EMPLOYEE","userId":"u_8f2a"}]}'

# HTTP/2 202  {"accepted":1,"latencyMs":4.1}` },
];

export default function HomePage() {
  useJsonLd('software', softwareLd());
  usePageMeta('', 'Vetra captures every user action automatically, analyses behaviour with AI and triggers workflows in real time. 70+ SDKs, sub-5ms ingest, SOC 2 Type II. Start free.', { keywords: ['ai analytics platform', 'user behaviour analytics'] });
  const { openAuth } = useModals();
  const first = isFirstPage();
  const [cat, setCat] = useState(FEATURE_CATEGORIES[0]);
  const industries = solutionsData.filter((s) => s.kind === 'industry').slice(0, 12);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pb-20 pt-10 sm:pt-16">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-brand/30 blur-[120px]" aria-hidden="true" />
        <div className="pointer-events-none absolute right-0 top-40 h-80 w-80 rounded-full bg-pulse/20 blur-[120px]" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <motion.div variants={heroContainer} initial={first ? false : 'hidden'} animate="show">
            <motion.div variants={heroItem}>
              <Link to="/docs/release-v3-4-0" className="eyebrow group hover:border-brand/50">
                <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">NEW</span>
                Natural-language analytics is GA
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
            <motion.h1 variants={heroItem} className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight text-fg sm:text-6xl lg:text-[4.2rem]">
              Understand every user action. <span className="text-gradient">Automate what comes next.</span>
            </motion.h1>
            <motion.p variants={heroItem} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              vetra.oxo1.com captures user activity automatically, explains behaviour with AI, and triggers intelligent workflows in real time — with privacy built in from the first byte.
            </motion.p>
            <motion.div variants={heroItem} className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" onClick={() => openAuth('signup')}>Start free trial <ArrowRight className="h-4 w-4" /></Button>
              <ButtonLink to="/demo" size="lg" variant="secondary"><PlayCircle className="h-4 w-4" /> Explore live demo</ButtonLink>
              <ButtonLink to="/ama" size="lg" variant="secondary" className="border-amber-400/60 text-amber-600 hover:border-amber-400 dark:text-amber-300"><MessageCircleQuestion className="h-4 w-4" /> Ask Me Anything</ButtonLink>
            </motion.div>
            <motion.ul variants={heroItem} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {['10M events free', 'No credit card', 'SOC 2 Type II', '5-minute setup'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-growth" />{t}</li>
              ))}
            </motion.ul>
          </motion.div>
          <motion.div initial={first ? false : { opacity: 0, y: 40, rotateX: 8 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }} style={{ perspective: 1200 }} className="relative">
            <Orbit3D size={460} className="absolute left-1/2 top-1/2 -z-0 hidden -translate-x-1/2 -translate-y-1/2 opacity-70 lg:block" />
            <div className="relative mx-auto w-full max-w-xl"><Tilt3D max={5} lift={false}><HeroVisual /></Tilt3D></div>
          </motion.div>
        </div>
      </section>

      {/* LOGO CLOUD */}
      <section className="border-y border-line bg-card/30 py-8">
        <p className="text-center text-xs font-medium uppercase tracking-widest text-subtle">Trusted by 2,400+ product, data and security teams</p>
        <div className="relative mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <motion.div className="flex w-max gap-14" animate={{ x: ['0%', '-50%'] }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}>
            {[...LOGOS, ...LOGOS].map((l, i) => (
              <span key={i} className="flex items-center gap-2 text-lg font-bold text-subtle/80">
                <span className="h-5 w-5 rounded-md bg-gradient-to-br from-subtle/60 to-subtle/20" />{l}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ASK ME ANYTHING */}
      <section className="container-x mt-16" aria-labelledby="home-ama">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b132b] via-[#0e1d4a] to-[#1d4ed8] px-6 py-10 text-white sm:px-10 lg:px-14">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-amber-200"><MessageCircleQuestion className="h-3.5 w-3.5" /> Ask Me Anything (AMA)</p>
              <h2 id="home-ama" className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">Got a question? Ask our team anything.</h2>
              <p className="mt-3 max-w-xl leading-7 text-blue-100/90">Product, pricing, security, roadmap or careers: our founders and engineers answer in public. Ask with your name or completely anonymously.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              <Link to="/ama#ask" className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/30 transition hover:-translate-y-0.5 hover:bg-amber-300"><MessageCircleQuestion className="h-4 w-4" /> Ask a question</Link>
              <Link to="/ama#answers" className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/30 px-6 text-sm font-semibold text-white transition hover:bg-white/10">Read answers <ArrowRight className="h-4 w-4" /></Link>
              <p className="flex items-center justify-center gap-1.5 text-xs text-blue-100/80 lg:justify-end"><EyeOff className="h-3.5 w-3.5" /> Anonymous questions welcome</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS + 3D METRIC CUBE */}
      <section className="container-x mt-20 grid items-center gap-10 lg:grid-cols-[1fr_auto]">
        <Stagger className="grid grid-cols-2 gap-4">
          {[
            { v: 4.1, d: 1, s: 'ms', l: 'p50 ingest latency' },
            { v: 4, d: 0, s: 'B+', l: 'Events processed daily' },
            { v: 99.99, d: 2, s: '%', l: 'Uptime SLA' },
            { v: PAGE_COUNTS.integrations, d: 0, s: '+', l: 'SDKs & integrations' },
          ].map((k) => (
            <StaggerItem key={k.l} className="h-full">
              <div>
                <div className="flat h-full text-center">
                  <Counter value={k.v} decimals={k.d} suffix={k.s} className="text-gradient font-mono text-3xl font-bold sm:text-4xl" />
                  <p className="mt-2 text-sm text-muted">{k.l}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="relative mx-auto w-full max-w-[300px] lg:w-[320px]">
          <div className="pointer-events-none absolute inset-0 rounded-full bg-blue-600/20 blur-3xl" aria-hidden="true" />
          <MetricCube size={180} faces={[
            { value: '4.1ms', label: 'Ingest p50', icon: 'gauge' },
            { value: '4B+', label: 'Events / day', icon: 'activity' },
            { value: '99.99%', label: 'Uptime', icon: 'shieldCheck' },
            { value: '76', label: 'SDKs', icon: 'plug' },
            { value: '<60s', label: 'AI anomaly', icon: 'brain' },
            { value: '42', label: 'Edge PoPs', icon: 'globe' },
          ]} />
          <p className="relative mt-2 text-center text-xs text-subtle">Live platform metrics · hover to pause</p>
        </Reveal>
      </section>

      <HomeProblems />

      {/* PIPELINE */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow="Architecture" title={<>From one line of code to <span className="text-gradient">automated action</span></>}
          subtitle="Events flow from every SDK through our edge network, get enriched and scored by AI, and land in dashboards, alerts and workflows in under a second." />
        <Reveal className="glass mx-auto mt-12 max-w-6xl p-4 sm:p-8"><PipelineFlow /></Reveal>
        <div className="mt-6 text-center"><ButtonLink to="/architecture" variant="ghost">Explore the architecture <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      </section>

      <HomeSteps />

      {/* VIDEO-STYLE WALKTHROUGH */}
      <section className="container-x mt-28 grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
        <Reveal>
          <p className="eyebrow"><PlayCircle className="h-3.5 w-3.5" /> Watch it work</p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">From click to <span className="text-gradient">resolved incident</span> in 20 seconds</h2>
          <p className="mt-4 text-muted">A narrated, real-time walkthrough of the four stages every event goes through. Pause, scrub or jump to any chapter.</p>
          <ol className="mt-6 space-y-3">
            {[['Capture', 'Auto-capture records clicks, inputs and page views.'], ['Stream', 'The edge validates and enriches in ~4ms.'], ['Analyze', 'AI surfaces funnels, trends and anomalies.'], ['Act', 'Playbooks fire alerts and rollbacks automatically.']].map(([t, d], i) => (
              <li key={t} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-sky-500 font-mono text-xs font-bold text-white">{i + 1}</span><p className="text-sm text-muted"><b className="text-fg">{t}.</b> {d}</p></li>
            ))}
          </ol>
        </Reveal>
        <Reveal delay={0.1} className="mx-auto w-full max-w-2xl">
          <Tilt3D max={4} lift={false}><div className="shine-border rounded-2xl"><MotionPlayer /></div></Tilt3D>
        </Reveal>
      </section>

      {/* ANALYTICS SHOWCASE */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow="Interactive preview" title="Your behaviour analytics command centre"
          subtitle="Switch views, change the date range and filter by role. Everything below is interactive." />
        <Reveal className="mx-auto mt-12 max-w-6xl"><Suspense fallback={<SectionLoader h="h-[520px]" />}><AnalyticsShowcase /></Suspense></Reveal>
      </section>

      {/* LIVE VIEWS CAROUSEL */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow="Featured workflows" title={<>Live views your team <span className="text-gradient">actually uses</span></>}
          subtitle="Swipe through the analytics workflows teams open every morning, streaming in real time." />
        <Carousel label="Featured analytics workflows and live views" autoPlay className="mt-12" itemClassName="basis-[85%] sm:basis-[55%] lg:basis-[36%] xl:basis-[28%]">
          {LIVE_VIEWS.map((v, i) => (
            <div key={v.title} className="h-full">
              <Link to={v.to} className="group flex h-full flex-col">
                <VideoFrame index={i} title={v.url}>
                  <span className="rounded-lg border border-white/10 bg-black/55 px-3 py-1.5 font-mono text-xs text-blue-300 backdrop-blur">{v.metric}</span>
                </VideoFrame>
                <div className="flex flex-1 flex-col pt-5">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-pulse"><Icon name={v.icon} className="h-4 w-4" />{v.kicker}</p>
                  <h3 className="mt-2 text-lg font-semibold text-fg">{v.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{v.text}</p>
                  <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400">Open view <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            </div>
          ))}
        </Carousel>
      </section>

      {/* 3D GLOBE */}
      <section className="relative mt-28 overflow-hidden border-y border-line bg-[#050a18] py-20 text-white">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow border-white/15 bg-white/5 text-sky-200"><Activity className="h-3.5 w-3.5" /> Global edge network</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">42 points of presence. <span className="bg-gradient-to-r from-sky-300 to-blue-300 bg-clip-text text-transparent">One live picture.</span></h2>
            <p className="mt-4 max-w-xl text-slate-300">Events are accepted at the edge closest to your users, then routed to US, EU or India storage to meet residency rules. Drag the globe to explore.</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[[42, '', 'Edge PoPs'], [4.1, 'ms', 'Ingest p50'], [3, '', 'Residency regions']].map(([v, s, l]) => (
                <div key={l as string} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <Counter value={v as number} decimals={v === 4.1 ? 1 : 0} suffix={s as string} className="font-mono text-2xl font-bold text-white sm:text-3xl" />
                  <p className="mt-1 text-xs text-slate-400">{l}</p>
                </div>
              ))}
            </div>
            <div className="mt-6"><ButtonLink to="/features/data-residency-controls" variant="secondary">Data residency <ArrowRight className="h-4 w-4" /></ButtonLink></div>
          </Reveal>
          <Reveal delay={0.1} className="relative mx-auto w-full max-w-[440px]">
            <div className="pointer-events-none absolute inset-[12%] rounded-full bg-blue-600/30 blur-3xl" aria-hidden="true" />
            <Globe3D />
          </Reveal>
        </div>
      </section>

      {/* FEATURES */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow={`${featuresData.length} capabilities`} title="Everything you need to understand and act on behaviour" />
        <div className="scrollbar-thin mt-10 flex justify-start gap-2 overflow-x-auto pb-2 sm:justify-center" role="tablist" aria-label="Feature categories">
          {FEATURE_CATEGORIES.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
              className={cn('flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition',
                cat === c ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>
              <Icon name={CATEGORY_META[c].icon} className="h-4 w-4" />{c}
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted">{CATEGORY_META[cat].blurb}</p>
        <motion.div key={cat} initial={first ? false : 'hidden'} animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuresData.filter((f) => f.category === cat).map((f) => (
            <motion.div key={f.slug} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}><FeatureCard f={f} /></motion.div>
          ))}
        </motion.div>
        <div className="mt-8 text-center"><ButtonLink to="/features" variant="secondary">View all {featuresData.length} features <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      </section>

      <HomeRoles />

      {/* SIMULATOR */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow="Try it now" title={<>Send a test event. <span className="text-gradient">Watch it land.</span></>}
          subtitle="Click the button to fire tracker.track({ action: 'SAVE_EMPLOYEE' }) through a simulated pipeline." />
        <Reveal className="mt-12"><Suspense fallback={<SectionLoader h="h-[420px]" />}><LiveSimulator /></Suspense></Reveal>
      </section>

      {/* DEVELOPER */}
      <section className="container-x mt-28 grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <span className="eyebrow"><Zap className="h-3 w-3 text-pulse" /> Developer-first</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">Typed SDKs for every stack. Shipped in minutes.</h2>
          <p className="mt-4 text-muted">A 9KB tracker with auto-capture, offline buffering and PII masking. Server SDKs batch and retry automatically. Everything is typed and documented.</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              [MousePointerClick, 'Auto-capture clicks, routes & forms'],
              [ShieldCheck, 'PII masked before it leaves the client'],
              [Zap, '202 Accepted in 4.1ms (p50)'],
              [Sparkles, 'Schema registry with generated types'],
            ].map(([I, text]) => {
              const C = I as typeof Zap;
              return <li key={text as string} className="flex items-start gap-2.5 text-sm text-muted"><C className="mt-0.5 h-4 w-4 shrink-0 text-pulse" />{text as string}</li>;
            })}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/docs/quickstart-in-5-minutes">Read the quickstart</ButtonLink>
            <ButtonLink to="/integrations" variant="secondary">Browse SDKs</ButtonLink>
          </div>
        </Reveal>
        <Reveal delay={0.1}><CodeBlock tabs={CODE_TABS} /></Reveal>
      </section>

      <HomeComparison />

      {/* INDUSTRIES CAROUSEL */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow={`${solutionsData.length} solutions`} title="Built for your industry" subtitle="Pre-built dashboards, metrics and workflows for the way your sector works." />
        <Carousel label="Industry solutions and use cases" autoPlay interval={6000} className="mt-12" itemClassName="basis-[82%] sm:basis-[46%] lg:basis-[31%] xl:basis-[24%]">
          {industries.map((s) => (
            <div key={s.slug} className="h-full">
              <Link to={`/solutions/${s.slug}`} className="group flex h-full flex-col">
                <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#0b132b] to-[#1d4ed8] px-5 py-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white"><Icon name={s.icon} className="h-5 w-5" /></span>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-100">{s.group}</p>
                </div>
                <div className="flex flex-1 flex-col pt-5">
                  <h3 className="text-lg font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-blue-300">{s.name}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted">{s.summary}</p>
                  <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400">Explore <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            </div>
          ))}
        </Carousel>
        <div className="mt-6 text-center"><ButtonLink to="/solutions" variant="ghost">See all solutions <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      </section>

      {/* SPOTLIGHT */}
      <section className="container-x mt-28 grid items-center gap-10 lg:grid-cols-2">
        <Reveal className="relative order-2 lg:order-1">
          <SmartImage src={IMAGES.dataCenter} alt="Secure data centre with server racks where customer data is stored and encrypted" className="h-72 w-full rounded-2xl border border-line sm:h-80 lg:h-[380px]" sizes="(min-width: 1024px) 45vw, 100vw" />
          <div className="glass absolute -bottom-6 right-6 max-w-[240px] p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-fg"><ShieldCheck className="h-4 w-4 text-growth" /> Compliance ready</p>
            <p className="mt-1 text-xs text-muted">SOC 2 Type II · ISO 27001 · GDPR · HIPAA · data residency in EU, US & India.</p>
          </div>
        </Reveal>
        <Reveal className="order-1 lg:order-2">
          <span className="eyebrow"><ShieldCheck className="h-3 w-3 text-growth" /> Privacy by design</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">Enterprise security without the enterprise friction</h2>
          <p className="mt-4 text-muted">Granular RBAC, immutable audit logs, customer-managed keys and edge masking mean your security team can say yes on day one.</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {['rbac-permissions', 'pii-masking-and-redaction', 'audit-logs', 'data-residency-controls'].map((slug) => {
              const f = featuresData.find((x) => x.slug === slug)!;
              return (
                <FlipCard key={slug} className="min-h-[132px]"
                  front={
                    <div className="glass flex h-full cursor-pointer flex-col justify-between p-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-growth/10 text-growth"><Icon name={f.icon} className="h-5 w-5" /></span>
                      <span>
                        <span className="block text-sm font-semibold text-fg">{f.name}</span>
                        <span className="mt-0.5 block font-mono text-[11px] text-subtle">{f.stat} · flip for details</span>
                      </span>
                    </div>
                  }
                  back={
                    <div className="flex h-full flex-col justify-between rounded-2xl border border-blue-500/40 bg-gradient-to-br from-blue-600 to-blue-700 p-4 text-white">
                      <p className="line-clamp-3 text-xs leading-relaxed text-blue-50">{f.summary}</p>
                      <Link to={`/features/${slug}`} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-white underline-offset-2 hover:underline">Learn more <ArrowRight className="h-3.5 w-3.5" /></Link>
                    </div>
                  } />
              );
            })}
          </div>
          <ButtonLink to="/security" variant="secondary" className="mt-6">Visit the Trust Center</ButtonLink>
        </Reveal>
      </section>

      <HomeIndia />

      {/* CASE STUDIES */}
      <section className="container-x mt-32">
        <SectionHeading eyebrow="Customer stories" title="Teams ship better products with Vetra" />
        <Carousel label="Customer stories" autoPlay interval={6500} className="mt-12" itemClassName="basis-[86%] sm:basis-[48%] lg:basis-[32%]">
          {caseStudiesData.slice(0, 9).map((c) => <CaseStudyCard key={c.slug} c={c} />)}
        </Carousel>
        <Reveal className="flat relative mt-8">
          <Quote className="absolute right-6 top-6 h-16 w-16 text-brand/15" />
          <p className="max-w-3xl text-xl font-medium leading-relaxed text-fg sm:text-2xl">“{caseStudiesData[4].quote} Vetra became the operating system for our growth team.”</p>
          <p className="mt-5 text-sm text-muted"><span className="font-semibold text-fg">{caseStudiesData[4].person}</span> · {caseStudiesData[4].role}, {caseStudiesData[4].company}</p>
        </Reveal>
      </section>

      {/* INTEGRATIONS MARQUEE */}
      <section className="mt-28">
        <SectionHeading eyebrow="Integrations" title={`${integrationsData.length}+ SDKs and integrations`} subtitle="Plug into your stack: frameworks, warehouses, clouds, identity providers and collaboration tools." />
        <div className="mt-12 space-y-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          {[0, 1].map((row) => {
            const list = integrationsData.filter((_, i) => i % 2 === row);
            return (
              <div key={row} className="overflow-hidden">
                <motion.div className="flex w-max gap-3" animate={{ x: row === 0 ? ['0%', '-50%'] : ['-50%', '0%'] }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
                  {[...list, ...list].map((i, k) => (
                    <Link key={`${i.slug}-${k}`} to={`/integrations/${i.slug}`} className="glass flex items-center gap-2.5 px-4 py-2.5 transition hover:border-brand/50">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg text-white" style={{ background: i.color }}><Icon name={i.icon} className="h-4 w-4" /></span>
                      <span className="whitespace-nowrap text-sm font-medium text-fg">{i.name}</span>
                    </Link>
                  ))}
                </motion.div>
              </div>
            );
          })}
        </div>
        <div className="mt-8 text-center"><ButtonLink to="/integrations" variant="secondary">Browse all integrations</ButtonLink></div>
      </section>

      <HomeTimeline />

      <PageContent copy={PAGE_COPY.home} showFaq={false} />

      <CTASection />
    </>
  );
}
