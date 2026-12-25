import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { awardIssuer, recognitionHref, visibleAwards, type Award } from '../../data/awards';
import { AwardGlyph, Laurel, SealMedal } from '../recognition/AwardEmblem';

/**
 * Home page "Awards & Recognition" showcase, directly below the hero (styles: styles/awards.css, prefix vaw-).
 * Layout: a full-width section (not a boxed banner) on the home container: editorial column (4/12) beside a podium
 * (8/12) with the first award as the flagship card and the rest stacked next to it. Data: src/data/awards.ts.
 *
 * Motion, own to this section (no site-wide fade / loop classes; nothing loops or orbits):
 *  - 3D tilt (±7deg, perspective 1100px), damped (lerp), with layered translateZ depth (seal 34px, ribbon 28px,
 *    actions 24px, figures 18px), a pointer-tracked spotlight + metallic foil, one sheen pass per hover, and a ground
 *    shadow that falls opposite the tilt. Mouse only: touch / pen never tilt.
 *  - Movable: drag any card within a bounded, rubber-banded range; it springs back on release (grab / grabbing).
 *  - 3D flip: click / tap the card to turn it over to issuer, honour, verification ID and criteria (Back button
 *    returns). Links (Inspect Award, Verify, Explore All Recognition) keep working.
 *  - Flagship seal: one 3D coin turn on hover / focus. Every card carries a bevelled gold AWARD corner ribbon.
 *  - Unveil once on first view (cards rise onto the podium, figures count up); scroll-linked underline fill and
 *    opposite depth shift of the two columns.
 *  - prefers-reduced-motion: no tilt, drag, depth or count-up; the flip still works, instantly.
 */
export function AwardsSection() {
  const awards = visibleAwards();
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref);
  if (!awards.length) return <AwardsEmpty sectionRef={ref} />; // no verified award yet (see the honesty rule in data/awards.ts)

  const [flag, ...rest] = awards;
  const years = awards.map((a) => a.year);
  const lo = Math.min(...years), hi = Math.max(...years);
  const allReal = awards.every((a) => !a.placeholder);
  const allDetailed = awards.every((a) => awardIssuer(a) && a.verificationId);

  return (
    <section ref={ref} className="vaw" id="awards" aria-labelledby="vaw-h" data-home-awards>
      <span className="vaw-amb" aria-hidden="true" />
      <div className="vaw-wrap vaw-grid">
        <div className="vaw-head">
          <p className="vaw-eyebrow"><Laurel size={22} />Awards &amp; Recognition<Laurel flip size={22} /></p>
          <h2 id="vaw-h">Recognised for <span className="vaw-ex">excellence<i aria-hidden="true" /></span></h2>
          <p className="vaw-sub">Independent honours for how teams capture, analyse and automate with Vetra. Every award opens to its {allDetailed ? 'issuer, year and verification ID' : 'details'}.</p>
          <p className="vaw-trust">
            <span className="vaw-trust-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 2l2.4 1.8 3 .1 1 2.8 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-1 2.8-3 .1L12 22l-2.4-1.8-3-.1-1-2.8L3.2 15.5l.9-2.9-.9-2.9 2.4-1.8 1-2.8 3-.1z" fill="currentColor" /><path d="M8.5 12.2l2.3 2.3 4.7-4.8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            {/* "Verified" only when no shown award is a placeholder */}
            <b>{awards.length} {allReal ? 'Verified ' : ''}Industry {awards.length === 1 ? 'Honor' : 'Honors'}</b>
            <span aria-hidden="true">•</span>{lo === hi ? lo : `${lo}–${hi}`}
          </p>
          <Link className="vaw-cta" to={recognitionHref()}>Explore All Recognition<span aria-hidden="true">→</span></Link>
        </div>

        <ul className={`vaw-podium${rest.length ? '' : ' solo'}`} style={{ '--rows': Math.max(1, rest.length) } as CSSProperties}>
          <AwardCard award={flag} index={0} flagship />
          {rest.map((a, i) => <AwardCard key={a.slug} award={a} index={i + 1} />)}
        </ul>
      </div>
    </section>
  );
}

/**
 * No verified award yet: centred heading and intro, then one wide card with three empty medal slots beside
 * "Verified Awards Will Appear Here" (the same empty state as /recognition). Keeps the section's id, gold heading
 * underline and link to the recognition page.
 */
function AwardsEmpty({ sectionRef }: { sectionRef: React.RefObject<HTMLElement | null> }) {
  return (
    <section ref={sectionRef} className="vaw" id="awards" aria-labelledby="vaw-h" data-home-awards data-empty>
      <span className="vaw-amb" aria-hidden="true" />
      <div className="vaw-wrap">
        <header className="vaw-empty-head">
          <p className="vaw-eyebrow vaw-eyebrow-lines"><span aria-hidden="true" />Awards &amp; Recognition<span aria-hidden="true" /></p>
          <h2 id="vaw-h">Recognised for <span className="vaw-ex">excellence<i aria-hidden="true" /></span></h2>
          <p className="vaw-sub">Awards appear here only after they are issued and can be checked on the issuing platform.</p>
        </header>
        <div className="vaw-empty">
          <div className="vaw-slots" aria-hidden="true">
            {[0, 1, 2].map((i) => <span key={i} className="vaw-slot"><span className="vaw-slot-ring" /><span className="vaw-slot-shimmer" /></span>)}
          </div>
          <div className="vaw-empty-copy">
            <h3>Verified Awards Will Appear Here</h3>
            <p>These places are reserved for recognition Vetra earns. Each award will be shown with its year and a link to verify it.</p>
            <Link className="vaw-cta" to={recognitionHref()}>Explore All Recognition<span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const rib = <span className="vaw-rib-wrap" aria-hidden="true"><span className="vaw-ribbon">Award</span></span>;
const fx = <span className="vaw-clip" aria-hidden="true"><span className="vaw-spot" /><span className="vaw-foil" /><span className="vaw-shine" /></span>;

function AwardCard({ award: a, index, flagship }: { award: Award; index: number; flagship?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const moverRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLElement>(null);
  const focusAfter = useRef(false);
  const href = recognitionHref(a.slug);
  const issuer = awardIssuer(a); // null until a real issuer is confirmed: its line, tag and row are then not rendered
  const label = `${a.title}, ${a.badge} ${a.year}${issuer ? `, ${issuer}` : ''}${a.placeholder ? ' (sample)' : ''}`;

  useCardMotion(moverRef, () => setFlipped((v) => !v));
  // After the Back button turns the card over, keep keyboard focus on the visible side.
  useEffect(() => {
    if (!focusAfter.current) return;
    focusAfter.current = false;
    (flipped ? backRef : frontRef).current?.querySelector<HTMLElement>(flipped ? '[data-vaw-flip]' : 'a')?.focus({ preventScroll: true });
  }, [flipped]);
  const flipBtn = (e: React.MouseEvent) => { e.stopPropagation(); focusAfter.current = true; setFlipped((v) => !v); };

  return (
    <li className={`vaw-cell ${flagship ? 'vaw-cell-flag' : 'vaw-cell-mini'}`} style={{ '--i': index } as CSSProperties}>
      <div ref={moverRef} className="vaw-mover">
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
                    <span className="vaw-badge vaw-z18">{a.badge} · {a.year}</span>
                  </span>
                  <span className="vaw-metric vaw-z18" data-vaw-count>{a.shortMetric}</span>
                  <h3 className="vaw-title vaw-z18">{a.title}</h3>
                  {issuer && <span className="vaw-issuer vaw-z18">{issuer}</span>}
                  {a.summary && <span className="vaw-summary vaw-z10">{a.summary}</span>}
                  <span className="vaw-actions vaw-z24">
                    <Link className="vaw-pill" to={href}>Inspect Award <b aria-hidden="true">↗</b></Link>
                  </span>
                </>
              ) : (
                <>
                  <span className="vaw-mini-badge vaw-z34" aria-hidden="true">
                    <Laurel size={34} /><span className="vaw-mini-ic"><AwardGlyph award={a} size={20} /></span><Laurel flip size={34} />
                  </span>
                  <span className="vaw-mini-body vaw-z18">
                    <span className="vaw-mini-row"><span className="vaw-metric sm" data-vaw-count>{a.shortMetric}</span><span className="vaw-badge sm">{a.badge} · {a.year}</span></span>
                    <h3 className="vaw-title sm">{a.title}</h3>
                    {issuer && <span className="vaw-tag">{issuer}</span>}
                  </span>
                  <span className="vaw-mini-act vaw-z24">
                    <Link className="vaw-verify" to={href}>Verify <b aria-hidden="true">↗</b></Link>
                  </span>
                </>
              )}
            </article>

            {/* Back: issuer, verification ID and criteria, each only when known (the honour always fills the card) */}
            <article ref={backRef} className={`vaw-card vaw-face vaw-back${flagship ? '' : ' vaw-mini'}`} aria-label={`${a.title}: award details`} aria-hidden={!flipped} inert={!flipped}>
              {rib}
              {flagship && <p className="vaw-back-k vaw-z18">Award details</p>}
              {flagship && <h3 className="vaw-title vaw-z18">{a.title}</h3>}
              <dl className={`vaw-dl vaw-z18${flagship ? '' : ' vaw-dl-sm'}`}>
                {issuer && <div><dt>Issued by</dt><dd>{issuer}</dd></div>}
                {(flagship || !issuer) && <div><dt>Honour</dt><dd>{a.badge} · {a.year}</dd></div>}
                {a.verificationId && <div><dt>Verification ID</dt><dd className="mono">{a.verificationId}</dd></div>}
                {a.summary && <div className="wide"><dt>Criteria</dt><dd>{a.summary}</dd></div>}
              </dl>
              <span className={`${flagship ? 'vaw-actions' : 'vaw-mini-act'} vaw-z24`}>
                {flagship
                  ? <Link className="vaw-pill" to={href}>Inspect Award <b aria-hidden="true">↗</b></Link>
                  : <Link className="vaw-verify" to={href}>Verify <b aria-hidden="true">↗</b></Link>}
                <button type="button" className={`vaw-flipbtn${flagship ? '' : ' sm'}`} data-vaw-flip aria-expanded={flipped} aria-label={`Back to the ${a.title} card`} onClick={flipBtn}>
                  <b aria-hidden="true">↺</b>{flagship ? ' Back' : ''}
                </button>
              </span>
            </article>
          </div>
        </div>
      </div>
    </li>
  );
}

const MAX = 7, EASE_IN = 0.14, EASE_OUT = 0.34; // ±7deg tilt; quick settle on leave
const RANGE_X = 46, RANGE_Y = 30; // bounded drag range (px), rubber-banded with tanh
const DRAG_START = 6; // px before a press becomes a drag (less is a click / tap = flip)

/** Pointer tilt (mouse) + bounded drag with spring-back (all pointers) + tap-to-flip. Writes CSS variables only. */
function useCardMotion(moverRef: React.RefObject<HTMLDivElement | null>, onTap: () => void) {
  const tapRef = useRef(onTap);
  tapRef.current = onTap;
  useEffect(() => {
    const mover = moverRef.current;
    const tilt = mover?.querySelector<HTMLElement>('.vaw-tilt');
    if (!mover || !tilt) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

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
    const aim = (x: number, y: number) => {
      const r = tilt.getBoundingClientRect();
      const nx = Math.min(1, Math.max(0, (x - r.left) / r.width)) - 0.5;
      const ny = Math.min(1, Math.max(0, (y - r.top) / r.height)) - 0.5;
      try_ = nx * 2 * MAX; trx = -ny * 2 * MAX; ease = EASE_IN;
      tilt.style.setProperty('--mx', `${(nx + 0.5) * 100}%`);
      tilt.style.setProperty('--my', `${(ny + 0.5) * 100}%`);
      kick();
    };
    const level = () => { trx = 0; try_ = 0; ease = EASE_OUT; kick(); };

    let id: number | null = null, sx = 0, sy = 0, dragging = false;
    const release = (tap: boolean) => {
      if (id !== null && mover.hasPointerCapture(id)) mover.releasePointerCapture(id);
      id = null;
      if (dragging) { dragging = false; mover.classList.remove('is-drag'); mover.style.setProperty('--dx', '0px'); mover.style.setProperty('--dy', '0px'); level(); }
      else if (tap) tapRef.current();
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest('a, button')) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; dragging = false;
    };
    const move = (e: PointerEvent) => {
      if (id === e.pointerId) {
        const ox = e.clientX - sx, oy = e.clientY - sy;
        if (!dragging && !reduce && Math.hypot(ox, oy) > DRAG_START) { dragging = true; mover.setPointerCapture(id); mover.classList.add('is-drag'); }
        if (dragging) {
          const dx = RANGE_X * Math.tanh(ox / RANGE_X), dy = RANGE_Y * Math.tanh(oy / RANGE_Y);
          mover.style.setProperty('--dx', `${dx.toFixed(1)}px`);
          mover.style.setProperty('--dy', `${dy.toFixed(1)}px`);
          if (fine) { try_ = (dx / RANGE_X) * MAX * 1.4; trx = (-dy / RANGE_Y) * MAX; ease = EASE_IN; kick(); } // no tilt on touch / pen
        }
        return;
      }
      if (e.pointerType === 'mouse' && fine && !reduce) aim(e.clientX, e.clientY);
    };
    const up = (e: PointerEvent) => { if (id === e.pointerId) release(true); };
    const cancel = (e: PointerEvent) => { if (id === e.pointerId) release(false); };
    const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !dragging) level(); };
    mover.addEventListener('pointerdown', down);
    mover.addEventListener('pointermove', move);
    mover.addEventListener('pointerup', up);
    mover.addEventListener('pointercancel', cancel);
    mover.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      mover.removeEventListener('pointerdown', down);
      mover.removeEventListener('pointermove', move);
      mover.removeEventListener('pointerup', up);
      mover.removeEventListener('pointercancel', cancel);
      mover.removeEventListener('pointerleave', leave);
    };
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
