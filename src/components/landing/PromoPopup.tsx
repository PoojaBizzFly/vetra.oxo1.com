import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useModals } from '../../hooks/useModals';
import { LogoMark } from '../ui/Logo';
import { lockScroll } from '../../lib/smoothScroll';
import { Dash, dashUrl } from './Dash';
import { TRIAL_DAYS, TRIAL_LABEL, PAID_PLANS } from '../../data/plans.config';

/* Promo popup for the /vetra landing page: shown once per browser session (sessionStorage), about 0.7s
   after load (or after the first-visit preloader closes). Closing it reveals the landing page underneath.
   Every point in it comes from the pricing plans and site copy. Ported from the design kit (Kit 1). */
const KEY = 'vetra-promo-dismissed';
const EASE = [0.22, 1, 0.36, 1] as const;

export function PromoPopup({ onExplore }: { onExplore: () => void }) {
  const { openAuth } = useModals();
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(KEY) === '1'; } catch { /* storage blocked: show once per load */ }
    if (seen) return;
    let t = 0;
    const show = () => {
      t = window.setTimeout(() => {
        lastFocus.current = document.activeElement as HTMLElement | null;
        setOpen(true);
      }, 700);
    };
    // On a first visit the brand preloader covers the page: wait for it to close (6s failsafe).
    const preloading = !document.documentElement.hasAttribute('data-preloaded') && document.querySelector('.vp-root');
    if (!preloading) { show(); return () => window.clearTimeout(t); }
    const onExit = () => { window.clearTimeout(fail); show(); };
    const fail = window.setTimeout(onExit, 6000);
    window.addEventListener('vetra:preloader-exit', onExit, { once: true });
    return () => { window.removeEventListener('vetra:preloader-exit', onExit); window.clearTimeout(fail); window.clearTimeout(t); };
  }, []);

  const close = useCallback(() => {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
    setOpen(false);
    lastFocus.current?.focus?.();
  }, []);

  // Scroll lock, Escape to close, focus trap.
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const f = window.setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab' || !cardRef.current) return;
      const items = cardRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(f);
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="vx l7 l7-pop-backdrop"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.3 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <motion.div
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="l7-pop-title"
            aria-describedby="l7-pop-desc"
            className="l7-pop"
            initial={{ opacity: 0, y: reduced ? 0 : 28, scale: reduced ? 1 : 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : 16, scale: reduced ? 1 : 0.98 }}
            transition={{ duration: reduced ? 0.01 : 0.5, ease: EASE }}
          >
            <button ref={closeRef} type="button" className="l7-pop-close" onClick={close} aria-label="Close and view the Vetra page">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>

            <div className="l7-pop-visual" aria-hidden="true">
              <div className="l7-pop-glow" />
              <div className="l7-pop-shot">
                <div className="l7-chrome"><i /><i /><i /><span>{dashUrl('funnel')}</span></div>
                <Dash kind="funnel" />
              </div>
              <div className="l7-pop-chip l7-pop-chip-a"><b>Auto-Capture</b> · Funnels · Replay</div>
              <div className="l7-pop-chip l7-pop-chip-b"><span className="l7-dot" /> AI Anomaly Detection</div>
            </div>

            <div className="l7-pop-body">
              <div className="l7-pop-brand">
                <LogoMark className="h-[34px] w-[34px] rounded-[10px]" />
                <span>Vetra</span>
                <em>Activity Analytics</em>
              </div>
              <h2 id="l7-pop-title" className="l7-pop-title">
                See every action and <span className="lpx-grad-text">automate what’s next</span>.
              </h2>
              <p id="l7-pop-desc" className="l7-pop-desc">
                Vetra captures user activity automatically, explains behaviour with AI and triggers workflows in real time, with
                privacy built in from the first byte. Start with a {TRIAL_LABEL}.
              </p>
              <ul className="l7-pop-points">
                <li>{TRIAL_DAYS}-Day Free Trial</li>
                <li>Auto-Capture &amp; Funnels</li>
                <li>{PAID_PLANS.length} Monthly Plans</li>
              </ul>
              <div className="l7-pop-actions">
                <button type="button" className="l7-btn l7-btn-primary" onClick={() => { close(); onExplore(); }}>
                  Explore Vetra
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </button>
                <button type="button" className="l7-btn l7-btn-ghost" onClick={() => { close(); openAuth('signup'); }}>
                  Start Free
                </button>
              </div>
              <p className="l7-pop-note">No credit card required · Close to view the full page</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
