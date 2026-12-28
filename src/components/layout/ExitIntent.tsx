import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, m as motion } from 'framer-motion';
import { ArrowRight, Gift, PhoneCall, X } from 'lucide-react';
import { useModals } from '../../hooks/useModals';
import { TC } from '../../lib/titleCase';

const KEY = 'aa-exit-intent-shown';
const MIN_TIME_ON_SITE = 6000; // never interrupt a visitor in their first few seconds

/**
 * Exit-intent pop-up. Trigger rules: desktop pointer only, after 6 s on the site, when the cursor
 * leaves through the top edge of the window (towards the tabs/address bar), at most once per browser
 * session, never while another dialog is open and never on the deals landing page itself.
 */
export function ExitIntent() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { lead, searchOpen, openLead } = useModals();

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const start = Date.now();
    const onOut = (e: MouseEvent) => {
      if (e.relatedTarget || e.clientY > 10) return;
      if (Date.now() - start < MIN_TIME_ON_SITE) return;
      try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked: still show once */ }
      setOpen(true);
    };
    document.addEventListener('mouseout', onOut);
    return () => document.removeEventListener('mouseout', onOut);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const show = open && !lead && !searchOpen && pathname !== '/pricing/deals_and_offers';

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[94] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="fixed inset-0 bg-[#030512]/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.div role="dialog" aria-modal="true" aria-labelledby="exit-title" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }} transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-blue-500/30 bg-gradient-to-br from-[#0f0f2a] via-[#0e1d4a] to-[#4338ca] p-7 text-white shadow-2xl shadow-blue-950/50 sm:p-9">
            <button onClick={() => setOpen(false)} className="focus-ring absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-blue-100 transition hover:rotate-90 hover:text-white" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><Gift className="h-6 w-6" /></span>
            <h2 id="exit-title" className="mt-5 text-2xl font-bold sm:text-3xl"><TC>Before you go: this month’s offers</TC></h2>
            <p className="mt-3 text-sm leading-7 text-blue-100/90">Get 20% off annual plans, free migration from your current analytics tool and extended trials for startups. Or speak to our team and get answers in a 15-minute call.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/pricing/deals_and_offers" onClick={() => setOpen(false)} className="focus-ring inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-blue-700 transition hover:bg-blue-50">
                View deals <ArrowRight className="h-4 w-4" />
              </Link>
              <button onClick={() => { setOpen(false); openLead('demo-call'); }} className="focus-ring inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-white/30 px-5 text-sm font-semibold text-white transition hover:bg-white/10">
                <PhoneCall className="h-4 w-4" /> Request a call
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
