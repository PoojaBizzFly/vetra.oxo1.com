import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { LogoMark } from '../ui/Logo';
import { Footer } from './Footer';
import { SearchModal } from './SearchModal';
import { LeadModal } from './LeadModal';
import { BookDemoModal } from './BookDemoModal';
import { DealsPopup } from './DealsPopup';
import { ScrollControls } from './ScrollControls';
import { Preloader } from './Preloader';
import { MotionEnhancers, RouteProgress, RouteReady } from './MotionEnhancers';
import { FxEnhancer } from './FxEnhancer';
import { PageStory } from '../sections/PageStory';
import { SiteFaq } from '../sections/SiteFaq';
import { scrollToY, startSmoothScroll } from '../../lib/smoothScroll';
import { restoreAuthReturnScroll } from '../../lib/authLinks';
import { isFirstPage, markFirstPageDone } from '../../lib/hydration';
import { fxPage } from '../../lib/fxPage';

/** Space kept above a section reached by a #hash link (the sticky header plus breathing room). */
const HASH_OFFSET = 96;

/**
 * New page: start at the top. A #hash link (e.g. /pricing#deals-offers, from any page or the same one) instead
 * glides to that section once it has rendered, then corrects once if content above it changed height meanwhile.
 */
function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (hash) return;
    if (!scrollToY(0, { immediate: true })) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers: number[] = [];
    const targetY = (el: HTMLElement) => Math.max(0, el.getBoundingClientRect().top + window.scrollY - HASH_OFFSET);
    const glide = (y: number, duration = 1.1) => {
      if (!scrollToY(y, { duration, immediate: reduced })) window.scrollTo({ top: y, behavior: (reduced ? 'instant' : 'smooth') as ScrollBehavior });
    };
    let tries = 0;
    const go = () => {
      const el = document.getElementById(id);
      if (!el) { if (tries++ < 50) timers.push(window.setTimeout(go, 100)); return; }
      glide(targetY(el));
      timers.push(window.setTimeout(() => { const y = targetY(el); if (Math.abs(window.scrollY - y) > 24) glide(y, 0.5); }, 1400));
    };
    timers.push(window.setTimeout(go, 60));
    return () => timers.forEach(clearTimeout);
  }, [key, hash]);
  return null;
}

/** Rendered inside the route's Suspense boundary, so its effect fires once the first page has hydrated. */
function FirstPageDone() {
  useEffect(() => { markFirstPageDone(); }, []);
  return null;
}

/** Paths that render without the global footer: auth (login, sign up, their return/callback hand-off) and the landing tour. */
const NO_FOOTER = /^\/(?:landing_page|login|signin|sign-in|signup|sign-up|register|auth(?:\/.*)?)\/?$/;

export function PageLoader() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center gap-4" role="status" aria-label="Loading">
      <span className="relative flex">
        <span className="absolute inset-0 animate-ping rounded-[14px] bg-blue-500/30" />
        <LogoMark className="relative h-14 w-14 rounded-[16px]" animated />
      </span>
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-subtle">Loading</span>
    </div>
  );
}

export function Layout() {
  const location = useLocation();
  useEffect(() => startSmoothScroll(), []);
  // Back from sign in / sign up (Back button or the app's redirect): return to the same scroll position.
  useEffect(() => { restoreAuthReturnScroll((y) => { if (!scrollToY(y, { immediate: true })) window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior }); }); }, []);
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <ScrollToTop />
      <RouteProgress />
      <MotionEnhancers />
      <FxEnhancer />
      <Navbar />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <motion.div key={location.pathname} data-fx-page={fxPage(location.pathname)} initial={isFirstPage() ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <Outlet />
            <PageStory />
            {/* General FAQ above the footer, only on pages that have no FAQ of their own (never on auth routes). */}
            <SiteFaq />
            <FirstPageDone />
            <RouteReady />
          </motion.div>
        </Suspense>
      </main>
      {/* No site footer on the sign-in / sign-up pages and their return hand-off, or on the /landing_page
          product tour (it renders its own landing footer). */}
      {!NO_FOOTER.test(location.pathname) && <Footer />}
      <SearchModal />
      <LeadModal />
      <BookDemoModal />
      <DealsPopup />
      <ScrollControls />
      <Preloader />
    </div>
  );
}
