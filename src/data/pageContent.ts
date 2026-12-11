import { TRIAL_LABEL, PAID_PLAN_NAMES, PRICE_FROM } from './plans.config';
/**
 * Long-form copy and page-specific FAQs for core pages that do not use the deep-dive engine
 * (home, contact, careers, demo, status, sitemap, legal, auth and 404). Rendered by <PageContent />.
 */
export interface PageCopy {
  eyebrow: string;
  title: string;
  intro: string[];
  highlights: { title: string; text: string }[];
  checklistTitle?: string;
  checklist?: string[];
  faqs: { q: string; a: string; category?: string }[];
}

const SUPPORT_FAQ = { q: 'How do I reach a person quickly?', a: 'Call +91 20 4855 9210 (Monday to Friday, 9:00 AM to 7:00 PM IST) or +91 98230 74512 for urgent production issues, or email support@vetra.oxo1.com. Paid plans include 24×7 coverage for Severity 1 incidents, and every ticket is answered by an engineer rather than a script.' };

export const PAGE_COPY: Record<string, PageCopy> = {
  home: {
    eyebrow: 'Why Activity Analytics',
    title: 'Insight that drives action',
    intro: [
      'Activity Analytics, the platform behind vetra.oxo1.com, captures every meaningful interaction across your web apps, mobile apps and backend services, then turns it into answers your teams can trust. Instead of combining a tag manager, a replay tool, a product-analytics suite and a pile of SQL, product, engineering, operations and leadership teams work from one trusted, well-managed event stream.',
      'Auto-capture records clicks, inputs, page views, route changes and API calls without hand-written tracking code. Edge gateways in 42 locations add identity, account, device and consent details to each event in under five milliseconds, and check it against your schemas before it is stored. Because the data is clean at the source, dashboards, funnels and AI-driven anomaly detection are accurate from the first day.',
      'Insight is only useful when it leads to action. Activity Analytics routes alerts to Slack, Microsoft Teams and PagerDuty, triggers playbooks and webhooks, and syncs behaviour data into your CRM, support desk and warehouse. Teams use it to raise conversion, cut churn, stop fraud, measure genuine engagement and remove repetitive manual work, all with privacy controls that pass enterprise security reviews.',
    ],
    highlights: [
      { title: 'Capture everything once', text: 'Typed SDKs for 70+ frameworks and platforms, zero-code auto-capture and on-device PII masking give you complete, compliant coverage without a long queue of tagging work.' },
      { title: 'Analyse in real time', text: 'Funnels, journeys, cohorts, retention, heatmaps and session replay update within seconds, and natural-language queries turn questions into verified SQL and charts.' },
      { title: 'Predict with AI', text: 'Models trained on your own data flag anomalies, score churn and conversion intent, and explain the likely root cause so teams fix problems before customers notice.' },
      { title: 'Automate the response', text: 'Alerts, playbooks, webhooks and reverse ETL push insights into the tools where work already happens, turning analytics into measurable business outcomes.' },
    ],
    checklistTitle: 'Your first week',
    checklist: [
      'Install one SDK and see live events in under ten minutes',
      'Build an activation or checkout funnel from auto-captured events',
      'Connect Slack or Teams and receive your first anomaly alert',
      'Invite teammates with role-based access and SSO',
      'Stream events to your warehouse every minute',
      'Review session replays with sensitive fields masked',
    ],
    faqs: [
      { q: 'What is Activity Analytics?', a: 'Activity Analytics is a real-time user-behaviour analytics and workflow-automation platform. It captures interactions across web, mobile and server applications, analyses them with funnels, cohorts and AI, and triggers automated actions in the tools your teams already use.' },
      { q: 'How is it different from traditional product analytics tools?', a: 'Traditional tools depend on manual tagging and batch processing, so data is incomplete and hours old. Activity Analytics auto-captures every interaction, validates it at the edge in milliseconds, and combines analytics, session replay, AI anomaly detection and automation in one platform, removing the need for several separate tools.' },
      { q: 'How long does implementation take?', a: 'Most teams send their first events within ten minutes of installing the SDK and have production dashboards within a day. A full rollout with a typed tracking plan, identity matching across devices and automated workflows usually takes two to four weeks.' },
      { q: 'Is it suitable for companies in India?', a: 'Yes. Data can be stored in our India region, the support team works in IST, invoices are issued in INR with GST, and the platform meets the requirements of the Digital Personal Data Protection Act alongside GDPR, SOC 2 Type II and ISO 27001.' },
      { q: 'Will the SDK slow down my application?', a: 'No. The browser SDK is about 9KB gzipped, loads asynchronously and batches events during idle time, adding well under one millisecond of main-thread work. Server SDKs send events in the background, with retries and automatic slowdown under heavy load.' },
      { q: 'Can I try it before buying?', a: `Yes. Every workspace starts with a ${TRIAL_LABEL}, and the live demo lets you explore a fully interactive workspace with realistic sample data without signing up.` },
      { q: 'Which industries use Activity Analytics?', a: 'SaaS, fintech and banking, healthcare, e-commerce and retail, EdTech, logistics, manufacturing, HR and payroll, telecom and the public sector. Each solution page explains the workflows, events and results that are typical for that industry.' },
      SUPPORT_FAQ,
    ],
  },
  contact: {
    eyebrow: 'How We Work With You',
    title: 'A team that answers',
    intro: [
      'Every enquiry sent through this page is read by a person on our team in Pune, not an automated sorting system. Sales and solutions questions are answered within one business day, technical support tickets are acknowledged within four business hours, and production incidents on paid plans are picked up immediately, around the clock.',
      'If you are evaluating Activity Analytics, the fastest path is a 30-minute discovery call followed by a tailored demo built around your own product, stack and goals. We will review the journeys you care about most, show how auto-capture and AI anomaly detection would work on them, and leave you with a written implementation plan and a pricing estimate.',
      'Existing customers can reach the support team through this form or in-app chat. Please include your workspace ID, the affected SDK or integration and, where possible, a session replay link: it lets our engineers reproduce the issue in minutes instead of hours.',
    ],
    highlights: [
      { title: 'Sales & demos', text: 'Pricing, plan comparisons, procurement paperwork, security questionnaires and tailored product walkthroughs for your team.' },
      { title: 'Technical support', text: 'SDK installation, tracking-plan design, identity matching, data residency, integrations and anything that is not working as expected.' },
      { title: 'Partnerships', text: 'Technology integrations, consulting and implementation partners, resellers and agencies serving clients across India and beyond.' },
      { title: 'Security & compliance', text: 'SOC 2 Type II report, ISO 27001 certificate, DPDP Act and GDPR documentation, DPA and BAA requests and penetration-test summaries.' },
    ],
    checklistTitle: 'What to include in your message',
    checklist: [
      'Your company name, website and team size',
      'The products or platforms you want to track (web, mobile, backend)',
      'Approximate monthly active users or event volume',
      'Data residency or compliance requirements',
      'The outcome you want to improve first',
      'Preferred time slots for a call, in IST or your time zone',
    ],
    faqs: [
      { category: 'Setup & SDKs', q: 'How long does it take to get Vetra running?', a: 'Most teams send their first events in under ten minutes. Add the JavaScript snippet or install an SDK, and auto-capture starts recording clicks, page views, route changes and API calls without hand-written tracking code.' },
      { category: 'Setup & SDKs', q: 'Which platforms and SDKs do you support?', a: 'Vetra has SDKs for web (JavaScript and TypeScript), iOS, Android, React Native and Flutter, plus server-side SDKs for Node.js, Python, Go, Java and C#. A REST API for sending events and warehouse connectors cover everything else.' },
      { category: 'Setup & SDKs', q: 'Can I book a demo without talking to sales first?', a: 'Yes. Use the “Book a 30-min demo” button to pick a time directly. You will receive a calendar invite and a short questionnaire so our solutions engineers can tailor the walkthrough to your product.' },
      { category: 'Pricing & Plans', q: 'Is there a free trial?', a: `Every workspace starts with a ${TRIAL_LABEL}. After that, choose ${PAID_PLAN_NAMES}, billed monthly ${PRICE_FROM}. Need more than the largest plan? Talk to our team.` },
      { category: 'Pricing & Plans', q: 'Do you offer annual or startup discounts?', a: `We run programmes for startups, education and non-profits, and every offer can be combined with the ${TRIAL_LABEL}.` },
      { category: 'Pricing & Plans', q: 'What happens if we go over our event volume?', a: 'Nothing breaks. Vetra keeps collecting events and bills the extra usage at your tier rate. You can set hard caps and spend alerts in billing settings at any time.' },
      { category: 'Security & Support', q: 'How quickly will I get a response?', a: 'Sales and partnership enquiries are answered within one business day. Support tickets are acknowledged within four business hours, and Severity 1 incidents on paid plans receive a response within 30 minutes at any time.' },
      { category: 'Security & Support', q: 'Is Vetra secure and compliant?', a: 'Our controls are independently audited every year for SOC 2 Type II and ISO 27001. Vetra supports GDPR and DPDP, masks PII on the device, and offers data residency in India, the EU and the US.' },
      { category: 'Security & Support', q: 'Where do I send security questionnaires or an NDA?', a: 'Email them to support@vetra.oxo1.com with “Security review” in the subject line, or choose the Security review topic in the form. Our security team typically returns completed questionnaires within five business days, and we can sign your mutual NDA, or share ours, within one business day.' },
      { category: 'Security & Support', q: 'Do you offer support in Indian languages?', a: 'Our team supports customers in English and Hindi, and can arrange calls in Marathi, Tamil, Telugu and Kannada on request.' },
    ],
  },
  careers: {
    eyebrow: 'Life At Activity Analytics',
    title: 'Hard problems. Kind people.',
    intro: [
      'We are building the behaviour insights platform for modern software: infrastructure that captures billions of events a day, models that explain why behaviour changes, and automation that turns insight into action. Our engineering hub is in Pune, with teammates working remotely across India and in customer-facing roles around the world.',
      'Teams are small, independent and accountable for outcomes rather than tickets. Engineers talk to customers, designers ship code, and every role has a clear path to grow, whether that means deeper technical expertise or leading a team. We write things down, review each other’s work generously and make decisions in the open.',
      'Our interview process is designed to be fair and respectful of your time: an introductory call, one practical exercise that reflects real work, a conversation with the team you would join, and a final values conversation. Most candidates hear back within two weeks from first contact.',
    ],
    highlights: [
      { title: 'Engineering', text: 'Rust and Go data collection services, TypeScript SDKs, streaming pipelines, columnar storage and high-traffic React dashboards.' },
      { title: 'Data science & AI', text: 'Anomaly detection, churn and intent prediction, root-cause explanation and natural-language analytics at scale.' },
      { title: 'Product & design', text: 'Turning complex behavioural data into clear, useful interfaces for product, operations and executive teams.' },
      { title: 'Go-to-market', text: 'Solutions engineering, customer success, sales and developer relations for customers across India and internationally.' },
    ],
    faqs: [
      { q: 'Where is the team based?', a: 'Our main engineering hub is in Pune, Maharashtra, and most roles are open to remote candidates anywhere in India. Some customer-facing roles are based in Mumbai, Bengaluru or overseas.' },
      { q: 'What does the interview process look like?', a: 'An introductory call with the hiring manager, a practical take-home or pairing exercise that reflects real work, a team conversation and a final values discussion. We share feedback at every stage and aim to finish within two weeks.' },
      { q: 'Do you hire freshers and interns?', a: 'Yes. We run a six-month internship programme twice a year for final-year students and recent graduates in engineering, data science and design, with mentorship and a clear path to a full-time offer.' },
      { q: 'What benefits do you offer?', a: 'Comprehensive health insurance for you and your family, a learning budget, a home-office allowance, flexible hours, generous paid leave and meaningful equity for every full-time employee.' },
      { q: 'Can I apply if no listed role fits me?', a: 'Yes. Send your CV and a short note about what you would like to work on to careers@vetra.oxo1.com. We review every open application and reach out when a matching role opens.' },
      { q: 'Is the work culture remote-first?', a: 'We are remote-friendly with a strong office culture in Pune. Teams agree their own rhythm, most meet in person once or twice a week, and fully remote teammates join quarterly in-person team meetups.' },
    ],
  },
  demo: {
    eyebrow: 'About This Demo',
    title: 'How to read this page',
    intro: [
      'This workspace is set up with tracking exactly the way a real customer’s would be: an HR and payroll portal sends auto-captured and custom events through the Activity Analytics SDK, and every chart, funnel and alert you see is computed from that stream. The data is generated but realistic, based on usage patterns from production workspaces.',
      'Start with the overview dashboard to see active users, sessions and engagement trends. Then open the funnel view to find where employees abandon payroll or leave requests, and use the role filter to compare behaviour between employees, managers and HR administrators. The anomaly panel shows how AI flags unusual spikes and explains the likely cause.',
      'Finally, try the natural-language query box and the live event simulator. Ask questions in plain English, inspect the SQL that is generated, and send events into the pipeline to watch them flow through collection, context tagging and analysis in real time.',
    ],
    highlights: [
      { title: 'Dashboards', text: 'Active users, sessions, engagement time and feature adoption, updated in real time.' },
      { title: 'Funnels & journeys', text: 'See exactly where users drop off and which paths lead to success.' },
      { title: 'AI anomalies', text: 'Automatic detection of unusual behaviour with an explanation of the likely root cause.' },
      { title: 'Natural-language queries', text: 'Ask questions in plain English and get verified SQL and charts back.' },
    ],
    faqs: [
      { q: 'Is the demo data real?', a: 'No. It is generated sample data based on anonymised usage patterns from production workspaces, so it behaves realistically without exposing any customer information.' },
      { q: 'Do I need to sign up to use the demo?', a: 'No. The demo is fully interactive without an account. Create a free workspace when you want to see your own data.' },
      { q: 'Can I see a demo built on my own product?', a: 'Yes. Book a tailored demo from the contact page and our solutions engineers will walk through the journeys that matter to you, using your stack and goals.' },
      { q: 'Are all of these features included in the free trial?', a: 'Dashboards, funnels, auto-capture and alerts are included in the free trial. Higher limits come with larger plans, and SSO and custom agreements are available on request.' },
      { q: 'How do natural-language queries stay accurate?', a: 'Questions are translated into SQL against your approved schema, the query is validated before it runs, and the generated SQL is always shown so analysts can verify or edit it.' },
      SUPPORT_FAQ,
    ],
  },
  status: {
    eyebrow: 'Reliability',
    title: 'Always on. Always fast.',
    intro: [
      'Event collection runs across 42 edge locations with automatic failover, so events are acknowledged close to your users and buffered safely even if a region slows down or fails. Processing, storage and query layers scale independently, and every step is monitored against service-level objectives that are reviewed weekly.',
      'When something goes wrong, our on-call engineers are paged within one minute. Incidents are posted on this page as soon as customer impact is confirmed, updated at least every 30 minutes, and followed by a written post-incident review within five business days for anything that affects availability or data freshness.',
      'SDKs are designed to be resilient: they queue events offline, retry with gradually longer waits and use idempotency keys (unique IDs that prevent duplicates), so a temporary outage results in delayed data rather than lost data.',
    ],
    highlights: [
      { title: '99.99% uptime SLA', text: 'Contractual availability by custom agreement, with service credits if we miss it.' },
      { title: 'Multi-region failover', text: 'Edge gateways and processing clusters fail over automatically between regions.' },
      { title: 'No data loss by design', text: 'Offline queues, retries and idempotency keys protect events during disruptions.' },
      { title: 'Transparent reviews', text: 'Every significant incident gets a public post-incident review with follow-up actions.' },
    ],
    faqs: [
      { q: 'How do I get notified about incidents?', a: 'Subscribe to status updates by email, RSS or webhook, or connect the status integration to Slack or Microsoft Teams to receive updates in a channel.' },
      { q: 'What happens to my events during an outage?', a: 'SDKs buffer events locally and retry automatically, and edge gateways persist accepted events before processing. In almost all incidents data is delayed rather than lost.' },
      { q: 'What does the uptime figure measure?', a: 'It measures successful event receipts and dashboard query availability from external checks in multiple regions, every minute, over a rolling 90-day window.' },
      { q: 'Do you publish post-incident reviews?', a: 'Yes. Any incident affecting availability or data freshness gets a written review within five business days, covering the root cause, impact and preventive actions.' },
      SUPPORT_FAQ,
    ],
  },
  sitemap: {
    eyebrow: 'Navigating The Site',
    title: 'How this site is organised',
    intro: [
      'vetra.oxo1.com is organised around how people evaluate and use Activity Analytics. Core pages explain the platform, how it works, pricing, security and the company. Feature pages describe each capability in depth, solution pages show how specific industries and use cases apply it, and integration pages cover every SDK, destination and tool we connect with.',
      'Developer documentation includes quickstarts, SDK references, the REST API reference, core concepts, tutorials, error codes, the changelog and engineering blog posts. Case studies show measurable results from customers, and the legal section contains our policies and agreements.',
    ],
    highlights: [
      { title: 'Platform', text: 'Home, how it works, architecture, live demo, pricing and security.' },
      { title: 'Features & solutions', text: 'Every capability and every industry or use case, each on its own page.' },
      { title: 'Developers', text: 'Integrations, SDK guides, API reference, tutorials and changelog.' },
      { title: 'Company', text: 'About, careers, partners, contact, case studies and legal policies.' },
    ],
    faqs: [
      { q: 'How can I find a specific page quickly?', a: 'Use the search in the top navigation (press Ctrl+K or ⌘K). It searches titles, descriptions and keywords across every page on the site.' },
      { q: 'Is there an XML sitemap for search engines?', a: 'Yes. The XML sitemap is available at /sitemap.xml and is regenerated on every release.' },
      { q: 'Where is the developer documentation?', a: 'All documentation lives under /docs, starting with the five-minute quickstart, followed by SDK guides, the API reference and tutorials.' },
      SUPPORT_FAQ,
    ],
  },
  auth: {
    eyebrow: 'Your Workspace',
    title: 'Secure access for every teammate',
    intro: [
      'Your Activity Analytics workspace is where your events, dashboards, alerts and automations live. Sign-in supports email and password with optional two-factor authentication, as well as Google and Microsoft single sign-on. Enterprise workspaces can enforce SAML SSO and add users automatically with SCIM.',
      `New workspaces start with a ${TRIAL_LABEL}. You can invite teammates, assign roles such as admin, analyst or viewer, and choose the region where your data is stored, including India, during setup.`,
    ],
    highlights: [
      { title: 'Two-factor authentication', text: 'Protect accounts with authenticator apps or hardware security keys.' },
      { title: 'Single sign-on', text: 'Google and Microsoft sign-in, with SAML SSO and SCIM provisioning by custom agreement.' },
      { title: 'Role-based access', text: 'Workspace, project and column-level permissions for every teammate.' },
      { title: 'Data residency', text: 'Choose India, EU or US storage when you create a workspace.' },
    ],
    faqs: [
      { q: 'I forgot my password. What should I do?', a: 'Use the “Forgot password” link on the sign-in form. You will receive a reset link valid for 30 minutes. If you use SSO, reset your password with your identity provider instead.' },
      { q: 'Do I need a credit card to start?', a: `Every workspace starts with a ${TRIAL_LABEL}, so you can try Vetra before choosing a plan.` },
      { q: 'Can I enforce SSO for my whole company?', a: 'Yes. Enterprise workspaces can require SAML SSO for every member and add or remove users automatically through SCIM.' },
      { q: 'How do I invite teammates?', a: 'Open Settings → Members, enter their work emails and choose a role. Invitations expire after seven days and can be resent at any time.' },
      SUPPORT_FAQ,
    ],
  },
  notFound: {
    eyebrow: 'Lost?',
    title: 'Helpful places to continue',
    intro: [
      'The page you were looking for may have moved, been renamed, or never existed. Every feature, solution, integration, documentation article and case study is listed on the sitemap, and the search in the navigation bar finds any page by title or keyword.',
    ],
    highlights: [
      { title: 'Features', text: 'Explore every capability, from auto-capture to AI anomaly detection.' },
      { title: 'Solutions', text: 'See how your industry uses Activity Analytics.' },
      { title: 'Documentation', text: 'Quickstarts, SDK guides and the API reference.' },
      { title: 'Contact', text: 'Talk to our team by phone or email.' },
    ],
    faqs: [
      { q: 'Why am I seeing this page?', a: 'The address may contain a typo, or the page may have moved during a recent update. Use search or the sitemap to find the current version.' },
      { q: 'How do I report a broken link?', a: 'Email support@vetra.oxo1.com with the address you tried and where you found the link, and we will fix it promptly.' },
      SUPPORT_FAQ,
    ],
  },
};

const LEGAL_FAQS: Record<string, { q: string; a: string }[]> = {
  privacy: [
    { q: 'What personal data do you collect?', a: 'For website visitors we collect basic usage and device data. For customers we process account details and the event data your applications send, which you control. Sensitive fields can be masked on the device before they ever reach us.' },
    { q: 'How do I exercise my rights under the DPDP Act or GDPR?', a: 'Email privacy@vetra.oxo1.com or use your workspace settings to request access, correction, erasure or portability. We respond within 30 days.' },
    { q: 'Do you sell personal data?', a: 'No. We never sell personal data and never use customer event data to train models shared with other customers.' },
  ],
  terms: [
    { q: 'Who can use the service?', a: 'Businesses and individuals acting on behalf of a business who agree to these terms. You must be at least 18 years old and authorised to bind your organisation.' },
    { q: 'Can I cancel at any time?', a: 'Monthly plans can be cancelled at any time and remain active until the end of the billing period. Annual plans follow the terms of your order form.' },
    { q: 'Which law governs these terms?', a: 'Unless your order form states otherwise, these terms are governed by the laws of India, with courts in Pune having jurisdiction.' },
  ],
  cookies: [
    { q: 'Which cookies does the website use?', a: 'Strictly necessary cookies for security and preferences, and optional analytics cookies that are only set with your consent.' },
    { q: 'How do I change my cookie preferences?', a: 'Use the cookie settings link in the footer at any time, or clear cookies in your browser.' },
    { q: 'Does the SDK set cookies in my application?', a: 'By default the browser SDK uses first-party storage for an anonymous ID and session. You can switch to cookieless mode or disable storage until consent is given.' },
  ],
  dpa: [
    { q: 'Do I need to sign the DPA separately?', a: 'No. The DPA is included in the terms for all paid plans. A countersigned copy is available on request.' },
    { q: 'Which sub-processors do you use?', a: 'A current list of sub-processors, their locations and purposes is published in the trust centre, and customers are notified 30 days before changes.' },
    { q: 'Do you support Standard Contractual Clauses?', a: 'Yes. SCCs and the UK addendum are included for transfers that require them.' },
  ],
  sla: [
    { q: 'What uptime do you commit to?', a: 'A 99.99% monthly uptime commitment for event collection and query availability is available by custom agreement.' },
    { q: 'How are service credits calculated?', a: 'Credits are a percentage of the monthly fee based on how far availability fell below the commitment, applied automatically to the next invoice.' },
    { q: 'How do I report an outage?', a: 'Call +91 98230 74512 or email support@vetra.oxo1.com. Severity 1 incidents receive a response within 30 minutes.' },
  ],
  'acceptable-use': [
    { q: 'What uses are prohibited?', a: 'Collecting data without a lawful basis, tracking children without verified consent, capturing payment card data, attempting to break security controls, and any illegal or abusive activity.' },
    { q: 'What happens if the policy is breached?', a: 'We will contact you to resolve the issue, and may suspend affected projects if there is a risk to users, the platform or other customers.' },
    { q: 'How do I report abuse?', a: 'Email abuse@vetra.oxo1.com with as much detail as possible. Reports are reviewed within one business day.' },
  ],
};

export const legalFaqs = (slug: string, title: string) => [
  ...(LEGAL_FAQS[slug] ?? []),
  { q: `When was this ${title} last updated, and how will I hear about changes?`, a: `The date at the top of the page shows the latest revision. We notify customers by email and in the product at least 30 days before any material change to this ${title} takes effect.` },
  { q: 'Who can I contact with legal questions?', a: 'Email legal@vetra.oxo1.com or call +91 20 4855 9210 during IST business hours. Our Data Protection Officer can be reached at privacy@vetra.oxo1.com.' },
];
