/**
 * Page-hero visuals: a library of content-specific, interactive 3D scenes (no canvas, no particles,
 * nothing that spins in a circle). Every scene is built from the shared kit in Interactive3D.tsx:
 * pointer tilt with spring physics and layered parallax depth, draggable nodes / cards / scrubbers and
 * 3D flip tiles. Each page's scene is picked from its topic (sceneFor), so analytics pages get
 * dashboards and streams, developer pages get code and architecture layers, security pages get trust
 * controls, pricing pages get the ROI estimator, and so on; within a topic the path picks the variant,
 * so neighbouring pages rarely repeat the same visual.
 *
 * Sizing is in container-query units (cqw) so a scene works from a 300px phone box to a 520px hero.
 */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { m as motion, useReducedMotion } from 'framer-motion';
import {
  Activity, ArrowRight, BarChart3, Bell, BrainCircuit, CheckCircle2, CircleDollarSign, Code2, Database, Fingerprint, Gauge, Headphones,
  KeyRound, Layers, Lock, Mail, MousePointer2, MousePointerClick, Server, ShieldCheck, MessageSquare, Sparkles, Users, Webhook, Zap, type LucideIcon,
} from 'lucide-react';
import { cn, hash } from '../../lib/utils';
import { DragBoard, Depth, FlipTile, Panel, TiltSurface, useInView, useTicker } from './Interactive3D';

export const SCENES = [
  'dashboard', 'stream', 'layers', 'pipeline', 'kpis', 'shield', 'roi', 'code', 'funnel', 'heatmap', 'replay', 'bars', 'deck', 'regions', 'journey', 'support',
] as const;
export type SceneName = (typeof SCENES)[number];

export const SCENE_LABEL: Record<SceneName, string> = {
  dashboard: 'Live analytics dashboard', stream: 'Live event stream', layers: 'SDK and API architecture layers', pipeline: 'Draggable workflow pipeline',
  kpis: 'Flip cards with key metrics', shield: 'Security and trust controls', roi: 'Interactive pricing and ROI estimator', code: 'SDK code and API response',
  funnel: 'Conversion funnel', heatmap: 'Click heatmap', replay: 'Session replay with timeline scrubber', bars: 'Metric city', deck: 'Swipeable insight cards',
  regions: 'Data residency routing', journey: 'Customer journey steps', support: 'Support ticket queue',
};

/** Accent sets (primary, secondary, highlight), all from the brand indigo / violet / blue range. */
export const PALETTES = [
  ['#6366f1', '#818cf8', '#4338ca'],
  ['#4f46e5', '#a78bfa', '#0ea5e9'],
  ['#4338ca', '#6366f1', '#38bdf8'],
  ['#7c3aed', '#6366f1', '#3b82f6'],
  ['#6366f1', '#8b5cf6', '#06b6d4'],
  ['#3730a3', '#818cf8', '#a78bfa'],
] as const;
type Palette = (typeof PALETTES)[number];

/** Hand-picked scenes for the core pages. */
const PATH_SCENES: Record<string, [SceneName, number]> = {
  '/features': ['dashboard', 0], '/solutions': ['deck', 2], '/sdks': ['code', 4], '/docs': ['pipeline', 0], '/case-studies': ['kpis', 1],
  '/pricing': ['roi', 2], '/about': ['journey', 2], '/about/careers': ['deck', 3], '/about/security': ['shield', 1], '/analytics/architecture': ['layers', 0],
  '/analytics/how-it-works': ['pipeline', 4], '/analytics': ['dashboard', 2], '/contact-us': ['support', 0], '/about/partners': ['pipeline', 3],
  '/resources/status': ['stream', 1], '/resources/sitemap': ['layers', 5], '/about/recognition': ['kpis', 3], '/pricing/deals_and_offers': ['roi', 1],
};

/** Topic → the scenes that suit it. First match wins; order is most specific first. */
const TOPICS: [RegExp, SceneName[]][] = [
  [/replay|session|recording/, ['replay', 'heatmap']],
  [/heatmap|click|scroll-depth|rage/, ['heatmap', 'replay']],
  [/funnel|conversion|checkout|cohort|retention|churn/, ['funnel', 'journey', 'kpis']],
  [/journey|path|onboarding|lifecycle/, ['journey', 'funnel']],
  [/alert|anomal|real-?time|live|status|incident|monitor|stream|event/, ['stream', 'dashboard']],
  [/workflow|webhook|automation|trigger|playbook/, ['pipeline', 'stream']],
  [/security|trust|privacy|gdpr|hipaa|soc|iso|complian|encrypt|pii|mask|legal|terms|cookie|policy|disclosure|ethic|whistle|dpa|agreement|consent|audit/, ['shield', 'regions', 'layers']],
  [/residency|region|edge|global|locations|office/, ['regions', 'layers']],
  [/sdk|api|docs?\b|docs\/|developer|integration|sandbox|changelog|gateway|webhook|quickstart|react|node|python|java|swift|flutter|kotlin/, ['code', 'layers', 'pipeline']],
  [/architecture|platform|warehouse|stack|infrastructure/, ['layers', 'code']],
  [/pricing|price|plan|billing|deal|offer|sale|discount|roi|cost|invoice|procurement/, ['roi', 'kpis', 'deck']],
  [/case-stud|customer|success|testimonial|award|recognition|investor|report|esg|sustainab/, ['kpis', 'bars', 'deck']],
  [/support|help|contact|ticket|faq|feedback|complaint|speak-up|concern|enquir/, ['support', 'pipeline']],
  [/partner|vendor|affiliate|reseller|marketplace|ecosystem|portal|community|academy/, ['pipeline', 'deck', 'journey']],
  [/career|team|about|story|mission|vision|values|leadership|culture|newsroom|media|press/, ['journey', 'deck', 'kpis']],
  [/resource|blog|insight|guide|whitepaper|webinar|event|library/, ['deck', 'dashboard']],
  [/solution|industr|saas|commerce|fintech|health|gaming|media|education|logistic|insurance|manufactur|government/, ['dashboard', 'funnel', 'kpis', 'bars']],
  [/feature|analytics|dashboard|metric|insight|report|segment|ai|query/, ['dashboard', 'kpis', 'heatmap', 'funnel', 'bars']],
];

export function sceneFor(key: string, offset = 0): { scene: SceneName; palette: number } {
  const fixed = PATH_SCENES[key];
  if (fixed && offset === 0) return { scene: fixed[0], palette: fixed[1] };
  const h = hash(key);
  const path = key.toLowerCase();
  const pool = TOPICS.find(([re]) => re.test(path))?.[1] ?? SCENES;
  return { scene: pool[(h + offset) % pool.length], palette: ((h >>> 5) + offset) % PALETTES.length };
}

/* ------------------------------------------------------------------------------------------ */
/* Shared bits                                                                                  */
/* ------------------------------------------------------------------------------------------ */

const css = (o: Record<string, string | number>) => o as CSSProperties;
const label = (scene: SceneName) => `Interactive 3D illustration: ${SCENE_LABEL[scene]}`;

/** Small floating chip on a depth layer. */
function Chip({ icon: Ico, title, value, tone, className, d = 0 }: { icon: LucideIcon; title: string; value: string; tone: string; className?: string; d?: number }) {
  return (
    <Panel className={cn('i3-float flex items-center gap-[2cqw] px-[2.6cqw] py-[2cqw]', className)} style={css({ '--d': `${d}s` })}>
      <span className="flex h-[7cqw] w-[7cqw] shrink-0 items-center justify-center rounded-[1.8cqw] text-white" style={{ background: tone }}><Ico className="h-[4cqw] w-[4cqw]" /></span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[2.6cqw] text-muted">{title}</span>
        <span className="block truncate whitespace-nowrap font-mono text-[3.8cqw] font-bold text-fg">{value}</span>
      </span>
    </Panel>
  );
}

function WindowBar({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-[1.2cqw] border-b border-line px-[3cqw] py-[2cqw]">
      <i className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-rose-400" /><i className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-amber-400" /><i className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-emerald-400" />
      <span className="ml-[1.5cqw] truncate text-[2.6cqw] font-semibold text-muted">{title}</span>
    </div>
  );
}

function Box({ children, className, scene }: { children: ReactNode; className?: string; scene: SceneName }) {
  const { ref } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={cn('@container relative aspect-square w-full select-none', className)} role="img" aria-label={label(scene)}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Scenes                                                                                       */
/* ------------------------------------------------------------------------------------------ */

const LINE = 'M0 70 L14 62 L28 66 L42 48 L56 52 L70 34 L84 38 L100 18';

function Dashboard({ p }: { p: Palette }) {
  return (
    <Box scene="dashboard">
      <TiltSurface>
        <Depth z={0} className="inset-x-[4%] bottom-[16%] top-[10%]">
          <Panel className="h-full overflow-hidden">
            <WindowBar title="Product analytics · Last 30 days" />
            <div className="grid grid-cols-3 gap-[2cqw] px-[3cqw] pt-[3cqw]">
              {[['Active users', '24.8k'], ['Conversion', '6.2%'], ['Sessions', '183k']].map(([l, v]) => (
                <div key={l} className="rounded-[1.6cqw] border border-line px-[2cqw] py-[1.6cqw]">
                  <p className="truncate text-[2.3cqw] text-muted">{l}</p>
                  <p className="font-mono text-[3.6cqw] font-bold">{v}</p>
                </div>
              ))}
            </div>
            <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="mx-[3cqw] mt-[3cqw] h-[42%] w-[calc(100%-6cqw)]" aria-hidden="true">
              {[20, 40, 60].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} className="stroke-line" strokeWidth=".4" />)}
              <path d={`${LINE} L100 80 L0 80Z`} fill={p[0]} opacity=".12" />
              <path d={LINE} fill="none" stroke={p[0]} strokeWidth="1.6" vectorEffect="non-scaling-stroke" pathLength={1} className="i3-draw" strokeLinejoin="round" />
            </svg>
          </Panel>
        </Depth>
        <Depth z={70} className="right-0 top-[3%] w-[44%]"><Chip icon={Users} title="Active now" value="1,284" tone={p[0]} /></Depth>
        <Depth z={45} className="bottom-[4%] left-[2%] w-[46%]">
          <Panel className="i3-float px-[2.6cqw] py-[2.2cqw]" style={css({ '--d': '-2s' })}>
            <p className="text-[2.5cqw] text-muted">Signups by channel</p>
            <div className="mt-[1.4cqw] flex h-[10cqw] items-end gap-[1.4cqw]">
              {[46, 72, 58, 90, 66, 80].map((h, i) => <span key={i} className="i3-grow flex-1 rounded-t-[0.8cqw]" style={css({ height: `${h}%`, background: p[i % 2], '--d': `${i * -0.5}s` })} />)}
            </div>
          </Panel>
        </Depth>
        <Depth z={95} className="bottom-[10%] right-[4%] w-[40%]"><Chip icon={Sparkles} title="AI insight" value="+18% WoW" tone={p[2]} d={-1.2} /></Depth>
      </TiltSurface>
    </Box>
  );
}

const EVENTS: [LucideIcon, string, string][] = [
  [MousePointerClick, 'button_click', 'checkout · /cart'], [Users, 'signup_completed', 'plan: pro'], [Activity, 'page_view', '/pricing'],
  [Zap, 'workflow_fired', 'churn-risk → email'], [Fingerprint, 'identify', 'user_8842'], [CircleDollarSign, 'payment_succeeded', '$149.00'],
  [Bell, 'alert_raised', 'error rate > 2%'], [Database, 'export_synced', 'warehouse · 4,120 rows'],
];

function Stream({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  useTicker(on && !reduce, 1500, () => setK((v) => v + 1));
  const rows = Array.from({ length: 6 }, (_, i) => ({ n: k - i, e: EVENTS[(((k - i) % EVENTS.length) + EVENTS.length) % EVENTS.length] }));
  return (
    <div ref={ref} className="@container relative aspect-square w-full select-none" role="img" aria-label={label('stream')}>
      <TiltSurface>
        <Depth z={0} className="inset-x-[6%] bottom-[8%] top-[12%]">
          <Panel className="h-full overflow-hidden">
            <WindowBar title="Live event stream" />
            <ul className="space-y-[1.6cqw] p-[3cqw]">
              {rows.map(({ n, e: [Ico, name, meta] }, i) => (
                <li key={n} className={cn('flex items-center gap-[2cqw] rounded-[1.6cqw] border border-line bg-bg/60 px-[2cqw] py-[1.6cqw]', i === 0 && 'i3-row-in')} style={{ opacity: 1 - i * 0.13 }}>
                  <span className="flex h-[6cqw] w-[6cqw] shrink-0 items-center justify-center rounded-[1.4cqw] text-white" style={{ background: p[i % 3] }}><Ico className="h-[3.4cqw] w-[3.4cqw]" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[2.9cqw] font-semibold">{name}</span>
                    <span className="block truncate text-[2.4cqw] text-muted">{meta}</span>
                  </span>
                  <span className="font-mono text-[2.3cqw] text-subtle">{i === 0 ? 'now' : `${i * 2}s`}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Depth>
        <Depth z={80} className="right-0 top-[2%] w-[46%]"><Chip icon={Gauge} title="Throughput" value="12,480/s" tone={p[0]} /></Depth>
        <Depth z={55} className="bottom-0 left-0 w-[42%]"><Chip icon={Zap} title="p50 latency" value="4.1 ms" tone={p[2]} d={-2} /></Depth>
      </TiltSurface>
    </div>
  );
}

const LAYERS: [LucideIcon, string, string][] = [
  [Code2, 'SDKs', 'Web · iOS · Android'], [Webhook, 'Ingest API', 'REST · batch · webhooks'], [Server, 'Edge', '3 regions · <5 ms'], [Database, 'Warehouse', 'BigQuery · Snowflake'],
];

function Layers3D({ p }: { p: Palette }) {
  const [open, setOpen] = useState(false);
  const gap = open ? 15 : 9.5;
  return (
    <Box scene="layers">
      <TiltSurface max={10}>
        <div className="absolute inset-0 flex items-center justify-center" onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} onClick={() => setOpen((v) => !v)}>
          <div className="relative h-[46cqw] w-[46cqw] [transform-style:preserve-3d] [transform:translateY(12cqw)_rotateX(58deg)_rotateZ(-38deg)]">
            {LAYERS.map(([Ico, name, meta], i) => (
              <div key={name} className="i3-slab absolute inset-0 rounded-[3cqw] p-[0.5cqw] shadow-[0_3cqw_6cqw_-2cqw_rgb(15_23_42/.45)]"
                style={{ transform: `translateZ(${i * gap}cqw)`, background: `linear-gradient(135deg, ${p[i % 3]}, ${p[(i + 1) % 3]})` }}>
                <div className="flex h-full w-full flex-col justify-end rounded-[2.6cqw] bg-card/90 p-[3cqw] dark:bg-slate-900/85">
                  <span className="flex items-center gap-[1.6cqw]"><Ico className="h-[4.4cqw] w-[4.4cqw]" style={{ color: p[i % 3] }} /><b className="text-[3.6cqw]">{name}</b></span>
                  <span className="mt-[0.6cqw] text-[2.5cqw] text-muted">{meta}</span>
                </div>
              </div>
            ))}
            <span className="i3-packet absolute left-[46%] top-[46%] h-[5cqw] w-[5cqw] rounded-[1.2cqw] shadow-[0_0_3cqw_currentColor]" style={css({ background: p[2], color: p[2], '--rise': `${3 * gap}cqw` })} />
          </div>
        </div>
        <Depth z={60} className="right-[2%] top-[4%] w-[42%]"><Chip icon={Layers} title={open ? 'Layers apart' : 'Hover or tap'} value="4-layer stack" tone={p[0]} /></Depth>
      </TiltSurface>
    </Box>
  );
}

function Pipeline({ p }: { p: Palette }) {
  const node = (Ico: LucideIcon, kind: string, title: string, tone: string) => (
    <Panel className="flex w-[40cqw] items-center gap-[2cqw] px-[2.4cqw] py-[2cqw]">
      <span className="flex h-[7cqw] w-[7cqw] shrink-0 items-center justify-center rounded-[1.8cqw] text-white" style={{ background: tone }}><Ico className="h-[4cqw] w-[4cqw]" /></span>
      <span className="min-w-0 leading-tight"><span className="block text-[2.3cqw] uppercase tracking-wider text-muted">{kind}</span><span className="block truncate text-[3.2cqw] font-semibold">{title}</span></span>
    </Panel>
  );
  return (
    <Box scene="pipeline">
      <TiltSurface max={6} idle={false}>
        <Panel className="absolute inset-[3%] overflow-hidden !bg-card/60 bg-[radial-gradient(var(--line)_1px,transparent_1px)] [background-size:4cqw_4cqw] dark:!bg-slate-900/50">
          <DragBoard
            accent={p[0]}
            nodes={[
              { id: 't', x: 28, y: 18, content: node(Activity, 'Trigger', 'Visits pricing', p[0]) },
              { id: 'c', x: 71, y: 40, content: node(BrainCircuit, 'Condition', 'Churn risk > 0.8', p[1]) },
              { id: 'a', x: 29, y: 64, content: node(Mail, 'Action', 'Win-back email', p[2]) },
              { id: 's', x: 71, y: 84, content: node(MessageSquare, 'Notify', '#success-team', p[0]) },
            ]}
            links={[['t', 'c'], ['c', 'a'], ['a', 's']]}
          />
          <p className="pointer-events-none absolute bottom-[2cqw] left-[3cqw] flex items-center gap-[1cqw] text-[2.4cqw] text-muted"><MousePointer2 className="h-[3cqw] w-[3cqw]" />Drag any step</p>
        </Panel>
      </TiltSurface>
    </Box>
  );
}

const KPIS: [LucideIcon, string, string, string][] = [
  [Users, 'Weekly active users', '+37%', 'Measured over 12 weeks after turning on behaviour alerts.'],
  [Gauge, 'Time to insight', '4 min', 'From question to answer with natural-language queries.'],
  [CircleDollarSign, 'Net revenue retention', '118%', 'Churn-risk workflows recovered at-risk accounts.'],
  [Zap, 'Workflows run', '412k', 'Automated actions fired from live behaviour this month.'],
];

function Kpis({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [flip, setFlip] = useState(-1);
  const [auto, setAuto] = useState(true);
  useTicker(on && auto && !reduce, 2600, () => setFlip((v) => (v + 1) % KPIS.length));
  return (
    <div ref={ref} className="@container relative aspect-square w-full select-none" aria-label={label('kpis')} role="group">
      <TiltSurface max={8}>
        <div className="absolute inset-[4%] grid grid-cols-2 gap-[3cqw] [transform-style:preserve-3d]">
          {KPIS.map(([Ico, l, v, back], i) => (
            <motion.div key={l} className="h-full [transform-style:preserve-3d]" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.5 }}>
              <div className="h-full [transform-style:preserve-3d]" style={{ transform: `translateZ(${(i % 2) * 30 + 10}px)` }}>
              <FlipTile
                className="h-full"
                label={l}
                flipped={flip === i}
                onToggle={() => { setAuto(false); setFlip((f) => (f === i ? -1 : i)); }}
                front={(
                  <Panel className="flex h-full flex-col justify-between p-[3cqw]">
                    <span className="flex items-start justify-between">
                      <span className="flex h-[8cqw] w-[8cqw] items-center justify-center rounded-[2cqw] text-white" style={{ background: p[i % 3] }}><Ico className="h-[4.6cqw] w-[4.6cqw]" /></span>
                      <span className="text-[2.3cqw] text-subtle">Tap ↻</span>
                    </span>
                    <svg viewBox="0 0 60 18" className="h-[7cqw] w-full" aria-hidden="true"><path d={`M0 ${16 - i} L12 ${12 + (i % 2) * 3} L24 13 L36 ${8 - i} L48 ${7 + (i % 3)} L60 ${2 + i}`} fill="none" stroke={p[i % 3]} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="i3-draw" /></svg>
                    <span><span className="block font-mono text-[7cqw] font-bold leading-none">{v}</span><span className="mt-[1cqw] block text-[2.7cqw] text-muted">{l}</span></span>
                  </Panel>
                )}
                back={(
                  <div className="flex h-full flex-col justify-between rounded-[3cqw] p-[3cqw] text-white shadow-lg" style={{ background: `linear-gradient(140deg, ${p[i % 3]}, ${p[(i + 2) % 3]})` }}>
                    <span className="text-[2.6cqw] font-semibold uppercase tracking-wider opacity-80">{l}</span>
                    <span className="text-[3cqw] leading-snug">{back}</span>
                  </div>
                )}
              />
              </div>
            </motion.div>
          ))}
        </div>
      </TiltSurface>
    </div>
  );
}

const CONTROLS = ['PII masked at the SDK', 'AES-256 at rest · TLS 1.3', 'SSO + SCIM provisioning', 'Region-locked storage', 'Audit log streaming'];

function Shield({ p }: { p: Palette }) {
  return (
    <Box scene="shield">
      <TiltSurface>
        <Depth z={0} className="inset-x-[6%] bottom-[8%] top-[18%]">
          <Panel className="relative h-full overflow-hidden" >
            <WindowBar title="Trust controls · all passing" />
            <ul className="space-y-[2cqw] p-[3.4cqw]">
              {CONTROLS.map((c, i) => (
                <li key={c} className="flex items-center gap-[2cqw] text-[3cqw]">
                  <CheckCircle2 className="i3-tick h-[4.4cqw] w-[4.4cqw] shrink-0 text-emerald-500" style={css({ '--d': `${i * 0.45}s` })} />{c}
                </li>
              ))}
            </ul>
            <span className="i3-scan pointer-events-none absolute inset-x-0 top-[12%] h-[8cqw] bg-gradient-to-b from-transparent via-indigo-500/15 to-transparent" style={css({ '--travel': '52cqw' })} aria-hidden="true" />
          </Panel>
        </Depth>
        <Depth z={90} className="right-[3%] top-[2%] w-[28%]">
          <svg viewBox="0 0 100 116" className="i3-float w-full drop-shadow-[0_2cqw_3cqw_rgb(79_70_229/.35)]" aria-hidden="true">
            <defs><linearGradient id="sc-shield" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={p[1]} /><stop offset="1" stopColor={p[2]} /></linearGradient></defs>
            <path d="M50 4 92 20v34c0 28-18 48-42 58C26 102 8 82 8 54V20Z" fill="url(#sc-shield)" />
            <path d="M33 58l12 12 23-26" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Depth>
        <Depth z={55} className="left-[2%] top-[3%] w-[44%]"><Chip icon={Lock} title="Encryption" value="AES-256" tone={p[0]} d={-1.5} /></Depth>
        <Depth z={70} className="bottom-0 right-[6%] w-[42%]"><Chip icon={KeyRound} title="Access" value="SSO · SCIM" tone={p[2]} d={-3} /></Depth>
      </TiltSurface>
    </Box>
  );
}

function Roi({ p }: { p: Palette }) {
  const [seats, setSeats] = useState(40);
  const cost = Math.round(29 + seats * 4.2);
  const value = Math.round(seats * 31);
  return (
    <Box scene="roi">
      <TiltSurface max={7} idle={false}>
        <Depth z={0} className="inset-x-[5%] bottom-[10%] top-[10%]">
          <Panel className="flex h-full flex-col p-[4cqw]">
            <p className="text-[2.6cqw] font-semibold uppercase tracking-wider text-muted">Estimate your plan</p>
            <label className="mt-[3cqw] block text-[3cqw]">
              <span className="flex justify-between"><span>Tracked team seats</span><b className="font-mono">{seats}</b></span>
              <input type="range" min={5} max={400} step={5} value={seats} onChange={(e) => setSeats(Number(e.target.value))} aria-label="Team seats"
                className="mt-[2cqw] h-[2cqw] w-full cursor-pointer touch-pan-y accent-indigo-600 dark:accent-indigo-400" />
            </label>
            <div className="mt-[4cqw] grid flex-1 grid-cols-2 items-end gap-[4cqw]">
              {[['Monthly cost', `$${cost.toLocaleString('en-US')}`, Math.max(6, (cost / value) * 100), p[1]], ['Value recovered', `$${value.toLocaleString('en-US')}`, 100, p[0]]].map(([l, v, h, c]) => (
                <div key={l as string} className="flex h-full flex-col justify-end">
                  <p className="font-mono text-[4.4cqw] font-bold">{v}</p>
                  <p className="mb-[1.4cqw] text-[2.5cqw] text-muted">{l}</p>
                  <div className="relative h-[60%] overflow-hidden rounded-[1.6cqw] bg-line/60">
                    <span className="absolute inset-x-0 bottom-0 rounded-[1.6cqw] transition-[height] duration-500" style={{ height: `${h}%`, background: c as string }} />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </Depth>
        <Depth z={80} className="right-0 top-[1%] w-[42%]"><Chip icon={BarChart3} title="Payback" value={`${Math.max(1, Math.round((cost / value) * 30))} days`} tone={p[2]} /></Depth>
      </TiltSurface>
    </Box>
  );
}

const SNIPPETS: Record<string, string[]> = {
  JavaScript: ["import { Vozango } from '@vozango/web';", '', "const vozango = Vozango.init('pk_live_…');", "vozango.track('checkout_started', {", '  plan: "pro", value: 149,', '});'],
  Python: ['from vozango import Vozango', '', "vozango = Vozango('sk_live_…')", 'vozango.track(', "  'checkout_started',", "  {'plan': 'pro', 'value': 149})"],
  cURL: ['curl https://api.vetra.oxo1.com/v1/track \\', "  -H 'Authorization: Bearer sk_live_…' \\", "  -d '{", '    "event": "checkout_started",', '    "plan": "pro"', "  }'"],
};

function Code({ p }: { p: Palette }) {
  const langs = Object.keys(SNIPPETS);
  const [lang, setLang] = useState(langs[0]);
  return (
    <Box scene="code">
      <TiltSurface max={9}>
        <Depth z={0} className="inset-x-[3%] bottom-[18%] top-[6%]">
          <div className="h-full overflow-hidden rounded-[3cqw] border border-white/10 bg-[#0b1020] text-slate-200 shadow-[0_3cqw_7cqw_-2cqw_rgb(15_23_42/.55)]">
            <div className="flex items-center gap-[1cqw] border-b border-white/10 px-[2.4cqw] py-[1.6cqw]">
              {langs.map((l) => (
                <button key={l} type="button" onClick={() => setLang(l)} className={cn('rounded-[1.2cqw] px-[2cqw] py-[0.8cqw] text-[2.5cqw] font-semibold transition-colors', l === lang ? 'bg-white/12 text-white' : 'text-slate-400 hover:text-white')}>{l}</button>
              ))}
            </div>
            <pre key={lang} className="i3-row-in overflow-hidden p-[3cqw] font-mono text-[2.75cqw] leading-[1.7]">
              {SNIPPETS[lang].map((line, i) => <div key={i} className="truncate"><span className="mr-[2cqw] text-slate-600">{i + 1}</span><span className={line.includes("'") || line.includes('"') ? 'text-sky-300' : 'text-slate-200'}>{line || ' '}</span></div>)}
            </pre>
          </div>
        </Depth>
        <Depth z={75} className="bottom-[2%] right-[3%] w-[50%]">
          <Panel className="i3-float p-[2.6cqw] font-mono text-[2.5cqw]">
            <p className="flex items-center gap-[1.4cqw] font-bold text-emerald-600 dark:text-emerald-400"><CheckCircle2 className="h-[3.4cqw] w-[3.4cqw]" />200 OK · 4 ms</p>
            <p className="mt-[1cqw] text-muted">{'{ "accepted": 1, "id": "evt_8f2…" }'}</p>
          </Panel>
        </Depth>
        <Depth z={50} className="bottom-[6%] left-[2%] w-[40%]"><Chip icon={Code2} title="Official SDKs" value="12 langs" tone={p[0]} d={-2} /></Depth>
      </TiltSurface>
    </Box>
  );
}

const STAGES: [string, number][] = [['Visited pricing', 100], ['Started trial', 62], ['Created project', 41], ['Invited a teammate', 28], ['Became paying', 19]];

function Funnel({ p }: { p: Palette }) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <Box scene="funnel">
      <TiltSurface max={9}>
        <Depth z={0} className="inset-x-[4%] bottom-[12%] top-[8%]">
          <Panel className="flex h-full flex-col p-[4cqw]">
            <p className="text-[2.6cqw] font-semibold uppercase tracking-wider text-muted">Trial → paid funnel</p>
            <ul className="mt-[3cqw] flex flex-1 flex-col justify-between">
              {STAGES.map(([l, v], i) => (
                <li key={l} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} onClick={() => setHover(i)} className="cursor-pointer">
                  <div className="flex justify-between text-[2.8cqw]"><span>{l}</span><b className="font-mono">{v}%</b></div>
                  <div className="mt-[1cqw] h-[4.4cqw] overflow-hidden rounded-[1.2cqw] bg-line/50">
                    <span className="i3-growx block h-full rounded-[1.2cqw] transition-opacity" style={css({ width: `${v}%`, background: p[i % 3], opacity: hover === null || hover === i ? 1 : 0.4, '--d': `${i * 0.12}s` })} />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </Depth>
        <Depth z={80} className="bottom-[1%] right-[2%] w-[48%]">
          <Chip icon={ArrowRight} title={hover && hover > 0 ? `Drop-off at step ${hover + 1}` : 'Biggest drop-off'} value={hover && hover > 0 ? `−${STAGES[hover - 1][1] - STAGES[hover][1]} pts` : '−38 pts'} tone={p[2]} />
        </Depth>
      </TiltSurface>
    </Box>
  );
}

function Heatmap({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  useTicker(on && !reduce, 1800, () => setT((v) => v + 1));
  const heat = (i: number) => {
    const x = i % 8, y = Math.floor(i / 8);
    const v = Math.exp(-((x - 5.5) ** 2 + (y - 1.5) ** 2) / 4) + 0.8 * Math.exp(-((x - 2) ** 2 + (y - 4) ** 2) / 3) + 0.25 * Math.sin(i * 1.7 + t);
    return Math.max(0, Math.min(1, v));
  };
  return (
    <div ref={ref} className="@container relative aspect-square w-full select-none" role="img" aria-label={label('heatmap')}>
      <TiltSurface max={10}>
        <Depth z={0} className="inset-x-[5%] bottom-[10%] top-[8%]">
          <Panel className="h-full overflow-hidden">
            <WindowBar title="Heatmap · /pricing" />
            <div className="relative p-[3cqw]">
              <div className="space-y-[2cqw] opacity-50" aria-hidden="true">
                <div className="h-[5cqw] w-[60%] rounded bg-line" /><div className="h-[3cqw] w-[80%] rounded bg-line" />
                <div className="grid grid-cols-3 gap-[2cqw] pt-[2cqw]">{[0, 1, 2].map((i) => <div key={i} className="h-[22cqw] rounded-[1.6cqw] border border-line" />)}</div>
              </div>
              <div className="absolute inset-[3cqw] grid grid-cols-8 gap-[0.8cqw]">
                {Array.from({ length: 48 }, (_, i) => {
                  const v = heat(i);
                  return <span key={i} className="rounded-[0.8cqw] transition-[opacity,transform] duration-700 hover:scale-110" style={{ background: v > 0.66 ? '#f43f5e' : v > 0.4 ? '#f59e0b' : p[0], opacity: 0.1 + v * 0.65 }} />;
                })}
              </div>
            </div>
          </Panel>
        </Depth>
        <Depth z={80} className="right-0 top-[1%] w-[44%]"><Chip icon={MousePointerClick} title="Top click target" value="Start trial" tone="#f43f5e" /></Depth>
        <Depth z={55} className="bottom-0 left-[3%] w-[40%]"><Chip icon={Activity} title="Scroll depth" value="68%" tone={p[0]} d={-2} /></Depth>
      </TiltSurface>
    </div>
  );
}

const CURSOR: [number, number][] = [[12, 20], [40, 26], [70, 22], [64, 52], [30, 58], [52, 78], [80, 80]];
const ACTIONS = ['Landed on /pricing', 'Read plan table', 'Hovered Pro plan', 'Opened FAQ', 'Compared features', 'Clicked “Start trial”', 'Completed signup'];

function Replay({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [pos, setPos] = useState(0.35);
  const [held, setHeld] = useState(false);
  useTicker(on && !held && !reduce, 60, () => setPos((v) => (v + 0.004) % 1));
  const f = pos * (CURSOR.length - 1), i = Math.floor(f), k = f - i;
  const a = CURSOR[i], b = CURSOR[Math.min(i + 1, CURSOR.length - 1)];
  const cx = a[0] + (b[0] - a[0]) * k, cy = a[1] + (b[1] - a[1]) * k;
  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos(Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width)));
  };
  return (
    <div ref={ref} className="@container relative aspect-square w-full select-none" role="group" aria-label={label('replay')}>
      <TiltSurface max={7} idle={false}>
        <Depth z={0} className="inset-x-[4%] bottom-[22%] top-[6%]">
          <Panel className="relative h-full overflow-hidden">
            <WindowBar title="Session replay · user_8842" />
            <div className="space-y-[2cqw] p-[3cqw] opacity-50" aria-hidden="true">
              <div className="h-[5cqw] w-[50%] rounded bg-line" /><div className="h-[3cqw] w-[75%] rounded bg-line" />
              <div className="grid grid-cols-3 gap-[2cqw] pt-[2cqw]">{[0, 1, 2].map((j) => <div key={j} className="h-[20cqw] rounded-[1.6cqw] border border-line" />)}</div>
            </div>
            <MousePointer2 className="absolute h-[5cqw] w-[5cqw] fill-white drop-shadow" style={{ left: `${cx}%`, top: `${cy}%`, color: p[2] }} />
          </Panel>
        </Depth>
        <Depth z={60} className="inset-x-[4%] bottom-[2%]">
          <Panel className="px-[3cqw] py-[2.4cqw]">
            <p className="truncate text-[2.8cqw]"><b>{ACTIONS[i]}</b> <span className="text-muted">· 0:{String(Math.round(pos * 48)).padStart(2, '0')} / 0:48</span></p>
            <div
              className="relative mt-[2cqw] h-[5cqw] cursor-pointer touch-none"
              onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); scrub(e); }}
              onPointerMove={(e) => held && scrub(e)}
              onPointerUp={() => setHeld(false)}
              onPointerCancel={() => setHeld(false)}
              role="slider" aria-label="Replay timeline" aria-valuemin={0} aria-valuemax={48} aria-valuenow={Math.round(pos * 48)} tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'ArrowRight') setPos((v) => Math.min(0.999, v + 0.05)); if (e.key === 'ArrowLeft') setPos((v) => Math.max(0, v - 0.05)); }}
            >
              <span className="absolute inset-x-0 top-1/2 h-[1.2cqw] -translate-y-1/2 rounded-full bg-line" />
              <span className="absolute left-0 top-1/2 h-[1.2cqw] -translate-y-1/2 rounded-full" style={{ width: `${pos * 100}%`, background: p[0] }} />
              {CURSOR.map((_, j) => <span key={j} className="absolute top-1/2 h-[2cqw] w-[0.6cqw] -translate-y-1/2 rounded bg-subtle/60" style={{ left: `${(j / (CURSOR.length - 1)) * 100}%` }} />)}
              <span className="absolute top-1/2 h-[4.4cqw] w-[4.4cqw] -translate-x-1/2 -translate-y-1/2 rounded-[1.2cqw] border-2 border-white shadow" style={{ left: `${pos * 100}%`, background: p[0] }} />
            </div>
          </Panel>
        </Depth>
      </TiltSurface>
    </div>
  );
}

/** Isometric "metric city": bars rise and fall (CSS 3D, styles .bar3d in index.css). */
function BarCity({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [hs, setHs] = useState(() => Array.from({ length: 25 }, (_, i) => 14 + ((i * 37) % 52)));
  useTicker(on && !reduce, 1700, () => setHs((prev) => prev.map((v, i) => Math.min(78, Math.max(8, v + (((i * 13 + v) % 7) - 3) * 6)))));
  return (
    <div ref={ref} className="@container relative aspect-square w-full" role="img" aria-label={label('bars')}>
      <TiltSurface max={10}>
        <div className="absolute inset-0 flex items-center justify-center [perspective:1600px] [transform-style:preserve-3d]">
          <div className="relative [transform-style:preserve-3d] [transform:rotateX(58deg)_rotateZ(-45deg)]" style={{ width: '58cqw', height: '58cqw' }}>
            <div className="absolute -inset-[6%] rounded-xl border border-line bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:20%_20%] opacity-80" />
            {hs.map((v, i) => (
              <div key={i} className="bar3d" style={css({ '--hv': v, '--c': p[v > 55 ? 2 : v > 30 ? 0 : 1], left: `${(i % 5) * 20 + 3}%`, top: `${Math.floor(i / 5) * 20 + 3}%`, width: '14%', height: '14%' })}>
                <span className="bar-front" /><span className="bar-side" /><span className="bar-top" />
              </div>
            ))}
          </div>
        </div>
      </TiltSurface>
    </div>
  );
}

const DECK: [LucideIcon, string, string, string][] = [
  [Sparkles, 'AI insight', 'Mobile checkout drop-off up 14% since Tuesday', 'Root cause: payment step timeout on iOS 18'],
  [Users, 'Segment', 'Power users: 2,140 accounts', 'Use 5+ features weekly · 3× retention'],
  [Bell, 'Alert', 'Error rate 2.4% on /signup', 'Auto-routed to #eng-oncall · 38s'],
  [BarChart3, 'Report', 'Weekly growth digest', 'Activation +6% · Retention +3%'],
];

function Deck({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [order, setOrder] = useState(() => DECK.map((_, i) => i));
  const [paused, setPaused] = useState(false);
  const next = () => setOrder((o) => [...o.slice(1), o[0]]);
  useTicker(on && !paused && !reduce, 3600, next);
  return (
    <div ref={ref} className="@container relative aspect-square w-full select-none" role="group" aria-label={label('deck')}>
      <TiltSurface max={8}>
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          {order.slice().reverse().map((idx) => {
            const depth = order.indexOf(idx);
            const [Ico, kind, title, sub] = DECK[idx];
            const top = depth === 0;
            return (
              <motion.div
                key={idx}
                className={cn('absolute inset-x-[10%] top-[16%] h-[58%]', top && 'cursor-grab touch-none active:cursor-grabbing')}
                animate={{ y: `${depth * -6}%`, scale: 1 - depth * 0.06, opacity: depth > 2 ? 0 : 1, z: -depth * 40 }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                drag={top ? 'x' : false}
                dragSnapToOrigin
                dragElastic={0.6}
                onDragStart={() => setPaused(true)}
                onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 50) next(); }}
                style={{ zIndex: 10 - depth }}
              >
                <Panel className="flex h-full flex-col justify-between p-[4cqw]">
                  <span className="flex items-center gap-[2cqw] text-[2.7cqw] font-semibold uppercase tracking-wider" style={{ color: p[idx % 3] }}>
                    <span className="flex h-[7cqw] w-[7cqw] items-center justify-center rounded-[1.8cqw] text-white" style={{ background: p[idx % 3] }}><Ico className="h-[4cqw] w-[4cqw]" /></span>{kind}
                  </span>
                  <span><b className="block text-[4.6cqw] leading-tight">{title}</b><span className="mt-[1.6cqw] block text-[3cqw] text-muted">{sub}</span></span>
                </Panel>
              </motion.div>
            );
          })}
        </div>
        <p className="pointer-events-none absolute inset-x-0 bottom-[8%] text-center text-[2.6cqw] text-muted">Swipe the top card</p>
      </TiltSurface>
    </div>
  );
}

const REGIONS: [string, string, string][] = [['US', 'us-east · Virginia', '3.8 ms'], ['EU', 'eu-central · Frankfurt', '4.1 ms'], ['IN', 'ap-south · Mumbai', '4.6 ms']];

function Regions({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [sel, setSel] = useState(1);
  const [auto, setAuto] = useState(true);
  useTicker(on && auto && !reduce, 2800, () => setSel((v) => (v + 1) % REGIONS.length));
  const xs = [18, 50, 82];
  return (
    <div ref={ref} className="@container relative aspect-square w-full select-none" role="group" aria-label={label('regions')}>
      <TiltSurface max={9}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {xs.map((x, i) => (
            <path key={x} d={`M50 30 C50 48 ${x} 50 ${x} 66`} fill="none" stroke={i === sel ? p[0] : 'currentColor'} className={i === sel ? 'i3-flow' : 'text-line'} strokeWidth={i === sel ? 0.9 : 0.5} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <Depth z={70} className="left-[24%] top-[8%] w-[52%]">
          <Panel className="flex items-center gap-[2cqw] px-[3cqw] py-[2.4cqw]">
            <span className="flex h-[7cqw] w-[7cqw] items-center justify-center rounded-[1.8cqw] text-white" style={{ background: p[2] }}><Fingerprint className="h-[4cqw] w-[4cqw]" /></span>
            <span className="leading-tight"><span className="block text-[2.4cqw] text-muted">Event from</span><b className="text-[3.3cqw]">Customer in {REGIONS[sel][0]}</b></span>
          </Panel>
        </Depth>
        {REGIONS.map(([code, name, ms], i) => (
          <Depth key={code} z={i === sel ? 60 : 20} className="top-[64%] w-[29%]" style={{ left: `${xs[i] - 14.5}%` }}>
            <button type="button" onClick={() => { setAuto(false); setSel(i); }} className="block w-full text-left" aria-pressed={i === sel}>
              <Panel className={cn('p-[2.4cqw] transition-[border-color,box-shadow]', i === sel && 'border-indigo-500 ring-2 ring-indigo-500/30 dark:border-indigo-400')}>
                <span className="flex items-center justify-between"><b className="text-[4.2cqw]">{code}</b><Server className="h-[3.6cqw] w-[3.6cqw]" style={{ color: p[i] }} /></span>
                <span className="mt-[1cqw] block truncate text-[2.3cqw] text-muted">{name}</span>
                <span className="mt-[1cqw] block font-mono text-[2.6cqw] font-semibold">{i === sel ? `stored · ${ms}` : 'standby'}</span>
              </Panel>
            </button>
          </Depth>
        ))}
        <p className="pointer-events-none absolute inset-x-0 bottom-[4%] text-center text-[2.5cqw] text-muted">Tap a region · data never leaves it</p>
      </TiltSurface>
    </div>
  );
}

const STEPS: [LucideIcon, string, string][] = [
  [MousePointerClick, 'Discover', 'Ad → landing page'], [Users, 'Sign up', 'Google SSO'], [Zap, 'Activate', 'First dashboard'], [Sparkles, 'Adopt', 'AI insights'], [CircleDollarSign, 'Expand', 'Team plan'],
];

function Journey({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [at, setAt] = useState(2);
  const [auto, setAuto] = useState(true);
  useTicker(on && auto && !reduce, 1900, () => setAt((v) => (v + 1) % STEPS.length));
  const pos: [number, number][] = [[6, 8], [50, 22], [8, 42], [50, 58], [6, 76]];
  return (
    <div ref={ref} className="@container relative aspect-square w-full select-none" role="group" aria-label={label('journey')}>
      <TiltSurface max={9}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M26 15 C60 15 60 29 70 29 C40 29 40 49 28 49 C60 49 60 65 70 65 C40 65 40 83 26 83" fill="none" stroke={p[0]} strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="i3-flow" />
        </svg>
        {STEPS.map(([Ico, title, sub], i) => (
          <Depth key={title} z={i === at ? 70 : 15} className="w-[44%]" style={{ left: `${pos[i][0]}%`, top: `${pos[i][1]}%` }}>
            <button type="button" className="block w-full text-left" onClick={() => { setAuto(false); setAt(i); }} aria-pressed={i === at}>
              <Panel className={cn('flex items-center gap-[2cqw] px-[2.4cqw] py-[2cqw] transition-[border-color,opacity] duration-500', i === at ? 'border-indigo-500 dark:border-indigo-400' : 'opacity-80')}>
                <span className="flex h-[7cqw] w-[7cqw] shrink-0 items-center justify-center rounded-[1.8cqw] text-white" style={{ background: i <= at ? p[i % 3] : '#94a3b8' }}><Ico className="h-[4cqw] w-[4cqw]" /></span>
                <span className="min-w-0 leading-tight"><b className="block text-[3.2cqw]">{i + 1}. {title}</b><span className="block truncate text-[2.4cqw] text-muted">{sub}</span></span>
              </Panel>
            </button>
          </Depth>
        ))}
      </TiltSurface>
    </div>
  );
}

const TICKETS: [string, string, string][] = [
  ['Export to Snowflake failing', 'High', 'Data'], ['SSO login loop on Safari', 'Urgent', 'Auth'], ['How do I mask PII fields?', 'Normal', 'Privacy'], ['Invoice needs GST number', 'Low', 'Billing'],
];
const STATUS = ['Open', 'Assigned', 'Resolved'];

function Support({ p }: { p: Palette }) {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  useTicker(on && !reduce, 1600, () => setK((v) => v + 1));
  return (
    <div ref={ref} className="@container relative aspect-square w-full select-none" role="img" aria-label={label('support')}>
      <TiltSurface>
        <Depth z={0} className="inset-x-[5%] bottom-[12%] top-[10%]">
          <Panel className="h-full overflow-hidden">
            <WindowBar title="Support queue · live" />
            <ul className="space-y-[2cqw] p-[3cqw]">
              {TICKETS.map(([t, pri, team], i) => {
                const s = STATUS[(Math.floor(k / 2) + i) % 3];
                return (
                  <li key={t} className="rounded-[1.6cqw] border border-line bg-bg/60 px-[2.4cqw] py-[1.8cqw]">
                    <p className="truncate text-[3cqw] font-semibold">{t}</p>
                    <p className="mt-[0.8cqw] flex items-center gap-[1.6cqw] text-[2.4cqw] text-muted">
                      <span className={cn('rounded px-[1.2cqw] font-semibold', pri === 'Urgent' ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300' : pri === 'High' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-slate-500/10')}>{pri}</span>
                      {team}
                      <span key={s} className={cn('i3-row-in ml-auto rounded px-[1.2cqw] font-semibold', s === 'Resolved' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300')}>{s}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </Depth>
        <Depth z={80} className="right-0 top-[1%] w-[44%]"><Chip icon={Headphones} title="First reply" value="< 2 hrs" tone={p[0]} /></Depth>
        <Depth z={55} className="bottom-0 left-[2%] w-[44%]"><Chip icon={ShieldCheck} title="CSAT" value="97%" tone={p[2]} d={-2} /></Depth>
      </TiltSurface>
    </div>
  );
}

const RENDER: Record<SceneName, (props: { p: Palette }) => React.JSX.Element> = {
  dashboard: Dashboard, stream: Stream, layers: Layers3D, pipeline: Pipeline, kpis: Kpis, shield: Shield, roi: Roi, code: Code,
  funnel: Funnel, heatmap: Heatmap, replay: Replay, bars: BarCity, deck: Deck, regions: Regions, journey: Journey, support: Support,
};

export function Scene3D({ scene, palette = 0, className }: { scene: SceneName; palette?: number; className?: string }) {
  const Comp = RENDER[scene] ?? Dashboard;
  return <div className={className}><Comp p={PALETTES[palette % PALETTES.length]} /></div>;
}
