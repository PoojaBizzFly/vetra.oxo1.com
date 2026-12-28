import { lazy, useEffect } from 'react';
import { Navigate, useLocation, useNavigate, type RouteObject } from 'react-router-dom';
import { useModals } from './hooks/useModals';
import { LEGACY_ROUTE_PATTERNS, canonicalAliasPath } from './lib/routeAlias';
import { Layout } from './components/layout/Layout';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import { GENERATED_ENTRIES } from './data/siteArchitecture';

// Shared by the browser router (main.tsx) and the build-time prerenderer (entry-server.tsx).
// Route-level code splitting keeps the first load small; every page renders client-side without reloads.
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const ArchitecturePage = lazy(() => import('./pages/ArchitecturePage'));
const DemoPage = lazy(() => import('./pages/DemoPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const SecurityPage = lazy(() => import('./pages/SecurityPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const CareersPage = lazy(() => import('./pages/CareersPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const StatusPage = lazy(() => import('./pages/StatusPage'));
const PartnersPage = lazy(() => import('./pages/PartnersPage'));
const SitemapPage = lazy(() => import('./pages/SitemapPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const FeaturesPage = lazy(() => import('./pages/FeaturesPage'));
const FeatureDetailPage = lazy(() => import('./pages/FeatureDetailPage'));
const SolutionsPage = lazy(() => import('./pages/SolutionsPage'));
const SolutionDetailPage = lazy(() => import('./pages/SolutionDetailPage'));
const IntegrationsPage = lazy(() => import('./pages/IntegrationsPage'));
const IntegrationDetailPage = lazy(() => import('./pages/IntegrationDetailPage'));
const DocsPage = lazy(() => import('./pages/DocsPage'));
const DocDetailPage = lazy(() => import('./pages/DocDetailPage'));
const CaseStudiesPage = lazy(() => import('./pages/CaseStudiesPage'));
const CaseStudyDetailPage = lazy(() => import('./pages/CaseStudyDetailPage'));
const RecognitionPage = lazy(() => import('./pages/RecognitionPage'));
const DealsPage = lazy(() => import('./pages/DealsPage'));
const DealOfferPage = lazy(() => import('./pages/DealOfferPage'));
const VozangoLandingPage = lazy(() => import('./pages/VozangoLandingPage'));
const FairPricePage = lazy(() => import('./pages/FairPricePage'));
const PricingComparePage = lazy(() => import('./pages/PricingComparePage'));
const PricingCustomPage = lazy(() => import('./pages/PricingCustomPage'));
const DirectoryEntryPage = lazy(() => import('./pages/DirectoryEntryPage'));
const AuthReturnPage = lazy(() => import('./pages/AuthReturnPage'));

/** Old or duplicate URL: replace it with the canonical path, keeping ?query and #hash. */
function LegacyRedirect() {
  const { pathname, search, hash } = useLocation();
  return <Navigate to={canonicalAliasPath(pathname) + search + hash} replace />;
}

/**
 * /book-a-demo is not a page of its own: a direct visit shows the home page with the Book a Demo pop-up open,
 * then the address becomes "/" (keeping ?query and #hash). Links to it open the pop-up in place (BookDemoModal).
 */
function BookDemoRoute() {
  const { openDemo } = useModals();
  const navigate = useNavigate();
  const { search, hash } = useLocation();
  useEffect(() => {
    openDemo();
    navigate(`/${search}${hash}`, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <HomePage />;
}

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      // One canonical path per page (header sections nest their pages). Legacy paths redirect: see lib/routeAlias.ts.
      { path: 'analytics', element: <DemoPage /> },
      { path: 'analytics/how-it-works', element: <HowItWorksPage /> },
      { path: 'analytics/architecture', element: <ArchitecturePage /> },
      { path: 'about/careers', element: <CareersPage /> },
      { path: 'about/partners', element: <PartnersPage /> },
      { path: 'about/security', element: <SecurityPage /> },
      { path: 'about/recognition', element: <RecognitionPage /> },
      { path: 'resources/status', element: <StatusPage /> },
      { path: 'resources/sitemap', element: <SitemapPage /> },
      { path: 'sdks', element: <IntegrationsPage /> },
      { path: 'sdks/:slug', element: <IntegrationDetailPage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'pricing/fair-price-guarantee', element: <FairPricePage /> },
      { path: 'pricing/compare', element: <PricingComparePage /> },
      { path: 'pricing/custom', element: <PricingCustomPage /> },
      { path: 'landing_page', element: <VozangoLandingPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact-us', element: <ContactPage /> },
      { path: 'book-a-demo', element: <BookDemoRoute /> },
      { path: 'pricing/deals_and_offers', element: <DealsPage /> },
      { path: 'pricing/deals_and_offers/:slug', element: <DealOfferPage /> },
      // Return from vetra.oxo1.com sign in / sign up to the page the visitor started on (not indexed).
      { path: 'auth/return', element: <AuthReturnPage /> },
      { path: 'auth/callback', element: <AuthReturnPage /> },
      { path: 'legal/:slug', element: <LegalPage /> },
      { path: 'features', element: <FeaturesPage /> },
      { path: 'features/:slug', element: <FeatureDetailPage /> },
      { path: 'solutions', element: <SolutionsPage /> },
      { path: 'solutions/:slug', element: <SolutionDetailPage /> },
      { path: 'docs', element: <DocsPage /> },
      { path: 'docs/:slug', element: <DocDetailPage /> },
      { path: 'case-studies', element: <CaseStudiesPage /> },
      { path: 'case-studies/:slug', element: <CaseStudyDetailPage /> },
      ...LEGACY_ROUTE_PATTERNS.map((path) => ({ path, element: <LegacyRedirect /> })),
      // Site architecture pages (data/siteArchitecture.ts): one shared, data-driven renderer.
      ...GENERATED_ENTRIES.map((e) => ({ path: e.path.slice(1), element: <DirectoryEntryPage /> })),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
