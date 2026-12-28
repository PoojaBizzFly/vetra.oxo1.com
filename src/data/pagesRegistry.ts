import type { SearchEntry, SearchType } from './types';
import { SEASONS } from './deals';
import { featuresData } from './featuresData';
import { solutionsData } from './solutionsData';
import { integrationsData } from './integrationsData';
import { docsData } from './docsData';
import { caseStudiesData } from './caseStudiesData';
import { GENERATED_ENTRIES, metaDescription } from './siteArchitecture';
import { TRIAL_LABEL, PRICE_FROM } from './plans.config';

export interface CorePage { path: string; title: string; description: string }

export const CORE_PAGES: CorePage[] = [
  { path: '/', title: 'Home', description: 'AI-powered user activity, behaviour analytics and workflow automation.' },
  { path: '/analytics/how-it-works', title: 'How It Works', description: 'From one line of code to automated workflows in four steps. Try the live simulator.' },
  { path: '/analytics/architecture', title: 'Architecture', description: 'Edge collectors, streaming pipeline, AI models and the warehouse, explained.' },
  { path: '/analytics', title: 'Live Interactive Demo', description: 'Explore a fully interactive analytics workspace with mock data.' },
  { path: '/pricing', title: 'Pricing: Free, Pro & Custom', description: `Free, Pro and Custom plans ${PRICE_FROM}, with a ${TRIAL_LABEL}, seasonal deals and the Fair Price Guarantee.` },
  { path: '/about/security', title: 'Security & Compliance', description: 'SOC 2 Type II, ISO 27001, GDPR, HIPAA and data residency.' },
  { path: '/case-studies', title: 'Case Studies', description: 'How teams use Vozango to grow, automate and protect.' },
  { path: '/about', title: 'About Us', description: 'Our mission, team, values and story.' },
  { path: '/about/careers', title: 'Careers', description: 'Join the team helping companies understand user behaviour.' },
  { path: '/contact-us', title: 'Contact & Book a Demo', description: 'Call +91 20 4855 9210, email support or book a personalised demo.' },
  { path: '/book-a-demo', title: 'Book a Demo', description: 'Book a personalised 30-minute walkthrough of Vozango with a solutions engineer.' },
  { path: '/features', title: 'All Features', description: 'Every capability across capture, analysis, AI, automation and governance.' },
  { path: '/solutions', title: 'All Solutions', description: 'Industry and use-case solutions built on Vozango.' },
  { path: '/sdks', title: 'Integrations & SDKs', description: 'SDKs, destinations and tools that connect with Vozango.' },
  { path: '/docs', title: 'Documentation', description: 'Guides, SDK references, API reference and more.' },
  { path: '/resources/status', title: 'System Status', description: 'Real-time status and uptime for every Vozango service.' },
  { path: '/about/partners', title: 'Partners', description: 'Technology and consulting partner programme.' },
  { path: '/resources/sitemap', title: 'Sitemap', description: 'Every page on the Vozango website in one place.' },
  { path: '/about/recognition', title: 'Awards & Recognition', description: 'Verified awards as we receive them, and the review platforms where you can review Vozango.' },
  { path: '/landing_page', title: 'Vozango Product Tour', description: 'The whole Vozango platform on one page: capture, AI analysis, automation, integrations and pricing.' },
  { path: '/pricing/fair-price-guarantee', title: 'Fair Price Guarantee', description: 'Lifetime discounts for qualifying companies by country GDP per capita: rules, how to apply and the discount for every country.' },
  { path: '/pricing/compare', title: 'Compare Plans', description: 'Free, Pro and Custom plans side by side: limits, features and prices in your currency.' },
  { path: '/pricing/custom', title: 'Enterprise & Custom Quote', description: 'Custom Vozango plans: volume pricing, SSO, custom contracts, invoicing and a dedicated success manager.' },
  { path: '/pricing/deals_and_offers', title: 'Deals & Offers', description: '20% off annual plans, free migration, startup and education pricing.' },
  // One page per seasonal campaign (data/deals.ts), live or upcoming.
  ...SEASONS.map((x) => ({ path: x.path, title: x.title, description: `${x.discount}% off ${x.appliesTo}. ${x.text}` })),
];

export interface LegalPage { slug: string; title: string; updated: string; sections: { heading: string; body: string }[] }

const legalBody = (topic: string): { heading: string; body: string }[] => [
  { heading: 'Overview', body: `This ${topic} explains how the Vozango website and the Activity Analytics platform (“Activity Analytics”, “we”, “us”) handle the matters described below. It applies to our websites, SDKs, APIs, dashboards and the services we provide to customers, and it should be read together with your order form and any other agreements referenced in it. Where this ${topic} conflicts with a signed agreement, the signed agreement takes priority.` },
  { heading: 'Scope and applicability', body: 'This document applies to customers and their authorised users, to end users of customer applications that use our SDKs (where we act as a processor on the customer’s behalf), and to visitors of our websites. Customers remain responsible for providing appropriate notices to their own end users and for configuring consent and masking settings that match their legal obligations.' },
  { heading: 'Information we handle', body: 'We handle account information (names, work emails, roles and billing details), usage information about how our services are used, and the event data that customer applications send to us. Event data is controlled by the customer: sensitive fields can be masked on the device before transmission, and masking rules are applied again at our data collection gateway.' },
  { heading: 'How information is used', body: 'Information is used to provide, secure and improve the services, to support customers, to meet legal obligations and to communicate about the product. Customer event data is never sold, never used for advertising and never used to train machine-learning models that are shared with other customers.' },
  { heading: 'Data residency and transfers', body: 'Customers choose where their data is stored: our India, EU or US regions, or a self-hosted relay inside their own cloud account. Where data must be transferred across borders, we rely on appropriate safeguards such as Standard Contractual Clauses and comply with the Digital Personal Data Protection Act, 2023 and the GDPR as applicable.' },
  { heading: 'Security', body: 'Data is encrypted in transit with TLS 1.3 and at rest with AES-256, with optional customer-managed keys. Access is restricted by least-privilege role-based access control, protected by single sign-on and multi-factor authentication, and recorded in tamper-proof audit logs. Our controls are independently audited against SOC 2 Type II and ISO 27001.' },
  { heading: 'Retention and deletion', body: 'Event data is retained for the period configured in your workspace, 13 months by default, and deleted automatically afterwards. Account information is retained for as long as your account is active and for a limited period afterwards to meet legal, tax and accounting obligations. Customers can request deletion of specific users or entire projects at any time.' },
  { heading: 'Your rights and choices', body: 'You can access, correct, export or delete your information from your workspace settings or by contacting privacy@vetra.oxo1.com. End users of customer applications should contact the relevant customer first; we will assist customers in responding to such requests. We respond to verified requests within 30 days.' },
  { heading: 'Changes to this document', body: `We may update this ${topic} to reflect changes in our services, the law or our practices. We will notify customers by email and in the product at least 30 days before any significant change takes effect, and the date at the top of this page always shows the latest revision.` },
  { heading: 'Contact', body: 'Questions about this document can be sent to legal@vetra.oxo1.com. Our Data Protection Officer and Grievance Officer can be reached at privacy@vetra.oxo1.com or by phone on +91 20 4855 9210 during IST business hours.' },
];

export const LEGAL_PAGES: LegalPage[] = [
  { slug: 'privacy', title: 'Privacy Policy', updated: '2026-11-01', sections: legalBody('Privacy Policy') },
  { slug: 'terms', title: 'Terms of Service', updated: '2026-10-15', sections: legalBody('Terms of Service') },
  { slug: 'cookies', title: 'Cookie Policy', updated: '2026-09-20', sections: legalBody('Cookie Policy') },
  { slug: 'dpa', title: 'Data Processing Agreement', updated: '2026-08-01', sections: legalBody('Data Processing Agreement') },
  { slug: 'sla', title: 'Service Level Agreement', updated: '2026-07-12', sections: legalBody('Service Level Agreement') },
  { slug: 'acceptable-use', title: 'Acceptable Use Policy', updated: '2026-06-30', sections: legalBody('Acceptable Use Policy') },
];
export const getLegal = (slug: string) => LEGAL_PAGES.find((l) => l.slug === slug);

function docType(section: string): SearchType {
  if (section === 'API Reference') return 'API';
  if (section === 'Changelog') return 'Changelog';
  if (section === 'Engineering Blog') return 'Blog';
  return 'Docs';
}

export const searchIndex: SearchEntry[] = [
  ...CORE_PAGES.map((p) => ({ title: p.title, path: p.path, type: 'Page' as const, description: p.description })),
  ...featuresData.map((f) => ({ title: f.name, path: `/features/${f.slug}`, type: 'Feature' as const, description: f.summary, keywords: f.category })),
  ...solutionsData.map((s) => ({ title: s.name, path: `/solutions/${s.slug}`, type: 'Solution' as const, description: s.summary, keywords: `${s.group} ${s.kind}` })),
  ...integrationsData.map((i) => ({ title: i.name, path: `/sdks/${i.slug}`, type: 'Integration' as const, description: i.summary, keywords: `${i.category} sdk` })),
  ...docsData.map((d) => ({ title: d.title, path: `/docs/${d.slug}`, type: docType(d.section), description: d.summary, keywords: `${d.section} ${d.endpoint ?? ''} ${d.method ?? ''}` })),
  ...caseStudiesData.map((c) => ({ title: c.company, path: `/case-studies/${c.slug}`, type: 'Case Study' as const, description: c.headline, keywords: c.industry })),
  ...LEGAL_PAGES.map((l) => ({ title: l.title, path: `/legal/${l.slug}`, type: 'Legal' as const, description: `${l.title} for the Vozango website` })),
  ...GENERATED_ENTRIES.map((e) => ({ title: e.title, path: e.path, type: 'Page' as const, description: metaDescription(e.purpose), keywords: `${e.category} ${e.group} ${e.urlFormat}` })),
];

export const PAGE_COUNTS = {
  core: CORE_PAGES.length,
  features: featuresData.length,
  solutions: solutionsData.length,
  integrations: integrationsData.length,
  docs: docsData.length,
  caseStudies: caseStudiesData.length,
  legal: LEGAL_PAGES.length,
  directory: GENERATED_ENTRIES.length,
  total: searchIndex.length,
};

export function searchPages(query: string, limit = 40): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/);
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of searchIndex) {
    const title = e.title.toLowerCase();
    const hay = `${title} ${e.description.toLowerCase()} ${(e.keywords ?? '').toLowerCase()} ${e.path}`;
    if (!terms.every((t) => hay.includes(t))) continue;
    let score = 0;
    if (title === q) score += 100;
    if (title.startsWith(q)) score += 50;
    if (title.includes(q)) score += 25;
    for (const t of terms) if (title.includes(t)) score += 5;
    if (e.type === 'Page') score += 3;
    scored.push({ e, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.e);
}
