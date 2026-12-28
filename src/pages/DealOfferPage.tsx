/**
 * One seasonal campaign's page: /pricing/deals_and_offers/<slug> (slug = the campaign id with underscores).
 * Everything comes from data/deals.ts (SEASONS): title, text, discount, what it applies to, window, code prefix, terms.
 * Section order follows the reference offer page: hero (status, countdown, CTAs, draggable ticket deck) → terms flip
 * cards → savings & countdown band → what you get → plans → how to claim → FAQ → live & upcoming campaigns → closing band.
 *
 * Each campaign gets its own motion variant from its position in SEASONS (accent pair, deck fan direction, foil angle
 * and the hero's scroll move), so neighbouring campaign pages never feel identical.
 * Status, code and countdown depend on the visitor's clock, so they appear after mount (prerendered HTML has no stale state).
 * Motion: transform / opacity / clip-path only; damped on touch; none for reduced motion. Styles: styles/deal-offer.css (.do-*).
 */
import {
  m as motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue,
} from 'framer-motion';
import { ArrowRight, BadgePercent, CalendarClock, Check, ChevronRight, KeyRound, Layers, RotateCw, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../styles/deal-offer.css';
import { DEALS_HUB, getSeasonRuns, seasonBySlug, seasonRun, SEASONS, type Season, type SeasonRun } from '../data/deals';
import { featuresData } from '../data/featuresData';
import { FEATURED_PLAN, TRIAL_LABEL } from '../data/plans.config';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { Icon } from '../components/ui/Icon';
import { FaqList } from '../components/sections/FaqList';
import { PlanCards } from '../components/sections/PlanCards';
import { Countdown, PromoCode, claimSeason } from '../components/sections/DealsOffers';
import { externalAuth } from '../lib/authLinks';
import { usePageMeta } from '../hooks/usePageMeta';
import NotFoundPage from './NotFoundPage';

/* ------------------------------------------------------------------ helpers */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "12-27" → "Dec 27" (no year, so it is the same in prerendered HTML and in the browser). */
const md = (v: string) => { const [m, d] = v.split('-').map(Number); return `${MONTHS[m - 1]} ${d}`; };
const windowLabel = (s: Season) => (s.from === s.to ? md(s.from) : `${md(s.from)} – ${md(s.to)}`);
const inr = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

/** Per-campaign motion variant: accent pair, fan direction, foil angle, hero scroll move. */
const VARIANTS = [
  { a: '#4f46e5', b: '#7c3aed', fan: 1, foil: 115, move: 'lift' },
  { a: '#2563eb', b: '#4f46e5', fan: -1, foil: 135, move: 'slide' },
  { a: '#7c3aed', b: '#c026d3', fan: 1, foil: 150, move: 'zoom' },
  { a: '#4338ca', b: '#0ea5e9', fan: -1, foil: 100, move: 'drop' },
] as const;
type Variant = (typeof VARIANTS)[number];

/** 1 on a mouse, 0.4 on touch, 0 for reduced motion (starts at 1 to match the prerendered HTML). */
function useMotionScale(): number {
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(true);
  useEffect(() => setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches), []);
  return reduce ? 0 : fine ? 1 : 0.4;
}

/** The visitor's clock, ticking every second; 0 until mounted. */
function useNow(): number {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

const TILT = { stiffness: 170, damping: 18, mass: 0.6 };

/** Pointer tilt + spotlight for any surface (mouse only). */
function useTilt(max: number, k: number) {
  const rx = useSpring(0, TILT);
  const ry = useSpring(0, TILT);
  const on = k === 1;
  const move = (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);
    if (!on) return;
    ry.set((px - 0.5) * 2 * max);
    rx.set(-(py - 0.5) * 2 * max);
  };
  const leave = () => { rx.set(0); ry.set(0); };
  return { style: on ? { rotateX: rx, rotateY: ry } : undefined, move, leave };
}

/* ------------------------------------------------------------------ hero: status + deck */

function Status({ run, now }: { run: SeasonRun | null; now: number }) {
  if (!now || !run) return <span className="do-status" data-state="idle">Checking dates…</span>;
  return run.active
    ? <span className="do-status" data-state="live"><i />Live Now · Ends {run.endsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' })}</span>
    : <span className="do-status" data-state="soon"><i />Starts {run.startsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Asia/Kolkata' })}</span>;
}

function OfferWindow({ s, run, now }: { s: Season; run: SeasonRun | null; now: number }) {
  return (
    <div className="do-window">
      <div className="do-window-top"><Status run={run} now={now} /><span className="do-window-dates"><CalendarClock size={15} />{windowLabel(s)} · IST</span></div>
      {now > 0 && run && (
        <div className="do-window-count">
          <span>{run.active ? 'Offer ends in' : 'Offer opens in'}</span>
          <Countdown to={run.active ? run.endsAt : run.startsAt} now={now} />
        </div>
      )}
    </div>
  );
}

type Ticket = { id: string; node: ReactNode };

/** Stack of tickets: drag the front one sideways (or press Next) and it goes to the back. Sideways drag only, so touch can still scroll. */
function Deck({ tickets, fan, k }: { tickets: Ticket[]; fan: number; k: number }) {
  const [top, setTop] = useState(0);
  const n = tickets.length;
  const next = () => setTop((t) => (t + 1) % n);
  return (
    <div className="do-deck-wrap">
      <ul className="do-deck" aria-label="Offer tickets">
        {tickets.map(({ id, node }, i) => {
          const depth = (i - top + n) % n, front = depth === 0;
          return (
            <motion.li key={id} inert={!front} data-front={front || undefined} style={{ zIndex: n - depth }} initial={false}
              animate={{ x: fan * depth * 18 * (k ? 1 : 0.6), y: depth * 22, scale: 1 - depth * 0.05, rotate: fan * depth * 3.5, opacity: depth > 2 ? 0 : 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              drag={front && n > 1 ? 'x' : false} dragSnapToOrigin dragElastic={0.7} dragConstraints={{ left: -160, right: 160 }}
              whileDrag={{ rotate: -4 * fan, scale: 1.03 }}
              onDragEnd={(_, d) => { if (Math.abs(d.offset.x) > 80 || Math.abs(d.velocity.x) > 500) next(); }}>
              {node}
            </motion.li>
          );
        })}
      </ul>
      <button type="button" onClick={next} className="do-deck-next"><Layers size={15} />Next Ticket <span aria-hidden="true">{top + 1}/{n}</span></button>
    </div>
  );
}

function HeroStage({ s, v, run, now, k, scroll }: { s: Season; v: Variant; run: SeasonRun | null; now: number; k: number; scroll: MotionValue<number> }) {
  const tilt = useTilt(9, k);
  // The stage's own scroll move (reversible), different per campaign.
  const y = useTransform(scroll, [0, 1], [0, v.move === 'lift' ? -70 * k : v.move === 'drop' ? 80 * k : 20 * k]);
  const x = useTransform(scroll, [0, 1], [0, v.move === 'slide' ? 90 * k : 0]);
  const scale = useTransform(scroll, [0, 1], [1, v.move === 'zoom' ? 1 + 0.14 * k : 1]);
  const rotateZ = useTransform(scroll, [0, 1], [0, v.move === 'drop' ? 5 * k : v.move === 'slide' ? -3 * k : 0]);
  const live = now > 0 && run?.active;
  const tickets: Ticket[] = [
    {
      id: 'voucher',
      node: (
        <div className="do-ticket do-voucher do-foil">
          <span className="do-ticket-top"><span className="do-emoji" aria-hidden="true">{s.emoji}</span><em>{s.short}</em></span>
          <b className="do-big">{s.discount}<small>% OFF</small></b>
          <span className="do-applies">{s.appliesTo}</span>
          <span className="do-perf" aria-hidden="true" />
          <span className="do-code-row">
            {live ? <PromoCode code={run!.code} /> : <span className="do-code-soon"><KeyRound size={14} />{now && run ? `Code unlocks ${md(s.from)}` : `Code ${s.codePrefix}··`}</span>}
          </span>
        </div>
      ),
    },
    {
      id: 'window',
      node: (
        <div className="do-ticket do-foil">
          <span className="do-ticket-top"><CalendarClock size={16} /><em>Offer Window</em></span>
          <b className="do-mid">{windowLabel(s)}</b>
          <span className="do-applies">India Standard Time, from 00:00 on the first day to 23:59 on the last.</span>
          <span className="do-perf" aria-hidden="true" />
          {now > 0 && run ? <Countdown to={run.active ? run.endsAt : run.startsAt} now={now} className="do-mini-count" /> : <span className="do-applies">Countdown loads in your browser.</span>}
        </div>
      ),
    },
    {
      id: 'terms',
      node: (
        <div className="do-ticket do-foil">
          <span className="do-ticket-top"><ShieldCheck size={16} /><em>Terms</em></span>
          <b className="do-mid">Read Before You Claim</b>
          <span className="do-applies">{s.terms}</span>
          <span className="do-perf" aria-hidden="true" />
          <a href="#terms" className="do-ticket-link">All Terms <ChevronRight size={14} /></a>
        </div>
      ),
    },
  ];
  return (
    <motion.div className="do-stage" style={{ y, x, scale, rotateZ }}>
      <motion.div className="do-stage-tilt" style={tilt.style} onPointerMove={tilt.move} onPointerLeave={tilt.leave}>
        <span className="do-spot" aria-hidden="true" />
        <span className="do-grid" aria-hidden="true" />
        <Deck tickets={tickets} fan={v.fan} k={k} />
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ terms flip cards */

function FlipCard({ icon: I, label, headline, back }: { icon: LucideIcon; label: string; headline: string; back: string }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.li className="do-flip" initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <button type="button" className="do-flip-btn" aria-pressed={open} onClick={() => setOpen((o) => !o)} aria-label={`${label}: ${open ? back : headline}. Press to turn over.`}>
        <span className="do-flip-in" data-open={open || undefined}>
          <span className="do-face do-front" aria-hidden={open}>
            <span className="do-face-ic"><I size={18} /></span>
            <em>{label}</em>
            <b>{headline}</b>
            <small><RotateCw size={13} /> Turn Over</small>
          </span>
          <span className="do-face do-back" aria-hidden={!open}>
            <em>{label}</em>
            <span>{back}</span>
            <small><RotateCw size={13} /> Turn Back</small>
          </span>
        </span>
      </button>
    </motion.li>
  );
}

/* ------------------------------------------------------------------ savings & countdown band */

function SavingsBand({ s, run, now, k }: { s: Season; run: SeasonRun | null; now: number; k: number }) {
  const box = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: box, offset: ['start 0.85', 'center 0.45'] });
  const list = FEATURED_PLAN.price.monthly;
  const after = Math.round(list * (1 - s.discount / 100));
  // The deal bar shrinks from the list price to the offer price as the band scrolls in (and grows back on the way up).
  const dealScale = useTransform(p, [0, 1], [1, k ? after / list : after / list]);
  const listScale = useTransform(p, [0, 0.4], [k ? 0.2 : 1, 1]);
  const saveOpacity = useTransform(p, [0.55, 1], [k ? 0 : 1, 1]);
  const elapsed = now && run?.active ? Math.min(1, (now - run.startsAt.getTime()) / (run.endsAt.getTime() - run.startsAt.getTime())) : 0;
  const live = now > 0 && run?.active;
  return (
    <section className="do-sec do-band" ref={box} aria-labelledby="do-save-h">
      <div className="do-wrap do-band-grid">
        <div>
          <p className="do-eyebrow">Savings &amp; Countdown</p>
          <h2 id="do-save-h" className="do-h2">What {s.discount}% Looks Like</h2>
          <p className="do-lead">An illustration on the {FEATURED_PLAN.name} list price. Your final price, with GST, is confirmed at checkout before you pay.</p>
          <div className="do-bars">
            <div className="do-bar-row"><span>List price</span><span className="do-track"><motion.i className="do-fill do-fill-list" style={{ scaleX: listScale }} /></span><b>{inr(list)}<small>/mo</small></b></div>
            <div className="do-bar-row"><span>With this offer</span><span className="do-track"><motion.i className="do-fill do-fill-deal" style={{ scaleX: dealScale }} /></span><b>{inr(after)}<small>/mo</small></b></div>
            <motion.p className="do-save" style={{ opacity: saveOpacity }}><Sparkles size={15} />You keep {inr(list - after)} a month on {s.appliesTo}.</motion.p>
          </div>
        </div>
        <div className="do-clock">
          <p className="do-eyebrow">{live ? 'Time Left' : 'Opens'}</p>
          {now > 0 && run ? (
            <>
              <Countdown to={run.active ? run.endsAt : run.startsAt} now={now} />
              {live && <span className="do-track do-time" aria-label={`${Math.round(elapsed * 100)}% of the offer window has passed`}><i style={{ transform: `scaleX(${elapsed})` }} /></span>}
              <p className="do-small">{live ? `${Math.round(elapsed * 100)}% of the window has passed.` : `Runs ${windowLabel(s)} (IST).`}</p>
            </>
          ) : <p className="do-small">Runs {windowLabel(s)} (IST).</p>}
          <Magnetic>
            {live
              ? <button type="button" className="do-cta" onClick={() => claimSeason(run!.code)}>Claim {run!.code}<ArrowRight className="do-arrow" size={17} /></button>
              : <a className="do-cta" {...externalAuth('signup')}>Start Your {TRIAL_LABEL}<ArrowRight className="do-arrow" size={17} /></a>}
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

/** Pulls its child toward the pointer (mouse only), springs back on leave. */
function Magnetic({ children }: { children: ReactNode }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 }), sy = useSpring(y, { stiffness: 220, damping: 16 });
  const k = useMotionScale();
  return (
    <motion.span className="do-mag" style={k === 1 ? { x: sx, y: sy } : undefined}
      onPointerMove={(e) => { if (k !== 1) return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.3); y.set((e.clientY - r.top - r.height / 2) * 0.4); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ what you get */

const GETS = (['Capture', 'Analyze', 'AI Intelligence', 'Automate'] as const).map((c) => featuresData.find((f) => f.category === c)!).filter(Boolean);

const WIPE = {
  hide: { opacity: 0, clipPath: 'inset(0% 0% 100% 0% round 22px)' },
  show: (i: number) => ({ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 22px)', transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const } }),
};

function FeatureTile({ f, i, k }: { f: (typeof GETS)[number]; i: number; k: number }) {
  const tilt = useTilt(6, k);
  return (
    // The <li> is observed (never clipped: Chromium's IntersectionObserver ignores fully clipped targets); its child wipes in.
    <motion.li initial="hide" whileInView="show" viewport={{ once: true, amount: 0.35 }} style={{ perspective: 900 }}>
      <motion.div variants={WIPE} custom={i} style={tilt.style} onPointerMove={tilt.move} onPointerLeave={tilt.leave} className="do-tile-wrap">
        <Link to={`/features/${f.slug}`} className="do-tile">
          <span className="do-tile-ic"><Icon name={f.icon} className="h-5 w-5" /></span>
          <em>{f.category} · {f.stat}</em>
          <b>{f.name}</b>
          <span>{f.summary}</span>
          <ArrowRight className="do-arrow" size={16} />
        </Link>
      </motion.div>
    </motion.li>
  );
}

/* ------------------------------------------------------------------ more campaigns */

function MoreOffers({ s, now }: { s: Season; now: number }) {
  const runs = now ? getSeasonRuns(now) : null;
  const items: { season: Season; state: 'live' | 'soon' | 'idle'; when: string }[] = runs
    ? [...runs.live.map((r) => ({ season: r as Season, state: 'live' as const, when: `Ends ${r.endsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' })}` })),
      ...runs.upcoming.map((r) => ({ season: r as Season, state: 'soon' as const, when: `Starts ${r.startsAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' })}` }))]
    : SEASONS.map((x) => ({ season: x, state: 'idle' as const, when: windowLabel(x) }));
  const list = items.filter((x) => x.season.id !== s.id).slice(0, 6);
  return (
    <ul className="do-more">
      {list.map(({ season, state, when }, i) => (
        <motion.li key={season.id} initial={{ opacity: 0, y: 34, rotateX: -12 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
          <Link to={season.path} className="do-more-card">
            <span className="do-more-top"><span aria-hidden="true">{season.emoji}</span><span className="do-pill" data-state={state}>{state === 'live' ? 'Live' : state === 'soon' ? 'Upcoming' : 'Seasonal'}</span></span>
            <b>{season.title}</b>
            <span className="do-more-pct">{season.discount}% off · {season.appliesTo}</span>
            <small>{when}</small>
            <ArrowRight className="do-arrow" size={16} />
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ closing band */

function FinalBand({ s, k }: { s: Season; k: number }) {
  const box = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: box, offset: ['start end', 'end start'] });
  const l1 = { y: useTransform(p, [0, 1], [120 * k, -120 * k]), rotate: useTransform(p, [0, 1], [-8 * k, -2 * k]) };
  const l2 = { y: useTransform(p, [0, 1], [-70 * k, 70 * k]), rotate: useTransform(p, [0, 1], [4 * k, -1 * k]) };
  const sheen = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--sx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--sy', `${e.clientY - r.top}px`);
  };
  return (
    <section className="do-final" ref={box} onPointerMove={sheen} aria-labelledby="do-final-h">
      <motion.i className="do-sheet do-sheet-1" style={l1} aria-hidden="true" />
      <motion.i className="do-sheet do-sheet-2" style={l2} aria-hidden="true" />
      <span className="do-sheen" aria-hidden="true" />
      <div className="do-wrap do-final-in">
        <p className="do-eyebrow">{s.short}</p>
        <h2 id="do-final-h" className="do-h2">Start Measuring What Matters</h2>
        <p className="do-lead">Install one SDK, see your first events in minutes and keep the {s.discount}% while the offer runs.</p>
        <div className="do-actions">
          <Magnetic><a className="do-cta" {...externalAuth('signup')}>Get Started Free<ArrowRight className="do-arrow" size={17} /></a></Magnetic>
          <Link to={DEALS_HUB} className="do-ghost">See All Deals &amp; Offers</Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ page */

export default function DealOfferPage() {
  const { slug = '' } = useParams();
  const s = seasonBySlug(slug);
  if (!s) return <NotFoundPage />;
  return <OfferPage key={s.id} s={s} />;
}

function OfferPage({ s }: { s: Season }) {
  const i = SEASONS.findIndex((x) => x.id === s.id);
  const v = VARIANTS[i % VARIANTS.length];
  usePageMeta(`${s.title}: ${s.discount}% Off ${s.appliesTo}`, `${s.discount}% off ${s.appliesTo}. ${s.text} Runs ${windowLabel(s)} (IST).`, { keywords: ['vozango deals', `${s.short.toLowerCase()}`, 'analytics software offer'] });
  const now = useNow();
  const run = now ? seasonRun(s.id, now) : null;
  const k = useMotionScale();
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -40 * k]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.8], [1, k ? 0.25 : 1]);
  const live = now > 0 && run?.active;

  const faqs = [
    { q: `When does the ${s.title} run?`, a: `From 00:00 on ${md(s.from)} to 23:59 on ${md(s.to)}, India Standard Time, every year. The status and countdown on this page show whether it is live right now.` },
    { q: 'What does the discount apply to?', a: `${s.discount}% off ${s.appliesTo}. ${s.terms}` },
    { q: 'How do I claim it?', a: 'While the offer is live, press Claim: sign-up opens with the code applied. You can also copy the code and enter it at checkout. The final price, with GST, is confirmed before you pay.' },
    { q: 'Can I try Vozango first?', a: `Yes. Every plan starts with a ${TRIAL_LABEL}, and you can apply the code when you choose a paid plan while the offer is live.` },
  ];

  return (
    <div className="do" style={{ ['--do-a' as string]: v.a, ['--do-b' as string]: v.b, ['--do-foil' as string]: `${v.foil}deg` }}>
      <section className="do-hero" ref={hero} aria-labelledby="do-h1">
        <div className="do-hero-bg" aria-hidden="true" />
        <div className="do-wrap">
          <Breadcrumbs items={[{ label: 'Pricing', to: '/pricing' }, { label: 'Deals & Offers', to: DEALS_HUB }, { label: s.title }]} />
          <div className="do-hero-grid">
            <motion.div className="do-hero-copy" style={{ y: copyY, opacity: copyOpacity }}>
              <p className="do-eyebrow"><span aria-hidden="true">{s.emoji}</span> {s.short}</p>
              <h1 id="do-h1" className="do-h1">{s.title}</h1>
              <p className="do-lead">{s.text}</p>
              <OfferWindow s={s} run={run} now={now} />
              <div className="do-actions">
                <Magnetic>
                  {live
                    ? <button type="button" className="do-cta" onClick={() => claimSeason(run!.code)}>Claim {s.discount}% Off<ArrowRight className="do-arrow" size={17} /></button>
                    : <a className="do-cta" {...externalAuth('signup')}>Get Started Free<ArrowRight className="do-arrow" size={17} /></a>}
                </Magnetic>
                <a href="#terms" className="do-ghost">See The Terms</a>
              </div>
            </motion.div>
            <HeroStage s={s} v={v} run={run} now={now} k={k} scroll={scrollYProgress} />
          </div>
        </div>
      </section>

      <section id="terms" className="do-sec do-tint" aria-labelledby="do-terms-h">
        <div className="do-wrap">
          <p className="do-eyebrow">Terms &amp; Eligibility</p>
          <h2 id="do-terms-h" className="do-h2">Turn A Card For The Details</h2>
          <ul className="do-flips">
            <FlipCard icon={BadgePercent} label="Discount" headline={`${s.discount}% Off`} back={`Applies to ${s.appliesTo}. Prices in INR; GST is added at checkout.`} />
            <FlipCard icon={ShieldCheck} label="Who Can Use It" headline={s.terms.split('.')[0]} back={s.terms} />
            <FlipCard icon={KeyRound} label="Redemption" headline={live ? `Code ${run!.code}` : `Code ${s.codePrefix} + Year`} back="Press Claim and sign-up opens with the code applied, or copy the code and enter it at checkout. The final price is confirmed before you pay." />
            <FlipCard icon={CalendarClock} label="Offer Window" headline={windowLabel(s)} back={`Starts 00:00 IST on ${md(s.from)} and ends 23:59 IST on ${md(s.to)}. Every date on this page is India Standard Time.`} />
          </ul>
        </div>
      </section>

      <SavingsBand s={s} run={run} now={now} k={k} />

      <section className="do-sec" aria-labelledby="do-get-h">
        <div className="do-wrap">
          <div className="do-head-row">
            <div><p className="do-eyebrow">What You Get</p><h2 id="do-get-h" className="do-h2">The Parts That Matter Here</h2></div>
            <Link to="/features" className="do-ghost">See All Features <ArrowRight className="do-arrow" size={16} /></Link>
          </div>
          <ul className="do-tiles">{GETS.map((f, j) => <FeatureTile key={f.slug} f={f} i={j} k={k} />)}</ul>
        </div>
      </section>

      <section className="do-sec do-tint" aria-labelledby="do-plans-h">
        <div className="do-wrap">
          <p className="do-eyebrow">Plans</p>
          <h2 id="do-plans-h" className="do-h2">Pick Your Starting Plan</h2>
          <p className="do-lead">The published plans and their limits. This offer changes the price only as its terms say.</p>
          <div className="do-plans"><PlanCards /></div>
        </div>
      </section>

      <section className="do-sec" aria-labelledby="do-how-h">
        <div className="do-wrap">
          <p className="do-eyebrow">How To Claim</p>
          <h2 id="do-how-h" className="do-h2">Three Steps, Confirmed In Writing</h2>
          <ol className="do-steps">
            {[['Check eligibility', `This campaign runs ${windowLabel(s)} (IST). ${s.terms}`], ['Claim the offer', 'Press Claim while the offer is live: sign-up opens with the code applied. Or enter the code at checkout.'], ['Confirmed before you pay', 'You see the final price and terms, with GST, before any payment.']].map(([t, d], j) => (
              <motion.li key={t} initial={{ opacity: 0, x: j % 2 ? 40 : -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 0.5, delay: j * 0.08 }}>
                <span className="do-step-n">{j + 1}</span><b>{t}</b><span>{d}</span><Check className="do-step-ok" size={16} />
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      <section className="do-sec do-tint" aria-labelledby="do-faq-h">
        <div className="do-wrap">
          <h2 id="do-faq-h" className="do-h2 do-center">Frequently Asked Questions</h2>
          <div className="do-faq"><FaqList items={faqs} /></div>
        </div>
      </section>

      <section className="do-sec" aria-labelledby="do-more-h">
        <div className="do-wrap">
          <div className="do-head-row">
            <div><p className="do-eyebrow">More Offers</p><h2 id="do-more-h" className="do-h2">Live And Coming Up</h2></div>
            <Link to={DEALS_HUB} className="do-ghost">See All Deals &amp; Offers <ArrowRight className="do-arrow" size={16} /></Link>
          </div>
          <MoreOffers s={s} now={now} />
        </div>
      </section>

      <FinalBand s={s} k={k} />
    </div>
  );
}
