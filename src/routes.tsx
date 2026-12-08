import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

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
const AuthPage = lazy(() => import('./pages/AuthPage'));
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
const AmaPage = lazy(() => import('./pages/AmaPage'));
const AmaAdminPage = lazy(() => import('./pages/AmaAdminPage'));

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'how-it-works', element: <HowItWorksPage /> },
      { path: 'architecture', element: <ArchitecturePage /> },
      { path: 'demo', element: <DemoPage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'security', element: <SecurityPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'careers', element: <CareersPage /> },
      { path: 'contact-us', element: <ContactPage /> },
      { path: 'contact', element: <Navigate to="/contact-us" replace /> },
      { path: 'recognition', element: <RecognitionPage /> },
      { path: 'deals', element: <DealsPage /> },
      { path: 'ama', element: <AmaPage /> },
      { path: 'ama/admin', element: <AmaAdminPage /> },
      { path: 'login', element: <AuthPage initial="login" /> },
      { path: 'signup', element: <AuthPage initial="signup" /> },
      { path: 'status', element: <StatusPage /> },
      { path: 'partners', element: <PartnersPage /> },
      { path: 'sitemap', element: <SitemapPage /> },
      { path: 'legal/:slug', element: <LegalPage /> },
      { path: 'features', element: <FeaturesPage /> },
      { path: 'features/:slug', element: <FeatureDetailPage /> },
      { path: 'solutions', element: <SolutionsPage /> },
      { path: 'solutions/:slug', element: <SolutionDetailPage /> },
      { path: 'integrations', element: <IntegrationsPage /> },
      { path: 'integrations/:slug', element: <IntegrationDetailPage /> },
      { path: 'docs', element: <DocsPage /> },
      { path: 'docs/:slug', element: <DocDetailPage /> },
      { path: 'case-studies', element: <CaseStudiesPage /> },
      { path: 'case-studies/:slug', element: <CaseStudyDetailPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
