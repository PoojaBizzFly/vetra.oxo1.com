import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { finePointer, gsap, reducedMotion, ScrollTrigger } from '../../lib/motion';

/** Rendered inside each route's content; tells the progress bar the new page has mounted. */
export function RouteReady() {
  const { pathname } = useLocation();
  useEffect(() => {
    (window as Window & { __vozangoReady?: string }).__vozangoReady = pathname;
    window.dispatchEvent(new Event('vozango:route-ready'));
    // New page content changes the document height: re-measure every ScrollTrigger once it settles.
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => window.clearTimeout(id);
  }, [pathname]);
  return null;
}

/**
 * Slim top progress bar for client-side route changes: it eases toward 82% while the next page's
 * code loads, then completes and fades once that page has mounted. Skipped on the first page view.
 */
export function RouteProgress() {
  const { pathname } = useLocation();
  const bar = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = bar.current;
    if (!el || reducedMotion()) return;
    gsap.killTweensOf(el);
    gsap.set(el, { scaleX: 0, autoAlpha: 1 });
    const grow = gsap.to(el, { scaleX: 0.82, duration: 1.4, ease: 'power2.out' });
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      grow.kill();
      gsap.to(el, { scaleX: 1, duration: 0.25, ease: 'power1.out', onComplete: () => { gsap.to(el, { autoAlpha: 0, duration: 0.3 }); } });
    };
    const onReady = () => { if ((window as Window & { __vozangoReady?: string }).__vozangoReady === pathname) finish(); };
    onReady(); // the page may already have mounted in this same commit (cached chunk)
    window.addEventListener('vozango:route-ready', onReady);
    const failsafe = window.setTimeout(finish, 4000);
    return () => { window.removeEventListener('vozango:route-ready', onReady); window.clearTimeout(failsafe); };
  }, [pathname]);
  return <div ref={bar} className="route-progress" aria-hidden="true" />;
}

/**
 * Site-wide pointer micro-interactions, delegated from one listener (no per-component handlers):
 *  - magnetic pull: large CTA buttons (.btn-magnetic) lean toward the cursor and spring back;
 *  - specular border glow: .glass cards get a cursor-following highlight along their border
 *    (CSS reads --gx/--gy).
 * Fine pointers only; nothing runs for touch or reduced-motion users.
 */
export function MotionEnhancers() {
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    let magnet: HTMLElement | null = null;
    let qx: ((v: number) => void) | null = null, qy: ((v: number) => void) | null = null;
    const release = () => {
      if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' });
      magnet = null; qx = qy = null;
    };
    const move = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t?.closest) return;
      const card = t.closest<HTMLElement>('.glass');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--gx', `${e.clientX - r.left}px`);
        card.style.setProperty('--gy', `${e.clientY - r.top}px`);
      }
      const btn = t.closest<HTMLElement>('.btn-magnetic');
      if (btn !== magnet) {
        release();
        if (btn) { magnet = btn; qx = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' }); qy = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' }); }
      }
      if (btn && qx && qy) {
        const r = btn.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.22);
        qy((e.clientY - (r.top + r.height / 2)) * 0.32);
      }
    };
    const out = (e: PointerEvent) => { if (!e.relatedTarget) release(); };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerout', out);
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerout', out); release(); };
  }, []);
  return null;
}
