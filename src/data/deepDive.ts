/**
 * Deep-dive content engine. Every dynamic page (features, solutions, integrations, case studies,
 * docs) and the hub pages get the same rich section set, written from a domain profile so the
 * copy, events and workflows match the subject — and seeded so every page is stable and distinct.
 */
import type { IconName } from '../components/ui/Icon';
import { hash, pickMany, seeded } from '../lib/utils';
import { TRIAL_LABEL, PAID_PLAN_NAMES, PRICE_FROM } from './plans.config';

export type DeepKind = 'feature' | 'solution' | 'integration' | 'case' | 'doc' | 'platform';
export type Domain =
  | 'saas' | 'finance' | 'health' | 'commerce' | 'education' | 'industrial' | 'growth'
  | 'workforce' | 'security' | 'operations' | 'cx' | 'developer' | 'data';

type Props = Record<string, string | number | boolean>;
interface Workflow { title: string; actor: string; steps: string[]; event: string; props: Props; outcome: string }
interface Profile {
  label: string;
  surfaces: string;
  actors: string;
  workflows: Workflow[];
  caps: [IconName, string, string][];
  kpis: [string, (r: () => number) => string][];
  compliance: string[];
  faqs: { q: string; a: string }[];
}

const pct = (lo: number, hi: number) => (r: () => number) => `${Math.round(lo + r() * (hi - lo))}%`;
const mult = (lo: number, hi: number) => (r: () => number) => `${(lo + r() * (hi - lo)).toFixed(1)}×`;
const neg = (lo: number, hi: number) => (r: () => number) => `−${Math.round(lo + r() * (hi - lo))}%`;
/** "Trial-to-paid conversion", "27%" → "trial-to-paid conversion up by 27%"; "−40%" → "down by 40%"; "2.1×" → "up 2.1×". */
const kpiPhrase = (label: string, v: string) => `${label.toLowerCase()} ${v.startsWith('−') ? `down by ${v.slice(1)}` : v.endsWith('×') ? `up ${v}` : `up by ${v}`}`;

const PROFILES: Record<Domain, Profile> = {
  saas: {
    label: 'SaaS & technology', surfaces: 'web app, admin console, public API and mobile companion', actors: 'product managers, growth teams and engineering leads',
    workflows: [
      { title: 'Trial-to-paid activation', actor: 'Growth team', steps: ['Workspace created and first teammate invited', 'Core integration connected within 24 hours', 'First dashboard shared with a stakeholder', 'Activation score crosses the threshold and sales is alerted'], event: 'WORKSPACE_ACTIVATED', props: { plan: 'trial', seats: 6, integrationsConnected: 2, daysSinceSignup: 3 }, outcome: 'Sales contacts accounts when interest is at its peak.' },
      { title: 'Feature adoption after release', actor: 'Product manager', steps: ['Release flag enabled for 10% of accounts', 'Discovery, first use and repeat use tracked per account', 'Adoption compared against a control cohort', 'Rollout widened automatically when safety metrics hold'], event: 'FEATURE_FIRST_USED', props: { feature: 'bulk-export', release: '2026.11', cohort: 'treatment', accountTier: 'growth' }, outcome: 'Every launch ships with a measured adoption curve.' },
      { title: 'Expansion signal detection', actor: 'Customer success', steps: ['Seat utilisation exceeds 90% for two weeks', 'Power users hit plan limits on exports', 'Health score and billing data merged', 'Expansion playbook opened in CRM'], event: 'PLAN_LIMIT_REACHED', props: { limit: 'exports', usage: 0.97, accountId: 'acc_51f0', arr: 48000 }, outcome: 'Expansion conversations start with evidence, not guesswork.' },
    ],
    caps: [['rocket', 'Activation scoring', 'Weighted milestones predict which trials convert to paid.'], ['users', 'Account roll-ups', 'Aggregate user behaviour to account, workspace and plan level.'], ['flask', 'Release experiments', 'Feature flags and guardrail metrics in the same view.']],
    kpis: [['Trial-to-paid conversion', pct(18, 41)], ['Time-to-value', neg(30, 62)], ['Net revenue retention', pct(108, 131)], ['Feature adoption', mult(1.6, 3.2)]],
    compliance: ['SOC 2 Type II', 'ISO 27001', 'GDPR', 'CCPA'],
    faqs: [{ q: 'Can we analyse behaviour at account level for B2B?', a: 'Yes. Group calls attach users to accounts, workspaces and plans, so every chart can roll up from user to account with one toggle.' }, { q: 'Does it work with product-led and sales-led growth?', a: 'Both. Activation scores feed your CRM through reverse ETL so sales sees product signals next to pipeline data.' }],
  },
  finance: {
    label: 'financial services', surfaces: 'mobile banking app, web portal, onboarding flows and advisor tools', actors: 'digital banking, risk and compliance teams',
    workflows: [
      { title: 'KYC onboarding funnel', actor: 'Digital onboarding team', steps: ['Applicant starts account opening on mobile', 'Document capture and liveness check tracked field by field', 'Drop-off at ID upload flagged by device type', 'Reminder offering help to finish sent within 10 minutes'], event: 'KYC_STEP_COMPLETED', props: { step: 'id_upload', method: 'passport', device: 'android', durationMs: 48210 }, outcome: 'More verified customers with no change to risk tolerance.' },
      { title: 'Behavioural fraud signals', actor: 'Risk operations', steps: ['Typing speed and navigation baseline set up for each user', 'Session shows heavy pasting and a new device', 'Risk score raised and extra verification required', 'Analyst reviews replay with PII masked'], event: 'RISK_SCORE_ELEVATED', props: { score: 0.87, signals: 'new_device,paste_input', action: 'step_up_auth', amount: 2400 }, outcome: 'Account takeover stopped before funds move.' },
      { title: 'Loan application completion', actor: 'Lending product owner', steps: ['Applicant compares rates on the calculator', 'Income verification step opened', 'Long pause on the employer field detected', 'Contextual help and save-for-later offered'], event: 'APPLICATION_SUBMITTED', props: { product: 'personal_loan', amount: 15000, termMonths: 36, channel: 'web' }, outcome: 'Higher completion on the most valuable flows.' },
    ],
    caps: [['fingerprint', 'Behavioural biometrics', 'Typing, swipe and navigation patterns as fraud signals.'], ['shieldCheck', 'Regulator-ready audit trails', 'Tamper-proof, exportable evidence of every user action.'], ['card', 'Field-level funnel analytics', 'See exactly which input stalls an application.']],
    kpis: [['Onboarding completion', pct(14, 33)], ['Fraud losses', neg(22, 48)], ['Digital adoption', pct(19, 37)], ['Manual reviews', neg(25, 55)]],
    compliance: ['PCI DSS', 'SOC 2 Type II', 'GDPR', 'DORA-ready'],
    faqs: [{ q: 'Is card or account data ever captured?', a: 'No. Payment and account fields are masked on the device before any event leaves it, and masking rules are enforced server-side as a second layer.' }, { q: 'Can risk scores feed our existing fraud engine?', a: 'Yes. Scores are available over a low-latency API and as webhooks, so your decision engine stays the main source of truth.' }],
  },
  health: {
    label: 'healthcare and life sciences', surfaces: 'patient portal, telehealth app, clinician tools and trial platforms', actors: 'digital health, clinical operations and compliance teams',
    workflows: [
      { title: 'Appointment booking journey', actor: 'Patient access team', steps: ['Patient searches for a specialist', 'Slot selection and insurance check tracked', 'Abandonment at insurance step detected', 'Reminder with saved progress sent via secure message'], event: 'APPOINTMENT_BOOKED', props: { specialty: 'cardiology', channel: 'mobile', leadTimeDays: 6, newPatient: true }, outcome: 'Fewer abandoned bookings and fewer no-shows.' },
      { title: 'Telehealth visit quality', actor: 'Virtual care lead', steps: ['Pre-visit device check started', 'Connection quality and join time tracked', 'Visits with repeated reconnects flagged', 'IT alerted and patient offered a phone call instead'], event: 'VISIT_JOINED', props: { modality: 'video', joinSeconds: 41, reconnects: 0, network: 'wifi' }, outcome: 'Visits start on time and finish without drop-outs.' },
      { title: 'Clinician tool adoption', actor: 'Clinical informatics', steps: ['New order set released in the EHR companion app', 'Active vs. idle time measured per shift', 'Workarounds detected via path analysis', 'Training targeted to the units that need it'], event: 'ORDER_SET_USED', props: { orderSet: 'sepsis_v2', unit: 'ED', role: 'nurse', shift: 'night' }, outcome: 'Less time in software, more time with patients.' },
    ],
    caps: [['health', 'PHI-safe capture', 'Protected health information masked at the edge, never stored.'], ['stethoscope', 'Care-journey analytics', 'Follow patients from booking to follow-up across channels.'], ['clipboard', 'Clinical workflow insight', 'Measure tool friction per role, unit and shift.']],
    kpis: [['Booking completion', pct(12, 29)], ['No-show rate', neg(15, 34)], ['Portal adoption', pct(21, 44)], ['Clinician clicks per task', neg(18, 40)]],
    compliance: ['HIPAA (BAA available)', 'HITRUST', 'GDPR', 'SOC 2 Type II'],
    faqs: [{ q: 'Do you sign a Business Associate Agreement?', a: 'Yes. A BAA is available by custom agreement, with PHI masking enforced on device and in the collection gateway.' }, { q: 'Can data stay in our region?', a: 'Yes. Choose US, EU or India residency, or run the edge relay inside your own VPC so raw events never leave your network.' }],
  },
  commerce: {
    label: 'commerce and retail', surfaces: 'storefront, mobile app, checkout, in-store tablets and loyalty programme', actors: 'e-commerce, merchandising and CRM teams',
    workflows: [
      { title: 'Checkout friction removal', actor: 'E-commerce manager', steps: ['Shopper adds items and opens checkout', 'Address autocomplete failure detected on mobile', 'Rage clicks on the delivery-date picker recorded', 'Fix shipped and conversion lift measured'], event: 'CHECKOUT_STEP_VIEWED', props: { step: 'delivery', cartValue: 128.4, items: 3, device: 'ios' }, outcome: 'More completed orders from the same traffic.' },
      { title: 'Abandoned cart recovery', actor: 'CRM team', steps: ['Cart idle for 30 minutes with high intent score', 'Consent status verified', 'Personalised reminder sent with live stock level', 'Recovered revenue attributed to the trigger'], event: 'CART_ABANDONED', props: { cartValue: 214.9, intentScore: 0.78, consent: true, channel: 'email' }, outcome: 'Revenue recovered without discounting for everyone.' },
      { title: 'Cross-channel customer view', actor: 'Retail analytics', steps: ['Customer browses in app and saves a product', 'In-store tablet scan links the loyalty ID', 'Purchase completed at POS', 'Journey stitched across app, web and store'], event: 'ORDER_COMPLETED', props: { channel: 'store', orderValue: 89.0, loyaltyTier: 'gold', influencedBy: 'app_wishlist' }, outcome: 'Digital investment credited for in-store sales.' },
    ],
    caps: [['cart', 'Checkout analytics', 'Step, field and payment-method level conversion.'], ['store', 'Cross-channel identity', 'Stitch app, web and store journeys with loyalty IDs.'], ['sparkles', 'Intent prediction', 'Score purchase intent in real time to pick the right moment for offers.']],
    kpis: [['Checkout conversion', pct(9, 24)], ['Cart recovery', pct(11, 27)], ['Average order value', pct(5, 16)], ['Return rate', neg(6, 18)]],
    compliance: ['PCI DSS scope reduction', 'GDPR', 'CCPA', 'SOC 2 Type II'],
    faqs: [{ q: 'Will tracking slow down our storefront?', a: 'No. The SDK is 9KB gzipped, loads in the background and batches events in idle time, so Core Web Vitals are unaffected.' }, { q: 'Can we sync audiences to ad and email platforms?', a: 'Yes. Consent-aware audiences sync to major CRM, email and ad platforms through native integrations and reverse ETL.' }],
  },
  education: {
    label: 'education and the public sector', surfaces: 'LMS, student portal, mobile learning app and citizen services', actors: 'learning designers, student success and digital service teams',
    workflows: [
      { title: 'Learner engagement tracking', actor: 'Learning designer', steps: ['Learner opens a module on mobile', 'Active study time separated from idle tabs', 'Quiz attempts and video re-watches recorded', 'At-risk learners shown to tutors every week'], event: 'LESSON_COMPLETED', props: { course: 'data-literacy-101', module: 4, activeMinutes: 23, quizScore: 0.86 }, outcome: 'Tutors intervene before learners drop out.' },
      { title: 'Course completion uplift', actor: 'Student success', steps: ['Cohort completion curve plotted by week', 'Steep drop at module 3 identified', 'Content split into shorter lessons', 'Completion rate measured again for the next cohort'], event: 'COURSE_PROGRESS_UPDATED', props: { cohort: '2026-autumn', progress: 0.62, streakDays: 9, device: 'chromebook' }, outcome: 'Measurably higher completion per cohort.' },
      { title: 'Accessible digital services', actor: 'Digital service owner', steps: ['Citizen starts an online application', 'Keyboard-only navigation patterns detected', 'Repeated form errors recorded with no PII', 'Accessibility fix prioritised by impact'], event: 'SERVICE_FORM_SUBMITTED', props: { service: 'permit_renewal', assistiveTech: true, errors: 0, durationMinutes: 7 }, outcome: 'Services that work for everyone, the first time.' },
    ],
    caps: [['edu', 'Active learning time', 'Separate genuine study time from idle or background tabs.'], ['school', 'Cohort analytics', 'Compare completion and outcomes across intakes and courses.'], ['users', 'Accessibility insight', 'Detect interaction patterns that signal barriers.']],
    kpis: [['Course completion', pct(16, 38)], ['Active study time', pct(20, 45)], ['Learner drop-out', neg(18, 36)], ['Service completion', pct(12, 28)]],
    compliance: ['FERPA', 'GDPR', 'WCAG 2.2 AA', 'In-country data residency'],
    faqs: [{ q: 'How do you protect minors and student data?', a: 'Student IDs are replaced with pseudonyms, sensitive fields are masked on device, and data retention can be set per institution.' }, { q: 'Does it work with our LMS?', a: 'Yes. SDKs and LTI-friendly integrations cover common LMS platforms as well as custom learning apps.' }],
  },
  industrial: {
    label: 'industrial and logistics operations', surfaces: 'dispatcher console, driver app, warehouse scanners and shop-floor tablets', actors: 'operations, fleet and plant managers',
    workflows: [
      { title: 'Warehouse pick efficiency', actor: 'Warehouse manager', steps: ['Picker scans the first item of a pick wave', 'Scan-to-scan intervals measured per aisle', 'Repeated mis-scans flagged on one scanner model', 'Shelf layout and device fixes prioritised'], event: 'ITEM_PICKED', props: { wave: 'W-2291', aisle: 'C14', scanIntervalSec: 11.2, device: 'zebra_tc52' }, outcome: 'More picks per hour with the same team.' },
      { title: 'Driver app workflow', actor: 'Fleet operations', steps: ['Driver accepts the route in the app', 'Proof-of-delivery step timed at each stop', 'Signature screen retries spike in low-signal areas', 'Offline buffering enabled and retries drop'], event: 'DELIVERY_CONFIRMED', props: { routeId: 'RT-8812', stop: 14, offline: true, podMethod: 'photo' }, outcome: 'Faster stops and fewer failed deliveries.' },
      { title: 'Shop-floor MES adoption', actor: 'Plant manager', steps: ['Operator logs a batch start on a tablet', 'Idle time between steps tracked per line', 'Paper workaround detected on line 3', 'Training and a UI fix deployed, then idle time measured again'], event: 'BATCH_STEP_COMPLETED', props: { line: 3, step: 'quality_check', idleSec: 95, operatorRole: 'lead' }, outcome: 'Bottlenecks removed from the production line.' },
    ],
    caps: [['truck', 'Field app analytics', 'Measure driver and technician apps, even offline.'], ['warehouse', 'Scan-level insight', 'Analyse every scan, pick and pack in context.'], ['factory', 'Process mining', 'Rebuild the real operational processes from event logs.']],
    kpis: [['Picks per hour', pct(9, 26)], ['Failed deliveries', neg(14, 33)], ['Operator idle time', neg(17, 38)], ['Process cycle time', neg(10, 27)]],
    compliance: ['ISO 27001', 'SOC 2 Type II', 'GDPR', 'On-prem relay option'],
    faqs: [{ q: 'What happens when devices go offline?', a: 'Events are buffered on the device with encrypted storage and synced with original timestamps when connectivity returns.' }, { q: 'Do you support rugged Android scanners?', a: 'Yes. The Android and Flutter SDKs run on managed rugged devices and support kiosk mode deployments.' }],
  },
  growth: {
    label: 'product and growth', surfaces: 'marketing site, signup flow, in-app onboarding and pricing pages', actors: 'product managers, growth engineers and marketers',
    workflows: [
      { title: 'Onboarding checklist optimisation', actor: 'Growth PM', steps: ['New user lands on the onboarding checklist', 'Each step tracked with time-to-complete', 'Step 3 shows a 41% drop-off', 'Step reordered and A/B tested with safety metrics'], event: 'ONBOARDING_STEP_COMPLETED', props: { step: 'connect_data', position: 3, variant: 'B', secondsToComplete: 74 }, outcome: 'Users get real value from the product sooner.' },
      { title: 'Pricing page intent', actor: 'Monetisation lead', steps: ['Visitor switches between annual and monthly pricing', 'Plan comparison table scrolled to the bottom', 'Enterprise FAQ expanded twice', 'High-intent visitor routed to live chat'], event: 'PLAN_COMPARED', props: { plans: 'growth,enterprise', billing: 'annual', timeOnPageSec: 132, returning: true }, outcome: 'Upgrade intent captured while it is fresh.' },
      { title: 'Churn early warning', actor: 'Retention team', steps: ['Weekly active days fall below baseline', 'Key workflow not used for 14 days', 'Health score drops into the red band', 'Automated retention offer and CSM task created'], event: 'HEALTH_SCORE_CHANGED', props: { from: 72, to: 41, driver: 'workflow_inactivity', accountTier: 'growth' }, outcome: 'At-risk users are saved before renewal.' },
    ],
    caps: [['target', 'Funnel & path analysis', 'Find the exact step where users leave.'], ['flask', 'Experimentation', 'Trustworthy A/B tests with behavioural guardrails.'], ['repeat', 'Retention cohorts', 'See which behaviours predict long-term retention.']],
    kpis: [['Activation rate', pct(15, 34)], ['Time-to-value', neg(25, 55)], ['Churn', neg(12, 30)], ['Experiment speed', mult(1.8, 3.5)]],
    compliance: ['GDPR consent modes', 'CCPA', 'SOC 2 Type II', 'Cookieless option'],
    faqs: [{ q: 'Can marketers self-serve without SQL?', a: 'Yes. Funnels, paths, cohorts and retention charts are point-and-click, and every chart can be opened as SQL for analysts.' }, { q: 'Does it replace our experimentation tool?', a: 'It can, or it can feed it. Exposure events and guardrail metrics sync both ways with popular experimentation platforms.' }],
  },
  workforce: {
    label: 'workforce and HR', surfaces: 'HRIS, payroll, internal tools and employee self-service portals', actors: 'HR operations, IT and people analytics teams',
    workflows: [
      { title: 'Payroll run efficiency', actor: 'Payroll admin', steps: ['Payroll cycle opened by the admin', 'Approval steps timed across approvers', 'Manual corrections spike on overtime entries', 'Validation rule added and corrections fall'], event: 'PAYROLL_STEP_APPROVED', props: { cycle: '2026-11', step: 'manager_approval', corrections: 2, durationMinutes: 18 }, outcome: 'Payroll closes faster with fewer corrections.' },
      { title: 'New-hire tool adoption', actor: 'People operations', steps: ['New hire receives accounts on day one', 'First login per tool recorded', 'Hires who never open the wiki flagged', 'Buddy prompt sent in week one'], event: 'TOOL_FIRST_LOGIN', props: { tool: 'expense_app', daysSinceStart: 2, department: 'sales', remote: true }, outcome: 'New hires productive in days, not weeks.' },
      { title: 'Licence optimisation', actor: 'IT asset manager', steps: ['Seat usage imported for 40 SaaS tools', 'Users inactive for 60 days identified', 'Owners notified with a suggestion to reclaim seats', 'Unused seats reclaimed at renewal'], event: 'SEAT_RECLAIMED', props: { tool: 'design_suite', inactiveDays: 74, monthlyCost: 45, approvedBy: 'it_ops' }, outcome: 'Software spend tied to real usage.' },
    ],
    caps: [['timer', 'Privacy-respecting productivity', 'Combined active vs. idle insight with no keystroke logging.'], ['briefcase', 'HRIS workflow analytics', 'Time and friction for every HR and payroll process.'], ['key', 'Licence insight', 'Reclaim unused seats from real usage data.']],
    kpis: [['Process cycle time', neg(20, 45)], ['Licence spend', neg(12, 31)], ['Time to productivity', neg(18, 40)], ['Self-service adoption', pct(22, 48)]],
    compliance: ['GDPR & works-council friendly', 'SOC 2 Type II', 'ISO 27001', 'Aggregation thresholds'],
    faqs: [{ q: 'Is this employee surveillance?', a: 'No. Productivity insight is aggregated with minimum group sizes, keystrokes and screen content are never captured, and policies are transparent to employees.' }, { q: 'Can we meet works-council requirements?', a: 'Yes. Configurable aggregation, retention and purpose limitation settings are designed for EU works-council review.' }],
  },
  security: {
    label: 'security and compliance', surfaces: 'internal admin tools, financial systems, identity provider and customer-facing apps', actors: 'security operations, compliance and risk teams',
    workflows: [
      { title: 'Insider risk detection', actor: 'Security operations', steps: ['Baseline of normal access built per role', 'Bulk export at 2 a.m. from a new location', 'Behavioural risk score exceeds threshold', 'Session revoked and SOC ticket opened automatically'], event: 'ANOMALOUS_EXPORT_DETECTED', props: { rows: 184000, location: 'new_country', riskScore: 0.93, action: 'session_revoked' }, outcome: 'Data theft stopped in minutes, not weeks.' },
      { title: 'Audit evidence on demand', actor: 'Compliance lead', steps: ['Auditor requests access evidence for Q3', 'Privileged actions filtered by system', 'Tamper-proof log exported with a hash chain', 'Evidence pack delivered the same day'], event: 'AUDIT_EXPORT_CREATED', props: { framework: 'SOX', period: '2026-Q3', records: 52310, signed: true }, outcome: 'Audits closed with less disruption.' },
      { title: 'Bot and abuse prevention', actor: 'Trust & safety', steps: ['Signup traffic spikes from one network (ASN)', 'Pointer and timing signals look non-human', 'Challenge applied only to suspicious sessions', 'Fake account creation drops to near zero'], event: 'BOT_SESSION_BLOCKED', props: { confidence: 0.98, asn: 'AS20473', challenge: 'invisible', endpoint: '/signup' }, outcome: 'Real users never see a CAPTCHA.' },
    ],
    caps: [['eye', 'Behavioural baselines', 'Detect deviations from normal access per user and role.'], ['scroll', 'Tamper-proof audit logs', 'Hash-chained, exportable evidence for every action.'], ['bot', 'Bot detection', 'Separate humans from bots without adding friction.']],
    kpis: [['Mean time to detect', neg(55, 85)], ['Audit prep time', neg(40, 75)], ['Fake signups', neg(70, 96)], ['False positives', neg(25, 50)]],
    compliance: ['SOC 2 Type II', 'ISO 27001', 'SOX', 'GDPR & DSAR automation'],
    faqs: [{ q: 'Can signals feed our SIEM?', a: 'Yes. Risk events stream to SIEM and SOAR tools in real time via webhooks, syslog or native connectors.' }, { q: 'How are logs protected from tampering?', a: 'Audit logs are append-only and hash-chained, with optional customer-managed keys and export to write-once (WORM) storage.' }],
  },
  operations: {
    label: 'operations and automation', surfaces: 'back-office tools, ERP, ITSM portals and operational dashboards', actors: 'operations leads, IT service owners and automation engineers',
    workflows: [
      { title: 'Incident auto-remediation', actor: 'SRE on call', steps: ['Error rate on checkout rises after a deploy', 'Anomaly detector links it to release 412', 'Playbook rolls back the feature flag', 'Slack summary posted with affected users'], event: 'PLAYBOOK_EXECUTED', props: { playbook: 'flag_rollback', trigger: 'error_spike', release: 412, usersAffected: 1840 }, outcome: 'User impact contained before tickets arrive.' },
      { title: 'ERP workflow friction', actor: 'Business process owner', steps: ['Purchase-order creation timed per user', 'Users bounce between three screens repeatedly', 'Workaround traced to a missing default field', 'Form fixed and cycle time measured again'], event: 'PO_CREATED', props: { screenHops: 7, durationMinutes: 12, department: 'procurement', erp: 'sap_s4' }, outcome: 'Back-office work done in fewer steps.' },
      { title: 'Fewer service desk tickets', actor: 'IT service manager', steps: ['Employee searches the portal for VPN help', 'Article viewed but ticket still filed', 'Gap identified between search term and article', 'Article rewritten and fewer tickets filed'], event: 'TICKET_DEFLECTED', props: { query: 'vpn not connecting', article: 'kb-1142', resolved: true, channel: 'portal' }, outcome: 'Fewer tickets for problems users can solve.' },
    ],
    caps: [['workflow', 'Behaviour-triggered automation', 'Start playbooks from real-time behavioural signals.'], ['dashboard', 'Live ops boards', 'Dashboards that update every second from live events.'], ['map', 'Process mining', 'See the process people actually follow.']],
    kpis: [['Mean time to resolve', neg(35, 65)], ['Manual tasks automated', pct(40, 82)], ['Ticket volume', neg(15, 38)], ['Process cycle time', neg(12, 34)]],
    compliance: ['SOC 2 Type II', 'ISO 27001', 'GDPR', 'Change-audit trails'],
    faqs: [{ q: 'What can a playbook do?', a: 'Playbooks can call webhooks, toggle feature flags, open tickets, post to chat, update CRM records or run serverless functions, with approval steps if required.' }, { q: 'Can we analyse packaged software like SAP?', a: 'Yes. Browser and desktop capture work with packaged web apps, and server-side events can be sent from ERP integrations.' }],
  },
  cx: {
    label: 'customer experience', surfaces: 'help centre, customer portal, chat, checkout and loyalty apps', actors: 'support, CX and customer success teams',
    workflows: [
      { title: 'Self-service ticket reduction', actor: 'Support operations', steps: ['Customer searches the help centre', 'Article read but frustration signals appear', 'Ticket filed with session context attached', 'Content gap fixed and ticket reduction measured'], event: 'HELP_ARTICLE_VIEWED', props: { article: 'reset-2fa', scrollDepth: 0.4, rageClicks: 3, ticketCreated: true }, outcome: 'Fewer tickets and faster resolutions.' },
      { title: 'Linking customer feedback', actor: 'CX researcher', steps: ['NPS survey answered with a low score', 'Response linked to the last 5 sessions', 'Common friction point found across unhappy customers', 'Fix prioritised with revenue impact'], event: 'SURVEY_RESPONDED', props: { survey: 'nps_q4', score: 4, sessionsLinked: 5, segment: 'smb' }, outcome: 'Feedback tied to the behaviour behind it.' },
      { title: 'CSM call preparation', actor: 'Customer success manager', steps: ['Renewal call scheduled for next week', 'Usage summary generated per team', 'Unused paid features highlighted', 'Training plan sent before the call'], event: 'ACCOUNT_SUMMARY_GENERATED', props: { accountId: 'acc_77c2', seatsActive: 46, seatsPaid: 60, renewalDays: 21 }, outcome: 'Every customer conversation starts with context.' },
    ],
    caps: [['chat', 'Support context', 'Attach the session behind every ticket automatically.'], ['megaphone', 'Linked feedback', 'Connect surveys to the behaviour that caused them.'], ['handshake', 'Account health', 'Usage, support and billing in one health score.']],
    kpis: [['Tickets avoided', pct(18, 42)], ['CSAT', pct(8, 21)], ['Handle time', neg(15, 35)], ['Gross retention', pct(4, 12)]],
    compliance: ['GDPR', 'CCPA', 'SOC 2 Type II', 'Consent-aware messaging'],
    faqs: [{ q: 'Does it integrate with our help desk?', a: 'Yes. Session links and behavioural context are pushed into major help-desk and CRM tools via native integrations.' }, { q: 'Can agents see replays safely?', a: 'Yes. Replays are masked by default and access is governed by RBAC, with every view recorded in the audit log.' }],
  },
  developer: {
    label: 'engineering', surfaces: 'web apps, backend services, mobile apps and CI/CD pipelines', actors: 'frontend, backend and platform engineers',
    workflows: [
      { title: 'Set up once, capture everything', actor: 'Frontend engineer', steps: ['SDK installed with one package command', 'Auto-capture records clicks, inputs and route changes', 'Custom events added for business moments', 'Events validated live in the debugger'], event: 'BUTTON_CLICKED', props: { component: 'CheckoutButton', route: '/cart', variant: 'primary', latencyMs: 4 }, outcome: 'Complete coverage from the first deploy.' },
      { title: 'Server-side source of truth', actor: 'Backend engineer', steps: ['Subscription renewed in the billing service', 'Server SDK sends a signed event', 'Identity merged with the client-side user', 'Revenue appears in dashboards within seconds'], event: 'SUBSCRIPTION_RENEWED', props: { plan: 'growth', mrr: 499, currency: 'USD', source: 'billing-service' }, outcome: 'Revenue events that ad blockers cannot drop.' },
      { title: 'Release quality gate', actor: 'Platform engineer', steps: ['Canary (small test) release reaches 5% of traffic', 'Error and rage-click rates compared with the baseline', 'Regression detected on one browser', 'Pipeline halts the rollout automatically'], event: 'RELEASE_GATE_EVALUATED', props: { release: '2026.11.3', canary: 0.05, errorDelta: 0.8, decision: 'halt' }, outcome: 'UX regressions caught before full rollout.' },
    ],
    caps: [['code', 'Typed SDKs', 'Fully typed clients for 70+ languages and frameworks.'], ['offline', 'Offline buffering', 'Encrypted local queue with automatic retry.'], ['terminal', 'Live event debugger', 'Inspect, validate and replay events as they arrive.']],
    kpis: [['Tracking setup time', neg(70, 92)], ['Event coverage', pct(96, 100)], ['SDK overhead', () => '< 1ms'], ['Schema errors', neg(60, 90)]],
    compliance: ['SOC 2 Type II', 'ISO 27001', 'GDPR', 'Open-source SDKs'],
    faqs: [{ q: 'How large is the SDK?', a: 'The browser SDK is about 9KB gzipped and tree-shakeable; server SDKs have no runtime dependencies beyond the standard library.' }, { q: 'How do we validate event schemas?', a: 'Define schemas in code or the console. Invalid events are held aside with a clear error and never mix into production data.' }],
  },
  data: {
    label: 'data and analytics', surfaces: 'dashboards, notebooks, the data warehouse and BI tools', actors: 'analysts, data engineers and business leaders',
    workflows: [
      { title: 'Modelling inside your warehouse', actor: 'Data engineer', steps: ['Raw events land in the warehouse every minute', 'Sessions and identities modelled automatically', 'dbt models extend the core tables', 'BI dashboards query the same source of truth'], event: 'SYNC_COMPLETED', props: { destination: 'snowflake', rows: 1284000, lagSeconds: 42, schemaVersion: 7 }, outcome: 'One trusted dataset for every team.' },
      { title: 'AI anomaly investigation', actor: 'Analyst', steps: ['Conversion drops 18% in one region', 'AI root-cause ranks contributing segments', 'Android 14 users on one app version isolated', 'Alert routed to the owning squad'], event: 'ANOMALY_DETECTED', props: { metric: 'conversion_rate', delta: -0.18, segment: 'android_14', confidence: 0.94 }, outcome: 'Root cause in minutes instead of days.' },
      { title: 'Executive weekly digest', actor: 'Business leader', steps: ['Key metrics refreshed overnight', 'Notable changes summarised in plain language', 'Drill-down links attached to each insight', 'Digest delivered to inbox and Slack'], event: 'DIGEST_DELIVERED', props: { recipients: 24, insights: 6, channel: 'slack', openRate: 0.81 }, outcome: 'Leaders act on data without opening a dashboard.' },
    ],
    caps: [['database', 'Warehouse sync', 'Modelled tables in your warehouse, refreshed every minute.'], ['brain', 'AI root cause', 'Ranked explanations for every metric change.'], ['lineChart', 'Self-serve exploration', 'Point-and-click analysis with SQL when you need it.']],
    kpis: [['Time-to-insight', neg(50, 80)], ['Analyst requests', neg(30, 60)], ['Data freshness', () => '< 60s'], ['Dashboard adoption', mult(2, 4)]],
    compliance: ['SOC 2 Type II', 'ISO 27001', 'GDPR', 'Column-level access control'],
    faqs: [{ q: 'Which warehouses are supported?', a: 'Snowflake, BigQuery, Redshift, Databricks, ClickHouse and PostgreSQL are supported natively, with S3 and GCS exports for everything else.' }, { q: 'Can we bring our own models?', a: 'Yes. Extend the core models with dbt and the console automatically recognises custom metrics and dimensions.' }],
  },
};

const SOLUTION_DOMAIN: Record<string, Domain> = {
  Technology: 'saas', 'Financial Services': 'finance', 'Healthcare & Life Sciences': 'health', Commerce: 'commerce',
  'Public & Education': 'education', Industrial: 'industrial', 'Product & Growth': 'growth', 'Workforce & HR': 'workforce',
  'Security & Compliance': 'security', Operations: 'operations', 'Customer Experience': 'cx',
};
const FEATURE_DOMAIN: Record<string, Domain> = {
  Capture: 'developer', Analyze: 'data', 'AI Intelligence': 'data', Automate: 'operations', 'Govern & Secure': 'security', Platform: 'developer',
};
const INTEGRATION_DOMAIN: Record<string, Domain> = {
  'Frontend SDK': 'developer', 'Backend SDK': 'developer', 'Mobile SDK': 'developer', 'Database & Warehouse': 'data', 'Cloud & Infra': 'data',
  Collaboration: 'operations', 'Auth & Identity': 'security', 'CRM & Marketing': 'growth', 'Data Pipelines': 'data',
};

export function domainFor(kind: DeepKind, topic: string): Domain {
  if (kind === 'solution' || kind === 'case') return SOLUTION_DOMAIN[topic] ?? 'saas';
  if (kind === 'feature') return FEATURE_DOMAIN[topic] ?? 'data';
  if (kind === 'integration') return INTEGRATION_DOMAIN[topic] ?? 'developer';
  if (kind === 'doc') return 'developer';
  return topic in PROFILES ? (topic as Domain) : 'saas';
}

const GENERIC_CAPS: [IconName, string, string][] = [
  ['click', 'Zero-code auto-capture', 'Clicks, inputs, route changes and API calls recorded without tagging.'],
  ['replay', 'Privacy-masked session replay', 'See exactly what happened, with sensitive fields masked on device.'],
  ['bell', 'Real-time alerts', 'Thresholds and AI anomalies routed to Slack, Teams, PagerDuty or webhooks.'],
  ['filter', 'Funnels & journeys', 'Multi-step funnels and path analysis across web, mobile and backend.'],
  ['timer', 'Active vs. idle time', 'Measure genuine engagement instead of open-tab time.'],
  ['shieldCheck', 'Detailed RBAC', 'Workspace, project and column-level permissions with SSO and SCIM.'],
  ['globe', 'Data residency', 'Pin storage to the US, EU or India, or relay through your own VPC.'],
  ['webhook', 'Webhooks & reverse ETL', 'Push behavioural traits into CRM, email and support tools.'],
  ['gauge', 'Under-5ms collection', 'Edge gateways confirm 95% of events in under 5ms (p95).'],
];

const ICONS_HOW: IconName[] = ['click', 'layers', 'brain', 'zap'];

export interface DeepDiveData {
  domain: Domain;
  profileLabel: string;
  surfaces: string;
  actors: string;
  compliance: string[];
  overview: { lead: string; body: string; kpis: { label: string; value: string }[] };
  how: { icon: IconName; title: string; text: string }[];
  capabilities: { icon: IconName; title: string; text: string }[];
  workflows: { title: string; actor: string; steps: string[]; outcome: string; code: string }[];
  architecture: { icon: IconName; name: string; detail: string; latency: string }[];
  archNotes: string[];
  benchmarks: { metric: string; vozango: string; baseline: string }[];
  security: string[];
  comparison: { capability: string; vozango: string; manual: string; legacy: string }[];
  practices: { do: string[]; avoid: string[] };
  faqs: { q: string; a: string }[];
  guide: GuideData;
}

/** Long-form, article-style guide rendered on every page that uses the deep-dive engine. */
export interface GuideData {
  title: string;
  intro: string[];
  steps: { title: string; text: string }[];
  benefits: { title: string; text: string }[];
  checklist: string[];
  roles: { role: string; gets: string; first: string }[];
  closing: string;
}

const ROLE_ROWS: Record<Domain, { role: string; gets: string; first: string }[]> = {
  saas: [
    { role: 'Product managers', gets: 'Feature adoption curves, activation milestones and release impact per account tier', first: 'Activation funnel by signup cohort' },
    { role: 'Growth & marketing', gets: 'Trial-to-paid conversion, channel quality and in-product experiment results', first: 'Acquisition channel → paid conversion' },
    { role: 'Customer success', gets: 'Account health scores, seat utilisation and churn-risk alerts', first: 'Health score by account and CSM' },
    { role: 'Engineering leads', gets: 'Links between errors and churn, API usage and performance by release', first: 'Release adoption and error rate' },
  ],
  finance: [
    { role: 'Digital banking', gets: 'Onboarding and application funnels down to individual form fields', first: 'KYC funnel by device and channel' },
    { role: 'Risk & fraud', gets: 'Behavioural biometrics, risk scores and replay evidence with PII masked', first: 'Elevated-risk sessions in the last 24h' },
    { role: 'Compliance', gets: 'Tamper-proof audit trails and consent records ready for regulators', first: 'Consent coverage and audit export log' },
    { role: 'Product owners', gets: 'Adoption of digital journeys versus branch and call-centre channels', first: 'Digital adoption by product line' },
  ],
  health: [
    { role: 'Patient access', gets: 'Booking, reminder and no-show analytics across portal and app', first: 'Booking funnel by specialty' },
    { role: 'Virtual care', gets: 'Telehealth join time, reconnects and visit-quality signals', first: 'Visit quality by network type' },
    { role: 'Clinical informatics', gets: 'Clinician tool friction, active vs. idle time and workaround detection', first: 'Clicks per task by unit and shift' },
    { role: 'Compliance & privacy', gets: 'PHI masking evidence, access logs and BAA-backed controls', first: 'Masking rule coverage report' },
  ],
  commerce: [
    { role: 'E-commerce managers', gets: 'Checkout step, field and payment-method conversion', first: 'Checkout funnel by device' },
    { role: 'CRM & retention', gets: 'Consent-aware audiences, cart recovery and loyalty engagement', first: 'Recovered revenue by trigger' },
    { role: 'Merchandising', gets: 'Product discovery paths, search success and wishlist behaviour', first: 'Search-to-purchase rate by category' },
    { role: 'Store operations', gets: 'Cross-channel journeys that link app, web and in-store activity', first: 'App-influenced store revenue' },
  ],
  education: [
    { role: 'Learning designers', gets: 'Active study time, video re-watches and quiz attempt patterns', first: 'Module engagement heatmap' },
    { role: 'Student success', gets: 'Cohort completion curves and early drop-out warnings', first: 'At-risk learners this week' },
    { role: 'Digital service owners', gets: 'Accessible service journeys and repeated form errors', first: 'Application completion by assistive tech' },
    { role: 'Leadership', gets: 'Outcome dashboards across courses, intakes and campuses', first: 'Completion vs. last intake' },
  ],
  industrial: [
    { role: 'Warehouse managers', gets: 'Scan-to-scan intervals, pick rates and mis-scan hotspots', first: 'Picks per hour by aisle' },
    { role: 'Fleet operations', gets: 'Driver app timings, proof-of-delivery retries and offline sync health', first: 'Failed deliveries by region' },
    { role: 'Plant managers', gets: 'MES adoption, operator idle time and paper workarounds', first: 'Cycle time by line and shift' },
    { role: 'IT & OT teams', gets: 'Device health, app versions and connectivity by site', first: 'Offline buffer size by device' },
  ],
  growth: [
    { role: 'Growth leads', gets: 'Acquisition-to-retention journeys and experiment readouts', first: 'Weekly active users by cohort' },
    { role: 'Lifecycle marketing', gets: 'Behaviour-triggered campaigns and lifecycle stage changes', first: 'Lifecycle stage transitions' },
    { role: 'Product designers', gets: 'Heatmaps, rage clicks and replay for every key screen', first: 'Rage-click hotspots this week' },
    { role: 'Data analysts', gets: 'Clean, governed events streamed to the warehouse every minute', first: 'Event volume and schema health' },
  ],
  workforce: [
    { role: 'HR operations', gets: 'Process completion, payroll error signals and self-service adoption', first: 'Onboarding task completion' },
    { role: 'People leaders', gets: 'Team-level engagement with internal tools, privacy-first', first: 'Tool adoption by department' },
    { role: 'L&D teams', gets: 'Training and certification progress with active learning time', first: 'Certification due dates' },
    { role: 'IT & security', gets: 'Licence utilisation and risky access patterns', first: 'Unused licences by application' },
  ],
  security: [
    { role: 'Security operations', gets: 'Unusual access, data theft signals and real-time alerts', first: 'High-risk sessions by user group' },
    { role: 'Compliance officers', gets: 'Tamper-proof audit logs and evidence packs for auditors', first: 'Audit export history' },
    { role: 'IT administrators', gets: 'SSO, SCIM and RBAC usage across every workspace', first: 'Privileged role changes' },
    { role: 'Risk leadership', gets: 'Trends in policy violations and time-to-detect', first: 'Mean time to detect by quarter' },
  ],
  operations: [
    { role: 'Operations leads', gets: 'Live operational KPIs, SLA breaches and queue health', first: 'SLA compliance by team' },
    { role: 'Process owners', gets: 'Step-level process timing and bottleneck detection', first: 'Slowest process steps' },
    { role: 'Finance partners', gets: 'Cost-to-serve and productivity trends', first: 'Cost per transaction' },
    { role: 'Platform teams', gets: 'Integration health, webhook delivery and data freshness', first: 'Pipeline freshness by source' },
  ],
  cx: [
    { role: 'Support leaders', gets: 'Tickets avoided, self-service success and replay links in tickets', first: 'Self-service success rate' },
    { role: 'CX researchers', gets: 'Journey friction, sentiment and rage-click signals', first: 'Top friction points by journey' },
    { role: 'Contact-centre managers', gets: 'Agent tool usage, handle time drivers and idle time', first: 'Handle time by queue' },
    { role: 'Product teams', gets: 'The customer problems behind every support trend', first: 'Tickets linked to product areas' },
  ],
  developer: [
    { role: 'Frontend engineers', gets: 'Typed SDKs, auto-capture and source-mapped events', first: 'Events by route and release' },
    { role: 'Backend engineers', gets: 'Server SDKs with retries, idempotency and batching', first: 'Server event delivery health' },
    { role: 'Data engineers', gets: 'Schemas in code, warehouse sync and replayable streams', first: 'Schema violations by source' },
    { role: 'Platform & SRE', gets: 'Collection latency, quotas and status webhooks', first: 'Collection latency (p95) and error rate' },
  ],
  data: [
    { role: 'Analysts', gets: 'Funnels, cohorts, retention and SQL over one governed event stream', first: 'Retention by signup week' },
    { role: 'Data engineers', gets: 'Minute-level warehouse sync and schema governance', first: 'Data freshness and volume' },
    { role: 'Product teams', gets: 'Self-serve answers without waiting on a data queue', first: 'Feature adoption overview' },
    { role: 'Executives', gets: 'Trusted, real-time KPIs with clear definitions', first: 'North-star metric trend' },
  ],
};

function buildGuide(kind: DeepKind, name: string, p: Profile, domain: Domain, r: () => number): GuideData {
  const subject = kind === 'doc' ? 'this topic' : name;
  const rollout = kind === 'integration' ? 'setup' : kind === 'doc' ? 'implementation' : 'rollout';
  const title = kind === 'doc'
    ? 'Putting it into practice'
    : kind === 'case'
      ? `Inside the ${name} rollout`
      : kind === 'integration'
        ? `${name} setup guide`
        : `${name} guide`;
  const weeks = 2 + Math.floor(r() * 3);
  const intro = [
    kind === 'integration'
      ? `${name} is one of the most common places where ${p.actors} want behavioural data to flow, yet it is also where tracking tends to drift. Events are named differently by each team, identity is lost between the client and the server, and nobody is quite sure whether the numbers in a dashboard match what really happened. The ${name} integration solves this by giving you one typed, validated path from your code to Vozango and back out to the rest of your stack.`
      : kind === 'case'
        ? `${name} came to Vozango with a familiar problem: data about how people really used its ${p.surfaces} was scattered across tag managers, spreadsheets and one-off SQL queries. Teams argued about definitions instead of acting on what they learned, and the most important questions took weeks to answer. This section explains how the rollout was planned, what was measured first, and which decisions changed as a result.`
        : kind === 'doc'
          ? `Documentation is most useful when it connects an API or concept to the outcome you actually want. This guide walks through how ${p.actors} typically apply “${name}” in production, what to set up first, which mistakes to avoid, and how to verify that everything is working before you rely on it for decisions.`
          : `${name} is about turning everyday interactions across your ${p.surfaces} into decisions you can trust. For ${p.actors}, the challenge is rarely a lack of data; it is that the data is incomplete, inconsistent, late, or locked inside a single tool. Vozango captures every interaction once, adds identity and context at the edge, and makes it available to every team in seconds.`,
    `A successful ${rollout} starts small and grows over time. Most teams begin with five to ten business-critical events, agree on names and owners, and connect a single destination such as Slack or their warehouse. Within ${weeks} weeks they typically have production dashboards, alerting on the metrics that matter, and at least one automated workflow that removes manual effort. Because auto-capture records everything else in the background, nothing is lost while the tracking plan matures.`,
    `Privacy and governance are built in from the start, not added later. Sensitive fields are masked on the device before an event leaves it, consent is enforced at the edge gateway, and every change to schemas, permissions and data exports is written to a tamper-proof audit log. That is why teams in ${p.label} can meet ${p.compliance.slice(0, 2).join(' and ')} requirements from day one, and why legal and security teams usually support the project rather than block it.`,
  ];
  const steps = [
    { title: 'Define outcomes and owners', text: `Write down the three to five outcomes ${subject} should improve, such as conversion, retention, completion time or risk. Give each outcome a named owner and a baseline from the last four weeks so improvement can be measured honestly.` },
    { title: kind === 'integration' ? `Install and configure ${name}` : 'Install the SDK and enable auto-capture', text: kind === 'integration' ? `Add the ${name} package or connector, paste your project key, and choose the environments it should run in. Default settings batch, compress and retry events automatically, so production traffic is safe from the first deploy.` : 'Add a single package to your web, mobile or server application. Auto-capture immediately records clicks, inputs, route changes and API calls, with masking rules applied on the device by default.' },
    { title: 'Design a typed tracking plan', text: 'Register your key events as schemas in code using an OBJECT_ACTION naming convention. Validation at the edge rejects badly formed payloads before they spoil reports, and every schema change is versioned and reviewable in pull requests.' },
    { title: 'Connect identity and accounts', text: 'Call identify after login and group users by account, workspace or organisation. This stitches anonymous and authenticated activity together and lets every chart roll up from individual users to accounts with a single toggle.' },
    { title: 'Build dashboards, alerts and workflows', text: `Start with one dashboard per outcome and one alert per critical metric. Route alerts to the channels ${p.actors} already use, and add a playbook or webhook so the most common response happens automatically instead of waiting for someone to notice.` },
    { title: 'Review, iterate and scale', text: 'Hold a short monthly review of event quality, dashboard ownership and alert noise. Retire unused reports, tighten thresholds using real baselines, and expand to new teams and surfaces once the first use case is delivering measurable value.' },
  ];
  const benefits = [
    { title: 'Faster, better decisions', text: `Insight that used to take days of manual analysis is available in seconds. ${p.actors.charAt(0).toUpperCase() + p.actors.slice(1)} spend their time acting on evidence instead of assembling it.` },
    { title: 'Measurable business impact', text: `Teams typically see results such as ${p.kpis.slice(0, 2).map(([l, f]) => kpiPhrase(l, f(r))).join(' and ')} within their first two quarters, tracked against a clear baseline.` },
    { title: 'Lower engineering cost', text: 'Auto-capture, typed SDKs and managed pipelines remove most hand-written tracking code, tag-manager maintenance and fragile ETL jobs, freeing engineers for product work.' },
    { title: 'Trust and compliance by default', text: `On-device masking, consent enforcement, regional data residency and audit logs mean ${p.compliance.join(', ')} requirements are met without slowing teams down.` },
  ];
  const checklist = [
    'Outcomes, owners and four-week baselines documented',
    'SDK installed in staging and production with environment-specific keys',
    'Masking rules reviewed with privacy or legal before go-live',
    'Five to ten key events registered as typed schemas',
    'identify and group calls added after authentication',
    'Server-side events used for revenue and other critical facts',
    'One dashboard per outcome, each with a named owner',
    'Alerts routed to Slack, Teams or PagerDuty with sensible thresholds',
    'Warehouse or reverse-ETL destination connected and verified',
    'Monthly review of event quality, alert noise and dashboard usage scheduled',
  ];
  const closing = `Whether you are just starting with ${subject} or replacing an existing analytics stack, the same principle applies: capture once, govern centrally, and act automatically. Vozango handles the infrastructure, privacy controls and scale, so your teams can focus on the questions that move the business forward.`;
  return { title, intro, steps, benefits, checklist, roles: ROLE_ROWS[domain], closing };
}

export function getDeepDive(kind: DeepKind, name: string, topic: string, slug: string): DeepDiveData {
  const domain = domainFor(kind, topic);
  const p = PROFILES[domain];
  const seed = hash(`${kind}:${slug}`);
  const r = seeded(seed);
  const id = (prefix: string) => `${prefix}_${Math.floor(r() * 0xffffff).toString(16).padStart(6, '0')}`;
  const subject = kind === 'case' ? name : kind === 'solution' ? `${name} teams` : name;
  const ctx = kind === 'integration' ? `${name} + Vozango` : kind === 'feature' ? `Vozango ${name}` : kind === 'doc' ? name : `Vozango for ${name}`;

  const overview = {
    lead: kind === 'feature'
      ? `${name} gives ${p.actors} a precise, real-time view of behaviour across ${p.surfaces}.`
      : kind === 'integration'
        ? `The ${name} integration connects your stack to Vozango in minutes, so ${p.actors} get trustworthy behavioural data without custom plumbing.`
        : kind === 'doc'
          ? `This guide is part of the Vozango developer documentation for ${p.actors}. It explains the concepts, shows real payloads and links to the next steps.`
          : kind === 'platform'
            ? `Vozango gives ${p.actors} one real-time view of behaviour across ${p.surfaces}: captured once, analysed with AI and acted on automatically.`
          : kind === 'case'
            ? `${name} uses Vozango to understand behaviour across its ${p.surfaces}, and to act on it automatically.`
            : `${subject} use Vozango to capture behaviour across ${p.surfaces}, find friction with AI, and automate the response.`,
    body: `Instead of stitching together tag managers, replay tools and one-off SQL, ${p.actors} work from a single event stream. Every interaction is captured once, given identity and context at the edge, analysed in real time, and pushed to the tools where work happens. The result is faster decisions, measurable outcomes and a data foundation that meets ${p.compliance.slice(0, 2).join(' and ')} requirements.`,
    kpis: p.kpis.map(([label, f]) => ({ label, value: f(r) })),
  };

  const how = [
    { title: 'Capture', text: `Add the SDK or connect ${kind === 'integration' ? name : 'your sources'}. Auto-capture records every interaction across ${p.surfaces}, with PII masked on the device.` },
    { title: 'Add context', text: 'Edge gateways add identity, account, device, geo and consent context, then validate each event against your schema in under 5ms.' },
    { title: 'Analyse', text: `Funnels, journeys, cohorts and AI anomaly detection turn raw events into answers for ${p.actors}.` },
    { title: 'Act', text: 'Alerts, playbooks, webhooks and reverse ETL push insights into Slack, your CRM, ticketing and warehouse automatically.' },
  ].map((h, i) => ({ ...h, icon: ICONS_HOW[i] }));

  const capabilities = [...p.caps.map(([icon, title, text]) => ({ icon, title, text })), ...pickMany(GENERIC_CAPS, 3, seed).map(([icon, title, text]) => ({ icon, title, text }))];

  const workflows = p.workflows.map((w) => ({
    title: w.title, actor: w.actor, steps: w.steps, outcome: w.outcome,
    code: JSON.stringify({
      event: w.event,
      userId: id('usr'),
      timestamp: `2026-11-${String(10 + Math.floor(r() * 18)).padStart(2, '0')}T${String(8 + Math.floor(r() * 10)).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}:17.512Z`,
      properties: w.props,
      context: { source: ctx, sdk: kind === 'integration' ? `vozango-${slug}@3.4.0` : '@vozango/analytics-sdk@3.4.0', sessionId: id('ses'), consent: 'granted' },
    }, null, 2),
  }));

  const lat = () => (1 + r() * 3).toFixed(1);
  const architecture: DeepDiveData['architecture'] = [
    { icon: 'devices', name: kind === 'integration' ? `${name} source` : 'Client & server SDKs', detail: 'Batching, compression, offline queue, on-device masking', latency: `${lat()}ms` },
    { icon: 'globe', name: 'Edge collection gateway', detail: '42 edge locations, schema validation, consent enforcement', latency: `${lat()}ms` },
    { icon: 'activity', name: 'Stream processor', detail: 'Identity matching, session building, added context', latency: `${Math.round(20 + r() * 40)}ms` },
    { icon: 'database', name: 'Columnar event store', detail: 'Region-locked, encrypted, 13 months of fast-access storage', latency: `${Math.round(120 + r() * 200)}ms query p95` },
    { icon: 'zap', name: 'Insights & automation', detail: 'Dashboards, AI anomalies, alerts, playbooks, reverse ETL', latency: `${Math.round(1 + r() * 3)}s alert` },
  ];
  const archNotes = [
    `Events from ${p.surfaces} share one schema, so every team works from the same data.`,
    'Every hop is encrypted with TLS 1.3 in transit and AES-256 at rest, with optional customer-managed keys.',
    'Flow control, retries and idempotency keys (which block duplicates) guarantee exactly-once delivery into the event store.',
  ];

  const benchmarks = [
    { metric: 'Event receipt time (p95)', vozango: `${(3 + r() * 1.8).toFixed(1)}ms`, baseline: `${Math.round(80 + r() * 140)}ms` },
    { metric: 'Event to dashboard', vozango: `${Math.round(2 + r() * 4)}s`, baseline: `${Math.round(15 + r() * 45)} min` },
    { metric: 'SDK main-thread cost', vozango: `${(0.3 + r() * 0.6).toFixed(1)}ms`, baseline: `${Math.round(6 + r() * 18)}ms` },
    { metric: 'Query latency, 1B events (p95)', vozango: `${(0.4 + r() * 0.9).toFixed(1)}s`, baseline: `${Math.round(8 + r() * 30)}s` },
    { metric: 'Platform uptime (12 months)', vozango: `99.9${Math.floor(7 + r() * 3)}%`, baseline: '99.5%' },
    { metric: 'Anomaly detection time', vozango: `${Math.round(1 + r() * 4)} min`, baseline: `${Math.round(6 + r() * 30)} h` },
  ];
  const security = [...p.compliance, 'AES-256 at rest', 'TLS 1.3 in transit', 'SSO & SCIM', 'Audit logs'];

  const comparison = [
    { capability: 'Time to first insight', vozango: 'Minutes', manual: 'Weeks', legacy: 'Days' },
    { capability: 'Event coverage', vozango: 'Automatic, 100%', manual: 'Only what is tagged', legacy: 'Partial' },
    { capability: 'Real-time alerting', vozango: 'Yes, < 5s', manual: 'No', legacy: 'Batch, hourly' },
    { capability: 'AI root-cause analysis', vozango: 'Built in', manual: 'No', legacy: 'Add-on' },
    { capability: 'PII masking on device', vozango: 'Default on', manual: 'Manual review', legacy: 'Server-side only' },
    { capability: 'Automated workflows', vozango: 'Playbooks & webhooks', manual: 'Scripts', legacy: 'Limited' },
    { capability: 'Data residency choice', vozango: 'US · EU · India · VPC', manual: 'Depends', legacy: 'US only' },
  ];

  const practices = {
    do: [
      `Define 5 to 10 business-critical events for ${kind === 'doc' ? 'your integration' : name} before adding custom tracking.`,
      'Use a consistent OBJECT_ACTION naming convention and register schemas in code.',
      'Identify users after login and group them by account for B2B analysis.',
      'Set alert thresholds from a 4-week baseline rather than fixed numbers.',
      'Review masking rules with your privacy team before going live.',
    ],
    avoid: [
      'Sending raw PII such as emails or card numbers as event properties.',
      'Creating a new event name for every UI variant; use properties instead.',
      'Relying on client-side events alone for revenue; send them from the server.',
      'Building dashboards nobody owns; assign every board an owner and a review schedule.',
    ],
  };

  const faqs = [
    { q: `How long does it take to get ${kind === 'doc' ? 'this working' : name} live?`, a: `Most teams send their first events within 10 minutes and have production dashboards within a day. ${kind === 'integration' ? `The ${name} integration needs no extra infrastructure.` : 'Auto-capture means there is no tagging backlog.'}` },
    { q: 'Does Vozango affect application performance?', a: 'No. SDKs batch and compress events in idle time, adding well under 1ms of main-thread work, and server SDKs send in the background with flow control.' },
    { q: 'Where is our data stored?', a: 'You choose: US, EU or India regions, or a self-hosted relay in your VPC. Data is encrypted at rest and in transit, and never used to train shared models.' },
    { q: 'Can we export the raw data?', a: 'Yes. Stream to your warehouse every minute, export via the REST API, or use reverse ETL. There is no lock-in.' },
    ...p.faqs,
    { q: `Who on our team should own ${kind === 'doc' ? 'this setup' : name}?`, a: `Most successful rollouts have a business owner from among your ${p.actors} and a technical owner from engineering or data. The business owner defines outcomes and reviews dashboards monthly; the technical owner manages schemas, masking rules and destinations. Vozango's role-based access lets each of them work independently without stepping on each other.` },
    { q: `How is ${kind === 'doc' ? 'usage' : name} priced?`, a: `Every workspace starts with a ${TRIAL_LABEL}, then ${PAID_PLAN_NAMES} are billed monthly ${PRICE_FROM}, each with clear limits on events, users and applications. SSO, SCIM and custom agreements are available on request. Use the plan finder on the pricing page to pick the right plan.` },
    { q: 'What support do we get during implementation?', a: 'Every workspace gets in-app chat and email support from our engineering team in India, with responses during IST business hours and 24×7 coverage for Severity 1 issues on paid plans. Customers with priority support also receive a guided onboarding, a tracking-plan review and a named solutions engineer.' },
    { q: `How do we prove ${kind === 'doc' ? 'it' : name} is delivering value?`, a: 'Capture a four-week baseline before go-live, then compare the same metrics after each change using cohorts or controlled experiments. Vozango keeps the before-and-after definitions identical, so improvements reflect real behaviour change rather than shifts in how data was collected.' },
  ];

  const guide = buildGuide(kind, name, p, domain, seeded(seed + 7));

  return { domain, profileLabel: p.label, surfaces: p.surfaces, actors: p.actors, compliance: p.compliance, overview, how, capabilities, workflows, architecture, archNotes, benchmarks, security, comparison, practices, faqs, guide };
}
