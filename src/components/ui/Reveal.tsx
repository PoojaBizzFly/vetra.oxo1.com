import { m as motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { isFirstPage } from '../../lib/hydration';

/**
 * Scroll-reveal wrappers.
 *
 * Performance: on the first, prerendered page every block renders in its final, visible state, so the
 * static HTML is readable instantly instead of waiting for JavaScript to download, hydrate and animate.
 * On later in-app navigations blocks fade up quickly (0.45s) and start just before they enter the viewport.
 */
const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: '0px 0px -40px 0px', amount: 0.05 } as const;

export function Reveal({ children, delay = 0, y = 16, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={isFirstPage() ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.45, delay: Math.min(delay, 0.15), ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={container} initial={isFirstPage() ? false : 'hidden'} whileInView="show" viewport={VIEWPORT}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div variants={staggerItem} className={className}>{children}</motion.div>;
}
