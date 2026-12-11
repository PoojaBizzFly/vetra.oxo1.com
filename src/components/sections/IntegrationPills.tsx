import { useEffect, useRef, type FocusEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { integrationsData } from '../../data/integrationsData';
import type { Integration } from '../../data/types';

/**
 * Home-page SDK & integration marquee: three rows that loop seamlessly in alternating directions.
 * Each row's track holds its pills twice and slides by exactly half its width, so the loop has no
 * jump or gap. Hovering or focusing a row eases it to a stop (and back) so any pill is easy to read
 * and click. Reduced motion: no auto-scroll; each row becomes a normal horizontal scroll strip.
 */

function Pill({ i, hidden = false }: { i: Integration; hidden?: boolean }) {
  return (
    <Link
      to={`/integrations/${i.slug}`}
      className="ip-pill glass focus-ring flex shrink-0 items-center gap-2.5 py-2.5 pl-2.5 pr-3.5"
      style={{ ['--c' as string]: i.color }}
      tabIndex={hidden ? -1 : undefined}
    >
      <span className="ip-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: i.color }}><Icon name={i.icon} className="h-4 w-4" /></span>
      <span className="whitespace-nowrap text-sm font-medium text-fg">{i.name}</span>
      <span className="ip-dot" aria-hidden="true" />
    </Link>
  );
}

function MarqueeRow({ items, reverse, label }: { items: Integration[]; reverse: boolean; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const rate = useRef(1);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /** Ease the CSS animation's playback rate toward `to` (0 = stopped, 1 = normal speed). */
  const easeTo = (to: number) => {
    cancelAnimationFrame(raf.current);
    const step = () => {
      const anim = track.current?.getAnimations()[0];
      if (!anim) return;
      rate.current += (to - rate.current) * 0.14;
      if (Math.abs(to - rate.current) < 0.01) rate.current = to;
      anim.updatePlaybackRate(rate.current);
      if (rate.current !== to) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const onBlur = (e: FocusEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) easeTo(1); };

  return (
    <div
      className={`mq-row${reverse ? ' mq-reverse' : ''}`}
      role="group"
      aria-label={label}
      onMouseEnter={() => easeTo(0)}
      onMouseLeave={() => easeTo(1)}
      onFocus={() => easeTo(0)}
      onBlur={onBlur}
    >
      <div ref={track} className="mq-track" style={{ ['--dur' as string]: `${items.length * 4.2}s` }}>
        <div className="mq-group">{items.map((i) => <Pill key={i.slug} i={i} />)}</div>
        <div className="mq-group mq-clone" aria-hidden="true" inert>{items.map((i) => <Pill key={i.slug} i={i} hidden />)}</div>
      </div>
    </div>
  );
}

export function IntegrationPills() {
  const n = Math.ceil(integrationsData.length / 3);
  const rows = [integrationsData.slice(0, n), integrationsData.slice(n, n * 2), integrationsData.slice(n * 2)];
  return (
    <div className="mt-12 space-y-3">
      {rows.map((items, r) => <MarqueeRow key={r} items={items} reverse={r % 2 === 1} label={`SDKs and integrations, row ${r + 1} of ${rows.length}`} />)}
    </div>
  );
}
