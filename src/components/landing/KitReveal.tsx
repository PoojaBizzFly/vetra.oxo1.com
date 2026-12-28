import { m as motion, useInView, type TargetAndTransition } from 'framer-motion';
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export const EASE = [0.22, 1, 0.36, 1] as const;

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Replay mode. Inside a `<RevealReplay.Provider value>` (the /landing_page), blocks reveal every time they
 * scroll into view, up or down, and fade back out once they leave. Outside it (other design-kit pages) a block
 * reveals once, as before.
 */
export const RevealReplay = createContext(false);

/**
 * Fade-and-rise on scroll for the design-kit pages (/landing_page, /pricing/fair-price-guarantee).
 *
 * Content is never hidden in the prerendered HTML: every block renders visible. After hydration, a block
 * that starts below the screen is "armed" (hidden instantly) and rises in once it scrolls into view. Blocks
 * already on screen, reduced-motion users and no-JS crawlers simply see the content. In replay mode a block
 * is armed after it has been seen once, so it can leave and come back; `above` says which edge it left by,
 * so it re-enters from the side you are scrolling from.
 */
export function useArmed<T extends HTMLElement>(replay = false) {
  const ref = useRef<T>(null);
  const [armed, setArmed] = useState(false);
  const [above, setAbove] = useState(false);
  // Trigger once the block's top edge is 10% inside the screen. A margin (not a share of the block) is used so
  // very tall blocks, such as the 217-row country list on a phone, still reveal.
  const inView = useInView(ref, { once: !replay, margin: '0px 0px -10% 0px' });
  useEffect(() => {
    const el = ref.current;
    if (el && !reduced() && el.getBoundingClientRect().top > window.innerHeight) setArmed(true);
  }, []);
  useEffect(() => {
    if (!replay || reduced()) return;
    if (inView) setArmed(true);
    else if (ref.current) setAbove(ref.current.getBoundingClientRect().bottom < 0);
  }, [inView, replay]);
  return { ref, hidden: armed && !inView, above };
}

/** Each section can pick its own entrance: rise, 3D flip-up, zoom, horizontal drift or a clip-path wipe. */
export type RevealFx = 'rise' | 'flip' | 'zoom' | 'drift' | 'wipe';

function hiddenFor(fx: RevealFx, y: number, above: boolean): TargetAndTransition {
  const s = above ? -1 : 1;
  switch (fx) {
    case 'flip': return { opacity: 0, y: y * 0.6 * s, rotateX: 16 * s, transformPerspective: 1100 };
    case 'zoom': return { opacity: 0, scale: 0.92 };
    case 'drift': return { opacity: 0, x: 48 * s };
    // Never fully clipped: Chromium's IntersectionObserver ignores a target clipped away entirely.
    case 'wipe': return { opacity: 0, y: y * 0.4 * s, clipPath: 'inset(-40% -40% 45% -40% round 24px)' };
    default: return { opacity: 0, y: y * s };
  }
}
function shownFor(fx: RevealFx): TargetAndTransition {
  switch (fx) {
    case 'flip': return { opacity: 1, y: 0, rotateX: 0, transformPerspective: 1100 };
    case 'zoom': return { opacity: 1, scale: 1 };
    case 'drift': return { opacity: 1, x: 0 };
    case 'wipe': return { opacity: 1, y: 0, clipPath: 'inset(-40% -40% -40% -40% round 24px)' };
    default: return { opacity: 1, y: 0 };
  }
}

export function Reveal({ children, delay = 0, className, style, y = 28, id, fx = 'rise' }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties; y?: number; id?: string; fx?: RevealFx }) {
  const replay = useContext(RevealReplay);
  const { ref, hidden, above } = useArmed<HTMLDivElement>(replay);
  return (
    <motion.div
      ref={ref}
      id={id}
      className={className}
      style={style}
      initial={false}
      animate={hidden ? hiddenFor(fx, y, above) : shownFor(fx)}
      // Hiding is quick (and instant outside replay mode); revealing keeps the stagger delay.
      transition={hidden ? { duration: replay ? 0.3 : 0 } : { duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
