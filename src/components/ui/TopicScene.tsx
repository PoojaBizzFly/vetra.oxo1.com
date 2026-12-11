import { useEffect, useRef, type CSSProperties } from 'react';
import { Headphones, Lock, MessageSquare } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * Topic-matched 3D scenes that replace stock photography across the site. Pure CSS 3D + a little
 * SVG: no images, no libraries, no network requests. Render output is deterministic (fixed
 * geometry, no randomness) so prerendered HTML hydrates cleanly. Animations pause while a scene is
 * off screen and stay still for reduced-motion users. Every scene sizes itself from its own box
 * (container query units), so it works from a 220px panel to a full hero.
 */
export type SceneKind = 'growth' | 'stack' | 'shield' | 'hub' | 'team' | 'servers' | 'signal';

const LABELS: Record<SceneKind, string> = {
  growth: 'Animated 3D bar chart of metrics rising over time',
  stack: 'Animated 3D stack of platform layers with events flowing through them',
  shield: 'Animated 3D security shield with encryption rings',
  hub: 'Animated 3D hub connecting integrations around a central event stream',
  team: 'Animated 3D network of teams connected to one shared platform',
  servers: 'Animated 3D server racks with live activity lights',
  signal: 'Animated 3D support signal with live chat messages',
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

/* ── shield: lock shield inside tilted spinning rings ── */
function Shield() {
  return (
    <div className="ts-center">
      <div className="ts-rings">
        <i className="ts-ring" style={css({ '--r': 1, '--t': '18s' })} />
        <i className="ts-ring ts-ring-dash" style={css({ '--r': 1.35, '--t': '26s' })} />
        <i className="ts-ring" style={css({ '--r': 1.7, '--t': '34s' })} />
      </div>
      <div className="ts-shield">
        <svg viewBox="0 0 100 116" aria-hidden="true">
          <defs>
            <linearGradient id="ts-sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#818cf8" /><stop offset="1" stopColor="#4f46e5" /></linearGradient>
          </defs>
          <path d="M50 4 92 20v34c0 28-18 48-42 58C26 102 8 82 8 54V20Z" fill="url(#ts-sh)" opacity=".92" />
          <path d="M50 4 92 20v34c0 28-18 48-42 58" fill="none" stroke="#bfdbfe" strokeOpacity=".5" strokeWidth="2" />
        </svg>
        <Lock className="ts-shield-lock" />
      </div>
      <div className="ts-bits" aria-hidden="true">{['01', '10', 'AES', '256', 'TLS', '1.3'].map((b, i) => <span key={b} style={css({ '--i': i })}>{b}</span>)}</div>
    </div>
  );
}

/* ── hub / team: nodes orbiting a core on tilted planes ── */
function Orbit({ nodes, radius, tilt, dur, spokes, reverse }: { nodes: string[]; radius: number; tilt: number; dur: number; spokes: boolean; reverse?: boolean }) {
  return (
    <div className={cn('ts-orbit', reverse && 'ts-orbit-rev')} style={css({ '--R': radius, '--tilt': `${tilt}deg`, '--t': `${dur}s` })}>
      <i className="ts-orbit-path" />
      {nodes.map((c, i) => {
        const a = (360 / nodes.length) * i;
        return (
          <div key={i} className="ts-arm" style={css({ '--a': `${a}deg` })}>
            {spokes && <i className="ts-spoke" style={css({ '--d': `${i * 0.35}s` })} />}
            <i className="ts-node" style={css({ '--c': c })} />
          </div>
        );
      })}
    </div>
  );
}
const HUB = ['#61DAFB', '#10b981', '#f59e0b', '#a855f7', '#f43f5e', '#a78bfa', '#22c55e', '#6366f1'];
function Hub() {
  return (
    <div className="ts-center">
      <Orbit nodes={HUB} radius={1} tilt={64} dur={30} spokes />
      <div className="ts-core"><span /></div>
    </div>
  );
}
function Team() {
  return (
    <div className="ts-center">
      <Orbit nodes={['#818cf8', '#a78bfa', '#a5b4fc', '#a78bfa', '#818cf8']} radius={0.72} tilt={62} dur={22} spokes={false} />
      <Orbit nodes={['#818cf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#a5b4fc', '#a78bfa']} radius={1.22} tilt={70} dur={38} spokes={false} reverse />
      <div className="ts-core"><span /></div>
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

/* ── signal: support ripples with chat bubbles rising ── */
function Signal() {
  return (
    <div className="ts-center">
      <div className="ts-ripples">{[0, 1, 2].map((i) => <i key={i} style={css({ '--d': `${i * 1}s` })} />)}</div>
      <div className="ts-core ts-core-icon"><Headphones /></div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="ts-bubble" style={css({ '--i': i, '--d': `${i * 1.6}s` })}>
          <MessageSquare /><span /><span /><span />
        </div>
      ))}
    </div>
  );
}

const SCENES: Record<SceneKind, () => React.JSX.Element> = { growth: Growth, stack: Stack, shield: Shield, hub: Hub, team: Team, servers: Servers, signal: Signal };

export function TopicScene({ kind, className, label }: { kind: SceneKind; className?: string; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('ts-paused', !e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Scene = SCENES[kind];
  return (
    <div ref={ref} className={cn('ts-scene', `ts-k-${kind}`, className)} role="img" aria-label={label ?? LABELS[kind]}>
      <div className="ts-glow" aria-hidden="true" />
      <div className="ts-stage" aria-hidden="true"><Scene /></div>
    </div>
  );
}
