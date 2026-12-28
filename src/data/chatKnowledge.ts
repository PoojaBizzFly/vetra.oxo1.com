/**
 * Answers for the floating "Ask Vozango" chat assistant (components/chat/ChatPanel.tsx).
 * The assistant runs in the browser with no AI service: it matches the visitor's question against
 * `keys` below (after small talk from public/docs/ama-small-talk.md), and when nothing fits it suggests matching site pages and offers a human follow-up.
 * Plan facts come from data/plans.config.ts (the app's own catalogue), so they never drift.
 */
import { PLANS, PAID_PLANS, TOP_PLAN, TRIAL_DAYS, PLAN_CURRENCY, PLAN_SUMMARY, FEATURED_PLAN, fmtEvents } from './plans.config';

const PAID_NAMES = PAID_PLANS.map((p) => p.name).join(', ');
const SUPPORT_PLANS = PLANS.filter((p) => p.flags.prioritySupport).map((p) => p.name).join(' and ');
export type ChatAction = 'signup' | 'demo' | 'contact';
export interface ChatLink { label: string; to: string }
export interface ChatEntry {
  id: string;
  /** Short label used for suggestion chips. */
  chip?: string;
  /** Words or phrases that point to this answer. Phrases with spaces score higher. */
  keys: string[];
  answer: string;
  links?: ChatLink[];
  action?: ChatAction;
}

export const CHAT_KB: ChatEntry[] = [
  {
    id: 'what', chip: 'What Is Vozango?',
    keys: ['what is vozango', 'what does vozango do', 'about vozango', 'vozango', 'overview', 'explain', 'product'],
    answer: 'Vozango captures user activity automatically, explains behaviour with AI, and triggers workflows in real time, with privacy built in from the first byte. One SDK covers web, mobile and server.',
    links: [{ label: 'How It Works', to: '/analytics/how-it-works' }, { label: 'Live Demo', to: '/analytics' }],
  },
  {
    id: 'pricing', chip: 'Pricing',
    keys: ['pricing', 'price', 'cost', 'plan', 'plans', 'how much', 'expensive', 'cheap', 'subscription', 'starter plan', 'professional plan', 'business plan', 'paid'],
    answer: `Vozango has ${PLANS.length} plans: ${PLAN_SUMMARY}. Paid plans are billed monthly in ${PLAN_CURRENCY}; ${FEATURED_PLAN.name} is the recommended starting point. The pricing page compares every limit and can show converted estimates in your currency.`,
    links: [{ label: 'See Pricing', to: '/pricing' }, { label: 'Fair Price Guarantee', to: '/pricing/fair-price-guarantee' }],
  },
  {
    id: 'free', chip: 'Is There A Free Trial?',
    keys: ['free', 'free plan', 'free tier', 'starter', 'trial', 'free trial', 'credit card', 'startup budget', 'budget'],
    answer: `Yes. Every new workspace can start with a ${TRIAL_DAYS}-day free trial. After that, choose ${PAID_NAMES} to keep going.`,
    action: 'signup',
  },
  {
    id: 'discounts',
    keys: ['discount', 'discounts', 'offer', 'offers', 'deal', 'deals', 'coupon', 'annual', 'yearly', 'nonprofit', 'non-profit', 'education', 'student', 'startup programme', 'startup program'],
    answer: 'There are startup, education and non-profit programmes, and the Fair Price Guarantee gives qualifying smaller companies a lifetime discount on annual plans, set by their country’s GDP per capita. This month’s offers are on the Deals page, or talk to our team about your case.',
    links: [{ label: 'Current Deals', to: '/pricing/deals_and_offers' }, { label: 'Fair Price Guarantee', to: '/pricing/fair-price-guarantee' }],
  },
  {
    id: 'events',
    keys: ['event', 'events', 'what counts', 'counts as an event', 'volume', 'exceed', 'overage', 'limit', 'quota', 'cap'],
    answer: `An event is any track() call, auto-captured interaction or server-side event. Each plan includes a monthly event allowance, from ${fmtEvents(PAID_PLANS[0].limits.maxEventsPerMonth)} on ${PAID_PLANS[0].name} to ${fmtEvents(TOP_PLAN.limits.maxEventsPerMonth)} on ${TOP_PLAN.name}. If you need more, move up a plan or talk to our team.`,
    links: [{ label: 'See Pricing', to: '/pricing' }],
  },
  {
    id: 'switch',
    keys: ['switch plan', 'change plan', 'upgrade', 'downgrade', 'cancel', 'cancellation', 'refund'],
    answer: 'You can switch plans at any time. Upgrades apply immediately and you pay only for the rest of the billing period. Downgrades take effect at the next billing cycle.',
    links: [{ label: 'See Pricing', to: '/pricing' }],
  },
  {
    id: 'install', chip: 'How Do I Install It?',
    keys: ['install', 'installation', 'setup', 'set up', 'get started', 'getting started', 'integrate', 'snippet', 'tracking code', 'code', 'developer', 'developers', 'every button', 'auto capture', 'autocapture', 'auto-capture'],
    answer: 'Add one SDK package and paste your project key. Auto-capture then records clicks, page views, form submissions and errors without tagging. Developers only add custom events for business actions, usually a few lines each. Most teams see their first events within five minutes.',
    links: [{ label: 'Quickstart Docs', to: '/docs' }, { label: 'How It Works', to: '/analytics/how-it-works' }],
  },
  {
    id: 'sdks', chip: 'Which SDKs Do You Support?',
    keys: ['sdk', 'sdks', 'react', 'flutter', 'android', 'ios', 'swift', 'kotlin', 'javascript', 'node', 'python', 'mobile', 'web', 'server', 'framework', 'language', 'next', 'vue', 'angular', 'react native'],
    answer: 'Vozango has SDKs for web (JavaScript, React, Next.js, Vue, Angular), mobile (iOS, Android, Flutter, React Native) and server (Node, Python and more). Send them all to one project: users are matched across devices by the user ID you pass at login.',
    links: [{ label: 'All Integrations', to: '/sdks' }, { label: 'Docs', to: '/docs' }],
  },
  {
    id: 'integrations',
    keys: ['integration', 'integrations', 'connect', 'slack', 'snowflake', 'bigquery', 'redshift', 'postgres', 'salesforce', 'hubspot', 'webhook', 'webhooks', 'warehouse', 'export', 'crm', 'pagerduty', 'zapier', 'api'],
    answer: 'Vozango sends data to warehouses (Snowflake, BigQuery, Redshift, Postgres), chat tools such as Slack, CRMs and any webhook. Alerts can go to Slack, email, PagerDuty or webhooks, and there is a full REST API.',
    links: [{ label: 'All Integrations', to: '/sdks' }, { label: 'API Reference', to: '/docs' }],
  },
  {
    id: 'residency', chip: 'Can Data Stay In India?',
    keys: ['india', 'data residency', 'residency', 'region', 'local', 'mumbai', 'eu', 'europe', 'us region', 'dpdp', 'stay in', 'data location', 'where is data', 'stored', 'self-hosted', 'self hosted', 'on premise', 'on-prem', 'vpc'],
    answer: 'Yes. Choose the US, EU or India region when you create a workspace. In the India region every event, replay and report is stored and processed in Mumbai, built for the DPDP Act 2023. Private-cloud (VPC) and single-tenant deployments are available by custom agreement; talk to our team.',
    links: [{ label: 'Security', to: '/about/security' }, { label: 'Architecture', to: '/analytics/architecture' }],
  },
  {
    id: 'security', chip: 'Is My Data Secure?',
    keys: ['security', 'secure', 'privacy', 'gdpr', 'hipaa', 'soc', 'soc 2', 'iso', 'compliance', 'pii', 'mask', 'masking', 'encryption', 'sso', 'scim', 'rbac', 'gdpr compliant', 'safe'],
    answer: 'Sensitive fields are masked on the device, so raw values never reach Vozango. Vozango is SOC 2 Type II, supports GDPR, DPDP and HIPAA (a Business Associate Agreement is available by custom agreement), encrypts data in transit and at rest, and offers SSO, SCIM, role-based access and customer-managed keys.',
    links: [{ label: 'Security', to: '/about/security' }],
  },
  {
    id: 'ai',
    keys: ['ai', 'anomaly', 'anomalies', 'natural language', 'ask questions', 'hindi', 'language support', 'machine learning', 'ml', 'insights', 'assistant'],
    answer: 'AI anomaly detection flags unusual spikes and drops before users notice, and natural-language queries turn a plain-English question into a chart, SQL and a summary. Plans with the AI assistant include an AI token allowance; the pricing page shows each plan’s limits. Hindi query support is in private preview.',
    links: [{ label: 'All Features', to: '/features' }],
  },
  {
    id: 'features',
    keys: ['feature', 'features', 'funnel', 'funnels', 'session replay', 'replay', 'heatmap', 'heatmaps', 'cohort', 'cohorts', 'retention', 'dashboard', 'dashboards', 'workflow', 'workflows', 'automation', 'alerts', 'idle', 'active time'],
    answer: 'Vozango covers auto-event tracking, funnels, journeys and cohorts, session replay, active vs. idle time, AI anomaly detection, natural-language queries, a visual workflow builder, real-time alerts, PII masking, data residency and warehouse export.',
    links: [{ label: 'All Features', to: '/features' }, { label: 'Live Demo', to: '/analytics' }],
  },
  {
    id: 'demo', chip: 'Book A Demo',
    keys: ['demo', 'book a demo', 'call', 'meeting', 'talk', 'sales', 'speak', 'walkthrough', 'presentation', 'schedule'],
    answer: 'Happy to show you around. Book a short call and a solutions engineer will walk you through Vozango with your own use case. You can also try the interactive demo straight away.',
    links: [{ label: 'Interactive Demo', to: '/analytics' }],
    action: 'demo',
  },
  {
    id: 'support',
    keys: ['support', 'help', 'contact', 'email', 'phone', 'reach', 'customer service', 'issue', 'problem', 'bug', 'human', 'agent', 'person'],
    answer: `You can reach support at support@vetra.oxo1.com and sales at sales@vetra.oxo1.com, or send a message from the contact page. ${SUPPORT_PLANS} include priority support.`,
    action: 'contact',
  },
  {
    id: 'careers',
    keys: ['job', 'jobs', 'career', 'careers', 'hiring', 'hire', 'fresher', 'freshers', 'intern', 'internship', 'remote', 'work at', 'vacancy', 'apply'],
    answer: 'Vozango runs a yearly graduate engineering programme with six months of structured mentoring. Most roles are hybrid from Pune, and some senior roles are fully remote within India. Open roles are on the careers page.',
    links: [{ label: 'Careers', to: '/about/careers' }],
  },
  {
    id: 'customers',
    keys: ['customer', 'customers', 'case study', 'case studies', 'who uses', 'clients', 'examples', 'success stories', 'bank', 'banking', 'healthcare', 'ecommerce', 'fintech', 'edtech', 'saas'],
    answer: 'Teams in banking, fintech, healthcare, ed-tech, e-commerce and SaaS use Vozango. The case studies show the results they measured.',
    links: [{ label: 'Case Studies', to: '/case-studies' }, { label: 'Solutions', to: '/solutions' }],
  },
  {
    id: 'status',
    keys: ['status', 'uptime', 'down', 'outage', 'sla', 'incident'],
    answer: 'Live service health is on the status page. Uptime SLAs are available by custom agreement.',
    links: [{ label: 'Status', to: '/resources/status' }],
  },
];

/** Used only when public/docs/ama-small-talk.md cannot be loaded. Same format as that file, which holds the full set. */
export const CHAT_SMALLTALK_FALLBACK = `
Ignored words: there, so, much, very, please

## Greetings
Triggers: hi, hello, hey, good morning, good afternoon, good evening, namaste, नमस्ते, नमस्कार, हाय
Reply: Hello! Ask me anything about Vozango: pricing, setup, SDKs, security or data residency.

## Help
Triggers: help, help me, can you help me, what can you do
Reply: I can answer questions about pricing, setup, SDKs, features and security. For anything else, our team can help.
Links: [Contact](/contact-us)

## Thanks
Triggers: thanks, thank you, thx, ty, great, ok, okay, धन्यवाद
Reply: You’re welcome! Anything else you’d like to know?

## Farewells
Triggers: bye, goodbye, see you
Reply: Thanks for stopping by. You can reopen this chat any time from the corner of the page.
`;

export const CHAT_GREETING = 'Hi, I’m the Vozango assistant. Ask me about pricing, setup, SDKs, security or anything else, or pick a topic below.';
export const CHAT_CHIPS = CHAT_KB.filter((e) => e.chip).map((e) => ({ id: e.id, label: e.chip! }));
