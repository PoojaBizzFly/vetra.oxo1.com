import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion';
import { externalAuth, SIGNUP_URL } from '../lib/authLinks';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/landing/KitReveal';
import { LandingDemoVisual, LandingEngineVisual, LandingHubVisual } from '../components/landing/LandingVisuals';
import { Scene } from '../components/landing/three/SceneHost';
import { Dash, dashTitle, dashUrl, type DashKind } from '../components/landing/Dash';
import { PromoPopup } from '../components/landing/PromoPopup';
import { StepsBento } from '../components/landing/StepsBento';
import { LandingFooter, scrollToSection } from '../components/landing/LandingFooter';
import { LiveSimulator } from '../components/sections/LiveSimulator';
import { FairPricePromo, PlanCards } from '../components/sections/PlanCards';
import { FaqList } from '../components/sections/FaqList';
import { TypedText } from '../components/ui/TypedText';
import { Icon as SiteIcon } from '../components/ui/Icon';
import { LogoMark } from '../components/ui/Logo';
import { integrationsData } from '../data/integrationsData';
import { usePageMeta } from '../hooks/usePageMeta';
import { useModals } from '../hooks/useModals';
import { softwareLd, useJsonLd } from '../lib/seo';
import { lockScroll } from '../lib/smoothScroll';
import { TRIAL_DAYS, TRIAL_LABEL, PAID_PLANS, PAID_PLAN_NAMES, ENTRY_PRICE, TOP_PLAN } from '../data/plans.config';

/* /vetra: "The Vetra Platform" landing page. A single premium page that explains the whole product.
   Every capability, plan note, integration and answer comes from the existing site content (featuresData,
   pricing plans and comparison matrix, integrationsData, the home page steps and roles, existing FAQs).
   Product screens are Vetra's own live views with sample data and are labelled as illustrations.
   Ported from the design kit (Kit 2, BUILD-THREE-PAGES.md). */

const P = {
  click: 'M9 9l5 12 1.8-5.2L21 14zM7.2 2.2 8 5.1M5.1 8 2.2 7.2M14 4.1 12 6.2M6.2 12l-2.1 2',
  funnel: 'M3 4h18l-7 8v6l-4 2v-8z',
  brain: 'M9.5 2a2.5 2.5 0 0 0-2.5 2.5v.3A3 3 0 0 0 4 8a3 3 0 0 0 .6 1.8A3 3 0 0 0 4 15a3 3 0 0 0 3 3v.5A2.5 2.5 0 0 0 9.5 21h0a2.5 2.5 0 0 0 2.5-2.5v-14A2.5 2.5 0 0 0 9.5 2zM14.5 2A2.5 2.5 0 0 1 17 4.5v.3A3 3 0 0 1 20 8a3 3 0 0 1-.6 1.8A3 3 0 0 1 20 15a3 3 0 0 1-3 3v.5a2.5 2.5 0 0 1-2.5 2.5h0a2.5 2.5 0 0 1-2.5-2.5',
  workflow: 'M4 4h6v6H4zM14 14h6v6h-6zM10 7h4a3 3 0 0 1 3 3v4',
  replay: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M10 9l5 3-5 3z',
  timer: 'M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 10v4l2 2M9 2h6',
  radar: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 12l7-7M12 16a4 4 0 1 0 0-8',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 3l18 18',
  key: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zM15.5 7.5l3 3L22 7l-3-3',
  users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  database: 'M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3zM4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  chart: 'M3 3v18h18M7 15l4-4 3 3 6-6',
  cog: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-2.8-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.2 14H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.2V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 2.8 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.8H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1.1z',
  headset: 'M3 18v-6a9 9 0 0 1 18 0v6M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  check: 'M20 6L9 17l-5-5',
  arrow: 'M5 12h14M12 5l7 7-7 7',
  pin: 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  spark: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
  package: 'M16.5 9.4 7.5 4.2M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7zM3.3 7 12 12l8.7-5M12 22V12',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
};
const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const scrollToId = (id: string) => scrollToSection(id);

/* Click (or Enter) opens a larger view of a screen; Esc, the close button or a click outside closes it. */
function Zoom({ alt, big, children }: { alt: string; big: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', k);
    lockScroll(true);
    return () => { document.removeEventListener('keydown', k); lockScroll(false); };
  }, [open]);
  return (
    <>
      <div role="button" tabIndex={0} className="l3-zoom" aria-label={`Enlarge: ${alt}`} onClick={() => setOpen(true)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(true); } }}>
        {children}
        <span className="l3-zoom-hint" aria-hidden="true">Click To Enlarge</span>
      </div>
      {open &&
        createPortal(
          <div className="vx l3-lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={() => setOpen(false)} data-lenis-prevent>
            <button type="button" className="l3-lightbox-x" aria-label="Close">×</button>
            <div className="l3-lightbox-dash" onClick={(e) => e.stopPropagation()}>{big}</div>
          </div>,
          document.body,
        )}
    </>
  );
}

function Screen({ kind, label }: { kind: DashKind; label?: string }) {
  return (
    <div className="l3-frame">
      <div className="l7-chrome"><i /><i /><i /><span>{label ?? dashUrl(kind)}</span></div>
      <Zoom alt={`Vetra ${dashTitle(kind)} screen (illustration with sample data)`} big={<Dash kind={kind} />}>
        <Dash kind={kind} />
      </Zoom>
    </div>
  );
}

function Btn({ children, onClick, to, kind = 'primary', lg = false }: { children: ReactNode; onClick?: () => void; to?: string; kind?: 'primary' | 'ghost'; lg?: boolean }) {
  const cls = `l7-btn l7-btn-${kind}${lg ? ' l7-btn-lg' : ''} l3-btn${kind === 'primary' ? ' btn-magnetic' : ''}`;
  const inner = <>{children}{kind === 'primary' && <Icon d={P.arrow} size={16} />}</>;
  // Sign-up buttons open the Vetra app (vetra.oxo1.com/signup) in the same tab, carrying this page as the return URL.
  if (to === SIGNUP_URL) return <a className={cls} {...externalAuth('signup')}>{inner}</a>;
  return to ? <Link className={cls} to={to}>{inner}</Link> : <button type="button" className={cls} onClick={onClick}>{inner}</button>;
}

const Words = ({ text, accent }: { text: string; accent?: string }) => <TypedText text={text} accent={accent} accentClass="l3-accent" />;

function Head({ kicker, title, accent, lead, center = false }: { kicker: string; title: string; accent?: string; lead?: string; center?: boolean }) {
  return (
    <Reveal className={`l3-head${center ? ' l3-head-c' : ''}`}>
      <span className="l3-kicker"><i />{kicker}</span>
      <h2 className="l3-h2"><Words text={title} accent={accent} /></h2>
      {lead && <p className="l3-lead">{lead}</p>}
    </Reveal>
  );
}

/* ================================================================ 1. HERO */

/* Hero telemetry stage: Action -> AI Engine -> Automation. Drawn in a fixed 600x560 space and scaled to fit,
   so the SVG data paths always meet the cards. One loop: 0 event captured, 1 behaviour signals update,
   2 masked at the edge, 3 the engine fires a workflow. Each loop replays one sample event end to end
   (illustrative). Pauses off screen, in a hidden tab and while a card is hovered; static for reduced motion. */
const TEL = [
  { evt: 'click · #start-trial', trig: 'Onboarding Webhook', ms: 38, bars: [82, 64, 74, 56] },
  { evt: 'route · /pricing', trig: 'Slack Alert · #sales', ms: 41, bars: [88, 71, 69, 63] },
  { evt: 'api · POST /orders', trig: 'CRM Sync · HubSpot', ms: 35, bars: [76, 68, 81, 59] },
];
const TPATH = [
  'M150 100 C150 200 200 270 270 290', // Event Captured -> engine
  'M420 230 C360 230 330 280 270 290', // Behaviour Signals -> engine
  'M150 450 C150 380 210 320 270 290', // Masked At The Edge -> engine
  'M270 290 C320 300 360 400 420 405', // engine -> workflow trigger
];
const SIGNALS = ['Activation', 'Feature adoption', 'Retention', 'Engagement'];

function TelemetryStage() {
  // Reduced motion applies after mount, so the first render matches the prerendered HTML.
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && Boolean(prefersReduced);
  const wrap = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);
  const [hold, setHold] = useState<number | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => el.style.setProperty('--s', String(Math.min(1.35, e.contentRect.width / 600))));
    ro.observe(el);
    let inView = false;
    const update = () => setLive(inView && !document.hidden);
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    return () => { ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);

  useEffect(() => {
    if (reduce || !live || hold !== null) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 2200);
    return () => window.clearInterval(id);
  }, [reduce, live, hold]);

  const step = hold ?? (reduce ? 3 : tick % 4);
  const loop = Math.floor(tick / 4) % TEL.length;
  const prev = (loop + TEL.length - 1) % TEL.length;
  const ev = TEL[loop];
  const sig = TEL[step >= 1 ? loop : prev]; // the bars update when the signals step runs
  const trig = TEL[step >= 3 ? loop : prev]; // the trigger changes when the engine fires
  const focus = (i: number) => ({ onPointerEnter: () => setHold(i), onPointerLeave: () => setHold(null) });

  return (
    <div className="l3-tstage" ref={wrap} data-step={step} aria-hidden="true">
      <div className="l3-tstage-in">
        <svg className="l3-tsvg" viewBox="0 0 600 560" width="600" height="560">
          <defs>
            <linearGradient id="l3-tg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="560">
              <stop offset="0" stopColor="#4F46E5" /><stop offset=".55" stopColor="#2563EB" /><stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          {TPATH.map((d, i) => (
            <g key={i} className="l3-tpath" data-on={step === i}>
              <path d={d} className="l3-tpath-base" />
              <path d={d} className="l3-tpath-glow" />
              <path d={d} className="l3-tpath-flow" />
            </g>
          ))}
          {!reduce && (
            <circle key={`${tick}-${hold}`} r="4.5" className="l3-tpkt">
              <animateMotion dur="1.5s" repeatCount="indefinite" path={TPATH[step]} />
            </circle>
          )}
        </svg>

        <span className="l3-thub-label">Vetra AI Engine</span>
        <div className="l3-thub" data-on={step === 3}>
          <i className="l3-tsonar" /><i className="l3-tsonar" style={{ animationDelay: '1.3s' }} />
          <svg className="l3-thub-ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="57" fill="none" stroke="url(#l3-tg)" strokeWidth="1.2" strokeDasharray="3 7" /></svg>
          <LogoMark className="l3-thub-logo" />
        </div>

        <div className="l3-holo l3-tcard l3-tcard-a" data-on={step === 0} {...focus(0)}>
          <span className="l3-holo-ok"><Icon d={P.click} size={14} /></span>
          <span><b>Event Captured</b><small>Click · route change · API call</small><code key={ev.evt} className="l3-tevt">{ev.evt}</code></span>
        </div>
        <div className="l3-holo l3-tcard l3-tcard-b" data-on={step === 1} {...focus(1)}>
          <b>Behaviour Signals</b>
          {SIGNALS.map((x, i) => (
            <span key={x} className="l3-bar"><em>{x}</em><i style={{ ['--v' as string]: sig.bars[i] / 100 }} /></span>
          ))}
          <small>Illustration</small>
        </div>
        <div className="l3-holo l3-tcard l3-tcard-c" data-on={step === 2} {...focus(2)}>
          <span className="l3-holo-ok"><Icon d={P.eye} size={14} /></span>
          <span><b>Masked At The Edge</b><small>Sensitive fields never leave the browser</small><em className="l3-tpii"><i />0 PII fields sent</em></span>
        </div>
        <div className="l3-ttrig" data-on={step === 3} {...focus(3)}>
          <span className="l3-ttrig-ic"><Icon d={P.workflow} size={14} /></span>
          <span><b key={trig.trig}>Trigger: {trig.trig}</b><small>Workflow fired · {trig.ms} ms</small></span>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', String(((e.clientX - r.left) / r.width - 0.5) * 2));
    ref.current.style.setProperty('--my', String(((e.clientY - r.top) / r.height - 0.5) * 2));
  };
  const d = (sec: number) => ({ ['--d' as string]: `${sec}s` });
  return (
    <section className="l3-hero" data-section="home" id="top" ref={ref} onPointerMove={onMove}>
      <div className="l3-hero-shade" aria-hidden="true" />
      <div className="lpx-container l3-hero-in">
        <div className="l3-hero-copy">
          <span className="l3-badge l3-in" style={d(0.05)}><span className="l7-dot" /> VETRA · Activity Analytics &amp; Workflow Automation</span>
          <h1 className="l3-h1">
            <span className="l3-line"><span style={d(0.15)}>See Every Action.</span></span>
            <span className="l3-line"><span style={d(0.27)}><span className="l3-accent">Automate What’s Next.</span></span></span>
          </h1>
          <p className="l3-hero-lead l3-in" style={d(0.42)}>
            Vetra captures user activity automatically, explains behaviour with AI, and triggers intelligent workflows in real
            time, with privacy built in from the first byte. One SDK covers web, mobile and server.
          </p>
          <div className="l3-actions l3-in" style={d(0.52)}>
            <Btn lg to={SIGNUP_URL}>Start Free</Btn>
            <Btn lg kind="ghost" onClick={() => scrollToId('showcase')}>Explore The Platform</Btn>
          </div>
          <ul className="l3-ticks">
            {[`${TRIAL_DAYS}-Day Free Trial`, `${PAID_PLANS.length} Monthly Plans`, `From ${ENTRY_PRICE} / Month`].map((t, i) => (
              <li key={t} className="l3-in" style={d(0.62 + i * 0.07)}><Icon d={P.check} size={15} /> {t}</li>
            ))}
          </ul>
        </div>
        <TelemetryStage />
      </div>
      <button type="button" className="l3-scrollcue" onClick={() => scrollToId('demo')} aria-label="Scroll to the interactive demo"><i /></button>
    </section>
  );
}

/* ---- slim ticker under the hero: real capabilities */
function Ticker() {
  const items = ['Auto-Event Tracking', 'Session Replay', 'Click Heatmaps', 'Funnel Analytics', 'Retention Cohorts', 'AI Anomaly Detection', 'Natural Language Queries', 'Real-Time Alerts', 'Workflow Automation', 'Reverse ETL Sync', 'PII Masking At The Edge', 'Data Residency EU · US · IN', 'SSO & SCIM'];
  return (
    <div className="l3-ticker" aria-label="Vetra capabilities">
      <ul className="sr-only">{items.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="l3-ticker-track" aria-hidden="true">
        {[...items, ...items].map((t, i) => <span key={i}>{t}</span>)}
      </div>
    </div>
  );
}

/* ====================================================== 2. INTERACTIVE DEMO */

function Demo() {
  const [phase, setPhase] = useState<'idle' | 'zoom' | 'scan' | 'done'>('idle');
  const timers = useRef<number[]>([]);
  const box = useRef<HTMLElement>(null);
  const seen = useInView(box, { once: true, margin: '0px 0px -30% 0px' });

  const clear = useCallback(() => {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  }, []);
  useEffect(() => clear, [clear]);

  const run = useCallback(() => {
    clear();
    setPhase('zoom');
    timers.current.push(
      window.setTimeout(() => setPhase('scan'), 1500),
      window.setTimeout(() => setPhase('done'), 3100),
    );
  }, [clear]);
  const reset = () => { clear(); setPhase('idle'); };
  useEffect(() => {
    if (!seen) return;
    const t = window.setTimeout(run, 500);
    return () => clearTimeout(t);
  }, [seen, run]);

  const stepOf = { idle: 0, zoom: 1, scan: 2, done: 3 }[phase];
  const LABELS = ['Connect', 'Locate Region', 'Capture', 'Live'];
  return (
    <section className="l3-sec l3-discover" data-section="demo" id="demo" ref={box}>
      <span id="about" className="l3-anchor" aria-hidden="true" />
      <div className="lpx-container">
        <Head kicker="Interactive Demo" title="Pick An Action." accent="Watch It Become A Workflow." lead="This simulation follows one user action through Vetra: captured in the browser, masked at the edge, analysed in real time and turned into an automated response. Events stay in the data region you choose." />
        <div className="l3-disc-grid l3-demo-grid">
          <Reveal className="l3-disc-globe">
            <LandingDemoVisual phase={phase} onRun={run} />
            <ol className="l3-steps-row" aria-label="Demo progress">
              {LABELS.map((l, i) => <li key={l} data-on={i <= stepOf}><i />{l}</li>)}
            </ol>
            <div className="l3-panel-actions l3-demo-actions">
              <Btn onClick={run}>{phase === 'idle' ? 'Run The Demo' : 'Run Again'}</Btn>
              {phase !== 'idle' && <button type="button" className="l3-link" onClick={reset}>Reset</button>}
            </div>
          </Reveal>

          <div className="l3-disc-ui">
            <Reveal className="l3-sim">
              <LiveSimulator autoPlay={seen} />
            </Reveal>
            <p className="l3-note">Illustrative simulation with sample data. Data residency regions: EU (Frankfurt), US (Virginia) and India (Mumbai).</p>
            <div className="l3-cta-row"><Btn to={SIGNUP_URL}>Capture Your First Events</Btn></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================================================= 3. HOW THE ENGINE WORKS */

type StageViewT = { shot: DashKind } | { rows: [string, string][] };
const STAGES: { key: string; icon: string; name: string; body: string; view: StageViewT }[] = [
  { key: 'capture', icon: P.click, name: 'Capture', body: 'Collect complete, trustworthy behavioural data from every platform. Auto-capture records clicks, inputs, route changes and API calls with no manual tagging, masks sensitive fields at the edge and batches events so performance is unaffected.', view: { shot: 'activity' } },
  { key: 'analyze', icon: P.funnel, name: 'Analyze', body: 'Turn raw events into funnels, journeys, cohorts and answers. Breakdowns work by any user or event property, and dashboards are shareable and permission-aware.', view: { shot: 'funnel' } },
  { key: 'ai', icon: P.brain, name: 'AI Intelligence', body: 'Let models watch your data and explain what changed. Anomaly detection that understands seasonal patterns flags spikes and drops, and the root-cause explorer jumps to the segments, releases and errors behind them.', view: { shot: 'anomaly' } },
  { key: 'automate', icon: P.workflow, name: 'Automate', body: 'Act on behaviour the moment it happens. Chain triggers, conditions and actions visually, send alerts to Slack, email, PagerDuty or webhooks, and sync calculated user traits to your CRM.', view: { rows: [['Trigger', 'Any metric, threshold or anomaly'], ['Condition', 'Segments and properties, AND / OR'], ['Action', 'Slack · email · PagerDuty · webhooks · CRM sync']] } },
];

function StageView({ v }: { v: StageViewT }) {
  if ('shot' in v) return <Screen kind={v.shot} />;
  return (
    <div className="l3-mini">
      {v.rows.map(([k, t]) => <div key={k}><span className="l3-ok"><Icon d={P.check} size={13} /></span><b>{k}</b><small>{t}</small></div>)}
      <p className="l3-note">Illustrative layout of a Vetra workflow.</p>
    </div>
  );
}

function Engine({ openFeature }: { openFeature: (k: string) => void }) {
  const [cur, setCur] = useState(0);
  const arts = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) {
          const i = Number((e.target as HTMLElement).dataset.i);
          setCur(i);
        }
      }),
      { rootMargin: '-42% 0px -42% 0px' },
    );
    arts.current.forEach((a) => a && io.observe(a));
    return () => io.disconnect();
  }, []);
  const jumpToStage = (i: number) => {
    setCur(i);
    arts.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <section className="l3-sec l3-engine" data-section="engine" id="engine">
      <div className="lpx-container">
        <Head kicker="How The Engine Works" title="From Raw Events To" accent="Automated Action." lead="Every event flows through four stages. Scroll to watch the engine change as your data moves through it." />
        <div className="l3-engine-grid">
          <div className="l3-engine-sticky">
            <LandingEngineVisual stage={cur} onSelectStage={jumpToStage} />
            <ol className="l3-rail" aria-label="Engine stages">
              {STAGES.map((s, i) => <li key={s.key} data-on={i === cur}><i />{s.name}</li>)}
            </ol>
          </div>
          <div className="l3-engine-steps">
            {STAGES.map((s, i) => (
              <article key={s.key} data-i={i} ref={(el) => { arts.current[i] = el; }} className="l3-stage" data-on={i === cur}>
                <span className="l3-stage-n">0{i + 1}</span>
                <h3><Icon d={s.icon} size={22} /> {s.name}</h3>
                <p>{s.body}</p>
                <StageView v={s.view} />
              </article>
            ))}
            <div className="l3-cta-row">
              <Btn onClick={() => openFeature('anomaly')}>See AI Anomaly Detection</Btn>
              <Btn kind="ghost" onClick={() => scrollToId('how-it-works')}>See The Rollout Plan</Btn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================ 4. FEATURE SHOWCASE */

type View = { shot: DashKind } | { rows: [string, string][] } | { flow: string[] };
const TABS: { key: string; label: string; icon: string; title: string; body: string; note?: string; to: string; view: View }[] = [
  { key: 'auto', label: 'Auto-Capture', icon: P.click, title: 'Auto-Event Tracking', body: 'Capture every click, input, route change and API call automatically, with no manual tracking code required.', note: `Auto-event tracking is included on every plan, including the ${TRIAL_LABEL}.`, to: '/features/auto-event-tracking', view: { rows: [['Captures', 'Clicks · inputs · route changes · API calls'], ['Setup', 'One SDK, no manual tagging'], ['Privacy', 'Sensitive fields masked on the device']] } },
  { key: 'funnels', label: 'Funnels', icon: P.funnel, title: 'Funnel Analytics', body: 'Build multi-step conversion funnels with time-to-convert, segment breakdowns and drop-off insights.', note: 'Funnels, journeys and cohorts are included on every plan.', to: '/features/funnel-analytics', view: { shot: 'funnel' } },
  { key: 'replay', label: 'Session Replay', icon: P.replay, title: 'Session Replay', body: 'Privacy-masked replays of real user sessions, synced with console logs and network calls.', note: 'Session replay is part of the platform; the pricing page lists each plan’s limits.', to: '/features/session-replay', view: { rows: [['Replays', 'Real user sessions, privacy-masked'], ['Synced with', 'Console logs and network calls'], ['Plans', PAID_PLAN_NAMES]] } },
  { key: 'idle', label: 'Active Vs. Idle', icon: P.timer, title: 'Active Vs. Idle Time Tracker', body: 'Separate genuine engagement from idle tabs using focus, typing speed and visibility signals.', to: '/features/active-vs-idle-time-tracker', view: { shot: 'activity' } },
  { key: 'anomaly', label: 'AI Anomalies', icon: P.radar, title: 'AI Anomaly Detection', body: 'Models that understand seasonal patterns flag unusual spikes, drops and pattern shifts before users notice.', note: 'AI anomaly detection uses the AI allowance included on every plan.', to: '/features/ai-anomaly-detection', view: { shot: 'anomaly' } },
  { key: 'nlq', label: 'Ask In English', icon: P.chat, title: 'Natural Language Queries', body: 'Type “Which roles were idle most last week?” and get a chart, SQL and a summary.', note: 'Natural-language queries use the AI assistant included on every plan.', to: '/features/natural-language-queries', view: { flow: ['Your question in English', 'Chart + SQL', 'Plain-language summary'] } },
  { key: 'workflows', label: 'Workflows', icon: P.workflow, title: 'Workflow Automation Builder', body: 'Chain triggers, conditions and actions visually to automate operations on live behaviour.', note: 'Growth includes 25 workflows; Enterprise is unlimited.', to: '/features/workflow-automation-builder', view: { flow: ['Trigger', 'Condition', 'Action'] } },
  { key: 'alerts', label: 'Alerts', icon: P.bell, title: 'Real-Time Alerts', body: 'Trigger alerts on any metric, threshold or anomaly to Slack, email, PagerDuty or webhooks.', to: '/features/real-time-alerts', view: { flow: ['Metric or anomaly', 'Alert rule', 'Slack · email · PagerDuty · webhooks'] } },
  { key: 'residency', label: 'Data Residency', icon: P.globe, title: 'Data Residency Controls', body: 'Keep data in the region your compliance rules require (EU, US or India), with no copying between regions.', note: 'Choose the EU, US or India region when you create your workspace.', to: '/features/data-residency-controls', view: { shot: 'globe' } },
  { key: 'privacy', label: 'PII Masking', icon: P.eye, title: 'PII Masking & Redaction', body: 'Mask sensitive fields client-side before data ever leaves the browser.', to: '/features/pii-masking-and-redaction', view: { rows: [['Where', 'On the device, at the edge'], ['What', 'Sensitive form fields and text'], ['Result', 'Raw values never reach Vetra']] } },
  { key: 'rbac', label: 'Access Control', icon: P.key, title: 'RBAC Permissions', body: 'Role-based access with project, dashboard and property-level permissions.', note: 'Starter: basic roles · Growth: advanced roles · Enterprise: custom roles, SSO and SCIM.', to: '/features/rbac-permissions', view: { rows: [['Starter', 'Basic roles'], ['Growth', 'Advanced roles'], ['Enterprise', 'Custom roles · SSO · SCIM']] } },
  { key: 'warehouse', label: 'Warehouse Export', icon: P.database, title: 'Data Warehouse Export', body: 'Continuously export raw and modelled data to Snowflake, BigQuery, Redshift or Postgres.', to: '/features/data-warehouse-export', view: { flow: ['Vetra events', 'Hourly export', 'Snowflake · BigQuery · Redshift · Postgres'] } },
];

function TabView({ t }: { t: (typeof TABS)[number] }) {
  const v = t.view;
  if ('shot' in v) return <Screen kind={v.shot} label={`${dashUrl(v.shot)} · ${t.label}`} />;
  return (
    <div className="l3-frame l3-frame-lg">
      <div className="l7-chrome"><i /><i /><i /><span>app.vetra.oxo1.com · {t.label}</span></div>
      <div className="l3-ill">
        <div className="l3-ill-head"><span className="l3-card-ico"><Icon d={t.icon} /></span><b>{t.title}</b></div>
        {'rows' in v && v.rows.map(([k, x]) => <div key={k} className="l3-ill-row"><small>{k}</small><b>{x}</b></div>)}
        {'flow' in v && (
          <div className="l3-flow">
            {v.flow.map((f, i) => <span key={f}><b>{f}</b>{i < v.flow.length - 1 && <Icon d={P.arrow} size={16} />}</span>)}
          </div>
        )}
        <p className="l3-note">Illustrative layout built from Vetra’s documented features.</p>
      </div>
    </div>
  );
}

function Showcase({ tab, setTab }: { tab: string; setTab: (k: string) => void }) {
  const t = TABS.find((x) => x.key === tab) ?? TABS[0];
  const tilt = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !tilt.current) return;
    const r = tilt.current.getBoundingClientRect();
    tilt.current.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`);
    tilt.current.style.setProperty('--rx', `${-((e.clientY - r.top) / r.height - 0.5) * 5}deg`);
  };
  const onKey = (e: KeyboardEvent) => {
    const i = TABS.findIndex((x) => x.key === tab);
    const n = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const k = TABS[(n + TABS.length) % TABS.length].key;
    setTab(k);
    document.getElementById(`l3-tab-${k}`)?.focus();
  };
  return (
    <section className="l3-sec l3-showcase" data-section="features" id="showcase">
      <span id="features" className="l3-anchor" aria-hidden="true" />
      <div className="lpx-container">
        <Head kicker="The Complete Platform" title="Every Part Of Vetra," accent="One Click Away." lead="Pick a capability and the screen changes with it. Screens are illustrations with sample data; the plan notes come from the pricing comparison." />
        <div className="l3-show-grid">
          <div className="l3-tabs" role="tablist" aria-label="Vetra features" aria-orientation="vertical" onKeyDown={onKey}>
            {TABS.map((x) => (
              <button key={x.key} id={`l3-tab-${x.key}`} type="button" role="tab" aria-selected={x.key === tab} aria-controls="l3-tabpanel" tabIndex={x.key === tab ? 0 : -1} onClick={() => setTab(x.key)}>
                <Icon d={x.icon} size={17} /><span>{x.label}</span>
              </button>
            ))}
          </div>
          <div className="l3-show-stage" id="l3-tabpanel" role="tabpanel" aria-labelledby={`l3-tab-${t.key}`} ref={tilt} onPointerMove={onMove} onPointerLeave={() => { tilt.current?.style.setProperty('--ry', '0deg'); tilt.current?.style.setProperty('--rx', '0deg'); }}>
            <div className="l3-show-glow" aria-hidden="true" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={t.key} className="l3-show-card" initial={{ opacity: 0, y: 18, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                <TabView t={t} />
                <div className="l3-show-copy">
                  <h3>{t.title}</h3>
                  <p>{t.body}</p>
                  {t.note && <small>{t.note}</small>}
                  <Link className="l3-more" to={t.to}>Read about {t.title} <Icon d={P.arrow} size={14} /></Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="l3-cta-row l3-cta-c">
          <Btn to={SIGNUP_URL}>Try Vetra Free</Btn>
          <Btn kind="ghost" to="/features">Explore All Features</Btn>
        </div>
      </div>
    </section>
  );
}

/* ============================================ 5. INTEGRATIONS */

const HUB_NAMES = ['React', 'Node.js', 'iOS (Swift)', 'Snowflake', 'Slack', 'Salesforce'];
const HUB = HUB_NAMES.map((n) => integrationsData.find((i) => i.name === n)!).filter(Boolean);

function Integrations() {
  return (
    <section className="l3-sec l3-integ" data-section="integrations" id="integrations">
      <div className="lpx-container">
        <Head kicker="Integrations" title="One Hub For Every" accent="SDK And Destination." lead={`Vetra ships SDKs for web, mobile and server, and sends data to the warehouses, chat tools and CRMs your teams already use: ${integrationsData.length} integrations in all.`} />
      </div>
      <LandingHubVisual items={HUB} />
      <div className="lpx-container">
        <ul className="l3-hub-list">
          {HUB.map((h) => (
            <li key={h.slug}>
              <span className="l3-hub-ico" style={{ color: h.color }}><SiteIcon name={h.icon} className="h-5 w-5" /></span>
              <div><Link to={`/integrations/${h.slug}`} className="l3-hub-name">{h.name}</Link> <em>{h.category}</em><p>{h.summary}</p></div>
            </li>
          ))}
        </ul>
        <div className="l3-cta-row l3-cta-c"><Btn to="/integrations">Browse All Integrations</Btn></div>
      </div>
    </section>
  );
}

/* ============================================== 6. STEP-BY-STEP WORKFLOW (pinned) */

/* Step by step: interactive step cards + product window (src/components/landing/StepsBento.tsx). */
function HowItWorks() {
  return (
    <StepsBento
      head={<><span className="l3-kicker"><i />Step By Step</span><h2 className="l3-h2 sb-h2"><Words text="From Install To Impact" accent="In Four Steps." /></h2></>}
      cta={<Btn to={SIGNUP_URL}>Create Your Free Workspace</Btn>}
    />
  );
}

/* ====================================================== 7. BEFORE vs AFTER */

const BEFORE = ['Manual tagging work before every new event', 'SQL tickets for every product question', 'Different event names on web, mobile and server', 'Sensitive fields copied into analytics'];
const AFTER = ['Complete coverage without manual tagging', 'Answers in seconds, not SQL tickets', 'Consistent naming across web, mobile and server', 'Privacy-first capture with edge masking'];

function Compare() {
  const [pos, setPos] = useState(92);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const seen = useInView(box, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!seen) return;
    if (reduced) {
      const r = requestAnimationFrame(() => setPos(50));
      return () => cancelAnimationFrame(r);
    }
    let raf = 0;
    const t0 = performance.now() + 250;
    const step = (n: number) => {
      const k = Math.min(1, Math.max(0, (n - t0) / 1400));
      setPos(92 - 42 * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduced]);
  const set = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    setPos(Math.min(96, Math.max(4, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <section className="l3-sec l3-compare" data-section="compare" id="compare">
      <div className="lpx-container">
        <Head center kicker="Before Vs. After" title="Manual Analytics" accent="Vs. Vetra." lead="Drag the handle to move from hand-tagged events and SQL tickets to one automatic, privacy-first workflow." />
        <Reveal>
          <div className="l3-split" ref={box} onPointerDown={(e) => { drag.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); set(e.clientX); }} onPointerMove={(e) => { if (drag.current) set(e.clientX); }} onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }}>
            <div className="l3-side l3-after">
              <span className="l3-side-tag"><LogoMark className="h-[22px] w-[22px] rounded-[7px]" /> With Vetra</span>
              <ul>{AFTER.map((a) => <li key={a}><span className="l3-ok"><Icon d={P.check} size={13} /></span>{a}</li>)}</ul>
              <div className="l3-tidy" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i}><Icon d={P.spark} size={14} /><b /><em /></span>)}</div>
            </div>
            <div className="l3-side l3-before" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <span className="l3-side-tag">Without Vetra</span>
              <ul>{BEFORE.map((b) => <li key={b}><span className="l3-x">×</span>{b}</li>)}</ul>
              <div className="l3-mess" aria-hidden="true">{['tracking_plan_final.xlsx', 'events (copy)', 'SQL request', 'who renamed this?'].map((n, i) => <span key={n} style={{ ['--i' as string]: i }}>{n}</span>)}</div>
            </div>
            <div className="l3-handle" role="slider" tabIndex={0} aria-label="Compare without and with Vetra" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} style={{ left: `${pos}%` }} onKeyDown={(e) => { if (e.key === 'ArrowLeft') setPos((v) => Math.max(4, v - 6)); if (e.key === 'ArrowRight') setPos((v) => Math.min(96, v + 6)); }}>
              <span><Icon d="M9 6l-6 6 6 6M15 6l6 6-6 6" size={16} /></span>
            </div>
          </div>
        </Reveal>
        <div className="l3-cta-row l3-cta-c"><Btn to={SIGNUP_URL}>Stop Tagging By Hand</Btn></div>
      </div>
    </section>
  );
}

/* =================================================== 8. WHO IT IS FOR */

const AUDIENCE = [
  { icon: P.chart, name: 'Product & Growth Teams', body: 'Understand which features drive activation and retention, find exactly where users drop off, and measure every release against a clear baseline.', to: '/solutions/product-led-growth' },
  { icon: P.code, name: 'Engineering Teams', body: 'Ship typed SDKs instead of fragile tracking code, connect errors to real user impact, and keep schemas reviewable in pull requests.', to: '/integrations' },
  { icon: P.cog, name: 'Operations Teams', body: 'Watch live operational KPIs, detect bottlenecks in internal tools and processes, and automate the response before SLAs are breached.', to: '/solutions/operational-dashboards' },
  { icon: P.headset, name: 'Customer Experience', body: 'See the journey behind every ticket, replay sessions with sensitive fields masked, and reduce repeat questions with better self-service.', to: '/solutions/call-center-performance' },
  { icon: P.shield, name: 'Security & Compliance', body: 'Detect risky access patterns, keep tamper-proof audit trails, and work towards DPDP, GDPR, SOC 2 and ISO 27001 requirements.', to: '/security' },
];

function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !el.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.current.style.setProperty('--ry', `${x * 14}deg`);
    el.current.style.setProperty('--rx', `${-y * 14}deg`);
    el.current.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    el.current.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  };
  const leave = () => ['--rx', '--ry'].forEach((k) => el.current?.style.setProperty(k, '0deg'));
  return <div ref={el} className={className} onPointerMove={move} onPointerLeave={leave}>{children}</div>;
}

function Audience() {
  return (
    <section className="l3-sec l3-aud" data-section="audience" id="audience">
      <div className="lpx-container">
        <Head kicker="Who It Is For" title="Built For Every Team That" accent="Ships, Runs Or Protects A Product." />
        <div className="l3-aud-grid">
          {AUDIENCE.map((a, i) => (
            <Reveal key={a.name} delay={i * 0.06} className="l3-aud-cell">
              <Tilt className="l3-aud-card">
                <span className="l3-aud-no">0{i + 1}</span>
                <span className="l3-aud-ico"><Icon d={a.icon} size={26} /></span>
                <h3>{a.name}</h3>
                <p>{a.body}</p>
                <Link to={a.to} className="l3-more">Learn more <Icon d={P.arrow} size={14} /></Link>
                <span className="l3-aud-glow" aria-hidden="true" />
              </Tilt>
            </Reveal>
          ))}
        </div>
        <div className="l3-cta-row l3-cta-c"><Btn to="/contact-us">Find Your Use Case</Btn></div>
      </div>
    </section>
  );
}

/* ============================================================== 10. FAQ (existing site answers) */

const FAQ_ITEMS = [
  { q: 'What is Vetra?', a: 'Vetra captures user activity automatically, explains behaviour with AI, and triggers intelligent workflows in real time, with privacy built in from the first byte.' },
  { q: 'What counts as an event?', a: 'Any call to track(), an auto-captured interaction, or a server-side event. Each plan includes a monthly event allowance, listed on the pricing page.' },
  { q: 'What happens if I exceed my volume?', a: `Move up to a larger plan when you need more. If you need more than ${TOP_PLAN.name} includes, talk to our team.` },
  { q: 'Can I switch plans anytime?', a: 'Yes. You can move to a larger or smaller plan from your workspace billing settings as your usage changes.' },
  { q: 'Can data stay in our region?', a: 'Yes. Choose US, EU or India residency, or run the edge relay inside your own VPC so raw events never leave your network.' },
  { q: 'Is there a self-hosted option?', a: 'Self-hosted edge relays and single-tenant deployments are available by custom agreement. Talk to our team.' },
  { q: 'Do you offer discounts?', a: 'We offer startup, education and non-profit programmes, and country-based Fair Pricing is being prepared.' },
];

/* ========================================================== 11. FINAL CTA */

function FinalCta() {
  return (
    <section className="l3-final" data-section="final" id="get-started">
      <Scene kind="globe" speed={0.035} distance={6.4} className="l3-final-scene" />
      <div className="l3-final-shade" aria-hidden="true" />
      <div className="l3-chip-float l3-cf-a" aria-hidden="true"><Icon d={P.click} size={14} /> Event captured</div>
      <div className="l3-chip-float l3-cf-b" aria-hidden="true"><Icon d={P.radar} size={14} /> Anomaly flagged</div>
      <div className="l3-chip-float l3-cf-c" aria-hidden="true"><Icon d={P.workflow} size={14} /> Workflow triggered</div>
      <div className="lpx-container l3-final-in">
        <Reveal>
          <span className="l3-kicker"><i />Get started</span>
          <h2 className="l3-h2 l3-final-h"><Words text="Every Action Counts." accent="Start Capturing Today." /></h2>
          <p className="l3-lead">Create a free workspace, install one SDK and see your first events in minutes. No credit card required.</p>
          <div className="l3-actions l3-actions-c">
            <Btn lg to={SIGNUP_URL}>Start Your Free Workspace</Btn>
            <Btn lg kind="ghost" to="/contact-us">Talk To Our Team</Btn>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------------------------- sticky CTA */

function StickyCta() {
  const { openAuth } = useModals();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => {
      const y = window.scrollY;
      const nearEnd = window.innerHeight + y > document.documentElement.scrollHeight - 1100;
      setShow(y > 700 && !nearEnd);
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  return (
    <div className="l7-sticky" data-show={show} aria-hidden={!show}>
      <span className="l7-sticky-text"><span className="l7-dot" /> Start your {TRIAL_LABEL}</span>
      <div className="l7-sticky-actions">
        <button type="button" className="l7-btn l7-btn-ghost" tabIndex={show ? 0 : -1} onClick={() => scrollToId('pricing')}>Pricing</button>
        <button type="button" className="l7-btn l7-btn-primary" tabIndex={show ? 0 : -1} onClick={() => openAuth('signup')}>Get Started Free</button>
      </div>
    </div>
  );
}

export default function VetraLandingPage() {
  usePageMeta('The Vetra Platform: Product Tour', 'See the whole Vetra platform on one page: automatic capture, AI anomaly detection, workflow automation, integrations, a live demo and pricing.', { keywords: ['vetra platform', 'user activity analytics platform', 'workflow automation analytics'] });
  useJsonLd('software', softwareLd('Vetra Activity Analytics', `User activity analytics, AI insights and workflow automation. ${PAID_PLAN_NAMES} plans with a ${TRIAL_LABEL}.`));
  const [tab, setTab] = useState('auto');
  const openFeature = (k: string) => { setTab(k); scrollToId('showcase'); };
  return (
    <div className="vx l7 l3">
      <Hero />
      <Ticker />
      <Demo />
      <Engine openFeature={openFeature} />
      <Showcase tab={tab} setTab={setTab} />
      <Integrations />
      <HowItWorks />
      <Compare />
      <Audience />
      <section className="l3-sec l3-pricing" data-section="pricing" id="pricing">
        <div className="lpx-container">
          <Head center kicker="Pricing" title="Start Free." accent="Scale When You Are Ready." lead={`The same plans as our pricing page and the app: a ${TRIAL_LABEL}, then ${PAID_PLAN_NAMES}, billed monthly.`} />
          <PlanCards />
          <FairPricePromo className="mt-6" />
        </div>
      </section>
      <section className="l3-sec l3-faq" data-section="faq" id="faq">
        <div className="lpx-container l3-faq-in">
          <Head center kicker="FAQ" title="Frequently Asked" accent="Questions" lead="Quick answers about setup, pricing, security and support. Can’t find yours? Our team is one message away." />
          <FaqList items={FAQ_ITEMS} />
        </div>
      </section>
      <FinalCta />
      <StickyCta />
      <PromoPopup onExplore={() => scrollToId('showcase')} />
      <LandingFooter />
    </div>
  );
}
