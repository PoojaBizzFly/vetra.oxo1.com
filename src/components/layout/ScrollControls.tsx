import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { scrollToY } from '../../lib/smoothScroll';

/** The chat panel (and the page search it uses) loads only when a visitor opens or hovers the chat button. */
const loadChat = () => import('../chat/ChatPanel');
const ChatPanel = lazy(loadChat);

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
 * Floating "Ask Vozango" chat button above a desktop-only scroll pair, pinned bottom-right on every page
 * (up glides to the top, down to the bottom). It rises above the footer copyright bar when that bar scrolls into view.
 */
export function ScrollControls() {
  const { pathname } = useLocation();
  const scrollTo = useSmoothScroll();
  const [state, setState] = useState({ progress: 0, atTop: true, atBottom: false, scrollable: false, lift: 0 });
  const [pressed, setPressed] = useState<'up' | 'down' | null>(null);
  const [chat, setChat] = useState(false);
  const closeChat = useCallback(() => setChat(false), []);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        // While the footer's copyright bar is on screen, the buttons rise by its visible height so they never cover it.
        const bar = document.querySelector('[data-footer-bar]')?.getBoundingClientRect();
        const lift = bar ? Math.round(Math.max(0, Math.min(bar.height, window.innerHeight - bar.top))) : 0;
        setState({ progress: max > 0 ? Math.min(1, y / max) : 0, atTop: y < 120, atBottom: y >= max - 4, scrollable: max > 200, lift });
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
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2 md:bottom-6 md:right-6" style={state.lift ? { transform: `translateY(-${state.lift}px)` } : undefined}>
    <button
      type="button"
      onClick={() => setChat((o) => !o)}
      onPointerEnter={() => void loadChat()}
      onFocus={() => void loadChat()}
      className={cn('chat-fab focus-ring pointer-events-auto relative mb-1 grid h-14 w-14 place-items-center rounded-full text-white', chat && 'pointer-events-none scale-75 opacity-0')}
      aria-label="Ask Vozango: chat with our assistant"
      aria-expanded={chat}
      aria-haspopup="dialog"
      title="Ask Us Anything"
    >
      <MessageCircle className="chat-fab-icon h-6 w-6" aria-hidden="true" />
      <i className="chat-fab-dot" aria-hidden="true" />
    </button>
    {chat && <Suspense fallback={null}><ChatPanel onClose={closeChat} /></Suspense>}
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
          <defs><linearGradient id="scroll-ring" x1="0" x2="1"><stop offset="0" stopColor="#6366f1" /><stop offset="1" stopColor="#818cf8" /></linearGradient></defs>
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
