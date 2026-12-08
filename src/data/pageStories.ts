import { featuresData } from './featuresData';
import { solutionsData } from './solutionsData';
import { integrationsData } from './integrationsData';

/**
 * A rich editorial section shown near the end of every page (same layout as the home page's
 * "Enterprise analytics, built for India" block): eyebrow, two-part heading, two paragraphs, a link
 * and four short points. Core pages are matched exactly; detail pages use a template with their name.
 */
export type PageStory = {
  eyebrow: string;
  title: [string, string];
  paras: [string, string];
  link: { label: string; to: string };
  items: { title: string; text: string }[];
};

const EXACT: Record<string, PageStory> = {
  '/about': {
    eyebrow: 'How we work',
    title: ['A company built around ', 'your outcomes'],
    paras: [
      'Activity Analytics started inside an enterprise IT team that could not answer a simple question: what are people actually doing in our tools? The same idea still drives every decision. Capture everything once, explain it clearly and help teams act on it without waiting for an analyst.',
      'Our engineering, data science and customer success teams work closely with customers in India and around the world. Every roadmap item starts with a customer problem and ends with a measurable result, which is why most of our features come directly from customer conversations.',
    ],
    link: { label: 'Meet the team and open roles', to: '/careers' },
    items: [
      { title: 'Customer-led roadmap', text: 'Every quarter we review feature requests, support tickets and usage data with customers before deciding what to build next.' },
      { title: 'Security from day one', text: 'SOC 2 Type II and ISO 27001 controls are part of how we ship, with independent audits every year.' },
      { title: 'Local presence', text: 'Teams in India keep support, onboarding and billing in your time zone and your language.' },
      { title: 'Open by default', text: 'A public changelog, status page and documentation, so you always know what changed and why.' },
    ],
  },
  '/contact-us': {
    eyebrow: 'Before you reach out',
    title: ['Get the right answer ', 'the first time'],
    paras: [
      'Tell us a little about your product, the platforms you use and what you want to measure. With that context, the right specialist (a solutions engineer, support engineer or compliance lead) picks up your request, so you never have to explain it twice.',
      'Existing customers get the fastest response by writing from their work email or by opening a ticket from inside the dashboard, where your workspace details are attached automatically.',
    ],
    link: { label: 'Browse the documentation', to: '/docs' },
    items: [
      { title: 'Sales and demos', text: 'A solutions engineer prepares a demo around your industry, platforms and goals, usually within one business day.' },
      { title: 'Technical support', text: 'Support engineers in India troubleshoot SDK, data and dashboard issues by phone, email or screen share.' },
      { title: 'Security and legal', text: 'Our compliance team returns security questionnaires, DPAs and audit reports for procurement reviews.' },
      { title: 'Partnerships', text: 'Agencies, resellers and technology partners are matched with a partner manager in their region.' },
    ],
  },
  '/careers': {
    eyebrow: 'Life at Activity Analytics',
    title: ['Do the best work of ', 'your career'],
    paras: [
      'We are a product company first. Engineers talk to customers, designers read support tickets and everyone can see how their work changes the numbers. Teams are small, decisions are written down, and time is set aside every quarter for learning and improving the platform.',
      'We hire for curiosity and ownership rather than a perfect CV. Many of our best people joined from other industries and grew quickly with mentoring, a learning budget and real responsibility from their first month.',
    ],
    link: { label: 'Read about our values', to: '/about' },
    items: [
      { title: 'Meaningful ownership', text: 'Each team owns a product area end to end, from discovery and design through to launch and support.' },
      { title: 'Growth and learning', text: 'An annual learning budget, internal tech talks and mentoring from senior engineers and leaders.' },
      { title: 'Flexible working', text: 'Hybrid and remote options, flexible hours and support to set up a productive home workspace.' },
      { title: 'Health and wellbeing', text: 'Medical cover for you and your family, paid time off and a culture that respects evenings and weekends.' },
    ],
  },
  '/pricing': {
    eyebrow: 'Choosing a plan',
    title: ['Pricing that ', 'grows with you'],
    paras: [
      'Most teams start on the free Starter plan to instrument one product and prove value with a few dashboards. When you need AI anomaly detection, session replay or automated workflows, the Growth plan adds them with usage-based pricing, so you never pay for capacity you do not use.',
      'Enterprise plans add single sign-on, SCIM provisioning, data residency, customer-managed keys and a dedicated success team. Indian businesses are billed in rupees with GST-compliant invoices.',
    ],
    link: { label: 'Talk to sales about your volume', to: '/contact-us' },
    items: [
      { title: 'No surprise bills', text: 'Usage alerts at 50%, 80% and 100% of your plan, with a soft limit instead of dropped events.' },
      { title: 'Free migration', text: 'Our team helps move tracking plans and history from your current analytics tool at no extra cost.' },
      { title: 'Discounts', text: 'Annual billing saves 20%, with programmes for startups, education and non-profit organisations.' },
      { title: 'Cancel anytime', text: 'Monthly plans can be cancelled from the dashboard, and you can export all of your data at any time.' },
    ],
  },
  '/features': {
    eyebrow: 'One platform',
    title: ['Everything works ', 'better together'],
    paras: [
      'Each feature is useful on its own, but the real value comes from how they connect. The same event that powers a funnel also feeds session replay, anomaly detection, automated workflows and your warehouse, so every team works from one consistent version of the truth.',
      'Because data is captured once at the edge, adding a capability never means new tracking code. Switch on heatmaps, churn prediction or reverse ETL whenever you are ready, with historical data available from day one.',
    ],
    link: { label: 'See how the platform works', to: '/how-it-works' },
    items: [
      { title: 'Capture', text: 'Auto-capture every click, view and API call across web, mobile and backend, plus typed custom events.' },
      { title: 'Analyse', text: 'Funnels, journeys, cohorts and dashboards that update in seconds rather than overnight.' },
      { title: 'Predict', text: 'AI models flag anomalies, score churn risk and explain what changed in plain language.' },
      { title: 'Automate', text: 'Alerts, playbooks, webhooks and reverse ETL act on behaviour the moment it happens.' },
    ],
  },
  '/solutions': {
    eyebrow: 'Built for your industry',
    title: ['Answers to the questions ', 'your team asks'],
    paras: [
      'Every industry measures success differently. A bank cares about KYC completion and fraud signals, a hospital about appointment journeys and patient privacy, and a retailer about basket size and repeat visits. Our playbooks start from those questions, not from a blank dashboard.',
      'Each playbook includes a recommended tracking plan, ready-made dashboards, alert thresholds and compliance settings for your sector. Teams typically go live in two to four weeks and see measurable improvement within two quarters.',
    ],
    link: { label: 'Read customer stories', to: '/case-studies' },
    items: [
      { title: 'Industry templates', text: 'Prebuilt dashboards and KPIs for SaaS, fintech, healthcare, education, retail, logistics and more.' },
      { title: 'Role-based use cases', text: 'Views designed for product managers, HR leaders, security teams and operations managers.' },
      { title: 'Compliance built in', text: 'PCI DSS, HIPAA, GDPR and DPDP Act controls configured for regulated industries.' },
      { title: 'Expert onboarding', text: 'Solutions engineers with experience in your sector guide the rollout from kickoff to go-live.' },
    ],
  },
  '/integrations': {
    eyebrow: 'Developer experience',
    title: ['Install once, ', 'capture everything'],
    paras: [
      'Our SDKs are open source, typed and lightweight. A single install gives you auto-capture of page views, clicks, form interactions and errors, while a simple track call records the business events that matter, such as sign-ups, payments and approvals.',
      'Every SDK buffers events when the network drops and retries automatically, which matters for users on mobile networks across India. Events are validated against your tracking plan before they are stored, so bad data never reaches your dashboards.',
    ],
    link: { label: 'Start with the 5-minute quickstart', to: '/docs/quickstart-in-5-minutes' },
    items: [
      { title: 'Lightweight', text: 'Loaded asynchronously and batched in the background, so tracking never slows down your app.' },
      { title: 'Typed and validated', text: 'Types and schema validation catch tracking mistakes in development, not in production.' },
      { title: 'Privacy controls', text: 'Mask inputs, exclude elements and respect consent signals with a few lines of configuration.' },
      { title: 'Destinations', text: 'Send enriched events to Slack, warehouses, CRMs, support tools and webhooks.' },
    ],
  },
  '/docs': {
    eyebrow: 'Learning paths',
    title: ['From first event to ', 'expert in a week'],
    paras: [
      'New to Activity Analytics? Start with the quickstart to send your first events in about five minutes, then follow the guides to build a funnel, set up alerts and share a dashboard with your team. Each guide lists prerequisites, steps and how to check that everything works.',
      'Developers can go straight to the SDK and API references, which include copy-ready code samples, request and response examples and error codes. Everything is searchable, so press Ctrl + K at any time to find a page.',
    ],
    link: { label: 'Open the quickstart', to: '/docs/quickstart-in-5-minutes' },
    items: [
      { title: 'Getting started', text: 'Install an SDK, identify users and see live events on your first dashboard.' },
      { title: 'SDK guides', text: 'Framework-specific setup for React, Next.js, Flutter, Node.js, Python, Java and more.' },
      { title: 'API reference', text: 'Endpoints for ingest, analytics queries, workflows and administration, with examples.' },
      { title: 'Guides and tutorials', text: 'Step-by-step recipes for funnels, anomaly alerts, warehouse exports and automation.' },
    ],
  },
  '/security': {
    eyebrow: 'Trust by design',
    title: ['Your data, ', 'protected at every step'],
    paras: [
      'Security is not a separate product tier. Encryption, access controls, audit logging and privacy masking are part of every plan, and our controls are independently audited every year for SOC 2 Type II and ISO 27001.',
      'For Indian organisations, data can be stored and processed entirely in our India region, with consent and data-principal workflows aligned to the DPDP Act 2023. Global teams can choose EU or US regions with the same guarantees.',
    ],
    link: { label: 'Request our security pack', to: '/contact-us' },
    items: [
      { title: 'Privacy at the source', text: 'Sensitive fields are masked on the device, so personal data never leaves the user’s browser or app.' },
      { title: 'Access control', text: 'Single sign-on, SCIM, role-based permissions and IP allow-lists for every workspace.' },
      { title: 'Encryption', text: 'TLS in transit and AES-256 at rest, with customer-managed keys on Enterprise plans.' },
      { title: 'Audit trail', text: 'Every change to data, permissions and exports is recorded in an immutable audit log.' },
    ],
  },
  '/architecture': {
    eyebrow: 'Under the hood',
    title: ['Engineered for ', 'scale and reliability'],
    paras: [
      'Events arrive at the nearest edge location, where they are validated, enriched with identity and context, and written to a durable queue within milliseconds. From there, streaming processors update dashboards, score events with AI models and trigger workflows in real time.',
      'The platform processes more than four billion events a day across multiple regions. Every component is redundant, deployments roll out gradually, and automatic failover keeps ingest running even when an entire availability zone goes offline.',
    ],
    link: { label: 'Check live system status', to: '/status' },
    items: [
      { title: 'Edge ingest', text: 'A global edge network accepts events in about four milliseconds at the 50th percentile.' },
      { title: 'Stream processing', text: 'Exactly-once processing with replay, so no event is lost or counted twice.' },
      { title: 'Columnar storage', text: 'Fast analytical queries over billions of events, with configurable retention.' },
      { title: 'Open data', text: 'Continuous sync to your warehouse and reverse ETL back into your business tools.' },
    ],
  },
  '/how-it-works': {
    eyebrow: 'From install to impact',
    title: ['Simple to start, ', 'powerful as you grow'],
    paras: [
      'You add one SDK or script tag, and every interaction is captured straight away. There is no tracking plan to write first: auto-capture fills your dashboards from day one, and you add custom business events whenever you need them.',
      'As usage grows, the same data powers funnels, AI insights, alerts and automated workflows. Teams usually start with one product and one outcome, prove the value within weeks and then roll out to other products and departments.',
    ],
    link: { label: 'Try the live demo', to: '/demo' },
    items: [
      { title: 'Install', text: 'Add the SDK to your web, mobile or backend app in about ten minutes.' },
      { title: 'Capture', text: 'Every interaction is recorded, enriched and privacy-masked automatically at the edge.' },
      { title: 'Understand', text: 'Dashboards, funnels and AI insights explain what users do and why.' },
      { title: 'Act', text: 'Alerts, playbooks and integrations respond to behaviour in real time.' },
    ],
  },
  '/demo': {
    eyebrow: 'Get more from the demo',
    title: ['See it with ', 'your own data'],
    paras: [
      'The interactive demo uses realistic sample data from an HR portal, so you can click through dashboards, funnels, journeys and alerts exactly as your team would. Nothing you do affects real data, so feel free to experiment.',
      'When you are ready, a solutions engineer can run a guided session using data from your own product. Most teams leave that call with a tracking plan, a first dashboard and a clear view of the results they can expect.',
    ],
    link: { label: 'Book a guided demo', to: '/contact-us' },
    items: [
      { title: 'Sample workspace', text: 'A fully populated workspace with dashboards, cohorts, replays and workflows to explore.' },
      { title: 'Guided tour', text: 'Short walkthroughs highlight the features teams use most in their first month.' },
      { title: 'Your use case', text: 'A follow-up demo tailored to your industry, platforms and goals.' },
      { title: 'Free trial', text: 'Start a 14-day Growth trial and connect your own product in about ten minutes.' },
    ],
  },
  '/partners': {
    eyebrow: 'Grow together',
    title: ['A partner programme ', 'that rewards results'],
    paras: [
      'Agencies, consultancies, resellers and technology companies partner with us to bring behaviour analytics to their clients. Partners receive training, sandbox workspaces, co-marketing support and a dedicated partner manager who helps close deals and plan implementations.',
      'Many of our partners in India help enterprises meet DPDP Act requirements while modernising their analytics, and the partner portal makes it simple to register deals, track commissions and find sales material.',
    ],
    link: { label: 'Apply to become a partner', to: '/contact-us' },
    items: [
      { title: 'Referral partners', text: 'Earn a commission for every qualified customer you introduce, with no implementation commitment.' },
      { title: 'Solution partners', text: 'Implement and manage analytics for clients, with certification and technical support.' },
      { title: 'Technology partners', text: 'Build integrations with our APIs and get listed in the integrations directory.' },
      { title: 'Partner resources', text: 'Sandbox workspaces, sales playbooks, training and co-branded marketing material.' },
    ],
  },
  '/case-studies': {
    eyebrow: 'What customers achieve',
    title: ['Results you can ', 'measure'],
    paras: [
      'Our customers include SaaS companies, banks, insurers, hospitals, EdTech platforms and retailers of every size. Each story explains the problem they faced, how they rolled out the platform and the numbers that changed as a result.',
      'Common outcomes include faster onboarding, higher conversion, fewer support tickets and less manual reporting. Most teams see their first measurable improvement within two quarters of going live.',
    ],
    link: { label: 'Start your own story', to: '/signup' },
    items: [
      { title: 'Higher conversion', text: 'Funnels and session replay reveal the steps where users drop off, so teams can fix them.' },
      { title: 'Lower churn', text: 'Churn scores and automated playbooks help success teams reach at-risk accounts early.' },
      { title: 'Less manual work', text: 'Scheduled dashboards and alerts replace hours of spreadsheet reporting every week.' },
      { title: 'Easier compliance', text: 'Audit logs, masking and data residency simplify regulatory and security reviews.' },
    ],
  },
  '/status': {
    eyebrow: 'Our reliability promise',
    title: ['Transparent about ', 'every incident'],
    paras: [
      'This page shows the live health of ingest, processing, dashboards, APIs and integrations in every region. Our monitoring checks each component every minute from multiple locations, and the on-call team is alerted before most customers notice a problem.',
      'When something does go wrong, we post updates here until it is resolved and publish a post-incident review explaining the cause and what we changed to prevent it happening again.',
    ],
    link: { label: 'Contact support', to: '/contact-us' },
    items: [
      { title: 'Real-time monitoring', text: 'Synthetic checks from multiple regions every minute, around the clock.' },
      { title: 'Incident updates', text: 'Regular updates during an incident, by email or webhook if you subscribe.' },
      { title: 'Post-incident reviews', text: 'Clear write-ups of root cause, impact and the fixes we put in place.' },
      { title: 'Uptime SLA', text: '99.99% uptime commitment with service credits on Enterprise plans.' },
    ],
  },
  '/ama': {
    eyebrow: 'Why we answer in public',
    title: ['Open answers build ', 'trust'],
    paras: [
      'Buying analytics software is a big decision, and the most useful answers often come from the people who build it. Ask Me Anything gives every visitor, customer and job seeker a direct line to our founders, engineers and specialists, without sales calls or forms full of fields.',
      'Questions that help many people are answered on this page, so the next person with the same doubt finds the answer straight away. Anonymous questions are welcome: what matters is the question, not who asked it.',
    ],
    link: { label: 'Talk to our team directly', to: '/contact-us' },
    items: [
      { title: 'No sign-up', text: 'Ask without creating an account or sharing a phone number.' },
      { title: 'Anonymous option', text: 'Switch on anonymous mode and your name is never collected.' },
      { title: 'Expert answers', text: 'Every answer is written by the team responsible for that area.' },
      { title: 'Public by design', text: 'Selected answers stay on this page for everyone to read.' },
    ],
  },
  '/recognition': {
    eyebrow: 'Trust you can verify',
    title: ['Recognition backed by ', 'evidence'],
    paras: [
      'Badges are only useful when there is proof behind them. Every certification on this page is issued by an accredited third-party auditor or backed by a contract you can read before you sign, such as our Data Processing Agreement or Business Associate Agreement.',
      'Banks, hospitals, ed-tech platforms and government suppliers in India rely on these audits during procurement. Our security team shares reports, completes questionnaires and joins review calls so that approval takes days rather than months.',
    ],
    link: { label: 'Talk to our security team', to: '/contact-us' },
    items: [
      { title: 'Audited every year', text: 'SOC 2 Type II covers a rolling twelve months and is repeated annually.' },
      { title: 'Certified ISMS', text: 'ISO/IEC 27001 surveillance audits every year, recertification every three.' },
      { title: 'India-first privacy', text: 'In-country processing in Mumbai and DPDP consent tooling built in.' },
      { title: 'Honest ratings', text: 'The 4.8 / 5 score averages every survey response, not a selection.' },
    ],
  },
  '/deals': {
    eyebrow: 'Offers made for Indian teams',
    title: ['Save more as you ', 'grow'],
    paras: [
      'Our offers are designed for the way Indian companies buy software: annual budgets approved once a year, GST invoices in rupees and a clear migration plan before anyone signs. Every offer on this page can be combined with a free 14-day trial, so your team can test the platform on real data first.',
      'Switching tools is usually the biggest hidden cost, so our engineers move your existing events, dashboards and funnels for you at no charge. Startups and educational institutions also get extra free events while they grow.',
    ],
    link: { label: 'Compare plans and pricing', to: '/pricing' },
    items: [
      { title: 'Annual saving', text: '20% off Growth and Enterprise when you pay yearly, invoiced in INR with GST.' },
      { title: 'Free migration', text: 'Our engineers move your events, dashboards and funnels from your current tool.' },
      { title: 'Startup programme', text: 'Extra free events and founder-friendly pricing for early-stage teams.' },
      { title: 'Education pricing', text: 'Special rates for schools, colleges and ed-tech research teams.' },
    ],
  },
  '/sitemap': {
    eyebrow: 'Finding your way',
    title: ['Every page, ', 'one place'],
    paras: [
      'This sitemap lists every page on the site, grouped by section: the platform, features, industry solutions, SDKs and integrations, documentation, customer stories and legal policies.',
      'If you are not sure where to start, the features overview and the 5-minute quickstart are the most popular first stops. You can also press Ctrl + K anywhere on the site to search every page.',
    ],
    link: { label: 'Explore all features', to: '/features' },
    items: [
      { title: 'Platform', text: 'How it works, architecture, pricing, security and the live demo.' },
      { title: 'Product', text: 'Every feature and industry solution, each with its own detailed page.' },
      { title: 'Developers', text: 'SDKs, integrations, API reference, guides and the changelog.' },
      { title: 'Company', text: 'About us, careers, partners, customer stories and legal policies.' },
    ],
  },
};

const nameOf = <T extends { slug: string; name: string }>(list: T[], slug: string) => list.find((x) => x.slug === slug)?.name;

function fromTemplate(path: string): PageStory | undefined {
  const [, section, slug] = path.split('/');
  if (!slug) return undefined;

  if (section === 'features') {
    const n = nameOf(featuresData, slug) ?? 'This feature';
    return {
      eyebrow: `Getting value from ${n}`,
      title: ['Put ', `${n} to work`],
      paras: [
        `${n} is available to every team that uses Activity Analytics, with no extra tracking code. It works with data from all of our SDKs, respects the privacy masking and access rules you have configured, and its results can be shared in dashboards, alerts and through the API.`,
        `Most customers switch on ${n} during their first week, start with one product or team, and expand once they have seen the impact. Our support engineers in India and the step-by-step guides in our documentation help at every stage.`,
      ],
      link: { label: 'Explore all features', to: '/features' },
      items: [
        { title: 'Quick setup', text: 'Turn it on from the dashboard and see results from your existing data within minutes.' },
        { title: 'Works everywhere', text: 'Consistent results across web, mobile and backend events from every SDK.' },
        { title: 'Privacy respected', text: 'Masking, consent and role-based access apply automatically to every view.' },
        { title: 'Connected', text: 'Share results in dashboards, trigger alerts and export through the API or your warehouse.' },
      ],
    };
  }
  if (section === 'solutions') {
    const n = nameOf(solutionsData, slug) ?? 'your team';
    return {
      eyebrow: 'A proven rollout plan',
      title: ['Go live in four weeks for ', n],
      paras: [
        `Rolling out Activity Analytics for ${n} follows a simple, proven plan. We start with the two or three outcomes that matter most, instrument the journeys behind them and agree on a baseline, so everyone can see the improvement once changes go live.`,
        'Your solutions engineer brings dashboards, alert thresholds and compliance settings that have worked for similar organisations, and adapts them to your products and processes. Most teams are fully live within a month.',
      ],
      link: { label: 'Book a planning session', to: '/contact-us' },
      items: [
        { title: 'Week 1: Instrument', text: 'Install the SDKs, enable auto-capture and confirm privacy masking and consent settings.' },
        { title: 'Week 2: Baseline', text: 'Build the core dashboards and record four-week baselines for each target outcome.' },
        { title: 'Week 3: Automate', text: 'Set alerts and workflows so the right team hears about problems in real time.' },
        { title: 'Week 4: Expand', text: 'Review early results with stakeholders and plan the next products and teams.' },
      ],
    };
  }
  if (section === 'integrations') {
    const n = nameOf(integrationsData, slug) ?? 'This SDK';
    return {
      eyebrow: `${n} in production`,
      title: ['Production-ready tracking for ', n],
      paras: [
        `The ${n} integration is maintained by our engineering team and tested against every supported version before release. Install it, add your project key and auto-capture starts straight away, with custom events available through a simple, typed API.`,
        'Events are batched and compressed to keep network usage low, buffered when users go offline and retried automatically, so you get complete data even on slow or unreliable connections.',
      ],
      link: { label: 'Read the developer docs', to: '/docs' },
      items: [
        { title: 'Auto-capture', text: 'Screens, clicks, form interactions and errors recorded without manual tracking code.' },
        { title: 'Offline-safe', text: 'Events are queued locally during network drops and sent in order when the connection returns.' },
        { title: 'Typed events', text: 'Define business events once and get validation and autocomplete in your editor.' },
        { title: 'Privacy controls', text: 'Mask fields, exclude elements and honour consent from configuration, not code changes.' },
      ],
    };
  }
  if (section === 'case-studies') {
    return {
      eyebrow: 'Apply these lessons',
      title: ['Get similar results ', 'for your team'],
      paras: [
        'Every customer story follows a similar pattern: choose one outcome that matters, measure it properly, make a change and prove the result. The tools are the same for every team; what makes the difference is focus and a clear baseline.',
        'Our solutions engineers can walk you through how this customer approached their rollout and suggest a plan for your own products, platforms and goals.',
      ],
      link: { label: 'Talk to a solutions engineer', to: '/contact-us' },
      items: [
        { title: 'Pick one outcome', text: 'Start with a single goal such as onboarding completion, conversion or support volume.' },
        { title: 'Instrument quickly', text: 'Auto-capture provides history from day one while you add key business events.' },
        { title: 'Share early wins', text: 'Dashboards and weekly digests keep stakeholders informed and engaged.' },
        { title: 'Automate the fix', text: 'Turn insights into alerts and playbooks so improvements continue without manual effort.' },
      ],
    };
  }
  if (section === 'legal') {
    return {
      eyebrow: 'Our privacy commitments',
      title: ['Clear policies, ', 'honest practices'],
      paras: [
        'We write our policies to be understood, not just to satisfy lawyers. Each one explains what we do with data, why we do it and the choices available to you and to the people who use your products.',
        'Our practices are aligned with GDPR and India’s Digital Personal Data Protection Act 2023, and we review every policy at least once a year or whenever our services change in a meaningful way.',
      ],
      link: { label: 'Ask a privacy question', to: '/contact-us' },
      items: [
        { title: 'Data minimisation', text: 'We collect only what is needed to run the service and help you mask everything else.' },
        { title: 'Your choice of region', text: 'Store and process data in India, the EU or the US to meet residency requirements.' },
        { title: 'Data-principal rights', text: 'Tools to export, correct or delete personal data on request, at any time.' },
        { title: 'Advance notice', text: 'Material changes to these policies are announced to customers before they take effect.' },
      ],
    };
  }
  if (section === 'docs') {
    return {
      eyebrow: 'Keep going',
      title: ['Next steps with ', 'Activity Analytics'],
      paras: [
        'Once this guide is working, the best next step is usually to connect one more data source or share your first dashboard with the team who will act on it. Small, visible wins build momentum far faster than a perfect tracking plan.',
        'If you get stuck, our support engineers in India answer questions by email and phone during IST business hours, and the community forum is active around the clock.',
      ],
      link: { label: 'Back to all documentation', to: '/docs' },
      items: [
        { title: 'Verify your data', text: 'Use the live event stream to confirm events arrive with the right properties.' },
        { title: 'Build a dashboard', text: 'Turn your new events into a chart and share it with your team.' },
        { title: 'Set an alert', text: 'Get notified in Slack or by email when a key metric changes unexpectedly.' },
        { title: 'Get help', text: 'Contact support or search the docs with Ctrl + K whenever you need an answer.' },
      ],
    };
  }
  return undefined;
}

export function pageStoryFor(path: string): PageStory | undefined {
  const p = path.replace(/\/+$/, '') || '/';
  return EXACT[p] ?? fromTemplate(p);
}
