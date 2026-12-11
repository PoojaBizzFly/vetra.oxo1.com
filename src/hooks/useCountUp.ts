import { useEffect, useRef, useState } from 'react';
import { gsap, reducedMotion, ScrollTrigger } from '../lib/motion';

/**
 * Count-up number driven by GSAP + ScrollTrigger. The real value is rendered from the start
 * (prerendered HTML, first paint and search engines never see "0"). Counters that are still below
 * the fold when the page loads replay the count-up as they scroll into view; the reset to 0 happens
 * while they are still just off-screen, so nobody sees the jump. Counters already on screen stay put.
 */
export function useCountUp(target: number, duration = 1.6) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(target);

  useEffect(() => {
    const el = ref.current;
    setValue(target);
    if (!el || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already visible
    const obj = { v: 0 };
    let tween: gsap.core.Tween | undefined;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom+=120', // fires 120px before it enters the viewport
      once: true,
      onEnter: () => {
        setValue(0);
        tween = gsap.to(obj, { v: target, duration, ease: 'power3.out', delay: 0.15, onUpdate: () => setValue(obj.v), onComplete: () => setValue(target) });
      },
    });
    return () => { st.kill(); tween?.kill(); };
  }, [target, duration]);

  return { ref, value };
}
