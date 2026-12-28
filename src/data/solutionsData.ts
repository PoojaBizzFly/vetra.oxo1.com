import type { Solution, SolutionKind } from './types';
import type { IconName } from '../components/ui/Icon';
import { hash, pickMany, seeded, slugify } from '../lib/utils';
import { featuresData } from './featuresData';

type Row = [name: string, icon: IconName, summary: string];

const INDUSTRIES: Record<string, Row[]> = {
  Technology: [
    ['SaaS Platforms', 'cloud', 'Understand activation, feature adoption and expansion signals across every account.'],
    ['Developer Tools', 'terminal', 'Measure CLI, API and IDE plugin usage to find what developers actually love.'],
    ['Cybersecurity Vendors', 'shield', 'Add tracking to consoles to see how analysts sort, investigate and respond to alerts.'],
    ['AI & ML Products', 'brain', 'Track prompt patterns, model feedback and the journeys that lead to retained usage.'],
    ['Marketplaces', 'store', 'Balance supply and demand by analysing buyer and seller behaviour side by side.'],
    ['Gaming', 'game', 'Measure session loops, progression friction and monetisation in real time.'],
    ['Media & Streaming', 'tv', 'Optimise watch time, content discovery and subscriber retention.'],
    ['Telecommunications', 'network', 'Reduce churn by analysing self-service portal and app behaviour.'],
  ],
  'Financial Services': [
    ['FinTech', 'wallet', 'Optimise onboarding and KYC funnels while detecting fraud from behaviour.'],
    ['Banking', 'bank', 'Modernise digital banking journeys with privacy-safe behavioural insight.'],
    ['Insurance', 'shieldCheck', 'Shorten quote-to-bind and claims journeys with friction analytics.'],
    ['Wealth Management', 'trend', 'Understand advisor and client portal engagement to grow assets under management.'],
    ['Payments & Lending', 'card', 'Lift checkout and application completion rates with field-level analytics.'],
    ['Crypto & Web3', 'blocks', 'Track wallet connections, swaps and drop-off in high-stakes flows.'],
  ],
  'Healthcare & Life Sciences': [
    ['Healthcare', 'health', 'HIPAA-ready analytics for patient portals, telehealth and clinician tools.'],
    ['Telemedicine', 'stethoscope', 'Reduce no-shows and improve virtual visit completion.'],
    ['Pharma & Biotech', 'pill', 'Measure healthcare professional portal engagement and trial-recruitment journeys.'],
    ['Clinical Research', 'microscope', 'Monitor electronic clinical outcome (eCOA) and site-portal adoption across multi-country trials.'],
    ['Health Insurance Payers', 'clipboard', 'Improve member self-service and digital claims adoption.'],
  ],
  Commerce: [
    ['E-Commerce', 'cart', 'Find checkout friction, recover abandoned carts and personalise discovery.'],
    ['Retail & Omnichannel', 'store', 'Connect in-store, app and web behaviour into one customer view.'],
    ['Fashion & Apparel', 'shirt', 'Understand browsing-to-basket behaviour and size-guide impact on returns.'],
    ['Food Delivery', 'food', 'Optimise ordering flows and courier app efficiency at the same time.'],
    ['Travel & Hospitality', 'hotel', 'Lift booking conversion and loyalty engagement across devices.'],
    ['Ticketing & Events', 'ticket', 'Handle on-sale traffic spikes and spot bot purchasing in real time.'],
  ],
  'Public & Education': [
    ['EdTech & LMS Systems', 'edu', 'Measure learner engagement, active study time and course completion.'],
    ['Higher Education', 'school', 'Improve applicant journeys and student portal adoption.'],
    ['Government & Public Sector', 'office', 'Deliver accessible digital services with data kept inside your country.'],
    ['Non-Profits', 'handshake', 'Increase donation completion and volunteer engagement.'],
    ['News & Publishing', 'news', 'Grow subscriptions by understanding reading depth and paywall behaviour.'],
  ],
  Industrial: [
    ['Logistics', 'truck', 'Analyse dispatcher, driver and warehouse app workflows end to end.'],
    ['Manufacturing', 'factory', 'Monitor factory system (MES) and shop-floor tablet usage to remove process bottlenecks.'],
    ['Automotive', 'car', 'Understand connected-car app usage and dealer portal journeys.'],
    ['Energy & Utilities', 'zap', 'Drive self-service adoption and field-crew app efficiency.'],
    ['Real Estate & PropTech', 'home', 'Track listing engagement, tour bookings and tenant portal usage.'],
    ['Aviation & Airlines', 'plane', 'Improve booking, check-in and crew tool experiences.'],
  ],
};

const USE_CASES: Record<string, Row[]> = {
  'Product & Growth': [
    ['Product-Led Growth', 'rocket', 'Find the activation moments that predict conversion to paid.'],
    ['User Onboarding Optimization', 'route', 'Shorten time-to-value with step-level onboarding analytics.'],
    ['Feature Launch Measurement', 'megaphone', 'Measure the adoption and impact of every release.'],
    ['Pricing Page Optimization', 'banknote', 'Understand plan comparison behaviour and upgrade intent.'],
    ['Conversion Rate Optimization', 'target', 'Pinpoint and fix the leaks in every conversion funnel.'],
    ['A/B Testing & Experimentation', 'flask', 'Run trustworthy experiments with behavioural safety metrics.'],
    ['Churn Prevention', 'alert', 'Predict and prevent churn with behaviour-based health scores.'],
    ['Customer Health Scoring', 'gauge', 'Blend usage, support and billing signals into a live health score.'],
    ['Product Analytics for PMs', 'barChart', 'Self-serve answers without waiting on data teams.'],
    ['Mobile App Engagement', 'smartphone', 'Grow DAU/MAU with screen-level engagement analytics.'],
    ['Search & Discovery Analytics', 'search', 'Improve search relevance from query and click-through behaviour.'],
  ],
  'Workforce & HR': [
    ['HR & Payroll Systems', 'briefcase', 'Analyse how employees and admins use HR software and payroll workflows.'],
    ['Employee Productivity Analytics', 'timer', 'Privacy-respecting active vs. idle insights for distributed teams.'],
    ['Remote Workforce Management', 'globe', 'Understand tool adoption and collaboration across time zones.'],
    ['Digital Adoption Platforms', 'compass', 'Measure and speed up internal software adoption.'],
    ['Call Center Performance', 'headphones', 'See agent desktop behaviour to cut handle time.'],
    ['Employee Onboarding', 'userCheck', 'Track new-hire progress through tools and training.'],
    ['Software License Optimization', 'key', 'Reclaim unused seats with real usage data.'],
    ['Training & Certification Tracking', 'award', 'Measure engagement with internal learning content.'],
    ['Shift & Scheduling Analytics', 'calendar', 'Optimise scheduling tools used by frontline workers.'],
  ],
  'Security & Compliance': [
    ['Enterprise IT Security', 'lock', 'Detect anomalous internal behaviour before it becomes an incident.'],
    ['Insider Risk Detection', 'eye', 'Behavioural baselines that reveal risky access and data theft.'],
    ['Fraud Detection', 'fingerprint', 'Spot account takeover and payment fraud from interaction signals.'],
    ['Bot & Abuse Prevention', 'bot', 'Separate humans from automation without CAPTCHAs.'],
    ['Compliance Auditing', 'scroll', 'Produce audit-ready evidence of user activity on demand.'],
    ['GDPR & Privacy Operations', 'shieldCheck', 'Run consent-aware analytics and automate data access requests (DSARs).'],
    ['SOX Controls Monitoring', 'checklist', 'Monitor financial-system access against control policies.'],
    ['Zero Trust Analytics', 'shield', 'Feed behavioural risk signals into access decisions.'],
    ['Privileged Access Monitoring', 'key', 'Record and analyse admin sessions in critical systems.'],
  ],
  Operations: [
    ['Business Process Automation', 'workflow', 'Automate repetitive operational tasks triggered by behaviour.'],
    ['Incident Response Automation', 'bell', 'Detect, route and fix user-impacting incidents faster.'],
    ['Internal Tools Analytics', 'wrench', 'Improve the back-office tools your teams live in all day.'],
    ['ERP Usage Analytics', 'database', 'Find workflow friction inside SAP, Oracle and custom ERPs.'],
    ['IT Service Management', 'serverCog', 'Analyse ticket journeys and how often the portal solves issues without a ticket.'],
    ['Process Mining', 'map', 'Reconstruct real processes from event logs to find bottlenecks.'],
    ['Operational Dashboards', 'dashboard', 'Real-time ops boards fed by live behavioural streams.'],
    ['Release Quality Monitoring', 'bug', 'Catch UX regressions and error spikes after every deploy.'],
    ['Performance & Web Vitals', 'gauge', 'Correlate Core Web Vitals with conversion and engagement.'],
    ['Data Team Enablement', 'blocks', 'Give analysts clean, modelled behavioural data in the warehouse.'],
  ],
  'Customer Experience': [
    ['Customer Support Deflection', 'chat', 'See self-service journeys and where users give up and file tickets.'],
    ['Voice of Customer', 'megaphone', 'Tie survey feedback to the exact behaviour behind it.'],
    ['Accessibility Insights', 'users', 'Find interaction patterns that signal accessibility barriers.'],
    ['Customer Journey Orchestration', 'share', 'Trigger messages across channels from real-time behaviour.'],
    ['Personalization', 'sparkles', 'Feed behavioural traits into personalisation engines.'],
    ['Account-Based Analytics', 'building', 'Roll up user behaviour to account level for B2B teams.'],
    ['Customer Success Operations', 'handshake', 'Give customer success managers the usage context they need before every call.'],
    ['Loyalty Program Analytics', 'award', 'Measure engagement and redemption behaviour across tiers.'],
    ['Checkout Optimization', 'cart', 'Remove friction from the final, most valuable steps.'],
    ['Self-Service Portal Analytics', 'devices', 'Improve customer portals across billing, account and support.'],
  ],
};

function build(kind: SolutionKind, source: Record<string, Row[]>): Solution[] {
  return Object.entries(source).flatMap(([group, rows]) =>
    rows.map(([name, icon, summary]) => ({ slug: slugify(name), name, kind, group, icon, summary })),
  );
}

export const solutionsData: Solution[] = [...build('industry', INDUSTRIES), ...build('use-case', USE_CASES)];
export const INDUSTRY_GROUPS = Object.keys(INDUSTRIES);
export const USE_CASE_GROUPS = Object.keys(USE_CASES);
export const getSolution = (slug: string) => solutionsData.find((s) => s.slug === slug);

/** Each challenge with how Vozango answers it (shown as flip cards on the solution page). */
const CHALLENGES: [problem: string, fix: string][] = [
  ['Fragmented data across tools makes it impossible to see the full journey', 'One event stream joins web, app and back-office activity into a single journey per user and account.'],
  ['Manual event tagging lags behind every release and breaks silently', 'Autocapture records every interaction from day one, and schema checks flag broken events before they ship.'],
  ['Teams wait days for analysts to answer basic behavioural questions', 'Self-serve funnels, journeys and plain-language questions give answers in seconds, not tickets.'],
  ['Privacy and compliance requirements block traditional analytics tools', 'PII is masked at the edge, data stays in your chosen region and every access is logged for audit.'],
  ['Anomalies are discovered by customers before they are discovered internally', 'AI baselines every metric and alerts the right owner the moment behaviour drifts.'],
  ['Engagement metrics cannot distinguish genuine activity from idle time', 'Active-time tracking separates real engagement from idle tabs and background sessions.'],
  ['Operational workflows rely on spreadsheets and copy-paste between systems', 'Behaviour-triggered workflows update your tools automatically, with no exports in between.'],
  ['Leadership lacks a single, trusted source for adoption metrics', 'Governed metric definitions power one set of dashboards everyone reads from.'],
];

const OUTCOMES = [
  'Lift conversion', 'Reduce churn', 'Cut manual reporting', 'Faster incident detection', 'Increase feature adoption',
  'Improve active time', 'Reduce support tickets', 'Shorten onboarding',
];

export function getSolutionDetail(s: Solution) {
  const seed = hash(s.slug);
  const rnd = seeded(seed);
  const challenges = pickMany(CHALLENGES, 4, seed).map(([problem, fix]) => ({ problem, fix }));
  const outcomes = pickMany(OUTCOMES, 4, seed + 3).map((label) => ({
    label,
    value: `${label.startsWith('Cut') || label.startsWith('Reduce') || label.startsWith('Shorten') ? '-' : '+'}${Math.round(18 + rnd() * 52)}%`,
  }));
  const features = pickMany(featuresData, 6, seed + 11);
  const related = pickMany(solutionsData.filter((x) => x.slug !== s.slug && x.kind === s.kind), 4, seed + 5);
  const workflow = [
    { title: 'Capture', text: `Auto-track every interaction across your ${s.name.toLowerCase()} stack with privacy masking at the edge.` },
    { title: 'Understand', text: 'Funnels, journeys and active-time analytics reveal exactly where users struggle.' },
    { title: 'Predict', text: 'AI models flag anomalies and score risk before they impact your KPIs.' },
    { title: 'Automate', text: 'Trigger workflows, alerts and syncs the moment behaviour changes.' },
  ];
  const trend = Array.from({ length: 8 }, (_, i) => ({ week: `W${i + 1}`, value: Math.round(50 + i * (6 + rnd() * 4) + rnd() * 10), baseline: Math.round(50 + i * 1.2 + (i % 3) * 2) }));
  return { challenges, outcomes, features, related, workflow, trend };
}
