import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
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
const VetraLandingPage = lazy(() => import('./pages/VetraLandingPage'));
const FairPricePage = lazy(() => import('./pages/FairPricePage'));
const DirectoryEntryPage = lazy(() => import('./pages/DirectoryEntryPage'));
const AuthReturnPage = lazy(() => import('./pages/AuthReturnPage'));

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'how-it-works', element: <HowItWorksPage /> },
      { path: 'architecture', element: <ArchitecturePage /> },
      { path: 'demo', element: <DemoPage /> },
      { path: 'analytics', element: <DemoPage /> },
      { path: 'analytics/demo', element: <DemoPage /> },
      { path: 'analytics/how-it-works', element: <HowItWorksPage /> },
      { path: 'analytics/architecture', element: <ArchitecturePage /> },
      { path: 'analytics/capabilities/:slug', element: <FeatureDetailPage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'pricing/fair-price-guarantee', element: <FairPricePage /> },
      { path: 'landing_page', element: <VetraLandingPage /> },
      { path: 'vetra', element: <Navigate to="/landing_page" replace /> },
      { path: 'security', element: <SecurityPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'about/careers', element: <CareersPage /> },
      { path: 'about/partners', element: <PartnersPage /> },
      { path: 'about/security', element: <SecurityPage /> },
      { path: 'about/recognition', element: <RecognitionPage /> },
      { path: 'careers', element: <CareersPage /> },
      { path: 'contact-us', element: <ContactPage /> },
      { path: 'contact', element: <Navigate to="/contact-us" replace /> },
      { path: 'recognition', element: <RecognitionPage /> },
      { path: 'deals', element: <DealsPage /> },
      { path: 'ama', element: <Navigate to="/" replace /> },
      { path: 'ama/admin', element: <Navigate to="/" replace /> },
      { path: 'status', element: <StatusPage /> },
      { path: 'partners', element: <PartnersPage /> },
      { path: 'sitemap', element: <SitemapPage /> },
      { path: 'resources/contact-us', element: <ContactPage /> },
      { path: 'resources/status', element: <StatusPage /> },
      { path: 'resources/sitemap', element: <SitemapPage /> },
      { path: 'resources/legal/:slug', element: <LegalPage /> },
      // Return from vetra.oxo1.com sign in / sign up to the page the visitor started on (not indexed).
      { path: 'auth/return', element: <AuthReturnPage /> },
      { path: 'auth/callback', element: <AuthReturnPage /> },
      { path: 'legal/:slug', element: <LegalPage /> },
      { path: 'features', element: <FeaturesPage /> },
      { path: 'features/:slug', element: <FeatureDetailPage /> },
      { path: 'solutions', element: <SolutionsPage /> },
      { path: 'solutions/:slug', element: <SolutionDetailPage /> },
      { path: 'sdks', element: <IntegrationsPage /> },
      { path: 'sdks/:slug', element: <IntegrationDetailPage /> },
      { path: 'integrations', element: <IntegrationsPage /> },
      { path: 'integrations/:slug', element: <IntegrationDetailPage /> },
      { path: 'apps', element: <Navigate to="/integrations" replace /> },
      { path: 'apps-directory', element: <Navigate to="/integrations" replace /> },
      { path: 'docs', element: <DocsPage /> },
      { path: 'docs/:slug', element: <DocDetailPage /> },
      { path: 'case-studies', element: <CaseStudiesPage /> },
      { path: 'case-studies/:slug', element: <CaseStudyDetailPage /> },
      // Site architecture pages (data/siteArchitecture.ts): one shared, data-driven renderer.
      ...GENERATED_ENTRIES.map((e) => ({ path: e.path.slice(1), element: <DirectoryEntryPage /> })),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
