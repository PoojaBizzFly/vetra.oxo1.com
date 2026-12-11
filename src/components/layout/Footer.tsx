import { Link } from 'react-router-dom';
import { useModals } from '../../hooks/useModals';
import { ArrowRight, BadgeCheck, Gauge, Globe2, Mail, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { LogoMark } from '../ui/Logo';
import { SocialIcons } from '../ui/SocialIcons';
import { FooterDirectory } from './FooterDirectory';
import { TRIAL_DAYS, ENTRY_PRICE } from '../../data/plans.config';

type LinkItem = { label: string; to: string };
type Column = { title: string; links: LinkItem[] };

/**
 * Master link directory. Every `to` is an exact route from routes.tsx (or a prerendered
 * :slug page), so each click navigates client-side with no redirect or 404. Requested aliases map
 * to their real routes: Customers → /case-studies, Offers → /deals, SDKs → /integrations,
 * Contact → /contact-us, Resources & Blog → the engineering blog post in /docs.
 */
const COLUMNS: Column[] = [
  { title: 'Core Features & Analytics', links: [
    { label: 'User Journeys & Funnels', to: '/features/funnel-analytics' },
    { label: 'AI Anomaly Detection', to: '/features/ai-anomaly-detection' },
    { label: 'Global Traffic & Residency', to: '/features/data-residency-controls' },
    { label: 'Active Vs. Idle Time', to: '/features/active-vs-idle-time-tracker' },
    { label: 'Session Replay & Masking', to: '/features/session-replay' },
    { label: 'Automated Workflows & Webhooks', to: '/features/workflow-automation-builder' },
    { label: 'Auto-Event Tracking', to: '/features/auto-event-tracking' },
    { label: 'Click Heatmaps', to: '/features/click-heatmaps' },
    { label: 'Path Analysis', to: '/features/path-analysis' },
    { label: 'Retention Cohorts', to: '/features/retention-cohorts' },
    { label: 'Predictive Churn Scoring', to: '/features/predictive-churn-scoring' },
    { label: 'Natural-Language Queries', to: '/features/natural-language-queries' },
    { label: 'Real-Time Alerts', to: '/features/real-time-alerts' },
    { label: 'Feature Flags & Experiments', to: '/features/feature-flags-and-experiments' },
    { label: 'Custom Report Builder', to: '/features/custom-report-builder' },
    { label: 'Live Interactive Demo', to: '/demo' },
    { label: 'View All Features →', to: '/features' },
  ] },
  { title: 'Solutions By Industry', links: [
    { label: 'Developer Tools', to: '/solutions/developer-tools' },
    { label: 'Cybersecurity Vendors', to: '/solutions/cybersecurity-vendors' },
    { label: 'AI & ML Products', to: '/solutions/ai-and-ml-products' },
    { label: 'Marketplaces', to: '/solutions/marketplaces' },
    { label: 'HR & Payroll Platforms', to: '/solutions/hr-and-payroll-systems' },
    { label: 'EdTech & Learning', to: '/solutions/edtech-and-lms-systems' },
    { label: 'FinTech & Banking', to: '/solutions/fintech' },
    { label: 'E-Commerce & SaaS', to: '/solutions/e-commerce' },
    { label: 'Healthcare', to: '/solutions/healthcare' },
    { label: 'Insurance', to: '/solutions/insurance' },
    { label: 'Logistics', to: '/solutions/logistics' },
    { label: 'Manufacturing', to: '/solutions/manufacturing' },
    { label: 'Gaming', to: '/solutions/gaming' },
    { label: 'Media & Streaming', to: '/solutions/media-and-streaming' },
    { label: 'Government & Public Sector', to: '/solutions/government-and-public-sector' },
    { label: 'View All Solutions →', to: '/solutions' },
  ] },
  { title: 'SDKs & Integrations', links: [
    { label: 'React & Next.js SDK', to: '/integrations/react' },
    { label: 'Node.js & NestJS SDK', to: '/integrations/nodejs' },
    { label: 'Python & FastAPI SDK', to: '/integrations/python' },
    { label: 'Java Spring Boot & Go', to: '/integrations/java-spring-boot' },
    { label: 'Mobile SDKs (React Native, Android, Kotlin)', to: '/integrations/react-native' },
    { label: 'Warehouses & Auth (BigQuery, OAuth, Auth0, Stripe)', to: '/integrations/google-bigquery' },
    { label: 'Vue.js & Nuxt SDK', to: '/integrations/vuejs' },
    { label: 'Angular SDK', to: '/integrations/angular' },
    { label: 'Flutter SDK', to: '/integrations/flutter' },
    { label: 'iOS (Swift) SDK', to: '/integrations/ios-swift' },
    { label: 'Snowflake & Databricks', to: '/integrations/snowflake' },
    { label: 'Slack & Microsoft Teams', to: '/integrations/slack' },
    { label: 'Salesforce & HubSpot', to: '/integrations/salesforce' },
    { label: 'Browse All 78+ Integrations →', to: '/integrations' },
  ] },
  { title: 'Company & Community', links: [
    { label: 'Home', to: '/' },
    { label: 'Landing Page', to: '/landing_page' },
    { label: 'About Vetra', to: '/about' },
    { label: 'How It Works', to: '/how-it-works' },
    { label: 'Architecture', to: '/architecture' },
    { label: 'Customers & Case Studies', to: '/case-studies' },
    { label: 'Pricing', to: '/pricing' },
    { label: 'Fair Pricing', to: '/pricing/fair-price-guarantee' },
    { label: 'Offers & Deals', to: '/deals' },
    { label: 'Careers', to: '/careers' },
    { label: 'Partners', to: '/partners' },
    { label: 'Awards & Recognition', to: '/recognition' },
    { label: 'Documentation', to: '/docs' },
    { label: 'Quickstart Guide', to: '/docs/quickstart-in-5-minutes' },
    { label: 'Resources & Blog', to: '/docs/how-we-ingest-4-billion-events-a-day-at-4ms' },
    { label: 'System Status', to: '/status' },
    { label: 'Contact Us', to: '/contact-us' },
  ] },
];

const LEGAL: LinkItem[] = [
  { label: 'Privacy Policy', to: '/legal/privacy' },
  { label: 'Terms & Conditions', to: '/legal/terms' },
  { label: 'Security', to: '/security' },
  { label: 'Acceptable Use Policy', to: '/legal/acceptable-use' },
  { label: 'Cookie Policy', to: '/legal/cookies' },
  { label: 'Data Processing Agreement', to: '/legal/dpa' },
  { label: 'Service Level Agreement', to: '/legal/sla' },
  { label: 'Sitemap', to: '/sitemap' },
];

const BOTTOM_LINKS: LinkItem[] = [
  { label: 'Pricing', to: '/pricing' },
  { label: 'Security', to: '/security' },
  { label: 'Privacy Policy', to: '/legal/privacy' },
  { label: 'Terms & Conditions', to: '/legal/terms' },
  { label: 'Deals & Offers', to: '/deals' },
  { label: 'Sitemap', to: '/sitemap' },
  { label: 'Contact Us', to: '/contact-us' },
];

const TRUST = [
  { icon: Zap, label: `${TRIAL_DAYS}-Day Free Trial` },
  { icon: ShieldCheck, label: 'SOC 2 Type II & ISO 27001' },
  { icon: Globe2, label: 'India, EU & US Data Residency' },
];

const STATS = [
  { icon: Gauge, label: '4.1ms Event Latency' },
  { icon: BadgeCheck, label: '99.99% Uptime SLA' },
  { icon: Sparkles, label: `Plans From ${ENTRY_PRICE}` },
];

/** Footer link text: darker and medium weight in both themes so it reads clearly (well above 4.5:1). */
const linkCls = 'footer-link focus-ring inline-block rounded text-sm font-medium leading-snug transition-colors';
const pillCls = 'footer-pill inline-flex items-center gap-1.5 rounded-full border border-line bg-card/70 px-2.5 py-1 text-xs font-semibold';

function Heading({ children }: { children: string }) {
  return (
    <div className="border-t border-line pt-4">
      <p className="footer-heading relative min-h-8 text-[12.5px] font-extrabold uppercase leading-4 tracking-[0.1em]">
        <span className="absolute -top-[17px] left-0 h-0.5 w-8 rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" aria-hidden="true" />
        {children}
      </p>
    </div>
  );
}

/**
 * Global master footer, shown on every page: accent banner, brand column (description, socials,
 * trust pills, email), a four-column link directory, a highlights + legal column, and a slim
 * copyright bar. Follows the light/dark theme. No phone numbers or street address by design.
 */
export function Footer() {
  const { openAuth } = useModals();
  return (
    <footer className="relative mt-24 border-t border-line bg-[#f4f7fc] dark:bg-[#07071a]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/70 to-transparent" aria-hidden="true" />

      {/* Accent pill on the top edge. It is a static label: no hover/focus line or underline, and a
          ring in the footer colour cuts the top border line so it never runs through the pill. */}
      <div className="relative z-10 flex justify-center px-4">
        <p className="footer-accent pointer-events-none -mt-4 inline-flex select-none items-center gap-2 rounded-full border-0 bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 px-4 py-2 text-center text-xs font-semibold text-white no-underline shadow-lg shadow-blue-900/25 ring-[6px] ring-[#f4f7fc] dark:ring-[#07071a] sm:px-6 sm:text-sm">
          <Sparkles className="h-3.5 w-3.5 shrink-0" /> Real-Time Activity Analytics & AI Workflow Automation
        </p>
      </div>

      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-10 pb-12 pt-12 sm:gap-x-8 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-[minmax(0,1.45fr)_repeat(4,minmax(0,1fr))_minmax(0,1.1fr)] xl:gap-x-8">
        {/* Brand */}
        <div className="col-span-2 md:col-span-3 lg:col-span-5 xl:col-span-1">
          <Link to="/" className="focus-ring inline-flex items-center gap-3 rounded-lg" aria-label="Vetra Activity Analytics, home">
            <LogoMark className="h-11 w-11 rounded-[14px] shadow-lg shadow-indigo-600/30" animated />
            <span className="text-2xl font-bold tracking-tight text-fg" translate="no">Vetra</span>
          </Link>
          <p className="footer-text mt-4 max-w-md text-sm font-medium leading-6">
            vetra.oxo1.com captures user activity automatically, explains behaviour with AI, and triggers smart workflows in real time, with privacy built in from the first byte.
          </p>
          <SocialIcons className="mt-5 flex gap-2.5" />
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Platform highlights">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className={pillCls}><Icon className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" />{label}</li>
            ))}
          </ul>
          <a href="mailto:contact@vetra.oxo1.com" className="focus-ring mt-5 inline-flex items-center gap-2 rounded text-sm font-medium text-fg transition-colors hover:text-blue-600 dark:hover:text-blue-400">
            <Mail className="h-4 w-4 text-blue-600 dark:text-cyan-400" />contact@vetra.oxo1.com
          </a>
          {/* Recognition badge → /recognition (gold medallion; light sweep on hover; styles in styles/recognition.css) */}
          <div>
            <Link to="/recognition" className="vx fx-recog">
              <span className="fx-recog-ico" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6" /><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11" /></svg>
              </span>
              <span className="fx-recog-txt"><small>Recognition</small><b>View Our Recognition</b></span>
            </Link>
          </div>
        </div>

        {/* Link directory */}
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title} className="min-w-0">
            <Heading>{c.title}</Heading>
            <ul className="mt-3 space-y-3">
              {c.links.map((l) => <li key={l.to}><Link to={l.to} className={linkCls}>{l.label.replace(' →', '\u00a0→')}</Link></li>)}
            </ul>
          </nav>
        ))}

        {/* Highlights + legal */}
        <div className="col-span-2 min-w-0 md:col-span-1 lg:col-span-1">
          <Heading>Platform Highlights</Heading>
          <ul className="mt-3 flex flex-wrap gap-2 xl:flex-col xl:items-start">
            {STATS.map(({ icon: Icon, label }) => (
              <li key={label} className={pillCls}><Icon className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" />{label}</li>
            ))}
          </ul>
          <button type="button" onClick={() => openAuth('signup')} className="focus-ring group mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-700 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-700/25 transition hover:brightness-110">
            Start Free Trial <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <nav aria-label="Legal and compliance" className="mt-7">
            <Heading>Legal & Compliance</Heading>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 md:grid-cols-1">
              {LEGAL.map((l) => <li key={l.to}><Link to={l.to} className={linkCls}>{l.label}</Link></li>)}
            </ul>
          </nav>
        </div>
      </div>

      {/* Full site directory under ONE divider line (its own border-t). Nothing below it draws another line. */}
      <FooterDirectory />

      {/* Copyright and quick-links bar; extra bottom/right padding keeps clear of the floating buttons. */}
      <div className="border-t border-line bg-card-2/65 dark:bg-[#050514]/75">
        <div className="container-x flex flex-col items-center justify-between gap-4 pb-24 pt-5 md:flex-row md:py-5 md:pr-24">
          <p className="footer-text text-center text-[13px] font-medium md:text-left">
            Copyright © 2026 vetra.oxo1.com. All rights reserved.
            <span className="mt-1 block font-semibold text-fg sm:ml-2 sm:mt-0 sm:inline">
              Made with{' '}
              <a href="https://mengo.si/" target="_blank" rel="noopener noreferrer" translate="no" className="notranslate font-bold lowercase text-brand underline underline-offset-2 transition-colors hover:text-cobalt dark:text-blue-400 dark:hover:text-blue-300">mengo.si</a>
            </span>
          </p>
          <nav aria-label="Footer quick links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-end">
            {BOTTOM_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="footer-link focus-ring rounded text-[13px] font-semibold transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
