import { useEffect } from 'react';
import { isFirstPage } from '../../lib/hydration';
import { reducedMotion } from '../../lib/motion';

/**
 * Site-wide heading and button animations, applied from one place instead of in every component.
 *
 * Text entrances (index.css, "Page text entrances"), one family per kind of page: the route wrapper carries
 * data-fx-page (lib/fxPage.ts: home, product, pricing, catalog, editorial, other) and CSS picks the keyframes.
 *  - h1 and the subcopy right after it: CSS only, so a page title can never stay hidden (it plays on mount).
 *  - h2 / h3 / h4, the intro paragraph right after one, and price figures (data-fx-figure): tagged here and played
 *    once, when they enter the viewport, staggered within a batch. Text already on screen when the first
 *    (prerendered) page loads is left alone, and text scrolled past before it was revealed is shown at once, so
 *    nothing is ever left invisible. Transform and opacity only; nothing loops.
 *
 * Buttons are sorted into tiers by how they look, then styled by CSS keyed on data-fxb:
 *  primary (solid or gradient fill, white text), secondary (outlined), pill (tabs, toggles, filters) and float (fixed).
 *
 * Only data-* attributes are added (React never manages those), so re-renders do not undo or fight the effects.
 * Nothing runs for reduced-motion users, and the CSS is scoped to prefers-reduced-motion: no-preference as well.
 */
const SKIP = 'header, [role=dialog], [aria-hidden=true], [inert], .no-fx, svg, .vaw';
/** Pages whose h2 slides in sideways and draws an accent line under it. */
const LINE_PAGES = new Set(['product', 'catalog']);
/** Text that framer-motion is animating itself (inline transform / opacity): leave it to framer. */
const ownMotion = (el: HTMLElement) => !!(el.style.transform || el.style.opacity);
const SPRING = 'translate .3s cubic-bezier(.22,1,.36,1), scale .4s cubic-bezier(.34,1.56,.64,1), border-color .3s ease';

const rgba = (c: string) => {
  const m = c.match(/[\d.]+/g);
  if (!m) return null;
  const [r, g, b, a = '1'] = m;
  return { r: +r, g: +g, b: +b, a: +a };
};
const saturated = (c: string) => {
  const v = rgba(c);
  if (!v || v.a < 0.85) return false;
  const max = Math.max(v.r, v.g, v.b), min = Math.min(v.r, v.g, v.b);
  return max - min > 70;
};
const whiteText = (c: string) => { const v = rgba(c); return !!v && v.r > 225 && v.g > 225 && v.b > 225; };
const freePseudo = (el: Element) => {
  const free = (p: string) => { const c = getComputedStyle(el, p).content; return c === 'none' || c === 'normal'; };
  return free('::after') ? 'after' : free('::before') ? 'before' : '';
};

/** Keep the element's own transitions and add the ones the effects need (unless it already transitions "all"). */
function addTransition(el: HTMLElement, cs: CSSStyleDeclaration) {
  const props = cs.transitionProperty.split(',').map((s) => s.trim());
  if (props.includes('all')) return;
  const pick = (list: string, i: number) => { const a = list.split(','); return a[i % a.length].trim(); };
  const own = props.filter((p) => p !== 'none').map((p, i) => `${p} ${pick(cs.transitionDuration, i)} ${pick(cs.transitionTimingFunction, i)} ${pick(cs.transitionDelay, i)}`);
  el.style.transition = [...own, SPRING].join(', ');
}

function classify(el: HTMLElement) {
  if (el.closest('.chat-fab, svg')) return 'none';
  const cs = getComputedStyle(el);
  if (cs.display === 'inline' || cs.display === 'none') return 'none';
  const r = el.getBoundingClientRect();
  if (r.height < 24 || r.height > 72 || r.width > 520) return 'none';
  if (el.matches('[aria-pressed], [role=tab], [role=radio], [role=switch]')) return 'pill';
  if (el.closest('header nav li')) return 'none'; // top navigation: hover underline in CSS
  if (cs.position === 'fixed' || (el.closest('.fixed') && parseFloat(cs.borderTopLeftRadius) >= r.height / 2 - 1 && r.width <= 64)) return 'float';
  const filled = cs.backgroundImage.includes('gradient') || saturated(cs.backgroundColor);
  if (filled && whiteText(cs.color)) return 'primary';
  const border = rgba(cs.borderTopColor);
  if (parseFloat(cs.borderTopWidth) >= 1 && border && border.a > 0.08 && parseFloat(cs.borderTopLeftRadius) >= 6) return 'secondary';
  return 'none';
}

export function FxEnhancer() {
  useEffect(() => {
    if (reducedMotion()) return;
    const root = document.documentElement;
    root.dataset.fx = 'on';

    const waiting = new Set<HTMLElement>();
    const reveal = (h: HTMLElement, play: boolean, i = 0) => {
      io.unobserve(h);
      waiting.delete(h);
      if (!play) { delete h.dataset.fxWait; h.dataset.fx = 'done'; return; }
      h.style.setProperty('--fx-d', `${Math.min(i, 6) * 70}ms`);
      h.dataset.fxPlay = '';
      delete h.dataset.fxWait;
      // Settle: drop the animation attributes so the heading is plain, fully opaque text again.
      const finish = () => {
        h.removeEventListener('animationend', end);
        window.clearTimeout(timer);
        delete h.dataset.fxPlay;
        h.dataset.fx = 'done';
        h.style.removeProperty('--fx-d');
      };
      // Headings with an accent line finish when the line does (it outlasts the heading's own animation).
      const last = 'fxLine' in h.dataset ? 'fx-line' : 'fx-';
      const end = (e: AnimationEvent) => { if (e.target === h && e.animationName.startsWith(last)) finish(); };
      h.addEventListener('animationend', end);
      const timer = window.setTimeout(finish, 3000); // failsafe: never leave a heading mid-animation
    };

    const io = new IntersectionObserver((entries) => {
      let i = 0;
      for (const e of entries) {
        const h = e.target as HTMLElement;
        if (e.isIntersecting) reveal(h, true, i++);
        else if (e.boundingClientRect.bottom < 0) reveal(h, false); // scrolled past quickly: just show it
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

    const scan = () => {
      const vh = window.innerHeight;
      const first = isFirstPage();
      const TEXT = ':is(h2, h3, h4, :is(h2, h3, h4) + p, [data-fx-figure]):not([data-fx])';
      document.querySelectorAll<HTMLElement>(TEXT).forEach((h) => {
        if (h.closest(SKIP) || h.querySelector('.tt-c') || ownMotion(h)) { h.dataset.fx = 'skip'; return; }
        const r = h.getBoundingClientRect();
        if (!r.width && !r.height) { h.dataset.fx = 'skip'; return; }
        const kind = h.tagName === 'H2' ? 'h2' : /^H[34]$/.test(h.tagName) ? 'h3' : h.hasAttribute('data-fx-figure') ? 'fig' : 'lead';
        if (r.bottom < 0 || (first && r.top < vh)) { h.dataset.fx = 'done'; return; }
        h.dataset.fx = kind;
        if (getComputedStyle(h).textAlign === 'center') h.dataset.fxCenter = '';
        if (kind === 'h2' && LINE_PAGES.has(h.closest<HTMLElement>('[data-fx-page]')?.dataset.fxPage ?? '') && freePseudo(h) === 'after') h.dataset.fxLine = '';
        h.dataset.fxWait = '';
        waiting.add(h);
        io.observe(h);
      });
      document.querySelectorAll<HTMLElement>('a:not([data-fxb]), button:not([data-fxb])').forEach((el) => {
        const tier = classify(el);
        el.dataset.fxb = tier;
        if (tier === 'none') return;
        const cs = getComputedStyle(el);
        if (cs.position === 'static') el.dataset.fxStatic = '';
        if (tier === 'primary' || tier === 'secondary') { const p = freePseudo(el); if (p) el.dataset.fxp = p; }
        addTransition(el, cs);
      });
    };

    // A jump straight past a heading (End key, a long fling) may not change its intersection state, so the
    // observer never reports it: on scroll, reveal any waiting heading that is already above the viewport.
    let sweep = 0;
    const onScroll = () => {
      if (sweep || !waiting.size) return;
      sweep = requestAnimationFrame(() => {
        sweep = 0;
        for (const h of [...waiting]) {
          if (!h.isConnected) { waiting.delete(h); io.unobserve(h); continue; }
          if (h.getBoundingClientRect().bottom < 0) reveal(h, false);
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // New page content (route changes, lazy sections) is scanned in the frame it appears, before it paints.
    let queued = 0;
    const queue = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; scan(); }); };
    const mo = new MutationObserver(queue);
    scan();
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect(); io.disconnect(); cancelAnimationFrame(queued); cancelAnimationFrame(sweep);
      window.removeEventListener('scroll', onScroll);
      delete root.dataset.fx;
      // Untag text still waiting, so a re-run (React StrictMode mounts twice in development) scans it again.
      document.querySelectorAll<HTMLElement>('[data-fx-wait]').forEach((h) => { delete h.dataset.fxWait; delete h.dataset.fx; delete h.dataset.fxCenter; delete h.dataset.fxLine; });
    };
  }, []);
  return null;
}
