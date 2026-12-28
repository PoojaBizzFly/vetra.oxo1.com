import { useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { BarChart3, CheckCircle2, Code2, CreditCard, Database, Headphones, KeyRound, LifeBuoy, Lock, MessageSquare, Rocket, Users } from 'lucide-react';
import { cn } from '../../lib/utils';
import { DragBoard, Depth, FlipTile, Panel, TiltSurface, useInView, useTicker } from './Interactive3D';

/**
 * Topic-matched 3D scenes that replace stock photography across the site. CSS 3D + the shared
 * interactive kit (Interactive3D.tsx): every scene tilts toward the pointer with spring physics and
 * layered depth; the hub can be rearranged by dragging, the team cards flip. Nothing spins or orbits.
 * Render output is deterministic, so prerendered HTML hydrates cleanly. Animations pause while a scene
 * is off screen and stay still for reduced-motion users. Every scene sizes itself from its own box
 * (container query units), so it works from a 220px panel to a full hero.
 */
export type SceneKind = 'growth' | 'stack' | 'shield' | 'hub' | 'team' | 'servers' | 'signal';

const LABELS: Record<SceneKind, string> = {
  growth: 'Interactive 3D bar chart of metrics rising over time',
  stack: 'Interactive 3D stack of platform layers with events flowing through them',
  shield: 'Interactive 3D security panel: trust controls checked one by one under a shield',
  hub: 'Interactive hub: integrations connected to the central event stream; drag to rearrange',
  team: 'Interactive flip cards: each team connected to one shared platform',
  servers: 'Interactive 3D server racks with live activity lights',
  signal: 'Interactive support conversation with live chat messages',
};

const css = (o: Record<string, string | number>) => o as CSSProperties;

/* ── growth: isometric bars rising ── */
const BARS = [30, 42, 38, 56, 68, 88];
function Growth() {
  return (
    <div className="ts-iso">
      <div className="ts-floor" />
      {BARS.map((h, i) => (
        <div key={i} className="ts-bar" style={css({ '--x': i, '--h': h, '--d': `${i * 0.12}s` })}>
          <i className="ts-top" /><i className="ts-front" /><i className="ts-side" />
        </div>
      ))}
    </div>
  );
}

/* ── stack: floating platform layers with a packet travelling up ── */
const LAYERS = ['SDK', 'Edge', 'Stream', 'Warehouse'];
function Stack() {
  return (
    <div className="ts-iso ts-iso-stack">
      {LAYERS.map((l, i) => (
        <div key={l} className="ts-slab" style={css({ '--i': i, '--d': `${i * 0.25}s` })}><span>{l}</span></div>
      ))}
      <div className="ts-packet" />
    </div>
  );
}

/* ── servers: three racks with blinking activity lights ── */
function Servers() {
  return (
    <div className="ts-iso ts-iso-servers">
      <div className="ts-floor" />
      {[0, 1, 2].map((r) => (
        <div key={r} className="ts-rack" style={css({ '--x': r })}>
          <i className="ts-top" />
          <i className="ts-front">
            {Array.from({ length: 6 }, (_, u) => <b key={u} className="ts-led" style={css({ '--d': `${((r * 7 + u * 3) % 10) * 0.21}s` })} />)}
          </i>
          <i className="ts-side" />
        </div>
      ))}
    </div>
  );
}

/* ── shield: trust-control checklist under a floating shield, with a scan line ── */
const CONTROLS = ['PII masked in the SDK', 'AES-256 at rest · TLS 1.3', 'Data stays in your region', 'SSO, SCIM and audit logs'];
function Shield() {
  return (
    <>
      <Depth z={0} className="left-1/2 top-1/2 w-[68cqmin] -translate-x-1/2 -translate-y-[42%]">
        <Panel className="relative overflow-hidden p-[4cqmin]">
          <p className="text-[3.2cqmin] font-semibold uppercase tracking-wider text-muted">Trust controls</p>
          <ul className="mt-[2.6cqmin] space-y-[2.4cqmin]">
            {CONTROLS.map((c, i) => (
              <li key={c} className="flex items-center gap-[2cqmin] text-[3.8cqmin]">
                <CheckCircle2 className="i3-tick h-[5cqmin] w-[5cqmin] shrink-0 text-emerald-500" style={css({ '--d': `${i * 0.5}s` })} />{c}
              </li>
            ))}
          </ul>
          <span className="i3-scan pointer-events-none absolute inset-x-0 top-0 h-[10cqmin] bg-gradient-to-b from-transparent via-indigo-500/15 to-transparent" style={css({ '--travel': '34cqmin' })} />
        </Panel>
      </Depth>
      <Depth z={80} className="left-1/2 top-[6%] w-[20cqmin] translate-x-[22cqmin]">
        <div className="i3-float relative">
          <svg viewBox="0 0 100 116" className="w-full drop-shadow-[0_2cqmin_3cqmin_rgb(79_70_229/.4)]" aria-hidden="true">
            <defs><linearGradient id="ts-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#818cf8" /><stop offset="1" stopColor="#4f46e5" /></linearGradient></defs>
            <path d="M50 4 92 20v34c0 28-18 48-42 58C26 102 8 82 8 54V20Z" fill="url(#ts-sh)" />
          </svg>
          <Lock className="absolute left-1/2 top-[44%] h-[38%] w-[38%] -translate-x-1/2 -translate-y-1/2 text-white" />
        </div>
      </Depth>
      <Depth z={55} className="bottom-[8%] left-1/2 -translate-x-[34cqmin]">
        <Panel className="i3-float flex items-center gap-[1.6cqmin] px-[2.6cqmin] py-[1.8cqmin] font-mono text-[3.2cqmin] font-bold" style={css({ '--d': '-2s' })}>
          <KeyRound className="h-[4cqmin] w-[4cqmin] text-indigo-500" />SOC 2 · ISO 27001
        </Panel>
      </Depth>
    </>
  );
}

/* ── hub: integrations wired to the event stream; drag any node ── */
const APPS: [string, string][] = [['React SDK', '#61DAFB'], ['Segment', '#10b981'], ['Snowflake', '#29b5e8'], ['Slack', '#a855f7'], ['HubSpot', '#f97316'], ['Stripe', '#6366f1']];
function Hub() {
  const chip = (name: string, c: string) => (
    <Panel className="flex items-center gap-[1.6cqmin] whitespace-nowrap px-[2.4cqmin] py-[1.6cqmin] text-[3.4cqmin] font-semibold">
      <span className="h-[2.6cqmin] w-[2.6cqmin] rounded-[0.8cqmin]" style={{ background: c }} />{name}
    </Panel>
  );
  const pos: [number, number][] = [[17, 20], [13, 50], [17, 80], [83, 20], [87, 50], [83, 80]];
  return (
    <div className="absolute inset-[3%]">
      <DragBoard
        accent="#818cf8"
        nodes={[
          { id: 'core', x: 50, y: 50, content: (
            <div className="flex items-center gap-[2cqmin] rounded-[3cqmin] bg-gradient-to-br from-indigo-500 to-violet-600 px-[3.4cqmin] py-[2.6cqmin] text-white shadow-[0_2cqmin_5cqmin_-1cqmin_rgb(79_70_229/.6)]">
              <Database className="h-[5cqmin] w-[5cqmin]" /><span className="text-[3.6cqmin] font-bold leading-tight">Vozango<br /><span className="font-normal opacity-80">event stream</span></span>
            </div>
          ) },
          ...APPS.map(([n, c], i) => ({ id: n, x: pos[i][0], y: pos[i][1], content: chip(n, c) })),
        ]}
        links={APPS.map(([n]) => [n, 'core'] as [string, string])}
      />
      <p className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 text-[2.8cqmin] text-muted">Drag any integration</p>
    </div>
  );
}

/* ── team: flip cards per team, all wired into one platform ── */
const TEAMS: [typeof Users, string, string][] = [
  [Rocket, 'Product', 'Funnels & feature adoption'], [BarChart3, 'Growth', 'Cohorts & experiments'], [LifeBuoy, 'Support', 'Session replay on tickets'], [Code2, 'Engineering', 'Errors & performance'],
];
function Team() {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [flip, setFlip] = useState(-1);
  const [auto, setAuto] = useState(true);
  useTicker(on && auto && !reduce, 2400, () => setFlip((v) => (v + 1) % TEAMS.length));
  return (
    <div ref={ref} className="absolute inset-[5%] flex flex-col justify-center gap-[5cqmin]">
      <div className="mx-auto grid w-full max-w-[150cqmin] grid-cols-4 gap-[2.4cqmin]" style={{ height: '34cqmin' }}>
        {TEAMS.map(([Ico, name, back], i) => (
          <div key={name} className="relative h-full [transform-style:preserve-3d]" style={{ transform: `translateZ(${i % 2 ? 40 : 20}px)` }}>
            <FlipTile
              className="h-full"
              label={name}
              flipped={flip === i}
              onToggle={() => { setAuto(false); setFlip((f) => (f === i ? -1 : i)); }}
              front={(
                <Panel className="flex h-full flex-col items-center justify-center gap-[1.6cqmin] p-[2cqmin] text-center">
                  <span className="flex h-[8cqmin] w-[8cqmin] items-center justify-center rounded-[2cqmin] bg-indigo-500/12 text-indigo-600 dark:text-indigo-300"><Ico className="h-[4.6cqmin] w-[4.6cqmin]" /></span>
                  <b className="text-[3.4cqmin]">{name}</b>
                </Panel>
              )}
              back={(
                <div className="flex h-full items-center justify-center rounded-[3cqmin] bg-gradient-to-br from-indigo-500 to-violet-600 p-[2cqmin] text-center text-[3cqmin] font-semibold leading-snug text-white shadow-lg">{back}</div>
              )}
            />
          </div>
        ))}
      </div>
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="mx-auto -my-[3cqmin] h-[9cqmin] w-full max-w-[150cqmin]" aria-hidden="true">
        {[12.5, 37.5, 62.5, 87.5].map((x) => <path key={x} d={`M${x} 0 L50 10`} stroke="#818cf8" strokeWidth="0.6" vectorEffect="non-scaling-stroke" className="i3-flow" fill="none" />)}
      </svg>
      <Depth z={30} className="relative mx-auto w-[64cqmin]">
        <Panel className="flex items-center justify-center gap-[2cqmin] px-[3cqmin] py-[2.4cqmin] text-[3.6cqmin] font-semibold">
          <Users className="h-[4.6cqmin] w-[4.6cqmin] text-indigo-500" />One shared Vozango workspace
        </Panel>
      </Depth>
    </div>
  );
}

/* ── signal: a support conversation arriving message by message ── */
const CHAT: [boolean, string][] = [
  [false, 'Our Snowflake export stopped at 09:12.'], [true, 'Found it: the key was rotated. Re-linking now.'], [false, 'Back already? That was fast.'], [true, 'Synced · 4,120 rows backfilled ✓'],
];
function Signal() {
  const { ref, on } = useInView<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [n, setN] = useState(CHAT.length);
  useTicker(on && !reduce, 1700, () => setN((v) => (v >= CHAT.length + 1 ? 1 : v + 1)));
  const shown = Math.min(n, CHAT.length);
  return (
    <div ref={ref} className="absolute inset-0">
      <Depth z={0} className="left-1/2 top-1/2 w-[72cqmin] -translate-x-1/2 -translate-y-1/2">
        <Panel className="p-[3.4cqmin]">
          <p className="flex items-center gap-[1.6cqmin] text-[3.2cqmin] font-semibold text-muted"><MessageSquare className="h-[4cqmin] w-[4cqmin] text-indigo-500" />Live chat · Priority support</p>
          <ul className="mt-[2.6cqmin] flex h-[44cqmin] flex-col justify-end gap-[2cqmin] overflow-hidden">
            {CHAT.slice(0, shown).map(([agent, text], i) => (
              <li key={i} className={cn('i3-row-in max-w-[85%] rounded-[2.6cqmin] px-[2.6cqmin] py-[1.8cqmin] text-[3.3cqmin] leading-snug', agent ? 'self-end rounded-br-[0.8cqmin] bg-indigo-600 text-white' : 'self-start rounded-bl-[0.8cqmin] border border-line bg-bg/70')}>{text}</li>
            ))}
          </ul>
        </Panel>
      </Depth>
      <Depth z={80} className="right-[6%] top-[6%]">
        <Panel className="i3-float flex items-center gap-[1.6cqmin] px-[2.6cqmin] py-[1.8cqmin] text-[3.2cqmin] font-bold">
          <Headphones className="h-[4.4cqmin] w-[4.4cqmin] text-indigo-500" />Reply &lt; 2 hrs
        </Panel>
      </Depth>
      <Depth z={60} className="bottom-[6%] left-[6%]">
        <Panel className="i3-float flex items-center gap-[1.6cqmin] px-[2.6cqmin] py-[1.8cqmin] text-[3.2cqmin] font-bold" style={css({ '--d': '-2.5s' })}>
          <CreditCard className="h-[4.4cqmin] w-[4.4cqmin] text-emerald-500" />CSAT 97%
        </Panel>
      </Depth>
    </div>
  );
}

const SCENES: Record<SceneKind, () => React.JSX.Element> = { growth: Growth, stack: Stack, shield: Shield, hub: Hub, team: Team, servers: Servers, signal: Signal };
/** Scenes drawn with the old isometric CSS (centred in the stage); the rest fill the box themselves. */
const ISO: SceneKind[] = ['growth', 'stack', 'servers'];

export function TopicScene({ kind, className, label }: { kind: SceneKind; className?: string; label?: string }) {
  const { ref } = useInView<HTMLDivElement>('100px');
  const Scene = SCENES[kind];
  return (
    <div ref={ref} className={cn('ts-scene select-none', `ts-k-${kind}`, className)} role="img" aria-label={label ?? LABELS[kind]}>
      <div className="ts-glow" aria-hidden="true" />
      <div className="ts-stage">
        <TiltSurface max={ISO.includes(kind) ? 12 : 8} idle={kind !== 'hub'}>
          {ISO.includes(kind)
            ? <div className="absolute inset-0 grid place-items-center [transform-style:preserve-3d]"><Scene /></div>
            : <Scene />}
        </TiltSurface>
      </div>
    </div>
  );
}
