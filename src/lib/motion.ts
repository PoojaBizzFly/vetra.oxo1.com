/**
 * Shared GSAP setup. ScrollTrigger is registered once here; components import gsap from this module.
 * Every animation in the site follows three rules:
 *  1. Content is fully visible in the prerendered HTML. GSAP only *adds* motion after hydration,
 *     and never leaves anything at opacity 0 (entrances use fromTo/from with a guaranteed end state).
 *  2. prefers-reduced-motion users get the static, final state (no tweens, no scrub).
 *  3. Effects are scoped with gsap.context() and reverted on unmount, so route changes leave no
 *     orphaned tweens or ScrollTriggers behind.
 */
import { useEffect, useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// useLayoutEffect runs before paint in the browser (no flash between render and the first tween
// frame) and is a no-op while prerendering.
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** Run GSAP code scoped to `scope`; everything it creates is reverted on unmount or dep change. */
export function useGsap(scope: RefObject<HTMLElement | null>, fn: (self: HTMLElement) => void | (() => void), deps: DependencyList = []) {
  useIsoLayoutEffect(() => {
    const el = scope.current;
    if (!el || reducedMotion()) return;
    let cleanup: void | (() => void);
    const ctx = gsap.context(() => { cleanup = fn(el); }, el);
    return () => { cleanup?.(); ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Scroll-scrubbed storytelling for step lists and timelines: a `[data-sp-line]` connector grows
 * with scroll progress, and each `[data-sp-step]` gains `.is-active` once the progress reaches it.
 * Steps are never hidden: inactive steps are only slightly dimmed, and only after JS takes over.
 */
export function useScrollProgress(scope: RefObject<HTMLElement | null>, axis: 'x' | 'y' = 'x') {
  useGsap(scope, (root) => {
    const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-sp-step]'));
    const lines = root.querySelectorAll<HTMLElement>('[data-sp-line]');
    root.classList.add('sp-ready');
    const n = Math.max(1, steps.length - 1);
    const apply = (p: number) => steps.forEach((s, i) => s.classList.toggle('is-active', p >= i / n - 0.001));
    gsap.set(lines, axis === 'x' ? { scaleX: 0, transformOrigin: '0% 50%' } : { scaleY: 0, transformOrigin: '50% 0%' });
    ScrollTrigger.create({
      trigger: root,
      start: 'top 78%',
      end: 'bottom 62%',
      scrub: 0.6,
      onUpdate: (st) => {
        gsap.set(lines, axis === 'x' ? { scaleX: st.progress } : { scaleY: st.progress });
        apply(st.progress);
      },
      // If the page is opened already scrolled past (back navigation, anchor), show the end state.
      onRefresh: (st) => { if (st.progress >= 1) { gsap.set(lines, axis === 'x' ? { scaleX: 1 } : { scaleY: 1 }); apply(1); } },
    });
    apply(0);
    return () => { root.classList.remove('sp-ready'); steps.forEach((s) => s.classList.remove('is-active')); };
  }, [axis]);
}
