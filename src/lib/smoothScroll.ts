/**
 * Inertial smooth scrolling (Lenis) for mouse/trackpad users. Touch devices keep native momentum,
 * and reduced-motion users keep native scrolling. Every programmatic scroll goes through scrollToY so
 * it shares one easing curve, and modals lock scrolling through lockScroll.
 */
import Lenis from 'lenis';

let lenis: Lenis | null = null;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function startSmoothScroll(): () => void {
  if (lenis || typeof window === 'undefined') return () => {};
  if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.09,
    wheelMultiplier: 1,
    allowNestedScroll: true,
    anchors: { offset: -140, duration: 1, easing: easeInOutCubic },
    // Dialogs, menus and anything opted out keep their own native scrolling.
    prevent: (node) => Boolean(node.closest?.('[role="dialog"], [data-lenis-prevent], .no-smooth')),
  });
  return () => { lenis?.destroy(); lenis = null; };
}

export function scrollToY(y: number, opts: { immediate?: boolean; duration?: number } = {}) {
  if (lenis) {
    lenis.scrollTo(y, { immediate: opts.immediate, duration: opts.duration ?? 1, easing: easeInOutCubic, force: true, lock: false });
    return true;
  }
  return false;
}

export function lockScroll(locked: boolean) {
  document.body.style.overflow = locked ? 'hidden' : '';
  if (locked) lenis?.stop(); else lenis?.start();
}
