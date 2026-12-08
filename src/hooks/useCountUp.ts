import { useEffect, useRef, useState } from 'react';

/**
 * Count-up number. The real value is rendered from the start (prerendered HTML, first paint and
 * search engines never see "0"). Counters that are still below the fold when the page loads replay
 * the count-up just before they scroll into view; ones already on screen simply stay put.
 */
export function useCountUp(target: number, duration = 1400) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(target);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(target); return; }
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) { setValue(target); return; } // already visible
    let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - start) / duration));
        setValue(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      setValue(0);
      frame = requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px 120px 0px' }); // fire just before it enters, so the reset to 0 is off-screen
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [target, duration]);

  return { ref, value };
}
