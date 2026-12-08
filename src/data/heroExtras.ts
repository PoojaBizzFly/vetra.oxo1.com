import { PAGE_COUNTS } from './pagesRegistry';

/**
 * Extra hero content shown under each page's headline: a short checklist of what the page offers
 * and an optional row of key figures. Core pages are matched exactly; detail pages fall back to the
 * entry for their section prefix. Keeps hero copy rich without editing every page component.
 */
export type HeroExtras = { points: string[]; facts?: [string, string][] };

const EXACT: Record<string, HeroExtras> = {
  '/contact-us': {
    points: [
      'Sales and demo requests answered within one business day',
      'Technical support in English and Hindi, Mon–Fri 9 AM–7 PM IST',
      '24×7 phone line for Severity 1 incidents on paid plans',
      'Security reviews, DPAs and procurement questionnaires handled by our compliance team',
    ],
    facts: [['< 4 hrs', 'Email response'], ['2', 'Direct phone lines'], ['English · Hindi', 'Support languages']],
  },
  '/about': {
    points: [
      'Founded in 2021 to fix analytics for internal enterprise tools',
      'Engineering, data science and customer success teams in India and abroad',
      'Data regions in India, the EU and the US',
      'SOC 2 Type II and ISO 27001 certified',
    ],
    facts: [['2,400+', 'Customers'], ['27', 'Countries'], ['4B+', 'Events a day']],
  },
  '/careers': {
    points: [
      'Hybrid and remote roles across engineering, design and customer success',
      'Small, senior teams that own problems end to end',
      'Learning budget, health cover and flexible working hours',
      'A clear interview process with feedback at every stage',
    ],
    facts: [['180', 'Team members'], ['Hybrid', 'Work model'], ['1 week', 'Typical hiring decision']],
  },
  '/pricing': {
    points: [
      'Start free with 1M events a month, no credit card required',
      'Pay only for the events you track as you grow',
      'Auto-capture, funnels and dashboards on every plan',
      'Annual billing saves 20% on Growth and Enterprise',
    ],
    facts: [['Free', 'Starter plan'], ['14 days', 'Growth trial'], ['20%', 'Annual saving']],
  },
  '/features': {
    points: [
      'Zero-code auto-capture across web, mobile and backend',
      'AI anomaly detection and plain-language insights',
      'Workflows, alerts and webhooks that act in real time',
      'Privacy masking, role-based access and audit logs built in',
    ],
    facts: [[String(PAGE_COUNTS.features), 'Features'], ['6', 'Categories'], ['< 5 ms', 'Ingest latency']],
  },
  '/solutions': {
    points: [
      'Playbooks for SaaS, fintech, healthcare, retail, education and more',
      'Industry dashboards, KPIs and compliance controls out of the box',
      'Use cases for product, HR, security and operations teams',
      'Go live in days with prebuilt templates',
    ],
    facts: [[String(PAGE_COUNTS.solutions), 'Solutions & use cases'], ['2–4 weeks', 'Typical rollout'], ['3', 'Data regions']],
  },
  '/integrations': {
    points: [
      'Official SDKs for web, mobile, backend and data tools',
      'Typed event schemas and offline buffering in every SDK',
      'Native destinations for Slack, warehouses and CRMs',
      'Open REST and streaming APIs for everything else',
    ],
    facts: [[`${PAGE_COUNTS.integrations}+`, 'SDKs & integrations'], ['~10 min', 'Average setup'], ['99.99%', 'Uptime SLA']],
  },
  '/docs': {
    points: [
      'A 5-minute quickstart for every major SDK',
      'Complete REST and streaming API reference',
      'Step-by-step guides for common analytics workflows',
      'Changelog, error codes and engineering deep dives',
    ],
    facts: [[String(PAGE_COUNTS.docs), 'Articles & guides'], ['5 min', 'Quickstart'], ['24×7', 'Searchable']],
  },
  '/security': {
    points: [
      'SOC 2 Type II, ISO 27001, GDPR and DPDP Act compliance',
      'Sensitive fields masked on the device before data leaves it',
      'Encryption in transit and at rest, with customer-managed keys',
      'Data residency in India, the EU and the US',
    ],
    facts: [['SOC 2', 'Type II certified'], ['AES-256', 'Encryption at rest'], ['3', 'Data regions']],
  },
  '/architecture': {
    points: [
      'Edge ingest in about 4 ms at the 50th percentile',
      'Durable queues with exactly-once processing',
      'Streaming enrichment, AI scoring and warehouse sync',
      'Multi-region deployment with automatic failover',
    ],
    facts: [['4.1 ms', 'p50 ingest'], ['4B+', 'Events a day'], ['99.99%', 'Uptime']],
  },
  '/how-it-works': {
    points: [
      'Install one SDK or snippet in minutes',
      'Every interaction captured and enriched automatically',
      'Dashboards, funnels and AI insights update in real time',
      'Workflows act on behaviour the moment it happens',
    ],
    facts: [['1', 'Line of code'], ['~10 min', 'To first events'], ['< 1 s', 'Event to action']],
  },
  '/demo': {
    points: [
      'Explore real dashboards loaded with sample data',
      'Try funnels, journeys, heatmaps and alerts yourself',
      'No sign-up or credit card needed',
      'Book a guided walkthrough with our team at any time',
    ],
  },
  '/partners': {
    points: [
      'Referral, reseller and technology partner programmes',
      'Co-marketing, deal registration and partner pricing',
      'Sandbox workspaces and certification for your team',
      'A dedicated partner manager in your time zone',
    ],
  },
  '/case-studies': {
    points: [
      'Results from SaaS, fintech, healthcare, education and retail teams',
      'Measured business outcomes, not vanity metrics',
      'How each team rolled out the platform, step by step',
      'Lessons you can apply to your own rollout',
    ],
    facts: [[String(PAGE_COUNTS.caseStudies), 'Customer stories'], ['41%', 'Best completion lift'], ['2 quarters', 'Typical time to results']],
  },
  '/status': {
    points: [
      'Live status of ingest, processing, dashboards and APIs',
      'Incident history with root-cause summaries',
      'Updates by email or webhook when something changes',
      '99.99% uptime SLA on Enterprise plans',
    ],
  },
  '/ama': {
    points: [
      'Ask about product, pricing, security, roadmap or careers',
      'Use your name or ask completely anonymously',
      'Answered by founders, engineers and specialists',
      'Selected questions and answers published for everyone',
    ],
    facts: [['1 min', 'To ask'], ['5 days', 'Typical answer'], ['100%', 'Read by our team']],
  },
  '/recognition': {
    points: [
      'SOC 2 Type II and ISO/IEC 27001 certified by accredited auditors',
      'Ready for India’s DPDP Act 2023, GDPR and HIPAA',
      'Rated 4.8 / 5 by customer admins after onboarding',
      'Audit reports shared under NDA for security reviews',
    ],
    facts: [['4.8/5', 'Customer rating'], ['2,400+', 'Teams'], ['6', 'Frameworks']],
  },
  '/deals': {
    points: [
      '20% off every annual Growth and Enterprise plan',
      'Free migration from your current analytics tool, done by our engineers',
      'Startup and education programmes with extra free events',
      'Onboarding in IST working hours from our team in India',
    ],
    facts: [['20%', 'Annual saving'], ['₹0', 'Migration fee'], ['14 days', 'Free trial']],
  },
  '/sitemap': {
    points: [
      'Every page on the site, grouped by section',
      'Features, solutions, SDKs, documentation and legal pages',
      'Also available as an XML sitemap for search engines',
      'Use search (Ctrl + K) to jump straight to any page',
    ],
    facts: [[String(PAGE_COUNTS.total), 'Pages'], [String(PAGE_COUNTS.docs), 'Docs'], [String(PAGE_COUNTS.features), 'Features']],
  },
};

const PREFIX: [string, HeroExtras][] = [
  ['/features/', { points: [
    'Works with every SDK, with no extra tracking code',
    'Privacy masking and access controls applied automatically',
    'Results available in dashboards, alerts and the API',
    'Set up in minutes with guided templates',
  ] }],
  ['/solutions/', { points: [
    'Prebuilt dashboards and KPIs for this use case',
    'Compliance controls and data residency built in',
    'Workflows that alert the right team in real time',
    'Typical rollout in two to four weeks',
  ] }],
  ['/integrations/', { points: [
    'Official SDK maintained by our engineering team',
    'Auto-capture plus typed custom events',
    'Offline buffering and automatic retries',
    'Privacy masking configured from the dashboard',
  ] }],
  ['/case-studies/', { points: [
    'The challenge, the approach and the measured results',
    'Rollout timeline and the teams involved',
    'Which features were used and how they were configured',
    'Lessons other teams can reuse',
  ] }],
  ['/legal', { points: [
    'Plain-language summaries alongside every policy',
    'Data Processing Agreement and SLA available on request',
    'Aligned with GDPR and India’s DPDP Act 2023',
    'Questions? Write to support@vetra.oxo1.com',
  ] }],
];

export function heroExtrasFor(path: string): HeroExtras | undefined {
  const p = path.replace(/\/+$/, '') || '/';
  return EXACT[p] ?? PREFIX.find(([pre]) => p.startsWith(pre))?.[1];
}
