import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChartColumn, Check, Copy, Filter, Fingerprint, GitMerge, Package, Send, UserRound, Webhook, Workflow, Zap } from 'lucide-react';

/* "Step by step" section of /landing_page: four interactive step cards on the left, a product window on the
   right that changes with the active step. The active card's bar fills over 6s and then moves to the next
   step; hovering the section pauses it, clicking a card holds that step until the pointer leaves.
   All screens are illustrations with sample data. Styles: .sb-* in landing.css. */

const STEPS = [
  { key: 'install', n: 'Install', time: 'Day 1', Icon: Package, body: 'Add a single package to your web, mobile or server application and paste your project key. Auto-capture starts immediately and sensitive fields are masked on the device.' },
  { key: 'shape', n: 'Shape', time: 'Week 1', Icon: GitMerge, body: 'Register the five to ten events that matter most as typed schemas in code. Connect identity after login and group users by account.' },
  { key: 'build', n: 'Build', time: 'Week 2', Icon: ChartColumn, body: 'Create one dashboard per business outcome and set alerts on the metrics that matter. AI anomaly detection watches everything else.' },
  { key: 'automate', n: 'Automate', time: 'Month 1', Icon: Workflow, body: 'Turn the most common responses into playbooks, then roll out to more teams, products and regions.' },
] as const;

const STEP_MS = 6000;

export function StepsBento({ head, cta }: { head: ReactNode; cta: ReactNode }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const auto = !reduce && !held;
  const paused = hover || !visible;
  const next = () => setActive((a) => (a + 1) % STEPS.length);
  const step = STEPS[active];

  return (
    <section ref={ref} className="sb" data-section="workflow" id="how-it-works"
      onPointerEnter={() => setHover(true)} onPointerLeave={() => { setHover(false); setHeld(false); }}>
      <div className="sb-in">
        <div className="sb-left">
          {head}
          <ol className="sb-steps" aria-label="Rollout steps">
            {STEPS.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.key}>
                  <button type="button" className="sb-card" data-on={on} aria-expanded={on} aria-controls="sb-window"
                    onClick={() => { setActive(i); setHeld(true); }}>
                    <span className="sb-card-top">
                      <span className="sb-ic"><s.Icon className="h-[18px] w-[18px]" /></span>
                      <span className="sb-num">0{i + 1}</span>
                      <b className="sb-title">{s.n}</b>
                      <span className="sb-pill">{s.time}</span>
                    </span>
                    <span className="sb-body"><span><span className="sb-body-in">{s.body}</span></span></span>
                    {on && auto && (
                      <span className="sb-prog" aria-hidden="true">
                        <i key={`${active}`} style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }} onAnimationEnd={next} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="sb-cta">{cta}</div>
        </div>

        <div className="sb-window" id="sb-window" aria-live="polite">
          <div className="sb-chrome">
            <span className="sb-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="sb-url">app.vetra.oxo1.com <em>/</em> <b>{step.key}</b></span>
            <span className="sb-live"><i /> Live</span>
          </div>
          <div className="sb-screen">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step.key} className="sb-pane"
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, x: -14 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
                {active === 0 && <InstallPane />}
                {active === 1 && <ShapePane />}
                {active === 2 && <BuildPane />}
                {active === 3 && <AutomatePane />}
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="sb-note">Illustration with sample data.</p>
        </div>
      </div>
    </section>
  );
}

/* ---- Step 1: SDK snippet + live event stream ---- */
const SNIPPET = [
  "import { init } from '@vetra/sdk';",
  "const vetra = init({ projectKey: 'pk_live_8f2a' });",
  "vetra.track('checkout.completed', { plan: 'growth' });",
];
const EVENTS = [
  { name: 'checkout.completed', body: '{ "amount": 4900, "currency": "INR" }', ms: 9 },
  { name: 'user.identified', body: '{ "user_id": "usr_4f19", "plan": "growth" }', ms: 7 },
  { name: 'page.viewed', body: '{ "path": "/pricing", "ref": "ads" }', ms: 11 },
  { name: 'feature.used', body: '{ "feature": "funnels", "count": 3 }', ms: 8 },
];

function InstallPane() {
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [n, setN] = useState(3);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setN((v) => v + 1), 1400);
    return () => window.clearInterval(id);
  }, [reduce]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(SNIPPET.join('\n')); } catch { /* clipboard blocked: still confirm */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  const rows = Array.from({ length: 4 }, (_, i) => n - i).map((k) => ({ k, ...EVENTS[k % EVENTS.length] }));
  return (
    <div className="sb-install">
      <div className="sb-code">
        <div className="sb-code-head">
          <span>index.ts</span>
          <button type="button" className="sb-copy" onClick={copy} aria-label="Copy the code snippet">
            {copied ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy</>}
          </button>
        </div>
        <pre><code>{SNIPPET.map((l, i) => <span key={i} className="sb-line"><i>{i + 1}</i>{l}</span>)}</code></pre>
      </div>
      <div className="sb-stream">
        <div className="sb-stream-head"><span><Zap className="h-3.5 w-3.5" /> Incoming events</span><span className="sb-badge">&lt; 12ms latency</span></div>
        <ul>
          {rows.map((r) => (
            <li key={r.k}>
              <span className="sb-ok">200 OK</span>
              <b>{r.name}</b>
              <code>{r.body}</code>
              <span className="sb-ms">{r.ms}ms</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---- Step 2: identity resolution ---- */
const SOURCES = [
  { id: 'anon_8921x', ev: 'page.viewed · /pricing' },
  { id: 'stripe_cus_44', ev: 'payment.succeeded' },
  { id: 'priya@acme.in', ev: 'user.logged_in' },
];
function ShapePane() {
  return (
    <div className="sb-shape">
      <div className="sb-sources">
        {SOURCES.map((s) => (
          <div key={s.id} className="sb-src"><Fingerprint className="h-4 w-4" /><span><b>{s.id}</b><small>{s.ev}</small></span></div>
        ))}
      </div>
      <svg className="sb-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {[16.7, 50, 83.3].map((y, i) => (
          <g key={i}>
            <path d={`M0 ${y} C50 ${y} 50 50 100 50`} className="sb-link-base" vectorEffect="non-scaling-stroke" />
            <path d={`M0 ${y} C50 ${y} 50 50 100 50`} className="sb-link-flow" vectorEffect="non-scaling-stroke" style={{ animationDelay: `${i * -0.4}s` }} />
          </g>
        ))}
      </svg>
      <div className="sb-profile">
        <div className="sb-profile-head"><span className="sb-avatar"><UserRound className="h-4 w-4" /></span><span><b>Unified Profile</b><small>3 identities merged</small></span></div>
        <dl>
          <div><dt>user_id</dt><dd>usr_4f19</dd></div>
          <div><dt>LTV</dt><dd>₹1,24,000</dd></div>
          <div><dt>Plan Tier</dt><dd>Growth</dd></div>
          <div><dt>Region</dt><dd>India · Mumbai</dd></div>
        </dl>
        <span className="sb-schema"><Check className="h-3.5 w-3.5" /> Schema v3 · 0 violations</span>
      </div>
    </div>
  );
}

/* ---- Step 3: funnel + retention ---- */
const FUNNEL = [
  { n: 'Signup', v: 12480, p: 100 },
  { n: 'Activated', v: 7987, p: 64 },
  { n: 'Paid', v: 2870, p: 23 },
];
const RETENTION = [100, 74, 62, 55, 51, 48, 46, 45];
function BuildPane() {
  const [hot, setHot] = useState(1);
  const pts = RETENTION.map((v, i) => `${(i / (RETENTION.length - 1)) * 300},${90 - (v / 100) * 80}`).join(' ');
  return (
    <div className="sb-build">
      <div className="sb-metrics"><span className="sb-metric">+34% Activation</span><span className="sb-metric">99.98% Delivery</span><span className="sb-metric sb-metric-soft"><Filter className="h-3.5 w-3.5" /> Last 30 days</span></div>
      <div className="sb-funnel">
        {FUNNEL.map((f, i) => (
          <button type="button" key={f.n} className="sb-fbar" data-on={i === hot} onPointerEnter={() => setHot(i)} onFocus={() => setHot(i)} onClick={() => setHot(i)}>
            <span className="sb-fbar-label"><b>{f.n}</b><span>{f.v.toLocaleString('en-IN')} · {f.p}%</span></span>
            <span className="sb-fbar-track"><i style={{ transform: `scaleX(${f.p / 100})`, animationDelay: `${i * 0.12}s` }} /></span>
            {i > 0 && <small className="sb-drop">−{FUNNEL[i - 1].p - f.p}% drop-off from {FUNNEL[i - 1].n}</small>}
          </button>
        ))}
      </div>
      <div className="sb-retention">
        <div className="sb-ret-head"><b>Weekly Retention</b><span>45% at week 8</span></div>
        <svg viewBox="0 0 300 96" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sb-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#818CF8" stopOpacity=".35" /><stop offset="1" stopColor="#818CF8" stopOpacity="0" /></linearGradient>
          </defs>
          <polygon points={`0,96 ${pts} 300,96`} fill="url(#sb-area)" />
          <polyline points={pts} className="sb-spark" fill="none" />
        </svg>
      </div>
    </div>
  );
}

/* ---- Step 4: automation playbook ---- */
const NODES = [
  { kind: 'Trigger', label: 'High-Intent Event', sub: 'pricing.viewed × 3 in 24h', Icon: Zap },
  { kind: 'Condition', label: 'Enterprise Plan', sub: 'account.seats ≥ 50', Icon: Filter },
  { kind: 'Action', label: 'Sync to Slack & Webhook', sub: '#enterprise-leads · POST /crm', Icon: Send },
];
const LOG = ['Trigger matched · acme.in', 'Condition passed · 120 seats', 'Slack #enterprise-leads · sent', 'Webhook POST /crm · 200 OK'];
function AutomatePane() {
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);
  const [lines, setLines] = useState(reduce ? LOG.length : 0);
  useEffect(() => {
    if (reduce) return;
    setLines(0);
    const ids = LOG.map((_, i) => window.setTimeout(() => setLines(i + 1), 450 + i * 520));
    return () => ids.forEach((t) => window.clearTimeout(t));
  }, [run, reduce]);
  return (
    <div className="sb-auto">
      <div className="sb-flow" key={run}>
        {NODES.map((nd, i) => (
          <div key={nd.kind} className="sb-node-wrap">
            <div className="sb-node" style={{ animationDelay: `${i * 0.5}s` }}>
              <span className="sb-node-ic"><nd.Icon className="h-4 w-4" /></span>
              <span><small>{nd.kind}</small><b>{nd.label}</b><em>{nd.sub}</em></span>
            </div>
            {i < NODES.length - 1 && (
              <span className="sb-conn" aria-hidden="true"><span className="sb-packet" style={{ animationDelay: `${i * 0.5}s` }}><i /></span></span>
            )}
          </div>
        ))}
      </div>
      <div className="sb-log">
        <div className="sb-log-head"><span><Webhook className="h-3.5 w-3.5" /> Run log</span>
          <button type="button" className="sb-copy" onClick={() => setRun((r) => r + 1)}><Zap className="h-3.5 w-3.5" /> Run Playbook</button>
        </div>
        <ul>{LOG.slice(0, lines).map((l) => <li key={`${run}-${l}`}><Check className="h-3.5 w-3.5" /> {l}</li>)}</ul>
      </div>
    </div>
  );
}
