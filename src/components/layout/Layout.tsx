import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { LogoMark } from '../ui/Logo';
import { Footer } from './Footer';
import { SearchModal } from './SearchModal';
import { AuthModal } from './AuthModal';
import { LeadModal } from './LeadModal';
import { ExitIntent } from './ExitIntent';
import { ScrollControls } from './ScrollControls';
import { PageStory } from '../sections/PageStory';
import { scrollToY, startSmoothScroll } from '../../lib/smoothScroll';
import { isFirstPage, markFirstPageDone } from '../../lib/hydration';
import { resumeTranslation } from '../../lib/translate';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { if (!scrollToY(0, { immediate: true })) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return null;
}

/** Rendered inside the route's Suspense boundary, so its effect fires once the first page has hydrated. */
function FirstPageDone() {
  useEffect(() => { markFirstPageDone(); resumeTranslation(); }, []);
  return null;
}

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
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <ScrollToTop />
      <Navbar />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <motion.div key={location.pathname} initial={isFirstPage() ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
            <Outlet />
            <PageStory />
            <FirstPageDone />
          </motion.div>
        </Suspense>
      </main>
      <Footer />
      <SearchModal />
      <AuthModal />
      <LeadModal />
      <ExitIntent />
      <ScrollControls />
    </div>
  );
}
