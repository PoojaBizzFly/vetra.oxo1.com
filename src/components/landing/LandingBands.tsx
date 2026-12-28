/**
 * Landing page bands, each with its own motion idea (see src/styles/landing-motion.css):
 * - IntegrationsMarquee (.vm-): two opposite tracks whose speed and direction follow scrolling; they pause on hover or focus.
 * - TrustMetrics (.tm-): odometer digits that roll in on view (optionally on every pass), behind a diagonal clip-path curtain.
 * - PlansDealsSwitch (.pd-): Plans / Deals & Offers toggle with a shared sliding pill.
 * All motion uses transform, opacity or clip-path. Touch screens get damped amounts; reduced motion gets none.
 */
import {
  AnimatePresence, m as motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring,
  useTransform, useVelocity, type MotionValue,
} from 'framer-motion';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon as SiteIcon, type IconName } from '../ui/Icon';
import { integrationsData } from '../../data/integrationsData';
import { activeOffers, daysLeft, DEALS_ENABLED } from '../../data/deals';

/** 1 on a mouse or trackpad, 0.4 on touch, 0 for reduced motion. Starts at 1 so it matches the prerendered HTML. */
function useMotionScale(): number {
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(true);
  useEffect(() => setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches), []);
  return reduce ? 0 : fine ? 1 : 0.4;
}

/** Scroll speed in px/s, smoothed, shared by the skew and the marquee. */
function useScrollSpeed(): MotionValue<number> {
  const { scrollY } = useScroll();
  return useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
}

/** Cursor spotlight position for a card (used by the deal cards). */
const spot = (e: PointerEvent<HTMLElement>) => {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  el.style.setProperty('--x', `${e.clientX - r.left}px`);
  el.style.setProperty('--y', `${e.clientY - r.top}px`);
};

/* ---------------------------------------------------------------- integrations marquee */

const SDK_ROW = integrationsData.filter((i) => i.category.includes('SDK')).slice(0, 22);
const DEST_ROW = integrationsData.filter((i) => !i.category.includes('SDK')).slice(0, 22);

function Track({ items, dir, speed, k, label }: { items: typeof integrationsData; dir: 1 | -1; speed: MotionValue<number>; k: number; label: string }) {
  const x = useMotionValue(0);
  const box = useRef<HTMLDivElement>(null);
  const half = useRef(0);
  const paused = useRef(false);
  const sign = useRef(1);
  const inView = useInView(box);

  useEffect(() => {
    const el = box.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const ro = new ResizeObserver(() => { half.current = el.scrollWidth / 2; });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (!k || !inView || paused.current || !half.current) return;
    const v = speed.get();
    if (Math.abs(v) > 30) sign.current = v > 0 ? 1 : -1; // the scroll direction sets the travel direction
    const px = (38 + Math.min(520, Math.abs(v) * 0.35) * k) * (delta / 1000) * dir * sign.current;
    let next = x.get() - px;
    if (next <= -half.current) next += half.current;
    if (next > 0) next -= half.current;
    x.set(next);
  });

  const hold = (on: boolean) => () => { paused.current = on; };
  return (
    <div className="vm-track" ref={box} onPointerEnter={hold(true)} onPointerLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)} aria-label={label} role="group">
      <motion.ul className="vm-row" style={{ x }}>
        {[...items, ...items].map((it, i) => (
          <li key={`${it.slug}-${i}`} aria-hidden={i >= items.length || undefined}>
            <Link to={`/sdks/${it.slug}`} className="vm-chip" tabIndex={i >= items.length ? -1 : undefined}>
              <span className="vm-ic" style={{ color: it.color }}><SiteIcon name={it.icon} className="h-4 w-4" /></span>
              <b>{it.name}</b><em>{it.category}</em>
            </Link>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}

export function IntegrationsMarquee() {
  const k = useMotionScale();
  const speed = useScrollSpeed();
  return (
    <div className="vm" data-static={k === 0 || undefined}>
      <Track items={SDK_ROW} dir={1} speed={speed} k={k} label="SDKs" />
      <Track items={DEST_ROW} dir={-1} speed={speed} k={k} label="Destinations and data tools" />
      <p className="vm-hint">Scroll to speed the tracks up. Hover to pause.</p>
    </div>
  );
}

/* ---------------------------------------------------------------- trust, metrics and SLA */

const METRICS = [
  { v: 4.1, d: 1, s: ' ms', l: 'Median (p50) collection latency' },
  { v: 4, d: 0, s: 'B+', l: 'Events processed every day' },
  { v: 99.99, d: 2, s: '%', l: 'Uptime SLA' },
  { v: integrationsData.length, d: 0, s: '+', l: 'SDKs and integrations' },
];
const PROMISES: { icon: IconName; t: string; d: string }[] = [
  { icon: 'shieldCheck', t: 'SOC 2 · ISO 27001 · GDPR', d: 'Controls documented on the security page.' },
  { icon: 'lock', t: 'PII Masked At The Edge', d: 'Redacted in the browser, before sending.' },
  { icon: 'globe', t: 'Data Residency EU · US · IN', d: 'Stored in the region you choose.' },
  { icon: 'gauge', t: '99.99% Uptime Commitment', d: 'Targets and remedies in the SLA.' },
];

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/** Rolling odometer: each digit is a 0–9 strip that slides (translateY) to its value when the board comes into
 *  view. With `replay` it rolls back to 0 when the board leaves and rolls in again on the next pass; without it,
 *  it rolls once and stays. Tabular figures; reduced motion = static. */
function Odometer({ value, decimals, suffix, replay }: { value: number; decimals: number; suffix: string; replay: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const inView = useInView(box, { once: !replay, amount: 0.6 });
  const k = useMotionScale();
  const text = value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const show = inView || !k;
  let d = 0;
  return (
    <span ref={box} className="tm-v od">
      <span className="sr-only">{text}{suffix}</span>
      <span aria-hidden="true" className="od-row">
        {[...text].map((ch, i) => {
          if (!/\d/.test(ch)) return <span key={i} className="od-sep">{ch}</span>;
          const delay = d++ * 0.07;
          return (
            <span key={i} className="od-col">
              <motion.span className="od-strip" initial={false} animate={{ y: show ? `${-Number(ch) * 10}%` : '0%' }}
                transition={k ? { type: 'spring', stiffness: 60, damping: 15, delay } : { duration: 0 }}>
                {DIGITS.map((x) => <span key={x}>{x}</span>)}
              </motion.span>
            </span>
          );
        })}
        <span className="od-sep">{suffix}</span>
      </span>
    </span>
  );
}

export function TrustMetrics({ head, replay = false }: { head: ReactNode; replay?: boolean }) {
  const sec = useRef<HTMLElement>(null);
  const k = useMotionScale();
  const { scrollYProgress: p } = useScroll({ target: sec, offset: ['start end', 'start 0.35'] });
  // Diagonal curtain: the right-hand edge sweeps from off the left to past the right, slanted by 24%.
  const clipPath = useTransform(p, (v) => {
    if (!k) return 'none';
    const a = -24 + v * 148;
    return `polygon(0 0, ${a + 24}% 0, ${a}% 100%, 0 100%)`;
  });
  return (
    <section className="l3-sec tm" data-section="trust" id="trust" ref={sec}>
      <div className="lpx-container">
        {head}
        <motion.div className="tm-board" style={{ clipPath }}>
          <ul className="tm-metrics">
            {METRICS.map((m) => (
              <li key={m.l}>
                <Odometer value={m.v} decimals={m.d} suffix={m.s} replay={replay} />
                <span className="tm-l">{m.l}</span>
              </li>
            ))}
          </ul>
          <ul className="tm-promises">
            {PROMISES.map((x) => (
              <li key={x.t}>
                <span className="tm-ic"><SiteIcon name={x.icon} className="h-4 w-4" /></span>
                <span><b>{x.t}</b><small>{x.d}</small></span>
              </li>
            ))}
          </ul>
          <div className="tm-links">
            <Link to="/legal/sla">Read The SLA →</Link>
            <Link to="/about/security">Security Overview →</Link>
            <Link to="/resources/status">Live System Status →</Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- plans / deals switch */

export function PlansDealsSwitch({ plans }: { plans: ReactNode }) {
  const [tab, setTab] = useState<'plans' | 'deals'>('plans');
  if (!DEALS_ENABLED) return <>{plans}</>;
  const now = Date.now();
  const offers = tab === 'deals' ? activeOffers(now) : [];
  const TABS = [{ k: 'plans', l: 'Plans' }, { k: 'deals', l: 'Deals & Offers' }] as const;
  return (
    <div className="pd">
      <div className="pd-tabs" role="tablist" aria-label="Pricing view">
        {TABS.map((t) => (
          <button key={t.k} type="button" role="tab" aria-selected={tab === t.k} className="pd-tab" data-on={tab === t.k} onClick={() => setTab(t.k)}>
            {tab === t.k && <motion.span layoutId="pd-pill" className="pd-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="pd-tab-l">{t.l}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} role="tabpanel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
          {tab === 'plans' ? plans : offers.length ? (
            <ul className="pd-offers">
              {offers.map((o) => {
                const left = daysLeft(o, now);
                const OIcon = o.icon;
                return (
                  <li key={o.id} className="pd-offer" onPointerMove={spot}>
                    <span className="pd-offer-top"><span className="pd-offer-ic"><OIcon className="h-4 w-4" /></span><em>{o.tag}</em>{left !== null && <small>{left} {left === 1 ? 'day' : 'days'} left</small>}</span>
                    <b>{o.title}</b>
                    <p>{o.short}</p>
                    <Link to={o.cta.to ?? '/pricing/deals_and_offers'} className="pd-offer-cta btn-magnetic">{o.cta.label} <span aria-hidden="true">→</span></Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="pd-none">No offer is live right now. <Link to="/pricing/deals_and_offers">See the upcoming deals calendar →</Link></p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
