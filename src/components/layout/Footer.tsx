import { Link } from 'react-router-dom';
import { Mail, Sparkles } from 'lucide-react';
import { SocialIcons } from '../ui/SocialIcons';
import { FooterDirectory } from './FooterDirectory';
import { FooterBottomBar } from './FooterBottomBar';
import { FooterHeading } from './FooterHeading';
import { headingCls, linkCls, listCls } from './footerStyles';
import { cn } from '../../lib/utils';
import { hasActiveDeals } from '../../data/deals';
import { useT } from '../../i18n';

type LinkItem = { label: string; to: string };
type Column = { title: string; links: LinkItem[] };

/**
 * Master link directory. Every `to` is an exact route from routes.tsx (or a prerendered
 * :slug page), so each click navigates client-side with no redirect or 404. Requested aliases map
 * to their real routes: Customers → /case-studies, Offers → /pricing/deals_and_offers, SDKs → /integrations,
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
    { label: 'Live Interactive Demo', to: '/analytics' },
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
    { label: 'React & Next.js SDK', to: '/sdks/react' },
    { label: 'Node.js & NestJS SDK', to: '/sdks/nodejs' },
    { label: 'Python & FastAPI SDK', to: '/sdks/python' },
    { label: 'Java Spring Boot & Go', to: '/sdks/java-spring-boot' },
    { label: 'Mobile SDKs (React Native, Android, Kotlin)', to: '/sdks/react-native' },
    { label: 'Warehouses & Auth (BigQuery, OAuth, Auth0, Stripe)', to: '/sdks/google-bigquery' },
    { label: 'Vue.js & Nuxt SDK', to: '/sdks/vuejs' },
    { label: 'Angular SDK', to: '/sdks/angular' },
    { label: 'Flutter SDK', to: '/sdks/flutter' },
    { label: 'iOS (Swift) SDK', to: '/sdks/ios-swift' },
    { label: 'Snowflake & Databricks', to: '/sdks/snowflake' },
    { label: 'Slack & Microsoft Teams', to: '/sdks/slack' },
    { label: 'Salesforce & HubSpot', to: '/sdks/salesforce' },
    { label: 'Browse All 78+ Integrations →', to: '/sdks' },
  ] },
  { title: 'Company & Community', links: [
    { label: 'Home', to: '/' },
    { label: 'Landing Page', to: '/landing_page' },
    { label: 'About Vozango', to: '/about' },
    { label: 'How It Works', to: '/analytics/how-it-works' },
    { label: 'Architecture', to: '/analytics/architecture' },
    { label: 'Customers & Case Studies', to: '/case-studies' },
    { label: 'Pricing', to: '/pricing' },
    { label: 'Fair Pricing', to: '/pricing/fair-price-guarantee' },
    // Deal links appear while deals are enabled (data/deals.ts).
    ...(hasActiveDeals ? [{ label: 'Live & Upcoming Deals', to: '/pricing/deals_and_offers' }, { label: 'Seasonal Pricing Offers', to: '/pricing#deals-offers' }] : []),
    { label: 'Careers', to: '/about/careers' },
    { label: 'Partners', to: '/about/partners' },
    { label: 'Awards & Recognition', to: '/about/recognition' },
    { label: 'Documentation', to: '/docs' },
    { label: 'Quickstart Guide', to: '/docs/quickstart-in-5-minutes' },
    { label: 'Resources & Blog', to: '/docs/how-we-ingest-4-billion-events-a-day-at-4ms' },
    { label: 'System Status', to: '/resources/status' },
    { label: 'Contact Us', to: '/contact-us' },
  ] },
];

const LEGAL: LinkItem[] = [
  { label: 'Privacy Policy', to: '/legal/privacy' },
  { label: 'Terms & Conditions', to: '/legal/terms' },
  { label: 'Security', to: '/about/security' },
  { label: 'Acceptable Use Policy', to: '/legal/acceptable-use' },
  { label: 'Cookie Policy', to: '/legal/cookies' },
  { label: 'Data Processing Agreement', to: '/legal/dpa' },
  { label: 'Service Level Agreement', to: '/legal/sla' },
  { label: 'Sitemap', to: '/resources/sitemap' },
];

const isViewAll = (l: LinkItem) => /→\s*$/.test(l.label);

/**
 * One whole link group (never split across columns): heading, links, then its "View all" link as a
 * small pill chip under the list.
 */
function FooterGroup({ col, className }: { col: Column; className?: string }) {
  const t = useT();
  const links = col.links.filter((l) => !isViewAll(l));
  const all = col.links.find(isViewAll);
  return (
    <nav aria-label={t(col.title)} className={cn('min-w-0', className)}>
      <FooterHeading>{t(col.title)}</FooterHeading>
      <ul className={`mt-4 ${listCls}`}>
        {links.map((l) => (
          <li key={l.to + l.label} className="leading-[21px]"><Link to={l.to} className={linkCls}>{t(l.label)}</Link></li>
        ))}
      </ul>
      {all && (
        <Link
          to={all.to}
          className="focus-ring mt-3.5 inline-flex items-center gap-1 rounded-full border border-blue-600/25 bg-blue-50 px-3 py-1 text-[11.5px] font-semibold leading-4 text-blue-700 transition-colors hover:border-blue-600/50 hover:bg-blue-100 dark:border-blue-400/25 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/20"
        >
          {t(all.label.replace(/\s*→\s*$/, ''))} <span aria-hidden="true">→</span>
        </Link>
      )}
    </nav>
  );
}

/**
 * Global master footer, shown on every page: accent banner; section 1 in three zones (brand column with
 * the intro, Follow Us, email, recognition and Legal & Compliance; the product grid of whole groups whose
 * headings share one line; and the Company & Community column); section 2 (the standard site directory);
 * and the bottom bar (payment badges, credit, legal links).
 */
export function Footer() {
  const t = useT();
  const [features, solutions, sdks, company] = COLUMNS;
  const fixed = (
    <>
      <p className="footer-text m-0 max-w-md text-sm font-medium leading-6">
        {t('Vozango captures user activity automatically, explains behaviour with AI, and triggers smart workflows in real time, with privacy built in from the first byte.')}
      </p>
      {/* Follow Us: the standard heading, 14px above one row of 44px brand tiles. */}
      <p className={`${headingCls} mb-3.5 mt-6`}>{t('Follow Us')}</p>
      <SocialIcons className="flex flex-nowrap gap-2.5" />
      <a href="mailto:contact@vetra.oxo1.com" className="focus-ring mt-6 inline-flex max-w-full items-center gap-2 rounded text-sm font-medium text-fg transition-colors hover:text-blue-600 dark:hover:text-blue-400">
        <Mail className="h-4 w-4 shrink-0 text-blue-600 dark:text-cyan-400" /><span className="min-w-0">contact@<wbr />vetra.oxo1.com</span>
      </a>
      {/* Recognition badge → /recognition (gold medallion; light sweep on hover; styles in styles/recognition.css) */}
      <div>
        <Link to="/about/recognition" className="vx fx-recog">
          <span className="fx-recog-ico" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6" /><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11" /></svg>
          </span>
          <span className="fx-recog-txt"><small>{t('Recognition')}</small><b>{t('View Our Recognition')}</b></span>
        </Link>
      </div>
    </>
  );
  return (
    <footer className="relative mt-24 border-t border-line bg-[#f4f7fc] dark:bg-[#07071a]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/70 to-transparent" aria-hidden="true" />

      {/* Accent pill on the top edge. It is a static label: no hover/focus line or underline, and a
          ring in the footer colour cuts the top border line so it never runs through the pill. */}
      <div className="relative z-10 flex justify-center px-4">
        <p className="footer-accent pointer-events-none -mt-4 inline-flex select-none items-center gap-2 rounded-full border-0 bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 px-4 py-2 text-center text-xs font-semibold text-white no-underline shadow-lg shadow-blue-900/25 ring-[6px] ring-[#f4f7fc] dark:ring-[#07071a] sm:px-6 sm:text-sm">
          <Sparkles className="h-3.5 w-3.5 shrink-0" /> {t('Real-Time Activity Analytics & AI Workflow Automation')}
        </p>
      </div>

      {/* Section 1, three zones (desktop): brand column | product grid (3 whole groups, headings on one
          line) | Company & Community. Tablet: brand row on top, then the groups 2 by 2. Phone: one column. */}
      <div className="container-x pb-12 pt-16">
        <div
          data-footer-s1
          className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-[260px_repeat(3,minmax(0,1fr))] xl:grid-cols-[260px_repeat(3,minmax(0,1fr))_240px] xl:gap-x-10"
        >
          <div data-col="brand" className="grid min-w-0 content-start gap-x-8 gap-y-9 md:col-span-2 md:grid-cols-2 lg:col-span-1 lg:row-span-2 lg:grid-cols-1 xl:row-span-1">
            <div className="min-w-0">{fixed}</div>
            <FooterGroup col={{ title: 'Legal & Compliance', links: LEGAL }} />
          </div>
          <FooterGroup col={features} />
          <FooterGroup col={solutions} />
          <FooterGroup col={sdks} />
          <FooterGroup col={company} />
        </div>
      </div>

      {/* Section 2: the standard site directory, under ONE divider line (its own border-t). */}
      <FooterDirectory />

      {/* Payment badges, divider and copyright / legal bar: shared with the /landing_page footer. */}
      <FooterBottomBar />
    </footer>
  );
}
