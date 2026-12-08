import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronUp, Gift } from 'lucide-react';
import { cn } from '../../lib/utils';
import { scrollToY } from '../../lib/smoothScroll';

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Eased rAF scroll. Duration scales with distance (450–1100ms) and the animation yields
 * immediately to the user's own wheel, touch or keyboard input.
 */
function useSmoothScroll() {
  const raf = useRef(0);
  const cancel = useCallback(() => { cancelAnimationFrame(raf.current); raf.current = 0; }, []);

  useEffect(() => {
    const stop = () => cancel();
    const opts = { passive: true } as const;
    window.addEventListener('wheel', stop, opts);
    window.addEventListener('touchstart', stop, opts);
    window.addEventListener('keydown', stop);
    return () => { cancel(); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); window.removeEventListener('keydown', stop); };
  }, [cancel]);

  return useCallback((target: number) => {
    cancel();
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const to = Math.max(0, Math.min(max, target));
    const from = window.scrollY;
    const dist = to - from;
    if (Math.abs(dist) < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { window.scrollTo({ top: to, behavior: 'instant' as ScrollBehavior }); return; }
    // Long jumps (top/bottom of a long page) get a little more time so they still read as a glide.
    const duration = Math.min(1600, Math.max(600, Math.abs(dist) * 0.25));
    if (scrollToY(to, { duration: duration / 1000 })) return; // Lenis active: one shared scroll engine.
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // 'instant' bypasses the global `scroll-behavior: smooth`, which would fight every frame.
      window.scrollTo({ top: from + dist * easeInOutCubic(t), behavior: 'instant' as ScrollBehavior });
      raf.current = t < 1 ? requestAnimationFrame(step) : 0;
    };
    raf.current = requestAnimationFrame(step);
  }, [cancel]);
}

/**
 * Floating controls pinned bottom-right on every page: an always-visible Offers button that opens
 * /deals, with the desktop-only scroll pair below it (up glides to the top, down to the bottom).
 */
export function ScrollControls() {
  const { pathname } = useLocation();
  const scrollTo = useSmoothScroll();
  const [state, setState] = useState({ progress: 0, atTop: true, atBottom: false, scrollable: false });
  const [pressed, setPressed] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        setState({ progress: max > 0 ? Math.min(1, y / max) : 0, atTop: y < 120, atBottom: y >= max - 4, scrollable: max > 200 });
      });
    };
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', measure); window.removeEventListener('resize', measure); ro.disconnect(); };
  }, [pathname]);

  const press = (dir: 'up' | 'down') => { setPressed(dir); window.setTimeout(() => setPressed(null), 260); };
  const C = 2 * Math.PI * 21;
  const btn = 'focus-ring group relative flex h-12 w-12 items-center justify-center rounded-full border border-line bg-card/90 text-fg shadow-lg shadow-black/20 backdrop-blur-xl transition-[transform,border-color,color,opacity,box-shadow] duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:border-blue-500/60 hover:text-blue-500 hover:shadow-blue-500/25 active:scale-90 disabled:pointer-events-none disabled:opacity-35';

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2 md:bottom-6 md:right-6">
      {pathname !== '/deals' && !pathname.startsWith('/ama/admin') && (
      <Link
        to="/deals"
        aria-label="View offers and deals"
        title="Offers"
        className="focus-ring group pointer-events-auto relative flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 pl-3.5 pr-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:shadow-blue-500/50 active:scale-95"
      >
        <span className="absolute inset-0 rounded-full bg-blue-500/40 motion-safe:animate-[ping_2.4s_cubic-bezier(0,0,.2,1)_3]" aria-hidden="true" />
        <Gift className="relative h-5 w-5 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" aria-hidden="true" />
        <span className="relative">Offers</span>
      </Link>
      )}
    <div className={cn('hidden flex-col gap-2 transition-[opacity,transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] md:flex', state.scrollable ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0')} aria-label="Page scroll controls" role="group">
      <button
        className={btn}
        disabled={state.atTop}
        onClick={() => { press('up'); scrollTo(0); }}
        aria-label="Scroll to top"
        title="Back to top"
      >
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="21" fill="none" stroke="url(#scroll-ring)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - state.progress)} style={{ transition: 'stroke-dashoffset .15s linear' }} />
          <defs><linearGradient id="scroll-ring" x1="0" x2="1"><stop offset="0" stopColor="#3B82F6" /><stop offset="1" stopColor="#60A5FA" /></linearGradient></defs>
        </svg>
        <ChevronUp className={cn('h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5', pressed === 'up' && '-translate-y-1.5')} />
      </button>
      <button
        className={btn}
        disabled={state.atBottom}
        onClick={() => { press('down'); scrollTo(document.documentElement.scrollHeight); }}
        aria-label="Scroll to bottom"
        title="Go to bottom"
      >
        <ChevronDown className={cn('h-5 w-5 transition-transform duration-300 group-hover:translate-y-0.5', pressed === 'down' && 'translate-y-1.5')} />
      </button>
    </div>
    </div>
  );
}
