import { Children, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * Accessible, touch-swipeable carousel built on native scroll-snap (momentum scrolling on
 * phones for free). Arrows, pagination dots, arrow-key support and optional auto-advance.
 * Auto-advance keeps running under the mouse and after arrow/dot clicks (a click just restarts
 * the timer). It pauses while a keyboard user is inside, for a few seconds after a swipe, on
 * hidden tabs, for reduced-motion users, and whenever the visitor presses the pause button.
 */
export function Carousel({ children, label, autoPlay = false, interval = 4500, pauseOnHover = false, itemClassName = 'basis-[86%] sm:basis-[48%] lg:basis-[32%]', className }: {
  children: ReactNode; label: string; autoPlay?: boolean; interval?: number;
  /** Also hold auto-advance while the mouse is over the carousel. */
  pauseOnHover?: boolean; itemClassName?: string; className?: string;
}) {
  const items = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [stops, setStops] = useState(1);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [reduce, setReduce] = useState(false);
  const resumeTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);
  const pauseBriefly = () => {
    setPaused(true);
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 5000);
  };

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
  }, []);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    const max = el.scrollWidth - el.clientWidth;
    const base = kids[0]?.offsetLeft ?? 0;
    // Number of distinct snap stops: every item whose start is reachable, plus the final position.
    const reachable = kids.filter((k) => k.offsetLeft - base < max - 4).length + 1;
    setStops(Math.max(1, Math.min(kids.length, reachable)));
    const pos = el.scrollLeft;
    let idx = 0;
    kids.forEach((k, i) => { if (Math.abs(k.offsetLeft - base - pos) < Math.abs(kids[idx].offsetLeft - base - pos)) idx = i; });
    setActive(pos >= max - 4 ? Math.max(0, Math.min(kids.length, reachable) - 1) : idx);
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener('scroll', measure, { passive: true });
    return () => { ro.disconnect(); el.removeEventListener('scroll', measure); };
  }, [measure, items.length]);

  const go = useCallback((i: number) => {
    const el = track.current;
    if (!el) return;
    const kids = Array.from(el.children) as HTMLElement[];
    const target = ((i % stops) + stops) % stops;
    const base = kids[0]?.offsetLeft ?? 0;
    el.scrollTo({ left: (kids[target]?.offsetLeft ?? 0) - base, behavior: reduce ? 'auto' : 'smooth' });
  }, [stops, reduce]);

  useEffect(() => {
    if (!autoPlay || paused || userPaused || hovered || reduce || stops < 2) return;
    const t = window.setInterval(() => { if (!document.hidden) go(active + 1); }, interval);
    return () => window.clearInterval(t);
  }, [autoPlay, paused, userPaused, hovered, reduce, stops, active, interval, go]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  };

  const arrow = 'focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card/90 text-fg shadow-md backdrop-blur transition hover:border-blue-500/60 hover:text-blue-500 disabled:opacity-35';

  return (
    <section
      className={cn('relative', className)}
      aria-roledescription="carousel"
      aria-label={label}
      // Only keyboard focus pauses; a mouse click on an arrow or dot must not stop the slides.
      onFocusCapture={(e) => { if ((e.target as HTMLElement).matches(':focus-visible')) setPaused(true); }}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={pauseBriefly}
      onMouseEnter={pauseOnHover ? () => setHovered(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setHovered(false) : undefined}
    >
      <div
        ref={track}
        tabIndex={0}
        onKeyDown={onKey}
        className="no-scrollbar focus-ring -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth rounded-2xl px-1 pb-2 pt-1"
        aria-live={autoPlay && !paused && !userPaused ? 'off' : 'polite'}
      >
        {items.map((child, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`} className={cn('min-w-0 shrink-0 snap-start', itemClassName)}>
            {child}
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="-mx-1 flex flex-wrap items-center" role="tablist" aria-label={`${label} pages`}>
          {Array.from({ length: stops }, (_, i) => (
            // 24px hit area around a small visual dot: easy to tap without changing the look.
            <button key={i} role="tab" aria-selected={active === i} aria-label={`Go to slide ${i + 1}`} onClick={() => go(i)}
              className="focus-ring group flex h-6 min-w-6 items-center justify-center rounded-full px-1">
              <span className={cn('block h-2 rounded-full transition-all duration-300', active === i ? 'w-7 bg-gradient-to-r from-blue-500 to-sky-400' : 'w-2 bg-fg/20 group-hover:bg-fg/40')} />
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {autoPlay && !reduce && (
            <button className={arrow} onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? 'Resume auto-advance' : 'Pause auto-advance'}>
              {userPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          )}
          <button className={arrow} onClick={() => go(active - 1)} aria-label="Previous slide"><ChevronLeft className="h-5 w-5" /></button>
          <button className={arrow} onClick={() => go(active + 1)} aria-label="Next slide"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
    </section>
  );
}
