import type { Doc, DocSection, HttpMethod } from './types';
import { hash, pickMany, seeded, slugify } from '../lib/utils';

export const DOC_SECTIONS: DocSection[] = [
  'Getting Started', 'SDK Guides', 'API Reference', 'Core Concepts', 'Guides & Tutorials', 'Error Codes', 'Changelog', 'Engineering Blog',
];

const plain = (section: DocSection, rows: [string, string][]): Doc[] =>
  rows.map(([title, summary]) => ({ slug: slugify(title), title, section, summary }));

const GETTING_STARTED = plain('Getting Started', [
  ['Introduction to Vozango', 'What Vozango is, how the platform fits together, and where to begin.'],
  ['Quickstart in 5 Minutes', 'Install the SDK, send your first event and see it on a dashboard.'],
  ['Installation Overview', 'Choose between npm, script tag, server SDKs and mobile packages.'],
  ['Authentication & API Keys', 'Create, scope, rotate and revoke publishable and secret keys.'],
  ['Projects & Environments', 'Separate production, staging and development data cleanly.'],
  ['Sending Your First Event', 'Anatomy of a track() call and how events are validated.'],
  ['Identifying Users', 'Link anonymous visitors to known users and accounts.'],
  ['Using the Live Debugger', 'Inspect events in real time as they reach the collection edge.'],
  ['Migrating from Other Tools', 'Map events from older analytics tools and backfill past data.'],
  ['Getting Started FAQ', 'Answers to the most common onboarding questions.'],
]);

const SDK_GUIDES = plain('SDK Guides', [
  ['JavaScript SDK Reference', 'Every option, method and event of @vozango/analytics-sdk.'],
  ['React SDK Setup', 'VozangoProvider, useTrack and automatic route tracking in React.'],
  ['Next.js SDK Setup', 'App Router, server actions and middleware tracking.'],
  ['Vue SDK Setup', 'Install the Vue plugin and use the v-track directive.'],
  ['Angular SDK Setup', 'Provide the Vozango service and add tracking to the router.'],
  ['Node.js SDK Setup', 'Batching, flushing and graceful shutdown on the server.'],
  ['NestJS SDK Setup', 'Module registration, interceptors and @Track decorators.'],
  ['Python SDK Setup', 'Use Vozango from Django, FastAPI, Flask and Celery workers.'],
  ['Java Spring Boot SDK Setup', 'Starter auto-configuration and @TrackEvent annotations.'],
  ['Go SDK Setup', 'Context-aware tracking with zero allocations on the hot path.'],
  ['Flutter SDK Setup', 'Navigator observers and offline-first mobile tracking.'],
  ['React Native SDK Setup', 'Native modules, screen tracking and push attribution.'],
  ['iOS SDK Setup', 'Swift Package Manager install and SwiftUI modifiers.'],
  ['Android SDK Setup', 'Gradle install, lifecycle observers and Compose support.'],
  ['Configuring Auto-Tracking', 'Fine-tune which clicks, inputs and routes are captured.'],
  ['Configuring Offline Buffering', 'IndexedDB queues, size limits and replay ordering.'],
  ['Configuring PII Masking', 'Mask inputs, text and attributes before data leaves the client.'],
  ['Server-Side Batching Best Practices', 'Throughput, back-pressure and idempotency keys.'],
]);

type ApiRow = [title: string, method: HttpMethod, endpoint: string, summary: string];
const API_ROWS: ApiRow[] = [
  ['Ingest Event Batch', 'POST', '/api/v1/events/batch', 'Send up to 500 events in one request. Returns 202 Accepted.'],
  ['Track Single Event', 'POST', '/api/v1/events', 'Send a single event and have it processed synchronously.'],
  ['List Events', 'GET', '/api/v1/events', 'Query raw events with filters, cursors and time ranges.'],
  ['Get Event', 'GET', '/api/v1/events/{id}', 'Fetch a single event by its ID.'],
  ['Analytics Overview', 'GET', '/api/v1/analytics/overview', 'Top-level KPIs: active users, sessions, events and active time.'],
  ['Active vs Idle Time', 'GET', '/api/v1/analytics/active-time', 'Active and idle minutes broken down by user, role or team.'],
  ['Query Funnel', 'POST', '/api/v1/analytics/funnels', 'Compute conversion for an ordered list of steps.'],
  ['Query Retention', 'POST', '/api/v1/analytics/retention', 'Cohort retention matrix for any start and return event.'],
  ['Query User Paths', 'POST', '/api/v1/analytics/paths', 'Most frequent paths before or after an event.'],
  ['Natural Language Query', 'POST', '/api/v1/ai/query', 'Ask a question in plain English and receive chart data and SQL.'],
  ['List Anomalies', 'GET', '/api/v1/ai/anomalies', 'Detected anomalies with severity, metric and explanation.'],
  ['Get Churn Scores', 'GET', '/api/v1/ai/churn-scores', 'Daily churn probability per account with driving factors.'],
  ['Identify User', 'POST', '/api/v1/users/identify', 'Create or update a user profile and traits.'],
  ['Get User', 'GET', '/api/v1/users/{id}', 'Fetch a user profile with traits and last activity.'],
  ['Delete User Data', 'DELETE', '/api/v1/users/{id}', 'Permanently erase a user and all associated events (GDPR).'],
  ['List Sessions', 'GET', '/api/v1/sessions', 'Sessions with duration, active time and replay availability.'],
  ['Get Session Replay', 'GET', '/api/v1/sessions/{id}/replay', 'Signed URL and metadata for a session replay.'],
  ['Create Segment', 'POST', '/api/v1/segments', 'Define a behavioural segment with nested conditions.'],
  ['Create Alert Rule', 'POST', '/api/v1/alerts', 'Create a threshold or anomaly alert with destinations.'],
  ['Update Alert Rule', 'PATCH', '/api/v1/alerts/{id}', 'Modify conditions, destinations or cooldowns.'],
  ['Create Workflow', 'POST', '/api/v1/workflows', 'Register an automation workflow with trigger and actions.'],
  ['Trigger Workflow Run', 'POST', '/api/v1/workflows/{id}/runs', 'Manually start a workflow run with an input payload.'],
  ['List Webhooks', 'GET', '/api/v1/webhooks', 'All webhook subscriptions and their delivery health.'],
  ['Create Report Export', 'POST', '/api/v1/reports/{id}/exports', 'Export a report as CSV, PDF or Parquet.'],
  ['Manage Roles', 'PUT', '/api/v1/rbac/roles/{id}', 'Create or replace a role and its permissions.'],
  ['List Audit Logs', 'GET', '/api/v1/audit-logs', 'Immutable audit trail of workspace activity.'],
];
const API_REFERENCE: Doc[] = API_ROWS.map(([title, method, endpoint, summary]) => ({
  slug: slugify(title), title, section: 'API Reference', summary, method, endpoint,
}));

const CONCEPTS = plain('Core Concepts', [
  ['Events & Properties', 'The basic unit of Vozango data and how properties are typed.'],
  ['Sessions', 'How sessions are defined, split and merged across tabs and devices.'],
  ['Users & Identity Resolution', 'Anonymous IDs, user IDs, aliases and account groups.'],
  ['Active vs Idle Time Model', 'The signals Vozango uses to classify engagement second by second.'],
  ['Funnels Explained', 'Ordering, conversion windows, exclusions and holding properties constant.'],
  ['Cohorts & Retention', 'Unbounded vs bracketed retention and how cohorts are computed.'],
  ['Segments', 'Static and dynamic segments and how they refresh.'],
  ['Anomaly Detection Models', 'Seasonal decomposition, baselines and confidence intervals.'],
  ['Workflows & Automations', 'Triggers, conditions, actions and run guarantees.'],
  ['Data Model & Schema Registry', 'Schemas, versions, validation modes and generated types.'],
  ['Rate Limits & Quotas', 'Per-key limits, burst allowances and quota headers.'],
  ['Data Retention & Deletion', 'Retention windows, legal holds and deletion propagation.'],
]);

const GUIDES = plain('Guides & Tutorials', [
  ['Build an Onboarding Funnel', 'Track and analyse a 5-step SaaS onboarding funnel.'],
  ['Track Active Time in an HR Portal', 'Measure real engagement inside internal HR tools.'],
  ['Set Up Slack Anomaly Alerts', 'Route AI-detected anomalies to the right Slack channel.'],
  ['Export Events to Snowflake', 'Configure hourly exports and model them with dbt.'],
  ['Create a Churn Risk Dashboard', 'Combine churn scores, usage trends and account health.'],
  ['Automate Jira Tickets from Errors', 'Open issues automatically when error rates spike.'],
  ['Self-Host the Edge Relay', 'Run the Vozango relay on Kubernetes for first-party collection.'],
  ['Implement GDPR Consent Gates', 'Respect consent categories with zero data leakage.'],
  ['Track a React SPA End-to-End', 'From install to user journeys in a Vite + React application.'],
  ['Measure Feature Adoption After Launch', 'Define adoption, set targets and share the scorecard.'],
  ['Detect Bots with Behavioural Signals', 'Use fingerprinting to keep automated traffic out of analytics.'],
  ['Build a Custom Report with the API', 'Pull analytics via REST and render your own charts.'],
]);

type ErrRow = [code: string, title: string, summary: string];
const ERROR_ROWS: ErrRow[] = [
  ['400', 'Bad Request', 'The payload is malformed or fails schema validation.'],
  ['401', 'Unauthorized', 'The API key is missing, invalid or revoked.'],
  ['403', 'Forbidden', 'The key is valid but lacks permission for this resource.'],
  ['404', 'Not Found', 'The requested resource does not exist in this project.'],
  ['409', 'Conflict', 'An idempotency key was reused with a different payload.'],
  ['413', 'Payload Too Large', 'The batch exceeds 500 events or 5 MB.'],
  ['422', 'Unprocessable Entity', 'The request is well-formed but semantically invalid.'],
  ['429', 'Too Many Requests', 'The rate limit for this key has been exceeded.'],
  ['500', 'Internal Server Error', 'An unexpected error occurred; the request is safe to retry.'],
  ['503', 'Service Unavailable', 'The region is temporarily degraded; retry with backoff.'],
];
const ERRORS: Doc[] = ERROR_ROWS.map(([code, title, summary]) => ({
  slug: `error-${code}-${slugify(title)}`, title: `${code} ${title}`, section: 'Error Codes', summary,
}));

type LogRow = [version: string, date: string, summary: string];
const LOG_ROWS: LogRow[] = [
  ['v3.4.0', '2026-11-18', 'Natural-language queries now generally available, Edge SDK Proxy and 12 new integrations.'],
  ['v3.3.0', '2026-09-30', 'Workflow builder v2 with branching, retries and run replays.'],
  ['v3.2.0', '2026-08-12', 'Predictive churn scoring and account-level health dashboards.'],
  ['v3.1.0', '2026-06-24', 'India data residency region and customer-managed keys.'],
  ['v3.0.0', '2026-04-08', 'New event collection pipeline with 4.1ms median (p50) latency and a schema registry.'],
  ['v2.9.0', '2026-02-17', 'Active vs. Idle tracking v2 with page visibility and input rhythm signals.'],
  ['v2.8.0', '2025-12-03', 'Session replay network panel and console log sync.'],
  ['v2.7.0', '2025-10-14', 'Flutter and React Native SDK 2.0 with offline buffering.'],
];
const CHANGELOG: Doc[] = LOG_ROWS.map(([version, date, summary]) => ({
  slug: `release-${version.replace(/\./g, '-')}`, title: `Release ${version}`, section: 'Changelog', summary, date,
}));

type BlogRow = [title: string, date: string, readTime: number, summary: string];
const BLOG_ROWS: BlogRow[] = [
  ['How We Ingest 4 Billion Events a Day at 4ms', '2026-11-02', 12, 'Inside the edge pipeline: Rust collectors, Kafka and tiered storage.'],
  ['Measuring Active Time Without Spying on People', '2026-10-15', 9, 'The privacy principles and signals behind our engagement model.'],
  ['Seasonality-Aware Anomaly Detection in Practice', '2026-09-21', 14, 'Why static thresholds fail and what we use instead.'],
  ['Designing a 9KB Analytics SDK', '2026-08-28', 8, 'Tree-shaking, idle callbacks and the cost of every byte.'],
  ['Offline-First Event Delivery on Mobile', '2026-07-30', 10, 'Ordering guarantees, deduplication and battery budgets.'],
  ['Building Natural Language Analytics We Trust', '2026-06-18', 11, 'Basing LLM answers on verified SQL and semantic layers.'],
  ['Schema Registries Save Analytics Teams', '2026-05-09', 7, 'Typed events, CI checks and the end of broken dashboards.'],
  ['Session Replay at Scale with Privacy by Default', '2026-04-11', 13, 'DOM diffing, masking at the edge and storage costs.'],
  ['From Clicks to Workflows: Behavioural Automation', '2026-03-02', 9, 'Patterns for turning live behaviour into day-to-day action.'],
  ['Our Path to SOC 2 Type II and ISO 27001', '2026-01-20', 8, 'What we automated, what we learned, and what auditors asked.'],
];
const BLOG: Doc[] = BLOG_ROWS.map(([title, date, readTime, summary]) => ({
  slug: slugify(title), title, section: 'Engineering Blog', summary, date, readTime,
}));

/** Short, scannable h1s for docs whose full titles run long (slugs still come from the full title). */
const HEADINGS: Record<string, string> = {
  'our-path-to-soc-2-type-ii-and-iso-27001': 'Earning SOC 2 and ISO 27001',
  'how-we-ingest-4-billion-events-a-day-at-4ms': 'Collecting 4B events a day',
  'session-replay-at-scale-with-privacy-by-default': 'Private session replay at scale',
  'track-active-time-in-an-hr-portal': 'Track HR portal active time',
  'measuring-active-time-without-spying-on-people': 'Active time without spying',
  'build-a-custom-report-with-the-api': 'Build custom API reports',
};
export const docsData: Doc[] = [...GETTING_STARTED, ...SDK_GUIDES, ...API_REFERENCE, ...CONCEPTS, ...GUIDES, ...ERRORS, ...CHANGELOG, ...BLOG]
  .map((d) => (HEADINGS[d.slug] ? { ...d, heading: HEADINGS[d.slug] } : d));
export const getDoc = (slug: string) => docsData.find((d) => d.slug === slug);
export const docsBySection = (section: DocSection) => docsData.filter((d) => d.section === section);

/* ------------------------------------------------------------------ */
/* Detail content builders                                              */
/* ------------------------------------------------------------------ */

export interface ApiParam { name: string; type: string; required: boolean; description: string }

export function getApiDetail(d: Doc) {
  const method = d.method ?? 'GET';
  const endpoint = d.endpoint ?? '/api/v1';
  const resource = endpoint.split('/')[3] ?? 'events';
  const hasId = endpoint.includes('{id}');
  const params: ApiParam[] = [];
  if (hasId) params.push({ name: 'id', type: 'string', required: true, description: `Unique identifier of the ${resource.replace(/s$/, '')}.` });
  if (method === 'GET') {
    params.push(
      { name: 'from', type: 'ISO-8601', required: false, description: 'Start of the time range (inclusive). Defaults to 7 days ago.' },
      { name: 'to', type: 'ISO-8601', required: false, description: 'End of the time range (exclusive). Defaults to now.' },
      { name: 'limit', type: 'integer', required: false, description: 'Page size, from 1 to 1000. Defaults to 100.' },
      { name: 'cursor', type: 'string', required: false, description: 'Opaque cursor from the previous page.' },
    );
    if (resource === 'analytics') params.push({ name: 'role', type: 'string', required: false, description: 'Filter by user role, e.g. admin, manager, employee.' });
  } else if (method !== 'DELETE') {
    params.push({ name: 'Idempotency-Key', type: 'header', required: false, description: 'Ensures the request is processed at most once.' });
    if (endpoint.endsWith('/batch')) {
      params.push({ name: 'events', type: 'Event[]', required: true, description: 'Array of up to 500 events.' }, { name: 'sentAt', type: 'ISO-8601', required: false, description: 'Client send time for clock-skew correction.' });
    } else if (resource === 'events') {
      params.push({ name: 'action', type: 'string', required: true, description: 'Event name, e.g. SAVE_EMPLOYEE.' }, { name: 'userId', type: 'string', required: false, description: 'Known user identifier.' }, { name: 'properties', type: 'object', required: false, description: 'Any custom JSON properties.' });
    } else if (resource === 'ai') {
      params.push({ name: 'question', type: 'string', required: true, description: 'Plain-English question about your data.' }, { name: 'timezone', type: 'string', required: false, description: 'IANA timezone used to group results by date.' });
    } else {
      params.push({ name: 'name', type: 'string', required: true, description: 'Human-readable name.' }, { name: 'definition', type: 'object', required: true, description: 'Resource definition (see schema).' });
    }
  }

  const body = endpoint.endsWith('/batch')
    ? `{
  "events": [
    { "action": "SAVE_EMPLOYEE", "userId": "u_8f2a", "properties": { "dept": "finance" }, "timestamp": "2026-12-07T10:24:11Z" },
    { "action": "PAGE_VIEW", "anonymousId": "a_19c3", "properties": { "path": "/employees" } }
  ],
  "sentAt": "2026-12-07T10:24:12Z"
}`
    : resource === 'ai' && method === 'POST'
      ? `{ "question": "Which roles had the most idle time last week?", "timezone": "Asia/Kolkata" }`
      : `{ "name": "${d.title}", "definition": { "window": "7d" } }`;

  const curl = method === 'GET' || method === 'DELETE'
    ? `curl -X ${method} "https://api.vetra.oxo1.com${endpoint.replace('{id}', 'u_8f2a')}${method === 'GET' ? '?from=2026-12-01&limit=100' : ''}" \\
  -H "Authorization: Bearer $VOZANGO_SECRET_KEY"`
    : `curl -X ${method} "https://api.vetra.oxo1.com${endpoint.replace('{id}', 'wf_31b9')}" \\
  -H "Authorization: Bearer $VOZANGO_SECRET_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${body.replace(/\n\s*/g, ' ')}'`;

  const js = `import { VozangoAPI } from '@vozango/node';

const api = new VozangoAPI({ secretKey: process.env.VOZANGO_SECRET_KEY });
const res = await api.request('${method}', '${endpoint}'${method === 'GET' || method === 'DELETE' ? ", { params: { limit: 100 } }" : `, ${body.split('\n').join('\n  ')}`});
console.log(res.status, res.data);`;

  const response = endpoint.endsWith('/batch')
    ? { status: '202 Accepted', body: `{\n  "accepted": 2,\n  "rejected": 0,\n  "requestId": "req_7Hk29xQ",\n  "latencyMs": 4.1\n}` }
    : endpoint.includes('overview')
      ? { status: '200 OK', body: `{\n  "range": { "from": "2026-11-30", "to": "2026-12-07" },\n  "activeUsers": 48211,\n  "sessions": 192774,\n  "events": 18420391,\n  "avgActiveMinutes": 37.4,\n  "idleRatio": 0.22,\n  "change": { "activeUsers": 0.084 }\n}` }
      : endpoint.includes('active-time')
        ? { status: '200 OK', body: `{\n  "data": [\n    { "role": "admin", "activeMinutes": 412, "idleMinutes": 96 },\n    { "role": "manager", "activeMinutes": 358, "idleMinutes": 121 },\n    { "role": "employee", "activeMinutes": 301, "idleMinutes": 143 }\n  ]\n}` }
        : method === 'DELETE'
          ? { status: '204 No Content', body: '// empty body' }
          : method === 'POST' || method === 'PUT'
            ? { status: '201 Created', body: `{\n  "id": "${resource.slice(0, 3)}_31b9c",\n  "object": "${resource.replace(/s$/, '')}",\n  "createdAt": "2026-12-07T10:24:12Z",\n  "status": "active"\n}` }
            : { status: '200 OK', body: `{\n  "data": [ { "id": "${resource.slice(0, 3)}_31b9c", "createdAt": "2026-12-07T10:24:12Z" } ],\n  "nextCursor": "c_2Kq9",\n  "hasMore": true\n}` };

  return { params, curl, js, response, rateLimit: method === 'GET' ? '1,000 req/min' : endpoint.endsWith('/batch') ? '5,000 req/min' : '300 req/min' };
}

export function getErrorDetail(d: Doc) {
  const code = d.title.split(' ')[0];
  const retryable = ['429', '500', '503'].includes(code);
  const causes: Record<string, string[]> = {
    '400': ['Invalid JSON body', 'Missing required "action" field', 'Property type does not match the registered schema'],
    '401': ['Authorization header missing', 'Key revoked or rotated', 'Using a publishable key on a secret-only endpoint'],
    '403': ['Key scoped to a different project', 'Role lacks the required permission', 'IP not in the allow list'],
    '404': ['Wrong resource ID', 'Resource deleted', 'Wrong region base URL'],
    '409': ['Idempotency key reused with a different body', 'Concurrent update on the same resource'],
    '413': ['More than 500 events in a batch', 'Body larger than 5 MB after decompression'],
    '422': ['Timestamp more than 30 days in the past', 'Funnel with fewer than two steps', 'Unknown property operator'],
    '429': ['Short burst exceeded the per-key limit', 'Monthly event quota exhausted'],
    '500': ['Temporary internal failure'],
    '503': ['Regional maintenance', 'Upstream dependency degraded'],
  };
  return {
    code,
    retryable,
    causes: causes[code] ?? ['Unexpected condition'],
    example: `{\n  "error": {\n    "status": ${code},\n    "code": "${d.title.slice(code.length + 1).toLowerCase().replace(/\s+/g, '_')}",\n    "message": "${d.summary}",\n    "requestId": "req_${(hash(d.slug) % 99999).toString(36)}",\n    "docs": "https://vetra.oxo1.com/docs/${d.slug}"\n  }\n}`,
  };
}

export function getChangelogDetail(d: Doc) {
  const rnd = seeded(hash(d.slug));
  const added = ['Natural-language query endpoint', 'Edge SDK proxy on custom domains', 'New Slack digest format', 'Workflow branching and retries', 'India (Mumbai) data region', 'Predictive churn API', 'Replay network waterfall', 'Schema registry CLI', 'SCIM 2.0 group sync', 'Flutter offline queue'];
  const improved = ['Funnel queries are 3× faster on large projects', 'Dashboard load time reduced by 40%', 'Smaller SDK bundle (−1.8KB)', 'Better anomaly explanations', 'Heatmaps now support shadow DOM', 'Retention charts render 10k cohorts'];
  const fixed = ['Session split on tab restore', 'Timezone offset in scheduled reports', 'Duplicate events on Safari bfcache', 'Rare 500 on CSV export', 'Role filter not persisted in URL'];
  const seed = Math.floor(rnd() * 1000);
  return { added: pickMany(added, 3, seed), improved: pickMany(improved, 3, seed + 1), fixed: pickMany(fixed, 3, seed + 2) };
}

const AUTHORS = [
  ['Priya Raman', 'Staff Engineer, Ingestion'], ['Daniel Okafor', 'Principal Engineer, SDKs'], ['Mei Chen', 'ML Lead, Anomaly Detection'],
  ['Arjun Mehta', 'Head of Platform'], ['Sofia Lindqvist', 'Security Engineering Manager'], ['Lucas Moreau', 'Senior Engineer, Replay'],
] as const;

export function getBlogDetail(d: Doc) {
  const seed = hash(d.slug);
  const [author, role] = AUTHORS[seed % AUTHORS.length];
  return { author, role };
}

export function getArticleDetail(d: Doc) {
  const seed = hash(d.slug);
  const related = pickMany(docsData.filter((x) => x.section === d.section && x.slug !== d.slug), 3, seed);
  const code = d.section === 'SDK Guides'
    ? `npm install @vozango/analytics-sdk

import { Vozango } from '@vozango/analytics-sdk';

const tracker = Vozango.init({
  apiKey: 'vt_live_xxxxxxxxxxxx',
  autoTrack: true,
  offlineBuffer: { maxEvents: 5000 },
  maskPII: { inputs: true, selectors: ['.ssn', '[data-private]'] },
});`
    : `tracker.track({
  action: 'SAVE_EMPLOYEE',
  userId: 'u_8f2a',
  properties: { department: 'finance', role: 'admin' },
});

// → POST /api/v1/events/batch  202 Accepted (4.1ms)`;
  const steps = [
    { title: 'Prerequisites', text: 'A Vozango workspace, a project API key from Settings → API Keys, and access to your application codebase.' },
    { title: 'Configure', text: `Apply the configuration shown below. Every option has a safe default, so you only need to set what differs for ${d.title.toLowerCase()}.` },
    { title: 'Verify', text: 'Open the Live Debugger and perform the action you are tracking. Events should appear within a second with a green “validated” badge.' },
    { title: 'Go further', text: 'Pin the resulting chart to a dashboard, add an alert, or export the data to your warehouse.' },
  ];
  return { related, code, steps };
}
