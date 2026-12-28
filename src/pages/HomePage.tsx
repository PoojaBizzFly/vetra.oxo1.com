import { Tr } from '../i18n';
import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { Activity, ArrowRight, BrainCircuit, CheckCircle2, MousePointerClick, PlayCircle, ShieldCheck, Sparkles, Timer, Zap } from 'lucide-react';
import { ButtonLink } from '../components/ui/Button';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Counter } from '../components/ui/Counter';
import { CodeBlock } from '../components/ui/CodeBlock';
import { LoopVideo } from '../components/ui/Media';
import { Icon } from '../components/ui/Icon';
import { PipelineFlow } from '../components/sections/PipelineFlow';
import { CTASection } from '../components/sections/CTASection';
import { usePageMeta } from '../hooks/usePageMeta';
import { featuresData, FEATURE_CATEGORIES, CATEGORY_META } from '../data/featuresData';
import { integrationsData } from '../data/integrationsData';
import { ProofCarousel } from '../components/sections/ProofCarousel';
import { LiveViewsCarousel } from '../components/sections/LiveViewsBento';
import { IntegrationPills } from '../components/sections/IntegrationPills';
import { FlipCard, MetricCube, Tilt3D } from '../components/ui/Motion3D';
import { MotionPlayer } from '../components/ui/Scenes3D';
import { EdgeResidencyRouting } from '../components/sections/EdgeResidencyRouting';
import { softwareLd, useJsonLd } from '../lib/seo';
import { PAGE_COUNTS } from '../data/pagesRegistry';
import { cn } from '../lib/utils';
import { isFirstPage } from '../lib/hydration';
import { finePointer, gsap, useGsap } from '../lib/motion';
import { PageContent } from '../components/sections/PageContent';
import { HomeComparison, HomeIndia, HomeProblems, HomeRoles, HomeSteps, HomeTimeline } from '../components/sections/HomeContent';
import { PAGE_COPY } from '../data/pageContent';
import { Accent, TC } from '../lib/titleCase';
import { TopicScene } from '../components/ui/TopicScene';
import { TRIAL_LABEL, PRICE_FROM } from '../data/plans.config';
import { AwardsSection } from '../components/sections/AwardsSection';


// Chart-heavy sections load on demand, so the charts library is not downloaded before the page is usable.
const AnalyticsShowcase = lazy(() => import('../components/sections/AnalyticsShowcase').then((m) => ({ default: m.AnalyticsShowcase })));
/** Own component so the auto-cycling action only re-renders this section, not the whole home page. */
function HomeSimulator() {
  const [action, setAction] = useState('SAVE_EMPLOYEE');
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Try It Now" title={<>Send a <span className="text-gradient">test event</span></>}
        subtitle={<>Watch <code className="rounded-md bg-card-2 px-1.5 py-0.5 font-mono text-[0.85em] text-fg">tracker.track({"{"} action: '{action}' {"}"})</code> flow through a simulated pipeline. Pick an action to send your own.</>} />
      <Reveal className="mt-12"><Suspense fallback={<SectionLoader h="h-[420px]" />}><LiveSimulator autoPlay onActionChange={setAction} /></Suspense></Reveal>
    </section>
  );
}

const LiveSimulator = lazy(() => import('../components/sections/LiveSimulator').then((m) => ({ default: m.LiveSimulator })));
const SectionLoader = ({ h }: { h: string }) => <div className={cn('glass flex items-center justify-center text-xs text-subtle', h)} role="status">Loading interactive preview…</div>;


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
          <stop offset="0%" stopColor="#a5b4fc" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#a5b4fc" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line} L100,40 L0,40 Z`} fill="url(#hero-g)" />
      <path d={line} fill="none" stroke="#a5b4fc" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function HeroVisual() {
  return (
    <div className="relative" data-tilt>
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-brand/30 via-cobalt/10 to-pulse/30 blur-2xl" aria-hidden="true" />
      <div className="ink relative overflow-hidden rounded-3xl border border-white/10 bg-[#0A0F1F] shadow-2xl">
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
      <div data-depth="1.6" className="glass absolute -left-6 top-[48%] z-10 hidden items-center !bg-card/95 shadow-xl shadow-black/30 gap-2.5 px-3 py-2.5 sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-growth/15 text-growth"><Activity className="h-4 w-4" /></span>
        <div><p className="text-[10px] text-subtle">Conversion</p><p className="text-sm font-bold text-fg">+37.2%</p></div>
      </div>
      <div data-depth="2.2" className="glass absolute -right-4 top-1/3 z-10 hidden items-center !bg-card/95 shadow-xl shadow-black/30 gap-2.5 px-3 py-2.5 sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-500"><BrainCircuit className="h-4 w-4" /></span>
        <div><p className="text-[10px] text-subtle">AI anomaly</p><p className="text-sm font-bold text-fg">Checkout spike</p></div>
      </div>
      <div data-depth="1.2" className="glass absolute -bottom-5 left-10 z-10 hidden items-center !bg-card/95 shadow-xl shadow-black/30 gap-2.5 px-3 py-2.5 sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pulse/15 text-pulse"><Timer className="h-4 w-4" /></span>
        <div><p className="text-[10px] text-subtle">Idle detected</p><p className="text-sm font-bold text-fg">HR Ops · 41%</p></div>
      </div>
    </div>
  );
}


/**
 * Hero motion (GSAP): a staggered entrance timeline (headline lines, copy, the CTAs, ticks,
 * then the dashboard rising in 3D) plus mouse-driven parallax: the dashboard tilts on rotateX/Y and
 * the floating metric badges drift at different depths. On the very first page view the entrance
 * waits for the preloader's iris to open; if there is no preloader the prerendered hero simply stays.
 */
function useHeroMotion(root: React.RefObject<HTMLElement | null>, first: boolean) {
  useGsap(root, (el) => {
    const done = { clearProps: 'transform,opacity,visibility' };
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    tl.fromTo('[data-hero="title"] > span', { y: 46, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.14, ...done })
      .fromTo('[data-hero="copy"]', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ...done }, '-=0.55')
      .fromTo('[data-hero="cta"] > *', { y: 18, scale: 0.94, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.55, stagger: 0.08, ...done }, '-=0.45')
      .fromTo('[data-hero="ticks"] > *', { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.06, ...done }, '-=0.35')
      .fromTo('[data-hero-visual]', { y: 60, rotationX: 14, autoAlpha: 0, transformPerspective: 1200 }, { y: 0, rotationX: 0, autoAlpha: 1, duration: 1.1, ...done }, 0.2);

    const preloading = first && !document.documentElement.hasAttribute('data-preloaded') && !!document.querySelector('.vp-root');
    let failsafe = 0;
    const play = () => { window.clearTimeout(failsafe); tl.play(); };
    if (!first) tl.play();
    else if (preloading) { window.addEventListener('vozango:preloader-exit', play, { once: true }); failsafe = window.setTimeout(play, 6000); }
    else tl.progress(1); // first paint already showed the hero: keep it exactly as rendered

    // Mouse parallax (fine pointers only).
    let off = () => {};
    const tilt = el.querySelector<HTMLElement>('[data-tilt]');
    if (tilt && finePointer()) {
      gsap.set(tilt, { transformPerspective: 1100 });
      const rx = gsap.quickTo(tilt, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(tilt, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]')).map((b) => ({ d: Number(b.dataset.depth), x: gsap.quickTo(b, 'x', { duration: 0.8, ease: 'power3.out' }), y: gsap.quickTo(b, 'y', { duration: 0.8, ease: 'power3.out' }) }));
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * 9); rx(-py * 7);
        layers.forEach((l) => { l.x(px * 14 * l.d); l.y(py * 12 * l.d); });
      };
      const leave = () => { rx(0); ry(0); layers.forEach((l) => { l.x(0); l.y(0); }); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      off = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
    }
    return () => { off(); window.clearTimeout(failsafe); window.removeEventListener('vozango:preloader-exit', play); };
  }, [first]);
}

const CODE_TABS = [
  { label: 'React', language: 'tsx', code: `import { VozangoProvider, useTrack } from '@vozango/react';

<VozangoProvider apiKey="vt_live_xxxx" autoTrack maskPII>
  <App />
</VozangoProvider>

const track = useTrack();
track({ action: 'SAVE_EMPLOYEE', properties: { dept: 'finance' } });` },
  { label: 'Node.js', language: 'ts', code: `import { VozangoClient } from '@vozango/node';

const vozango = new VozangoClient({ apiKey: process.env.VOZANGO_KEY });

vozango.track({ userId: user.id, action: 'APPROVE_PAYROLL', properties: { runId } });
await vozango.flush(); // → 202 Accepted (4.1ms)` },
  { label: 'Python', language: 'python', code: `from vozango import Vozango

vozango = Vozango(api_key=os.environ["VOZANGO_KEY"])
vozango.track(user_id=user.id, action="EXPORT_REPORT", properties={"format": "csv"})` },
  { label: 'cURL', language: 'bash', code: `curl -X POST https://api.vetra.oxo1.com/api/v1/events/batch \\
  -H "Authorization: Bearer $VOZANGO_KEY" \\
  -d '{"events":[{"action":"SAVE_EMPLOYEE","userId":"u_8f2a"}]}'

# HTTP/2 202  {"accepted":1,"latencyMs":4.1}` },
];

export default function HomePage() {
  useJsonLd('software', softwareLd());
  usePageMeta('', 'Vozango captures every user action automatically, analyses behaviour with AI and triggers workflows in real time. 70+ SDKs, under-5ms capture, SOC 2 Type II. Start free.', { keywords: ['ai analytics platform', 'user behaviour analytics'] });
  const first = isFirstPage();
  const hero = useRef<HTMLElement>(null);
  useHeroMotion(hero, first);
  const [cat, setCat] = useState(FEATURE_CATEGORIES[0]);

  return (
    <>
      {/* HERO */}
      <section ref={hero} className="relative overflow-hidden pb-20 pt-10 sm:pt-16">
        <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-brand/30 blur-[120px]" aria-hidden="true" />
        <div className="pointer-events-none absolute right-0 top-40 h-80 w-80 rounded-full bg-pulse/20 blur-[120px]" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <h1 data-hero="title" className="text-4xl font-bold leading-[1.05] tracking-tight text-fg sm:text-6xl lg:text-[4.2rem]">
              <span className="inline-block"><Tr>See Every Action.</Tr></span> <span className="text-gradient inline"><Tr>Automate What’s Next.</Tr></span>
            </h1>
            <p data-hero="copy" className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Vozango captures user activity automatically, explains behaviour with AI, and triggers intelligent workflows in real time, with privacy built in from the first byte.
            </p>
            <div data-hero="cta" className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/analytics" size="lg"><PlayCircle className="h-4 w-4" /> Explore live demo</ButtonLink>
              <ButtonLink to="/book-a-demo" size="lg" variant="secondary">Book a demo <ArrowRight className="h-4 w-4" /></ButtonLink>
            </div>
            <ul data-hero="ticks" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {[TRIAL_LABEL, `Plans ${PRICE_FROM}`, 'SOC 2 Type II', '5-minute setup'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-growth" />{t}</li>
              ))}
            </ul>
          </div>
          <div data-hero-visual className="relative">
            <div className="relative mx-auto w-full max-w-xl"><HeroVisual /></div>
          </div>
        </div>
      </section>

      {/* AWARDS & RECOGNITION: directly below the hero (awards live in src/data/awards.ts) */}
      <AwardsSection />

      {/* STATS + 3D METRIC CUBE */}
      <section className="container-x mt-20 grid items-center gap-10 lg:grid-cols-[1fr_auto]">
        <Stagger className="grid grid-cols-2 gap-4">
          {[
            { v: 4.1, d: 1, s: 'ms', l: 'Median (p50) collection latency' },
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
            { value: '4.1ms', label: 'Collection p50', icon: 'gauge' },
            { value: '4B+', label: 'Events / day', icon: 'activity' },
            { value: '99.99%', label: 'Uptime', icon: 'shieldCheck' },
            { value: '76', label: 'SDKs', icon: 'plug' },
            { value: '<60s', label: 'AI anomaly', icon: 'brain' },
            { value: '42', label: 'Edge locations', icon: 'globe' },
          ]} />
          <p className="relative mt-2 text-center text-xs text-subtle">Live platform metrics<span className="hidden pointer-fine:inline"> · hover to pause</span></p>
        </Reveal>
      </section>

      <HomeProblems />

      {/* PIPELINE */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow="Architecture" title={<>From code to <span className="text-gradient">action</span></>}
          subtitle="Events flow from every SDK through our edge network, get extra context and AI scoring, and land in dashboards, alerts and workflows in under a second." />
        <Reveal className="glass mx-auto mt-12 max-w-6xl p-4 sm:p-8"><PipelineFlow /></Reveal>
        <div className="mt-6 text-center"><ButtonLink to="/analytics/architecture" variant="ghost">Explore the architecture <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      </section>

      <HomeSteps />

      {/* VIDEO-STYLE WALKTHROUGH */}
      <section className="container-x mt-28 grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
        <Reveal>
          <p className="eyebrow"><PlayCircle className="h-3.5 w-3.5" /> Watch It Work</p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl"><TC>Click to <span className="text-gradient">fix</span> in 20 seconds</TC></h2>
          <p className="mt-4 text-muted">A narrated, real-time walkthrough of the four stages every event goes through. Pause, skip back and forth or jump to any chapter.</p>
          <ol className="mt-6 space-y-3">
            {[['Capture', 'Auto-capture records clicks, inputs and page views.'], ['Stream', 'The edge checks events and adds context in about 4ms.'], ['Analyze', 'AI highlights funnels, trends and anomalies.'], ['Act', 'Ready-made playbooks send alerts and roll back changes automatically.']].map(([t, d], i) => (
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
        <SectionHeading eyebrow="Interactive Preview" title="Your behaviour analytics command centre"
          subtitle="Switch views, change the date range and filter by role. Everything below is interactive." />
        <Reveal className="mx-auto mt-12 max-w-6xl"><Suspense fallback={<SectionLoader h="h-[520px]" />}><AnalyticsShowcase /></Suspense></Reveal>
      </section>

      {/* LIVE VIEWS: compact auto-sliding carousel, one topic-specific live visual per card */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow="Featured Workflows" title={<>Live views your team <span className="text-gradient">actually uses</span></>}
          subtitle="The analytics views teams open every morning, streaming in real time." />
        <LiveViewsCarousel />
      </section>

      {/* EDGE TO REGION DATA RESIDENCY ROUTING */}
      <section className="ink relative mt-28 overflow-hidden border-y border-line bg-[#050a18] py-20 text-white">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <Reveal>
            <p className="eyebrow border-white/15 bg-white/5 text-sky-200"><Activity className="h-3.5 w-3.5" /> Global Edge Network</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"><TC>42 regions. <span className="bg-gradient-to-r from-sky-300 to-blue-300 bg-clip-text text-transparent">One live view.</span></TC></h2>
            <p className="mt-4 max-w-xl text-slate-300">Events are accepted at the edge closest to your users, then routed to US, EU or India storage to meet residency rules. Click or hover a region to inspect live edge routing.</p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[[42, '', 'Edge locations'], [4.1, 'ms', 'Collection p50'], [3, '', 'Residency regions']].map(([v, s, l]) => (
                <div key={l as string} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <Counter value={v as number} decimals={v === 4.1 ? 1 : 0} suffix={s as string} className="font-mono text-2xl font-bold text-white sm:text-3xl" />
                  <p className="mt-1 text-xs text-slate-400">{l}</p>
                </div>
              ))}
            </div>
            <div className="mt-6"><ButtonLink to="/features/data-residency-controls" variant="secondary">Data residency <ArrowRight className="h-4 w-4" /></ButtonLink></div>
          </Reveal>
          <Reveal delay={0.1} className="relative mx-auto w-full max-w-xl lg:ml-auto lg:mr-0">
            <EdgeResidencyRouting />
          </Reveal>
        </div>
      </section>

      {/* FEATURES: compact category pills + an airy 4-column grid; each card is icon + metric, title, two-line summary, link. */}
      <section className="container-x pt-20 lg:pt-24">
        <SectionHeading eyebrow={`${featuresData.length} Capabilities`} title="Everything you need" />
        <div className="mt-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Feature categories">
          {FEATURE_CATEGORIES.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
              className={cn('focus-ring relative isolate flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition',
                cat === c ? 'border-transparent text-white' : 'border-line text-muted hover:border-brand/40 hover:text-fg dark:border-white/10')}>
              {cat === c && <motion.span layoutId="home-cat-pill" aria-hidden="true" className="absolute -inset-px -z-10 rounded-full bg-brand shadow-md shadow-brand/30" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <Icon name={CATEGORY_META[c].icon} className="h-3.5 w-3.5" />{c}
            </button>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted">{CATEGORY_META[cat].blurb}</p>
        <motion.div key={cat} initial={first ? false : 'hidden'} animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuresData.filter((f) => f.category === cat).map((f) => (
            <motion.div key={f.slug} variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}>
              <Link to={`/features/${f.slug}`} className="focus-ring group flex h-full flex-col rounded-2xl border border-line bg-card/50 p-6 transition duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-brand/10 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-indigo-400/40">
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand/10 text-brand dark:bg-indigo-500/15 dark:text-indigo-300"><Icon name={f.icon} className="h-[18px] w-[18px]" /></span>
                  <span className="truncate rounded-full border border-brand/20 bg-brand/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-brand dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-200">{f.stat}</span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-fg"><TC>{f.name}</TC></h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-muted">{f.summary}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-[13px] font-medium text-subtle transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                  Learn more <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </motion.div>
          ))}
        </motion.div>
        <div className="mt-12 text-center"><ButtonLink to="/features" variant="secondary">View all {featuresData.length} features <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      </section>

      {/* SIMULATOR */}
      <HomeSimulator />

      {/* BUILT FOR EVERY TEAM */}
      <HomeRoles />

      {/* DEVELOPER */}
      <section className="container-x mt-28 grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <span className="eyebrow"><Zap className="h-3 w-3 text-pulse" /> Developer-First</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl"><Accent>Typed SDKs for every stack</Accent></h2>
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
            <ButtonLink to="/sdks" variant="secondary">Browse SDKs</ButtonLink>
          </div>
        </Reveal>
        <Reveal delay={0.1}><CodeBlock tabs={CODE_TABS} /></Reveal>
      </section>

      <HomeComparison />

      {/* OUTCOMES & SOLUTIONS: one carousel pairing customer results with the industries behind them */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow="Outcomes & Solutions" title="Proof across every industry" subtitle="Real results from real teams, and the solutions they used to get there." />
        <div className="mt-12"><ProofCarousel /></div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink to="/case-studies" variant="secondary">All Case Studies <ArrowRight className="h-4 w-4" /></ButtonLink>
          <ButtonLink to="/solutions" variant="ghost">All Solutions <ArrowRight className="h-4 w-4" /></ButtonLink>
        </div>
      </section>

      {/* SPOTLIGHT */}
      <section className="container-x mt-28 grid items-center gap-10 lg:grid-cols-2">
        <Reveal className="relative order-2 lg:order-1">
          <TopicScene kind="shield" label="Animated 3D security shield: customer data stored and encrypted in your chosen region" className="h-72 w-full rounded-2xl border border-line sm:h-80 lg:h-[380px]" />
          <div className="glass absolute -bottom-6 right-6 max-w-[240px] p-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-fg"><ShieldCheck className="h-4 w-4 text-growth" /> Compliance ready</p>
            <p className="mt-1 text-xs text-muted">SOC 2 Type II · ISO 27001 · GDPR · HIPAA · data residency in EU, US & India.</p>
          </div>
        </Reveal>
        <Reveal className="order-1 lg:order-2">
          <span className="eyebrow"><ShieldCheck className="h-3 w-3 text-growth" /> Privacy By Design</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl"><Accent>Security without friction</Accent></h2>
          <p className="mt-4 text-muted">Detailed RBAC, tamper-proof audit logs, customer-managed keys and edge masking mean your security team can say yes on day one.</p>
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
          <ButtonLink to="/about/security" variant="secondary" className="mt-6">Visit the Trust Center</ButtonLink>
        </Reveal>
      </section>

      <HomeIndia />

      {/* INTEGRATIONS */}
      <section className="container-x mt-28">
        <SectionHeading eyebrow="Integrations" title={`${integrationsData.length}+ SDKs and integrations`} subtitle="Plug into your stack: frameworks, warehouses, clouds, identity providers and collaboration tools." />
        <IntegrationPills />
        <div className="mt-8 text-center"><ButtonLink to="/sdks" variant="secondary">Browse all integrations</ButtonLink></div>
      </section>

      <HomeTimeline />

      <PageContent copy={PAGE_COPY.home} />

      <CTASection />
    </>
  );
}
