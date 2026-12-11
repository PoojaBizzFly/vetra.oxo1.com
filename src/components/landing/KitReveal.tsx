import { m as motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export const EASE = [0.22, 1, 0.36, 1] as const;

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Fade-and-rise on scroll for the design-kit pages (/landing_page, /pricing/fair-price-guarantee).
 *
 * Content is never hidden in the prerendered HTML: every block renders visible. After hydration, a block
 * that starts below the screen is "armed" (hidden instantly) and rises in once it scrolls into view. Blocks
 * already on screen, reduced-motion users and no-JS crawlers simply see the content.
 */
export function useArmed<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [armed, setArmed] = useState(false);
  // Trigger once the block's top edge is 10% inside the screen. A margin (not a share of the block) is used so
  // very tall blocks, such as the 217-row country list on a phone, still reveal.
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  useEffect(() => {
    const el = ref.current;
    if (el && !reduced() && el.getBoundingClientRect().top > window.innerHeight) setArmed(true);
  }, []);
  return { ref, hidden: armed && !inView };
}

export function Reveal({ children, delay = 0, className, style, y = 28, id }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties; y?: number; id?: string }) {
  const { ref, hidden } = useArmed<HTMLDivElement>();
  return (
    <motion.div
      ref={ref}
      id={id}
      className={className}
      style={style}
      initial={false}
      animate={hidden ? { opacity: 0, y } : { opacity: 1, y: 0 }}
      transition={hidden ? { duration: 0 } : { duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
