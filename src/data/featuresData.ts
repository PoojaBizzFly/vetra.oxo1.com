import type { Feature, FeatureCategory } from './types';
import type { IconName } from '../components/ui/Icon';
import { hash, pickMany, seeded, slugify } from '../lib/utils';
import { TRIAL_LABEL, plansWith } from './plans.config';

type Row = [name: string, icon: IconName, stat: string, summary: string];

const RAW: Record<FeatureCategory, Row[]> = {
  Capture: [
    ['Auto-Event Tracking', 'click', 'Zero-code', 'Capture every click, input, route change and API call automatically, with no manual tracking code required.'],
    ['Session Replay', 'replay', '60 fps', 'Pixel-perfect, privacy-masked replays of real user sessions synced with console logs and network calls.'],
    ['Click Heatmaps', 'flame', 'Per-element', 'Visualise clicks, rage-clicks, scroll depth and attention zones layered directly on your live UI.'],
    ['Active vs. Idle Time Tracker', 'timer', '±1s accuracy', 'Separate genuine engagement from idle tabs using focus, typing speed and visibility signals.'],
    ['Offline Event Buffering', 'offline', '0 data loss', 'Queue events in IndexedDB while offline and replay them in order when connectivity returns.'],
    ['Form Analytics', 'clipboard', 'Field-level', 'Measure hesitation, corrections and abandonment for every field in every form.'],
    ['Server-Side Tracking', 'server', '<4ms intake', 'Send trusted events from your backend with duplicate-safe batching and automatic retries.'],
    ['Mobile App Tracking', 'smartphone', 'iOS + Android', 'Native SDKs capture screens, gestures, crashes and lifecycle events with very little battery use.'],
  ],
  Analyze: [
    ['Funnel Analytics', 'filter', 'Unlimited steps', 'Build multi-step conversion funnels with time-to-convert, segment breakdowns and drop-off insights.'],
    ['User Journey Mapping', 'route', 'Sankey flows', 'Explore the real paths users take before and after any event with interactive flow diagrams.'],
    ['Retention Cohorts', 'repeat', 'D1 → D365', 'Track how cohorts return over days, weeks and months, sliced by any property.'],
    ['Custom Report Builder', 'dashboard', 'Drag & drop', 'Compose dashboards from 30+ widget types with shared filters, schedules and exports.'],
    ['Segmentation Engine', 'split', 'Real-time', 'Define behavioural segments with nested AND/OR logic that update as events stream in.'],
    ['Path Analysis', 'map', 'N-step paths', 'Discover the most common sequences that lead to success or to churn.'],
    ['Feature Adoption Analytics', 'target', 'Per-release', 'See who discovers, uses and returns to every feature you ship.'],
    ['KPI Scorecards', 'gauge', 'Live targets', 'Pin your most important metrics with targets, owners and automatic notes on any gap.'],
  ],
  'AI Intelligence': [
    ['AI Anomaly Detection', 'radar', '<60s alerts', 'Seasonality-aware models flag unusual spikes, drops and pattern shifts before users notice.'],
    ['Predictive Churn Scoring', 'trend', '92% precision', 'Score every account daily on churn likelihood with the behaviours driving the risk.'],
    ['Natural Language Queries', 'sparkles', 'Ask in English', 'Type “Which roles were idle most last week?” and get a chart, SQL and summary instantly.'],
    ['Behavioural Fingerprinting', 'fingerprint', 'Bot-proof', 'Detect bots, account sharing and credential abuse from interaction patterns.'],
    ['Auto-Insights Digest', 'bulb', 'Weekly', 'An AI analyst writes a plain-language digest of what changed and why it matters.'],
    ['Root-Cause Explorer', 'search', '1-click', 'Jump from any anomaly to the segments, releases and errors that explain it.'],
    ['Intent Prediction', 'brain', 'Per-session', 'Predict what each user is trying to accomplish and offer help before they ask.'],
    ['Smart Event Labeling', 'bot', 'Auto-named', 'AI turns raw DOM selectors into human-readable event names and categories.'],
  ],
  Automate: [
    ['Real-Time Alerts', 'bell', 'Sub-second', 'Trigger alerts on any metric, threshold or anomaly to Slack, email, PagerDuty or webhooks.'],
    ['Workflow Automation Builder', 'workflow', 'No-code', 'Chain triggers, conditions and actions visually to automate operations on live behaviour.'],
    ['Webhooks & Event Streams', 'webhook', 'At-least-once', 'Stream events with added context to any endpoint with signing, retries and replay.'],
    ['Scheduled Reports', 'calendar', 'Cron-based', 'Deliver PDF, CSV or live-link reports to stakeholders on any schedule.'],
    ['In-App Nudges', 'megaphone', 'Targeted', 'Show contextual tips, checklists and surveys triggered by behaviour.'],
    ['Auto-Remediation Playbooks', 'wrench', 'Runbooks', 'Respond to incidents automatically: roll back flags, open tickets and notify owners.'],
    ['Reverse ETL Sync', 'share', '15-min sync', 'Push computed traits and scores into your CRM, CDP and support tools.'],
    ['Task Mining', 'checklist', 'Process maps', 'Discover repetitive workflows across internal tools that are ready for automation.'],
  ],
  'Govern & Secure': [
    ['RBAC Permissions', 'key', 'Detailed', 'Role-based access with project, dashboard and property-level permissions.'],
    ['PII Masking & Redaction', 'eye', 'At the edge', 'Mask sensitive fields client-side before data ever leaves the browser.'],
    ['Audit Logs', 'scroll', 'Immutable', 'Tamper-evident logs of every query, export and permission change.'],
    ['Data Residency Controls', 'globe', 'EU · US · IN', 'Pin data to the region your compliance requires with zero cross-region replication.'],
    ['Consent Management', 'shieldCheck', 'GDPR-ready', 'Honour consent signals automatically with per-purpose tracking gates.'],
    ['SSO & SCIM Provisioning', 'userCheck', 'SAML + OIDC', 'Single sign-on with automated user provisioning and deprovisioning.'],
    ['Data Retention Policies', 'archive', 'Per-dataset', 'Configure retention windows and automated deletion for every event type.'],
    ['Insider Threat Monitoring', 'shield', 'UEBA', 'Spot unusual access patterns, mass exports and privilege misuse in internal tools.'],
  ],
  Platform: [
    ['Event Schema Registry', 'braces', 'Typed', 'Version, validate and govern event schemas with CI checks and generated types.'],
    ['Real-Time Ingestion Pipeline', 'zap', '4.1ms median', 'A globally distributed edge pipeline that accepts events in milliseconds.'],
    ['Data Warehouse Export', 'database', 'Hourly', 'Continuously export raw and modelled data to Snowflake, BigQuery, Redshift or Postgres.'],
    ['Identity Resolution', 'link', 'Cross-device', 'Stitch anonymous and known identities across devices, apps and sessions.'],
    ['Feature Flags & Experiments', 'flask', 'Stats engine', 'Ship behind flags and measure impact with a built-in Bayesian experimentation engine.'],
    ['Public REST & GraphQL API', 'code', '99.99% SLA', 'Query everything programmatically with rate-limited, versioned APIs.'],
    ['Multi-Tenant Workspaces', 'layers', 'Isolated', 'Manage multiple products, environments and clients from one account.'],
    ['Edge SDK Proxy', 'network', 'Ad-block safe', 'Serve the SDK and collect events from your own domain for the most complete, accurate data.'],
  ],
};

export const FEATURE_CATEGORIES = Object.keys(RAW) as FeatureCategory[];

export const CATEGORY_META: Record<FeatureCategory, { icon: IconName; blurb: string }> = {
  Capture: { icon: 'click', blurb: 'Collect complete, trustworthy behavioural data from every surface.' },
  Analyze: { icon: 'barChart', blurb: 'Turn raw events into funnels, journeys, cohorts and answers.' },
  'AI Intelligence': { icon: 'brain', blurb: 'Let models watch your data and explain what changed.' },
  Automate: { icon: 'workflow', blurb: 'Act on behaviour in real time with alerts and workflows.' },
  'Govern & Secure': { icon: 'shieldCheck', blurb: 'Enterprise-grade privacy, access control and compliance.' },
  Platform: { icon: 'boxes', blurb: 'A developer-first foundation built for scale.' },
};

export const featuresData: Feature[] = FEATURE_CATEGORIES.flatMap((category) =>
  RAW[category].map(([name, icon, stat, summary]) => ({ slug: slugify(name), name, category, icon, stat, summary })),
);

export const getFeature = (slug: string) => featuresData.find((f) => f.slug === slug);

const BENEFIT_BANK: Record<FeatureCategory, string[]> = {
  Capture: ['Complete coverage without tagging sprints', 'Consistent naming across web, mobile and server', 'Privacy-first capture with edge masking', 'Lightweight 9KB gzipped SDK', 'Automatic retries and batching', 'Backfill-friendly event history'],
  Analyze: ['Answers in seconds, not SQL tickets', 'Breakdowns by any user or event property', 'Shareable, permission-aware dashboards', 'Statistical significance built in', 'Comparisons across releases and periods', 'CSV, PDF and API exports'],
  'AI Intelligence': ['Models trained on your own seasonality', 'Explanations in plain language', 'Confidence scores on every prediction', 'Human-in-the-loop feedback', 'No data leaves your region', 'Continuous retraining nightly'],
  Automate: ['Act within seconds of a signal', 'Visual builder plus code escape hatch', 'Retries, dead-letter queues and replay', 'Rate limiting and alert deduplication', 'Two-way sync with your tools', 'Full run history and audit trail'],
  'Govern & Secure': ['SOC 2 Type II and ISO 27001 aligned', 'Least-privilege by default', 'Detailed policy-as-code', 'Customer-managed encryption keys', 'Evidence exports for auditors', 'Automated DSAR handling'],
  Platform: ['Typed SDKs for 30+ languages', 'Horizontal auto-scaling to billions of events', 'Versioned, backwards-compatible APIs', 'Sandbox and staging environments', 'Open schemas with no lock-in', 'Infrastructure as code support'],
};

const STEP_BANK = [
  ['Install the SDK', 'Add one package or script tag. The tracker loads in the background and never blocks rendering.'],
  ['Configure in the console', 'Choose the projects, roles and properties to include, with sensible defaults pre-applied.'],
  ['Validate with live debugger', 'Watch events arrive in real time and confirm payloads match your schema.'],
  ['Share and automate', 'Pin results to dashboards, schedule digests, or trigger workflows from them.'],
];

export function getFeatureDetail(f: Feature) {
  const seed = hash(f.slug);
  const rnd = seeded(seed);
  const metrics = [
    { label: 'Faster time-to-insight', value: `${Math.round(40 + rnd() * 50)}%` },
    { label: 'Setup time', value: `${Math.round(3 + rnd() * 25)} min` },
    { label: 'Events processed daily', value: `${(1 + rnd() * 9).toFixed(1)}B` },
    { label: 'Customer satisfaction', value: `${(4.6 + rnd() * 0.4).toFixed(1)}/5` },
  ];
  const benefits = pickMany(BENEFIT_BANK[f.category], 4, seed);
  const related = pickMany(featuresData.filter((x) => x.slug !== f.slug), 3, seed + 7);
  const chart = Array.from({ length: 12 }, (_, i) => ({
    label: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
    before: Math.round(30 + rnd() * 20 + i * 1.2),
    after: Math.round(40 + rnd() * 15 + i * 4.5),
  }));
  const eventName = f.name.toUpperCase().replace(/[^A-Z]+/g, '_').replace(/^_|_$/g, '');
  const code = `import { Vozango } from '@vozango/analytics-sdk';

const tracker = Vozango.init({
  apiKey: process.env.VOZANGO_KEY,
  features: { ${camel(f.name)}: true },
});

// ${f.name} is now active for every session
tracker.track({
  action: '${eventName}_VIEWED',
  properties: { plan: 'enterprise', role: 'admin' },
});`;
  const faqs = [
    { q: `Does ${f.name} affect page performance?`, a: 'No. Collection runs in an idle callback, payloads are batched and compressed, and the SDK adds under 1ms to main-thread time on a median device.' },
    { q: `Which plans include ${f.name}?`, a: f.category === 'Govern & Secure' ? `Controls vary by plan: custom roles are on ${plansWith('customRoles')}, and SSO is available by custom agreement. The pricing page lists each plan's limits.` : `It is included on every plan, including the ${TRIAL_LABEL}, with higher limits on larger plans.` },
    { q: 'Can I control what data is collected?', a: 'Yes. Use allow/deny lists, PII masking rules and consent gates, all configurable in code or in the console.' },
  ];
  return { metrics, benefits, related, chart, code, faqs, steps: STEP_BANK };
}

function camel(s: string) {
  return s.replace(/[^a-zA-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
    .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join('');
}
