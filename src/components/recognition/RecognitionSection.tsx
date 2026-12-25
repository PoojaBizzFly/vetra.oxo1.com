import { useInView } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Section wrapper: centred eyebrow (a line on each side), heading, intro, hairline divider and alternating surface.
 * After hydration, a section that starts below the screen is "armed" (hidden) and revealed with a
 * staggered rise once it scrolls into view. Without JavaScript, or for sections already on screen,
 * nothing is ever hidden. All motion is disabled under prefers-reduced-motion (recognition.css).
 */
export function RecognitionSection({ id, eyebrow, title, intro, tone = 'plain', children }: { id: string; eyebrow?: string; title: string; intro?: string; tone?: 'plain' | 'alt'; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setArmed(true);
  }, []);
  return (
    <section ref={ref} id={id} className={`rc-section rc-tone-${tone}`} data-armed={armed ? '' : undefined} data-inview={inView ? '' : undefined} aria-labelledby={`${id}-h`}>
      <div className="rc-wrap">
        <header className="rc-section-head">
          {eyebrow && <p className="rc-eyebrow"><span aria-hidden="true" />{eyebrow}<span aria-hidden="true" /></p>}
          <h2 id={`${id}-h`}>{title}</h2>
          {intro && <p className="rc-intro">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
