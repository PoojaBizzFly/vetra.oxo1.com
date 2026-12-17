/**
 * Hero scene for every solution page: which animated, interactive visual it shows and the labels that make it
 * specific to that industry or use case. Rendered by components/solutions/SolutionScene.tsx.
 *
 * What `items` means per kind:
 * - funnel:    5 stage names, top to bottom
 * - dashboard: 3 KPI names, then 4 breakdown categories
 * - triage:    4 threat / event names (severity board + alert feed)
 * - flow:      4–5 step names
 * - gauge:     4 signals behind the score (`metric` names the score)
 * - heatmap:   page title, primary action, secondary action, one more element
 * - activity:  4 row names (`legend` names the three states)
 * - media:     4 chapter names (`variant: 'read'` for articles)
 * - map:       4 place names
 * - ab:        2 variant names (`metric` names what is compared)
 * - chat:      4 messages, alternating customer / reply
 * - audit:     5 logged event names
 * - market:    3 left-side names, then 3 right-side names (`sides` names the two columns)
 * - progress:  4 module / tier names
 */
export type SceneKind =
  | 'funnel' | 'dashboard' | 'triage' | 'flow' | 'gauge' | 'heatmap' | 'activity'
  | 'media' | 'map' | 'ab' | 'chat' | 'audit' | 'market' | 'progress';

export interface SceneSpec {
  kind: SceneKind;
  /** Short window title, e.g. "Checkout funnel". */
  title: string;
  items: string[];
  metric?: string;
  legend?: [string, string, string];
  sides?: [string, string];
  variant?: 'read';
}

const S = (kind: SceneKind, title: string, items: string[], extra: Partial<SceneSpec> = {}): SceneSpec => ({ kind, title, items, ...extra });

export const SOLUTION_SCENES: Record<string, SceneSpec> = {
  // Technology
  'saas-platforms': S('dashboard', 'Account adoption', ['Activated accounts', 'Feature adoption', 'Expansion MRR', 'Dashboards', 'Reports', 'Alerts', 'Integrations']),
  'developer-tools': S('dashboard', 'Developer usage', ['CLI runs', 'API calls', 'Plugin installs', 'init', 'deploy', 'logs', 'test']),
  'cybersecurity-vendors': S('triage', 'Analyst console', ['Alert triaged', 'Escalated to analyst', 'False positive closed', 'Playbook executed']),
  'ai-and-ml-products': S('chat', 'Prompt analytics', ['Summarise this contract in 5 points', 'Here are the 5 key clauses…', '👍 Helpful, copied to doc', 'Retained user · 12 prompts this week']),
  marketplaces: S('market', 'Supply and demand', ['Home decor', 'Vintage', 'Electronics', 'Top sellers', 'New sellers', 'Local sellers'], { sides: ['Buyers', 'Sellers'] }),
  gaming: S('funnel', 'Progression', ['Install', 'Tutorial', 'Level 3', 'Level 10', 'First purchase']),
  'media-and-streaming': S('media', 'Watch-time', ['Cold open', 'Act one', 'Act two', 'Finale']),
  telecommunications: S('gauge', 'Churn risk', ['Bill shock', 'Self-service failures', 'Network complaints', 'Plan downgrade'], { metric: 'Retention score' }),
  // Financial services
  fintech: S('funnel', 'KYC onboarding', ['App opened', 'ID scan', 'Selfie check', 'KYC approved', 'Account funded']),
  banking: S('dashboard', 'Digital banking', ['Digital logins', 'Mobile deposits', 'Bill-pay usage', 'Transfers', 'Cards', 'Loans', 'Savings']),
  insurance: S('funnel', 'Quote to bind', ['Quote started', 'Your details', 'Pricing', 'Bind', 'Policy issued']),
  'wealth-management': S('dashboard', 'Client portal', ['Portal logins', 'Advisor messages', 'AUM growth', 'Portfolio', 'Goals', 'Documents', 'Trades']),
  'payments-and-lending': S('funnel', 'Loan application', ['Application', 'Income', 'Documents', 'Decision', 'Funded']),
  'crypto-and-web3': S('funnel', 'Swap flow', ['Wallet connect', 'Approve token', 'Swap quote', 'Sign transaction', 'Confirmed']),
  // Healthcare & life sciences
  healthcare: S('audit', 'HIPAA activity log', ['Patient portal login', 'Lab results viewed', 'Appointment booked', 'Prescription refill requested', 'Clinician note opened']),
  telemedicine: S('flow', 'Virtual visit', ['Booked', 'Reminder', 'Waiting room', 'Video visit', 'Follow-up']),
  'pharma-and-biotech': S('dashboard', 'HCP portal', ['HCP portal visits', 'Sample requests', 'Webinar views', 'Oncology', 'Cardiology', 'Immunology', 'Rare disease']),
  'clinical-research': S('map', 'Trial sites', ['Boston', 'Berlin', 'Bengaluru', 'São Paulo']),
  'health-insurance-payers': S('funnel', 'Digital claims', ['Claim started', 'Upload documents', 'Review', 'Approved', 'Paid']),
  // Commerce
  'e-commerce': S('funnel', 'Checkout funnel', ['Browse', 'Product page', 'Cart', 'Checkout', 'Paid']),
  'retail-and-omnichannel': S('flow', 'Omnichannel journey', ['Social ad', 'Web browse', 'App wishlist', 'Store pickup', 'Loyalty']),
  'fashion-and-apparel': S('heatmap', 'Product page', ['New season', 'Add to bag', 'Size guide', 'Reviews']),
  'food-delivery': S('map', 'Live orders', ['Kitchen', 'Courier hub', 'Rider', 'Customer']),
  'travel-and-hospitality': S('funnel', 'Booking funnel', ['Search', 'Dates', 'Room', 'Guest details', 'Booked']),
  'ticketing-and-events': S('triage', 'On-sale monitor', ['Bot queue burst', 'Scalper account cluster', 'Headless checkout', 'Card testing']),
  // Public & education
  'edtech-and-lms-systems': S('progress', 'Course progress', ['Module 1 · Basics', 'Module 2 · Practice', 'Module 3 · Project', 'Final quiz']),
  'higher-education': S('funnel', 'Applicant journey', ['Visit', 'Program page', 'Application', 'Documents', 'Enrolled']),
  'government-and-public-sector': S('audit', 'Service log', ['Benefit form submitted', 'Identity verified', 'Data stored in-country', 'Accessibility check passed', 'Service request closed']),
  'non-profits': S('ab', 'Donation page test', ['Story-led page', 'Impact-stats page'], { metric: 'Donation completion' }),
  'news-and-publishing': S('media', 'Reading depth', ['Headline', 'Intro', 'Paywall', 'Conclusion'], { variant: 'read' }),
  // Industrial
  logistics: S('map', 'Fleet routes', ['Warehouse', 'Cross-dock', 'Hub', 'Customer']),
  manufacturing: S('flow', 'Production line', ['Cut', 'Weld', 'Paint', 'QA', 'Pack']),
  automotive: S('dashboard', 'Connected car app', ['App sessions', 'Remote starts', 'Service bookings', 'Unlock', 'Climate', 'Charge', 'Locate']),
  'energy-and-utilities': S('map', 'Field crews', ['Substation', 'Crew base', 'Solar farm', 'Outage']),
  'real-estate-and-proptech': S('heatmap', 'Listing page', ['3BR loft · Downtown', 'Book a tour', 'Floor plan', 'Photo gallery']),
  'aviation-and-airlines': S('map', 'Flight network', ['DEL', 'DXB', 'LHR', 'JFK']),
  // Product & growth
  'product-led-growth': S('funnel', 'Activation funnel', ['Sign up', 'Create project', 'Invite team', 'Aha moment', 'Paid']),
  'user-onboarding-optimization': S('progress', 'Onboarding checklist', ['Create account', 'Connect data', 'First dashboard', 'Invite teammate']),
  'feature-launch-measurement': S('dashboard', 'Launch tracker', ['Adopters', 'Weekly usage', 'Retention', 'Discovered', 'Tried', 'Adopted', 'Habit']),
  'pricing-page-optimization': S('heatmap', 'Pricing page', ['Plans & pricing', 'Start free trial', 'Compare plans', 'FAQ']),
  'conversion-rate-optimization': S('heatmap', 'Landing page', ['Grow faster', 'Get started', 'Watch demo', 'Customer logos']),
  'a-b-testing-and-experimentation': S('ab', 'Experiment', ['Control', 'Variant B'], { metric: 'Sign-up rate' }),
  'churn-prevention': S('gauge', 'Churn early warning', ['Logins down 40%', 'Seats unused', 'Support escalations', 'Champion left'], { metric: 'Health score' }),
  'customer-health-scoring': S('gauge', 'Health score', ['Product usage', 'Support tickets', 'Billing status', 'NPS'], { metric: 'Health score' }),
  'product-analytics-for-pms': S('dashboard', 'Product overview', ['Weekly active users', 'D30 retention', 'Feature usage', 'Search', 'Export', 'Share', 'Comments']),
  'mobile-app-engagement': S('dashboard', 'App engagement', ['DAU / MAU', 'Session length', 'Push opens', 'Home', 'Feed', 'Profile', 'Settings']),
  'search-and-discovery-analytics': S('heatmap', 'Search results', ['“running shoes”', 'Top result', 'Filters', 'Load more']),
  // Workforce & HR
  'hr-and-payroll-systems': S('flow', 'Payroll cycle', ['Timesheet', 'Approval', 'Payroll run', 'Payslip']),
  'employee-productivity-analytics': S('activity', 'Team activity', ['Design', 'Engineering', 'Sales', 'Support'], { legend: ['Active', 'Idle', 'Away'] }),
  'remote-workforce-management': S('map', 'Distributed teams', ['Bengaluru', 'Berlin', 'Austin', 'Sydney']),
  'digital-adoption-platforms': S('progress', 'Tool adoption', ['CRM basics', 'Pipeline updates', 'Reports', 'Automations']),
  'call-center-performance': S('activity', 'Agent desktop', ['Agent Priya', 'Agent Marco', 'Agent Lena', 'Agent Sam'], { legend: ['Talk', 'Hold', 'Wrap-up'] }),
  'employee-onboarding': S('progress', 'New-hire journey', ['Laptop & accounts', 'HR paperwork', 'Team tools', 'First project']),
  'software-license-optimization': S('dashboard', 'License usage', ['Seats paid', 'Seats active', 'Reclaimable', 'Design', 'Chat', 'Video', 'Tickets']),
  'training-and-certification-tracking': S('progress', 'Certification', ['Security basics', 'Data privacy', 'Manager essentials', 'Final exam']),
  'shift-and-scheduling-analytics': S('activity', 'Shift coverage', ['Morning', 'Day', 'Evening', 'Night'], { legend: ['Scheduled', 'Swapped', 'Open'] }),
  // Security & compliance
  'enterprise-it-security': S('triage', 'Threat monitor', ['Unusual download', 'New-device login', 'Off-hours access', 'USB transfer']),
  'insider-risk-detection': S('gauge', 'Insider risk', ['Mass file access', 'Off-hours activity', 'Resignation signals', 'Personal cloud upload'], { metric: 'Trust score' }),
  'fraud-detection': S('triage', 'Fraud triage', ['Account takeover', 'Card testing', 'Impossible travel', 'Promo abuse']),
  'bot-and-abuse-prevention': S('triage', 'Bot shield', ['Headless browser', 'Credential stuffing', 'Scraper burst', 'Fake sign-ups']),
  'compliance-auditing': S('audit', 'Audit trail', ['Admin role granted', 'Records exported', 'Policy acknowledged', 'Access reviewed', 'Evidence pack built']),
  'gdpr-and-privacy-operations': S('audit', 'Privacy operations', ['Consent captured', 'Access request received', 'Personal data located', 'PII masked', 'Request fulfilled']),
  'sox-controls-monitoring': S('audit', 'SOX controls', ['Journal entry posted', 'Segregation check', 'Approval verified', 'Access revoked', 'Control passed']),
  'zero-trust-analytics': S('gauge', 'Session risk', ['Device posture', 'Location', 'Behaviour baseline', 'Access pattern'], { metric: 'Trust score' }),
  'privileged-access-monitoring': S('audit', 'Admin sessions', ['Privileged session started', 'Production DB query', 'Config changed', 'Session recorded', 'Session closed']),
  // Operations
  'business-process-automation': S('flow', 'Automation', ['Trigger', 'Enrich', 'Route', 'Approve', 'Done']),
  'incident-response-automation': S('flow', 'Incident response', ['Detect', 'Page on-call', 'Diagnose', 'Fix', 'Review']),
  'internal-tools-analytics': S('heatmap', 'Order admin', ['Order #48213', 'Issue refund', 'Search orders', 'Bulk edit']),
  'erp-usage-analytics': S('flow', 'Procure to pay', ['Create PO', 'Approve', 'Goods receipt', 'Invoice match', 'Pay']),
  'it-service-management': S('chat', 'Service portal', ['My VPN keeps dropping', 'Try this: reset your network profile (2 steps)', 'Fixed, thanks!', 'Resolved without a ticket ✓']),
  'process-mining': S('flow', 'Order to cash', ['Order', 'Credit check', 'Pick', 'Ship', 'Invoice']),
  'operational-dashboards': S('dashboard', 'Ops board', ['Orders / min', 'Error rate', 'Active users', 'EU', 'US', 'APAC', 'LATAM']),
  'release-quality-monitoring': S('ab', 'Release health', ['v4.1 (previous)', 'v4.2 (new)'], { metric: 'Error-free sessions' }),
  'performance-and-web-vitals': S('gauge', 'Web vitals', ['LCP 1.9 s', 'INP 120 ms', 'CLS 0.04', 'TTFB 0.4 s'], { metric: 'Performance score' }),
  'data-team-enablement': S('flow', 'Data pipeline', ['Events', 'Clean', 'Model', 'Warehouse', 'BI']),
  // Customer experience
  'customer-support-deflection': S('chat', 'Help centre', ['How do I export my data?', 'Here’s a 2-step guide: Settings → Export', 'That worked, thanks!', 'Ticket deflected ✓']),
  'voice-of-customer': S('chat', 'Feedback + behaviour', ['NPS 9 · “Love the new reports”', 'Linked: opened Reports 14× this week', 'NPS 4 · “Export is confusing”', 'Linked: 3 failed exports today']),
  'accessibility-insights': S('heatmap', 'Account settings', ['Account settings', 'Save changes', 'Keyboard trap', 'Low-contrast link']),
  'customer-journey-orchestration': S('flow', 'Journey', ['Browse', 'Cart abandoned', 'Email', 'Push', 'Purchase']),
  personalization: S('market', 'Audience matching', ['Bargain hunters', 'New visitors', 'Loyal fans', 'Deals banner', 'Welcome tour', 'Early access'], { sides: ['Audiences', 'Experiences'] }),
  'account-based-analytics': S('dashboard', 'Account roll-up', ['Active accounts', 'Engaged seats', 'Expansion signals', 'Acme', 'Globex', 'Initech', 'Umbrella']),
  'customer-success-operations': S('gauge', 'Account health', ['Weekly logins', 'Open tickets', 'Renewal in 45 days', 'Feature adoption'], { metric: 'Health score' }),
  'loyalty-program-analytics': S('progress', 'Loyalty tiers', ['Bronze', 'Silver', 'Gold', 'Platinum']),
  'checkout-optimization': S('funnel', 'Checkout', ['Cart', 'Shipping', 'Payment', 'Review', 'Paid']),
  'self-service-portal-analytics': S('heatmap', 'Customer portal', ['My account', 'Pay bill', 'Download invoice', 'Contact support']),
};

const FALLBACK: Record<string, SceneSpec> = {
  'Security & Compliance': S('triage', 'Threat monitor', ['Anomalous access', 'New-device login', 'Data export spike', 'Policy violation']),
  Operations: S('flow', 'Workflow', ['Capture', 'Understand', 'Predict', 'Automate']),
  'Workforce & HR': S('activity', 'Team activity', ['Team A', 'Team B', 'Team C', 'Team D'], { legend: ['Active', 'Idle', 'Away'] }),
};

export function sceneFor(slug: string, group: string, name: string): SceneSpec {
  return SOLUTION_SCENES[slug] ?? FALLBACK[group] ?? S('dashboard', name, ['Active users', 'Adoption', 'Conversion', 'Web', 'iOS', 'Android', 'API']);
}
