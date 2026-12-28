import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { m as motion, useReducedMotion } from 'framer-motion';
import { awardIssuer, recognitionHref, visibleAwards, type Award } from '../../data/awards';
import { AwardGlyph, Laurel, SealMedal } from '../recognition/AwardEmblem';

/**
 * Home page "Awards & Recognition" showcase, directly below the hero (styles: styles/awards.css, prefix vaw-).
 * Layout: editorial column (5/12: laurel eyebrow, headline, subtitle, honours pill, CTA) beside the award stage (7/12):
 * the first award as the large featured card, the next two stacked beside it, and a helper caption underneath.
 * Data: src/data/awards.ts (the same array as the /recognition award cards).
 *
 * Motion, own to this section (nothing loops or orbits):
 *  - Drag: Framer Motion `drag` held at its origin by zero constraints, so a card follows the pointer only as far as
 *    `dragElastic` allows and springs back on release (grid alignment never changes). Touch keeps vertical scrolling.
 *  - Flip: click / tap a card, or its "Details ↻" / "↻" button, to turn it over (rotateY, hidden backfaces) to issuer,
 *    category, year and a verification note, with "View Recognition" and "Flip Back". Links keep working.
 *  - Hover (mouse): ±7deg tilt with layered translateZ depth, a small lift, pointer spotlight + foil, one sheen pass,
 *    one glint across the AWARDS ribbon, one coin turn of the featured seal.
 *  - Unveil once on first view (cards rise, figures count up); scroll-linked underline and column depth.
 *  - prefers-reduced-motion: no drag, tilt, depth or count-up; the flip still works, instantly.
 */
export function AwardsSection() {
  const awards = visibleAwards();
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref);
  // No verified award yet (honesty rule in data/awards.ts): same layout with neutral "Coming soon" slots, no claims.
  const empty = !awards.length;
  const cards: CardAward[] = empty ? SLOTS : awards;
  const [flag, ...rest] = cards;
  const years = awards.map((a) => a.year);
  const lo = Math.min(...years), hi = Math.max(...years);
  const allReal = awards.every((a) => !a.placeholder);

  return (
    <section ref={ref} className="vaw" id="awards" aria-labelledby="vaw-h" data-home-awards data-slots={empty || undefined}>
      <span className="vaw-amb" aria-hidden="true" />
      <div className="vaw-wrap vaw-grid">
        <div className="vaw-head">
          <p className="vaw-eyebrow"><Laurel size={22} />Awards &amp; Recognition<Laurel flip size={22} /></p>
          <h2 id="vaw-h">Recognised for <span className="vaw-ex">excellence<i aria-hidden="true" /></span></h2>
          <p className="vaw-sub">{empty
            ? 'Select an award to see it on the recognition page, with the issuing organisation, the year and its verification ID.'
            : 'Honours for how Vozango keeps databases, repositories and cloud storage backed up, encrypted and ready to restore.'}</p>
          {!empty && <p className="vaw-trust">
            <span className="vaw-trust-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 2.5l7.5 3v5.6c0 4.6-3.1 8.6-7.5 10.4-4.4-1.8-7.5-5.8-7.5-10.4V5.5z" fill="currentColor" /><path d="M8.6 12.1l2.3 2.3 4.6-4.7" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            {/* "Verified" only when no shown award is a placeholder */}
            <b>{awards.length} {allReal ? 'Verified ' : ''}Industry {awards.length === 1 ? 'Honor' : 'Honors'}</b>
            <span aria-hidden="true">·</span>{lo === hi ? lo : `${lo}–${hi}`}
          </p>}
          <Link className="vaw-cta" to={recognitionHref()}>Explore All Recognition<span aria-hidden="true">→</span></Link>
        </div>

        <div className="vaw-stage">
          <ul className={`vaw-podium${rest.length ? '' : ' solo'}`} style={{ '--rows': Math.max(1, rest.length) } as CSSProperties}>
            <AwardCard award={flag} index={0} flagship />
            {rest.map((a, i) => <AwardCard key={a.slug} award={a} index={i + 1} />)}
          </ul>
          <p className="vaw-help">
            <span className="vaw-help-move">Drag a card to move it · click or tap to flip for details</span>
            <span className="vaw-help-still">Click or tap a card to flip it for details</span>
          </p>
        </div>
      </div>
    </section>
  );
}

/** A neutral placeholder card shown while no award is verified: generic text, no figures, marked "Coming soon". */
type CardAward = Award & { slot?: boolean };
const SLOTS: CardAward[] = [
  { slug: 'award', title: 'Award title', badge: 'Coming soon', year: 0, shortMetric: 'Award', icon: 'trophy', summary: 'Award summary: who gave it, for what and when.', slot: true },
  { slug: 'recognition', title: 'Recognition title', badge: 'Coming soon', year: 0, shortMetric: 'Recognition', icon: 'laurel', slot: true },
  { slug: 'ranking', title: 'Ranking title', badge: 'Coming soon', year: 0, shortMetric: 'Ranking', icon: 'star', slot: true },
];

const rib = <span className="vaw-rib-wrap" aria-hidden="true"><span className="vaw-ribbon">Awards</span></span>;
const fx = <span className="vaw-clip" aria-hidden="true"><span className="vaw-spot" /><span className="vaw-foil" /><span className="vaw-shine" /></span>;

/** One honest line about how the award can be checked. */
function verifyNote(a: CardAward): string {
  if (a.slot) return 'Added once the award is issued and can be checked';
  if (a.proofUrl) return "Verified on the issuer's own site";
  if (a.placeholder) return 'Sample entry, not yet verified';
  if (a.verificationId) return `Listing ID ${a.verificationId}`;
  return 'Verification link to be added';
}

const SPRING = { bounceStiffness: 420, bounceDamping: 24 };
const ORIGIN = { top: 0, right: 0, bottom: 0, left: 0 };

function AwardCard({ award: a, index, flagship }: { award: CardAward; index: number; flagship?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const moverRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLElement>(null);
  const focusAfter = useRef(false);
  const reduce = useReducedMotion();
  const href = a.slot ? recognitionHref() : recognitionHref(a.slug);
  const issuer = a.slot ? null : awardIssuer(a); // null until a real issuer is confirmed: its line and row are then not rendered
  const badge = a.slot ? a.badge : `${a.badge} · ${a.year}`;
  const label = a.slot
    ? `${a.shortMetric} slot, coming soon (placeholder, no award yet)`
    : `${a.title}, ${a.badge} ${a.year}${issuer ? `, ${issuer}` : ''}${a.placeholder ? ' (sample)' : ''}`;

  useTilt(moverRef);
  // After a flip button turns the card over, keep keyboard focus on the visible side's flip button.
  useEffect(() => {
    if (!focusAfter.current) return;
    focusAfter.current = false;
    (flipped ? backRef : frontRef).current?.querySelector<HTMLElement>('[data-vaw-flip]')?.focus({ preventScroll: true });
  }, [flipped]);
  const flipBtn = (e: React.MouseEvent) => { e.stopPropagation(); focusAfter.current = true; setFlipped((v) => !v); };
  // A tap anywhere else on the card flips it, unless the press turned into a drag (Framer Motion still reports a tap then).
  const dragged = useRef(false);
  const onTap = (e: PointerEvent | MouseEvent | TouchEvent) => { if (!dragged.current && !(e.target as Element).closest('a, button')) setFlipped((v) => !v); };
  const dragClass = (on: boolean) => { if (on) dragged.current = true; moverRef.current?.classList.toggle('is-drag', on); };

  return (
    <li className={`vaw-cell${a.slot ? ' vaw-cell-slot' : ''} ${flagship ? 'vaw-cell-flag' : 'vaw-cell-mini'}`} style={{ '--i': index } as CSSProperties}>
      <motion.div ref={moverRef} className="vaw-mover"
        drag={!reduce} dragConstraints={ORIGIN} dragElastic={0.22} dragMomentum={false} dragSnapToOrigin dragTransition={SPRING}
        whileDrag={{ scale: 1.02 }} onDragStart={() => dragClass(true)} onDragEnd={() => dragClass(false)} onPointerDown={() => { dragged.current = false; }} onTap={onTap}>
        <div className="vaw-tilt">
          <div className={`vaw-flipper${flipped ? ' is-flipped' : ''}`}>
            {/* Front */}
            <article ref={frontRef} className={`vaw-card vaw-face ${flagship ? 'vaw-flag' : 'vaw-mini'}`} aria-label={label} aria-hidden={flipped} inert={flipped}>
              {fx}
              {rib}
              {flagship ? (
                <>
                  <span className="vaw-flag-top">
                    <span className="vaw-coin vaw-z34"><SealMedal award={a} size={104} /></span>
                    <span className={`vaw-badge vaw-z18${a.slot ? ' vaw-soon' : ''}`}>{badge}</span>
                  </span>
                  <span className="vaw-metric vaw-z18" data-vaw-count>{a.shortMetric}</span>
                  <h3 className="vaw-title vaw-z18">{a.title}</h3>
                  {a.category && <span className="vaw-cat vaw-z18">{a.category}</span>}
                  {issuer && <span className="vaw-issuer vaw-z18">{issuer}</span>}
                  {a.summary && <span className="vaw-summary vaw-z10">{a.summary}</span>}
                  <span className="vaw-actions vaw-z24">
                    <Link className="vaw-pill" to={href}>Inspect Award <b aria-hidden="true">↗</b></Link>
                    <button type="button" className="vaw-flipbtn" data-vaw-flip aria-expanded={flipped} aria-label={`Details: flip the ${a.title} card`} onClick={flipBtn}>
                      Details <b aria-hidden="true">↻</b>
                    </button>
                  </span>
                </>
              ) : (
                <>
                  <span className="vaw-mini-badge vaw-z34" aria-hidden="true">
                    <Laurel size={34} /><span className="vaw-mini-ic"><AwardGlyph award={a} size={20} /></span><Laurel flip size={34} />
                  </span>
                  <span className="vaw-mini-body vaw-z18">
                    <span className="vaw-mini-row"><span className="vaw-metric sm" data-vaw-count>{a.shortMetric}</span><span className={`vaw-badge sm${a.slot ? ' vaw-soon' : ''}`}>{badge}</span></span>
                    <h3 className="vaw-title sm">{a.title}</h3>
                    {issuer && <span className="vaw-tag">{issuer}</span>}
                  </span>
                  <span className="vaw-mini-act vaw-z24">
                    <Link className="vaw-verify" to={href}>{a.slot ? 'Verify' : 'View'} <b aria-hidden="true">↗</b></Link>
                    <button type="button" className="vaw-flipbtn sm" data-vaw-flip aria-expanded={flipped} aria-label={`Flip the ${a.title} card for details`} onClick={flipBtn}>
                      <b aria-hidden="true">↻</b>
                    </button>
                  </span>
                </>
              )}
            </article>

            {/* Back: issuer (once confirmed), category, year, verification note */}
            <article ref={backRef} className={`vaw-card vaw-face vaw-back${flagship ? '' : ' vaw-mini'}`} aria-label={`${a.title}: award details`} aria-hidden={!flipped} inert={!flipped}>
              {rib}
              <span className="vaw-back-main vaw-z18">
                <p className="vaw-back-k">{a.slot ? 'Reserved slot' : 'Award details'}</p>
                <h3 className={`vaw-title${flagship ? '' : ' sm'}`}>{a.title}</h3>
                <dl className={`vaw-dl${flagship ? '' : ' vaw-dl-sm'}`}>
                  {issuer && <div><dt>Issued by</dt><dd>{issuer}</dd></div>}
                  {a.category && <div><dt>Category</dt><dd>{a.category}</dd></div>}
                  {a.slot ? <div><dt>Status</dt><dd>Coming soon</dd></div> : <div><dt>Year</dt><dd>{a.year}</dd></div>}
                  <div className="wide"><dt>Verification</dt><dd>{verifyNote(a)}</dd></div>
                  {flagship && a.summary && <div className="wide"><dt>Criteria</dt><dd>{a.summary}</dd></div>}
                </dl>
              </span>
              <span className={`${flagship ? 'vaw-actions' : 'vaw-mini-act'} vaw-z24`}>
                <Link className={flagship ? 'vaw-pill' : 'vaw-verify'} to={href}>View Recognition <b aria-hidden="true">↗</b></Link>
                <button type="button" className={`vaw-flipbtn${flagship ? '' : ' sm'}`} data-vaw-flip aria-expanded={flipped} aria-label={`Flip back to the ${a.title} card`} onClick={flipBtn}>
                  <b aria-hidden="true">↺</b> Flip Back
                </button>
              </span>
            </article>
          </div>
        </div>
      </motion.div>
    </li>
  );
}

const MAX = 7, EASE_IN = 0.14, EASE_OUT = 0.34; // ±7deg tilt; quick settle on leave

/** Mouse-only pointer tilt with a damped settle. Writes CSS variables only; touch and pen never tilt. */
function useTilt(moverRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const mover = moverRef.current;
    const tilt = mover?.querySelector<HTMLElement>('.vaw-tilt');
    if (!mover || !tilt) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let rx = 0, ry = 0, trx = 0, try_ = 0, ease = EASE_IN, raf = 0;
    const frame = () => {
      rx += (trx - rx) * ease; ry += (try_ - ry) * ease;
      tilt.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      tilt.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      tilt.style.setProperty('--sx', `${(-ry * 2.4).toFixed(1)}px`);
      tilt.style.setProperty('--sy', `${(18 + rx * 2.4).toFixed(1)}px`);
      raf = Math.abs(trx - rx) + Math.abs(try_ - ry) > 0.02 ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = tilt.getBoundingClientRect();
      const nx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) - 0.5;
      const ny = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) - 0.5;
      try_ = nx * 2 * MAX; trx = -ny * 2 * MAX; ease = EASE_IN;
      tilt.style.setProperty('--mx', `${(nx + 0.5) * 100}%`);
      tilt.style.setProperty('--my', `${(ny + 0.5) * 100}%`);
      kick();
    };
    const leave = () => { trx = 0; try_ = 0; ease = EASE_OUT; kick(); };
    mover.addEventListener('pointermove', move);
    mover.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); mover.removeEventListener('pointermove', move); mover.removeEventListener('pointerleave', leave); };
  }, [moverRef]);
}

/** Unveil once on first view (cards rise, figures count up) + scroll-linked underline and column depth. */
function useSectionMotion(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = ref.current;
    if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cleanups: (() => void)[] = [];

    if ('IntersectionObserver' in window && section.getBoundingClientRect().top > innerHeight * 0.7) {
      section.setAttribute('data-armed', '');
      const counters = [...section.querySelectorAll<HTMLElement>('[data-vaw-count]')].flatMap((el) => {
        const text = el.textContent ?? '';
        const m = /\d+(?:\.\d+)?/.exec(text);
        if (!m) return [];
        const dec = (m[0].split('.')[1] ?? '').length;
        return [{ el, text, target: parseFloat(m[0]), dec, pre: text.slice(0, m.index), post: text.slice(m.index + m[0].length) }];
      });
      counters.forEach((c) => { c.el.textContent = c.pre + (0).toFixed(c.dec) + c.post; });
      let raf = 0;
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        section.setAttribute('data-shown', '');
        const start = performance.now() + 350, dur = 1300;
        const step = (t: number) => {
          const k = Math.min(1, Math.max(0, (t - start) / dur)), ez = 1 - Math.pow(1 - k, 4);
          counters.forEach((c) => { c.el.textContent = k >= 1 ? c.text : c.pre + (c.target * ez).toFixed(c.dec) + c.post; });
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }, { threshold: 0.25 });
      io.observe(section);
      cleanups.push(() => { io.disconnect(); cancelAnimationFrame(raf); counters.forEach((c) => { c.el.textContent = c.text; }); section.removeAttribute('data-armed'); });
    }

    let raf = 0, on = false;
    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect(), vh = innerHeight;
      section.style.setProperty('--ul', Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75))).toFixed(3));
      section.style.setProperty('--d', Math.min(1, Math.max(-1, (r.top + r.height / 2 - vh / 2) / vh)).toFixed(3));
    };
    const onScroll = () => { if (on && !raf) raf = requestAnimationFrame(update); };
    const vis = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) update(); });
    vis.observe(section);
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    cleanups.push(() => { vis.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); });
    return () => cleanups.forEach((c) => c());
  }, [ref]);
}
