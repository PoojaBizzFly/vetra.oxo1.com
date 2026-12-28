import { TRIAL_LABEL, PAID_PLAN_CHOICE } from './plans.config';
import { DEALS_HUB, SEASONS } from './deals';
/**
 * Site architecture manifest, from "Master Website & Subdomain Architecture - SaaS" (Sr. No. 1–126).
 * Section 6 (Reporting and Engagement Subdomains, Sr. No. 103–106) is intentionally excluded.
 *
 * Each entry keeps the PDF's exact Purpose text. `topics` are the subjects named in that Purpose, used for
 * the page's highlight cards. `domain.com/...` maps to the same path on vetra.oxo1.com and `*.domain.com`
 * maps to `/subdomains/<name>`. Entries whose path already has a full page (Home, About, Careers…) link
 * there; every other entry is rendered by pages/DirectoryEntryPage.tsx.
 */

export type ArchGroup =
  | 'Main Website Pages'
  | 'Customer Ecosystem Subdomains'
  | 'Business Ecosystem Subdomains'
  | 'Technology Ecosystem Subdomains'
  | 'Corporate Ecosystem Subdomains'
  | 'Promotional Campaign URLs';

/** Visual + motion family for the generated page. */
export type ArchFamily = 'editorial' | 'product' | 'trust' | 'promo';

export interface ArchEntry {
  srNo: number;
  urlFormat: string;
  category: string;
  group: ArchGroup;
  title: string;
  /** Route on vetra.oxo1.com that the directory links to. */
  path: string;
  /** Last path segment, unique per entry. */
  slug: string;
  purpose: string;
  topics: string[];
  /** true when DirectoryEntryPage renders this path (false = an existing page owns it). */
  generated: boolean;
}

// [srNo, urlFormat, category, title, purpose, topics (pipe separated)]
type Row = [number, string, string, string, string, string];

const ROWS: Row[] = [
  // 1. Main Website Pages
  [1, 'domain.com', 'Main Website', 'Home', "The primary corporate website representing the organization online. It serves as the central destination for customers, prospects, partners, investors and stakeholders to explore the company's identity, products, services, expertise, business opportunities and contact information.", 'Company identity|Products and services|Expertise|Business opportunities|Contact information'],
  [2, 'www.domain.com', 'Main Website', 'Canonical Domain', 'The www version of the primary website, configured as an alias or redirect to the preferred canonical domain to ensure consistent website access, avoid duplicate content and maintain SEO consistency.', 'Alias or redirect|Preferred canonical domain|Consistent website access|No duplicate content|SEO consistency'],
  [3, 'domain.com/about', 'About Us', 'About Us', 'Introduces the company, its background, identity, purpose, business direction, expertise and organizational overview to visitors and stakeholders.', 'Background|Identity and purpose|Business direction|Expertise'],
  [4, 'domain.com/about/our-story', 'About Us', 'Our Story', "Explains the company's history, founding journey, milestones, challenges, achievements and evolution, helping visitors understand how the organization developed and its long term direction.", 'History and founding journey|Milestones|Challenges and achievements|Long term direction'],
  [5, 'domain.com/about/mission-vision', 'About Us', 'Mission & Vision', "Presents the company's mission, vision and long term objectives, explaining its purpose, future direction and the principles guiding its business and organizational growth.", 'Mission|Vision|Long term objectives|Guiding principles'],
  [6, 'domain.com/about/values', 'About Us', 'Our Values', "Describes the company's core values, professional principles, ethical standards and organizational culture that guide employees, business decisions and stakeholder relationships.", 'Core values|Professional principles|Ethical standards|Organizational culture'],
  [7, 'domain.com/about/leadership', 'About Us', 'Leadership', 'Introduces founders, executives, directors and senior management through professional biographies, relevant experience, roles and leadership responsibilities.', 'Founders and executives|Professional biographies|Relevant experience|Leadership responsibilities'],
  [8, 'domain.com/about/team', 'About Us', 'Our Team', 'Showcases company employees, departments and teams, providing approved team profiles, professional roles, expertise and organizational capabilities.', 'Departments and teams|Approved team profiles|Professional roles|Organizational capabilities'],
  [9, 'domain.com/about/locations', 'About Us', 'Office Locations', 'Displays company offices, regional operations, addresses, maps, contact details and relevant location information for customers, partners and visitors.', 'Company offices|Regional operations|Addresses and maps|Contact details'],
  [10, 'domain.com/about/awards', 'About Us', 'Awards & Achievements', 'Showcases verified awards, certifications, achievements, recognition and professional accomplishments received by the organization.', 'Verified awards|Certifications|Recognition|Professional accomplishments'],
  [11, 'domain.com/products', 'Products', 'Products', "Showcases the company's software, digital products, platforms and other product offerings, including product features, use cases, pricing and relevant enquiry options.", 'Software and platforms|Product features|Use cases|Pricing and enquiries'],
  [12, 'domain.com/services', 'Services', 'Services', 'Presents professional services, consulting, development, implementation, support and other service offerings, explaining scope, capabilities and business value.', 'Consulting|Development and implementation|Support|Scope and business value'],
  [13, 'domain.com/solutions', 'Solutions', 'Solutions', 'Presents business and technology solutions designed to address specific customer problems, business requirements, operational challenges and use cases.', 'Customer problems|Business requirements|Operational challenges|Use cases'],
  [14, 'domain.com/industries', 'Industries', 'Industries', 'Showcases the industries and market segments served, including relevant industry challenges, products, services, workflows and solutions.', 'Market segments served|Industry challenges|Industry workflows|Matching solutions'],
  [15, 'domain.com/customers', 'Customers', 'Customers', "Showcases customer segments, customer relationships and approved customer references, helping prospective customers understand the organization's experience.", 'Customer segments|Customer relationships|Approved references|Our experience'],
  [16, 'domain.com/case-studies', 'Customers', 'Case Studies', 'Presents detailed customer case studies documenting challenges, implementation approaches, solutions, project execution and verified outcomes.', 'Challenges|Implementation approaches|Project execution|Verified outcomes'],
  [17, 'domain.com/testimonials', 'Customers', 'Testimonials', 'Displays authorized customer testimonials, reviews, feedback and recommendations that provide insights into customer experiences and service quality.', 'Authorized testimonials|Reviews|Recommendations|Service quality'],
  [18, 'domain.com/success-stories', 'Customers', 'Success Stories', 'Highlights customer success, implementations, business improvements and documented project outcomes through customer stories and supporting content.', 'Customer success|Implementations|Business improvements|Documented outcomes'],
  [19, 'domain.com/resources', 'Resources', 'Resource Library', 'Provides a centralized resource library containing articles, guides, reports, webinars, documentation, educational content and other information.', 'Articles and guides|Reports|Webinars|Documentation'],
  [20, 'domain.com/blog', 'Resources', 'Blog', 'Publishes articles, educational content, tutorials, product updates, industry news and informational content to engage visitors and support organic search visibility.', 'Articles|Tutorials|Product updates|Industry news'],
  [21, 'domain.com/insights', 'Resources', 'Insights', 'Publishes expert perspectives, industry analysis, business insights, technology trends and strategic observations.', 'Expert perspectives|Industry analysis|Technology trends|Strategic observations'],
  [22, 'domain.com/guides', 'Resources', 'Guides', 'Provides practical guides, tutorials, checklists, instructions and educational resources to help visitors understand and implement relevant solutions.', 'Practical guides|Tutorials|Checklists|Step-by-step instructions'],
  [23, 'domain.com/reports', 'Resources', 'Reports', 'Publishes research reports, industry studies, market analysis, survey findings and other analytical publications.', 'Research reports|Industry studies|Market analysis|Survey findings'],
  [24, 'domain.com/whitepapers', 'Resources', 'Whitepapers', 'Provides detailed technical, business, strategic and educational whitepapers addressing specific topics, technologies and challenges.', 'Technical whitepapers|Business whitepapers|Strategic topics|Specific challenges'],
  [25, 'domain.com/webinars', 'Resources', 'Webinars', 'Promotes and hosts webinars, online presentations, educational sessions, product demonstrations and expert discussions.', 'Online presentations|Educational sessions|Product demonstrations|Expert discussions'],
  [26, 'domain.com/events', 'Resources', 'Events', 'Promotes conferences, workshops, seminars, exhibitions, networking activities and other online or offline events.', 'Conferences|Workshops and seminars|Exhibitions|Networking activities'],
  [27, 'domain.com/partners', 'Business', 'Partners', 'Introduces the partner ecosystem, partnership programs, collaboration opportunities, partner benefits and business partnership models.', 'Partner ecosystem|Partnership programs|Partner benefits|Partnership models'],
  [28, 'domain.com/partners/become-a-partner', 'Business', 'Become a Partner', 'Allows businesses and individuals to apply for partnerships through an application process that collects relevant information and qualifications.', 'Who can apply|Application process|Information we need|Qualifications'],
  [29, 'domain.com/partners/find-a-partner', 'Business', 'Find a Partner', 'Helps customers discover and locate suitable partners based on location, industry, expertise, services and relevant business capabilities.', 'Search by location|Search by industry|Partner expertise|Partner services'],
  [30, 'domain.com/vendors', 'Business', 'Vendors', 'Introduces the vendor ecosystem, supplier requirements, vendor registration process, policies and procurement related information.', 'Vendor ecosystem|Supplier requirements|Registration process|Procurement information'],
  [31, 'domain.com/vendors/become-a-vendor', 'Business', 'Become a Vendor', 'Allows prospective vendors to register, submit business details, documents, qualifications and relevant information for vendor onboarding.', 'Vendor registration|Business details|Documents and qualifications|Vendor onboarding'],
  [32, 'domain.com/vendors/requirements', 'Business', 'Vendor Requirements', 'Explains vendor eligibility, qualifications, documentation, compliance requirements and onboarding conditions.', 'Eligibility|Qualifications|Documentation|Compliance and onboarding'],
  [33, 'domain.com/vendors/policies', 'Business', 'Vendor Policies', 'Publishes vendor policies, supplier standards, purchasing conditions, ethical requirements and other vendor related guidelines.', 'Vendor policies|Supplier standards|Purchasing conditions|Ethical requirements'],
  [34, 'domain.com/affiliates', 'Business', 'Affiliate Program', 'Introduces the affiliate program, referral opportunities, commission structures, eligibility requirements and promotional methods.', 'Referral opportunities|Commission structures|Eligibility|Promotional methods'],
  [35, 'domain.com/affiliates/join', 'Business', 'Join as an Affiliate', 'Provides an affiliate registration form for prospective affiliates to submit applications, contact details and promotional channel information.', 'Registration form|Application details|Contact details|Promotional channels'],
  [36, 'domain.com/affiliates/terms', 'Business', 'Affiliate Terms', 'Defines affiliate program conditions, commission rules, referral requirements, promotional restrictions and other applicable program terms.', 'Program conditions|Commission rules|Referral requirements|Promotional restrictions'],
  [37, 'domain.com/careers', 'Corporate', 'Careers', 'Publishes job vacancies, career opportunities, company culture, employee benefits and recruitment information.', 'Job vacancies|Company culture|Employee benefits|Recruitment'],
  [38, 'domain.com/news', 'Corporate', 'Newsroom', 'Publishes company announcements, business developments, product announcements, partnerships, milestones and official news.', 'Company announcements|Product announcements|Partnerships|Milestones'],
  [39, 'domain.com/media', 'Corporate', 'Media & Press', 'Provides press releases, approved brand assets, company information, media kits and resources for journalists and media professionals.', 'Press releases|Approved brand assets|Media kits|Company information'],
  [40, 'domain.com/investors', 'Corporate', 'Investor Relations', 'Provides investor information, financial updates, corporate announcements, presentations and relevant investor related materials.', 'Investor information|Financial updates|Corporate announcements|Presentations'],
  [41, 'domain.com/sustainability', 'Corporate', 'Sustainability', 'Presents sustainability initiatives, environmental commitments, responsible business practices and relevant sustainability information.', 'Sustainability initiatives|Environmental commitments|Responsible practices|Progress information'],
  [42, 'domain.com/esg', 'Corporate', 'ESG', 'Presents environmental, social and governance initiatives, commitments, policies and relevant ESG information.', 'Environmental|Social|Governance|ESG policies'],
  [43, 'domain.com/csr', 'Corporate', 'Corporate Social Responsibility', 'Showcases corporate social responsibility initiatives, community engagement, charitable activities and social contribution programs.', 'CSR initiatives|Community engagement|Charitable activities|Social contribution'],
  [44, 'domain.com/governance', 'Corporate', 'Corporate Governance', 'Explains corporate governance frameworks, oversight, organizational accountability, decision making and governance policies.', 'Governance frameworks|Oversight|Accountability|Decision making'],
  [45, 'domain.com/trust', 'Trust & Security', 'Trust Center', 'Provides centralized trust information covering security, privacy, compliance, certifications, responsible disclosure and relevant organizational policies.', 'Security|Privacy|Compliance and certifications|Responsible disclosure'],
  [46, 'domain.com/trust/security', 'Trust & Security', 'Security Practices', 'Explains security practices, infrastructure safeguards, access controls, monitoring, security processes and other relevant security measures.', 'Infrastructure safeguards|Access controls|Monitoring|Security processes'],
  [47, 'domain.com/trust/privacy', 'Trust & Security', 'Privacy Practices', 'Explains privacy practices, personal information handling, data protection measures and relevant privacy related information.', 'Privacy practices|Personal information handling|Data protection measures|Privacy information'],
  [48, 'domain.com/trust/compliance', 'Trust & Security', 'Compliance', 'Presents compliance programs, regulatory obligations, standards, policies and verified compliance related information.', 'Compliance programs|Regulatory obligations|Standards|Verified compliance'],
  [49, 'domain.com/trust/certifications', 'Trust & Security', 'Certifications', 'Displays verified certifications, accredited standards, professional credentials and other relevant organizational certifications.', 'Verified certifications|Accredited standards|Professional credentials|Organizational certifications'],
  [50, 'domain.com/trust/responsible-disclosure', 'Trust & Security', 'Responsible Disclosure', 'Provides guidelines and reporting channels for security researchers and others reporting potential vulnerabilities responsibly.', 'Disclosure guidelines|Reporting channels|Security researchers|Potential vulnerabilities'],
  [51, 'domain.com/feedback', 'Engagement', 'Feedback', 'Collects suggestions, product ideas, customer experiences, improvement requests and general stakeholder feedback.', 'Suggestions|Product ideas|Improvement requests|Stakeholder feedback'],
  [52, 'domain.com/feedback/complaints', 'Engagement', 'Complaints', 'Provides a formal channel for submitting complaints relating to services, business activities, operational issues or customer experiences.', 'Service complaints|Business activities|Operational issues|Customer experiences'],
  [53, 'domain.com/speak-up', 'Reporting', 'Speak Up', 'Provides confidential reporting channels for ethical concerns, misconduct, workplace issues, fraud and serious organizational concerns.', 'Ethical concerns|Misconduct|Workplace issues|Fraud'],
  [54, 'domain.com/speak-up/anonymous-report', 'Reporting', 'Anonymous Reporting', 'Allows individuals to submit eligible reports anonymously where supported, with information about confidentiality and reporting procedures.', 'Anonymous reports|Eligible reports|Confidentiality|Reporting procedures'],
  [55, 'domain.com/speak-up/ethics', 'Reporting', 'Ethics Concerns', 'Provides reporting information and channels for ethical concerns, fraud, bribery, conflicts of interest and policy violations.', 'Fraud|Bribery|Conflicts of interest|Policy violations'],
  [56, 'domain.com/speak-up/workplace', 'Reporting', 'Workplace Concerns', 'Provides reporting channels for workplace concerns, harassment, discrimination, inappropriate behavior and other workplace misconduct.', 'Harassment|Discrimination|Inappropriate behavior|Workplace misconduct'],
  [57, 'domain.com/speak-up/whistleblower', 'Reporting', 'Whistleblower Policy', 'Explains whistleblower reporting procedures, confidentiality, applicable protections and channels for reporting serious organizational concerns.', 'Reporting procedures|Confidentiality|Protections|Reporting channels'],
  [58, 'domain.com/support', 'Support', 'Support', 'Directs visitors to support services, help resources, support channels, ticketing systems and customer assistance.', 'Support services|Help resources|Support channels|Ticketing'],
  [59, 'domain.com/support/help-centre', 'Support', 'Help Centre', 'Provides searchable help articles, troubleshooting instructions, tutorials, user guides and self service assistance.', 'Searchable help articles|Troubleshooting|Tutorials and user guides|Self service'],
  [60, 'domain.com/support/faq', 'Support', 'Support FAQ', 'Provides answers to frequently asked questions relating to products, services, billing, accounts, operations and customer support.', 'Products and services|Billing|Accounts|Customer support'],
  [61, 'domain.com/support/contact', 'Support', 'Contact Support', 'Provides support contact channels, support request forms, escalation information and relevant assistance procedures.', 'Support contact channels|Support request forms|Escalation|Assistance procedures'],
  [62, 'domain.com/contact', 'Contact', 'Contact Us', 'Provides a central contact page with enquiry forms, contact details and routing options for relevant company departments.', 'Enquiry forms|Contact details|Department routing'],
  [63, 'domain.com/contact/sales', 'Contact', 'Contact Sales', 'Collects sales enquiries, consultation requests, quotation requests, product enquiries and prospective customer information.', 'Sales enquiries|Consultation requests|Quotation requests|Product enquiries'],
  [64, 'domain.com/contact/media', 'Contact', 'Media Enquiries', 'Provides contact information and enquiry channels for journalists, media professionals, publishers and communications representatives.', 'Journalists|Media professionals|Publishers|Communications teams'],
  [65, 'domain.com/contact/partners', 'Contact', 'Partnership Enquiries', 'Collects partnership enquiries, collaboration proposals and relevant business information from prospective partners.', 'Partnership enquiries|Collaboration proposals|Business information'],
  [66, 'domain.com/contact/locations', 'Contact', 'Visit Our Offices', 'Provides office addresses, location information, maps, business hours and location specific contact information.', 'Office addresses|Maps|Business hours|Local contact information'],
  [67, 'domain.com/legal', 'Legal', 'Legal Center', 'Centralizes legal documents, agreements, notices, policies, disclaimers and other official legal information.', 'Legal documents|Agreements|Notices and policies|Disclaimers'],
  [68, 'domain.com/legal/terms', 'Legal', 'Terms of Service', 'Publishes the terms and conditions governing website access, product usage, service usage and relevant contractual relationships.', 'Website access|Product usage|Service usage|Contractual relationships'],
  [69, 'domain.com/legal/privacy', 'Legal', 'Privacy Policy', 'Publishes the official privacy policy describing data collection, processing, usage, storage, sharing and relevant privacy rights.', 'Data collection|Processing and usage|Storage and sharing|Privacy rights'],
  [70, 'domain.com/legal/cookies', 'Legal', 'Cookie Policy', 'Explains cookie usage, tracking technologies, cookie preferences, applicable consent mechanisms and cookie management options.', 'Cookie usage|Tracking technologies|Consent|Cookie management'],
  [71, 'domain.com/legal/accessibility', 'Legal', 'Accessibility Statement', 'Describes accessibility commitments, accessibility information, available features and channels for reporting accessibility problems.', 'Accessibility commitments|Accessibility information|Available features|Reporting problems'],
  [72, 'domain.com/legal/notices', 'Legal', 'Legal Notices', 'Publishes official legal notices, copyright statements, intellectual property notices and other relevant legal disclosures.', 'Official legal notices|Copyright statements|Intellectual property|Legal disclosures'],
  [73, 'domain.com/legal/disclaimer', 'Legal', 'Disclaimer', 'Provides disclaimers covering website information, content, third party information, applicable limitations and relevant liability statements.', 'Website information|Third party information|Limitations|Liability statements'],
  [74, 'domain.com/legal/licenses', 'Legal', 'Licenses & Open Source', 'Provides software licensing information, third party software notices, open source disclosures and relevant licensing documentation.', 'Software licensing|Third party notices|Open source disclosures|Licensing documentation'],
  [75, 'domain.com/legal/dpa', 'Legal', 'Data Processing Agreement', 'Provides Data Processing Agreements and related contractual information covering data processing responsibilities and relevant protection requirements.', 'Data Processing Agreements|Contractual information|Processing responsibilities|Protection requirements'],

  // 2. Customer Ecosystem Subdomains
  [76, 'account.domain.com', 'Customer Ecosystem', 'Account Center', 'Provides centralized account management, user registration, login, profile management, authentication settings, password recovery, account security and identity related functionality.', 'Registration and login|Profile management|Authentication settings|Password recovery|Account security'],
  [77, 'portal.domain.com', 'Customer Ecosystem', 'Customer Portal', 'Provides customers with a centralized dashboard to access products, services, subscriptions, projects, documents, account information, activity, notifications and customer workflows.', 'Centralized dashboard|Subscriptions and projects|Documents|Activity and notifications|Customer workflows'],
  [78, 'support.domain.com', 'Customer Ecosystem', 'Support Desk', 'Manages customer support tickets, technical issues, assistance requests, communication history, attachments, escalations, ticket status and support workflows.', 'Support tickets|Technical issues|Communication history|Escalations|Ticket status'],
  [79, 'community.domain.com', 'Customer Ecosystem', 'Community', 'Connects customers and users through discussion forums, networking, knowledge sharing, questions, answers, groups and community activities.', 'Discussion forums|Networking|Knowledge sharing|Questions and answers|Groups'],
  [80, 'academy.domain.com', 'Customer Ecosystem', 'Vozango Academy', 'Provides courses, tutorials, training programs, assessments, certifications, learning materials and learner progress management.', 'Courses and tutorials|Training programs|Assessments|Certifications|Learner progress'],
  [81, 'billing.domain.com', 'Customer Ecosystem', 'Billing Center', 'Manages customer subscriptions, invoices, payments, refunds, renewals, billing history, financial documents and payment related activities.', 'Subscriptions|Invoices and payments|Refunds and renewals|Billing history|Financial documents'],
  [82, 'onboarding.domain.com', 'Customer Ecosystem', 'Onboarding Hub', 'Guides customers through registration, account setup, configuration, onboarding checklists, activation workflows and relevant setup assistance.', 'Registration|Account setup|Configuration|Onboarding checklists|Activation workflows'],
  [83, 'feedback.domain.com', 'Customer Ecosystem', 'Feedback Board', 'Collects product feedback, feature requests, suggestions, improvement ideas, customer experiences and other structured stakeholder input.', 'Product feedback|Feature requests|Improvement ideas|Customer experiences|Structured input'],

  // 3. Business Ecosystem Subdomains
  [84, 'partners.domain.com', 'Business Ecosystem', 'Partner Portal', 'Manages strategic partners, partnership applications, partner onboarding, profiles, collaboration programs, communication, resources and partner workflows.', 'Partnership applications|Partner onboarding|Collaboration programs|Partner resources|Partner workflows'],
  [85, 'vendors.domain.com', 'Business Ecosystem', 'Vendor Portal', 'Manages vendor registration, supplier profiles, onboarding, document collection, qualification, approvals and supplier related records.', 'Vendor registration|Supplier profiles|Document collection|Qualification and approvals|Supplier records'],
  [86, 'affiliates.domain.com', 'Business Ecosystem', 'Affiliate Portal', 'Manages affiliate registration, referral links, conversion tracking, commission calculation, payout information, campaigns and affiliate reporting.', 'Referral links|Conversion tracking|Commission calculation|Payouts|Affiliate reporting'],
  [87, 'resellers.domain.com', 'Business Ecosystem', 'Reseller Portal', 'Manages reseller registrations, reseller profiles, sales opportunities, pricing arrangements, distribution activities, performance and communication.', 'Reseller registrations|Sales opportunities|Pricing arrangements|Distribution|Performance'],
  [88, 'marketplace.domain.com', 'Business Ecosystem', 'Marketplace', 'Showcases third party applications, products, services, integrations, extensions and other complementary offerings for customers and users.', 'Third party applications|Integrations|Extensions|Complementary offerings'],
  [89, 'procurement.domain.com', 'Business Ecosystem', 'Procurement Portal', 'Manages purchasing requests, purchase orders, supplier selection, approvals, procurement records, purchasing workflows and supplier transactions.', 'Purchasing requests|Purchase orders|Supplier selection|Approvals|Procurement records'],

  // 4. Technology Ecosystem Subdomains
  [90, 'developers.domain.com', 'Technology Ecosystem', 'Developer Portal', 'Provides developer resources, SDKs, technical tools, integration resources, API access information and implementation guidance for application developers.', 'SDKs|Technical tools|Integration resources|API access|Implementation guidance'],
  [91, 'docs.domain.com', 'Technology Ecosystem', 'Documentation Hub', 'Hosts technical documentation, user guides, installation instructions, configuration procedures, API references, tutorials and troubleshooting information.', 'User guides|Installation instructions|Configuration procedures|API references|Troubleshooting'],
  [92, 'api.domain.com', 'Technology Ecosystem', 'API Gateway', 'Provides programmatic access to services, application endpoints, integrations, data exchange functionality, authentication and API documentation.', 'Application endpoints|Integrations|Data exchange|Authentication|API documentation'],
  [93, 'status.domain.com', 'Technology Ecosystem', 'Status Portal', 'Displays service availability, operational incidents, outages, scheduled maintenance, service health and incident resolution updates.', 'Service availability|Incidents and outages|Scheduled maintenance|Service health|Resolution updates'],
  [94, 'integrations.domain.com', 'Technology Ecosystem', 'Integrations Hub', 'Provides information about integrations, supported applications, third party connectivity, integration setup and connected application management.', 'Supported applications|Third party connectivity|Integration setup|Connected app management'],
  [95, 'sandbox.domain.com', 'Technology Ecosystem', 'Developer Sandbox', 'Provides isolated testing environments for developers, integrations, APIs, configuration changes and application workflows without affecting production systems.', 'Isolated test environments|Integration testing|API testing|Configuration changes|Safe from production'],
  [96, 'labs.domain.com', 'Technology Ecosystem', 'Vozango Labs', 'Showcases experimental products, beta features, prototypes, research initiatives, innovative technologies and early access functionality.', 'Experimental products|Beta features|Prototypes|Research initiatives|Early access'],
  [97, 'changelog.domain.com', 'Technology Ecosystem', 'Release Changelog', 'Publishes product releases, new features, bug fixes, improvements, technical changes, updates and release history.', 'Product releases|New features|Bug fixes|Improvements|Release history'],

  // 5. Corporate and Governance Subdomains
  [98, 'careers.domain.com', 'Corporate Ecosystem', 'Careers Portal', 'Publishes job vacancies, career opportunities, recruitment information, company culture, candidate applications and career development information.', 'Job vacancies|Recruitment|Company culture|Candidate applications|Career development'],
  [99, 'trust.domain.com', 'Corporate Ecosystem', 'Trust Portal', 'Provides centralized security, privacy, compliance, data protection, certification, governance and trust related information for customers and stakeholders.', 'Security|Privacy and data protection|Compliance|Certification|Governance'],
  [100, 'media.domain.com', 'Corporate Ecosystem', 'Media Portal', 'Provides media resources, press releases, approved company information, logos, media kits, images and communications resources.', 'Press releases|Approved company information|Logos and images|Media kits|Communications resources'],
  [101, 'investors.domain.com', 'Corporate Ecosystem', 'Investor Portal', 'Provides investor information, financial reports, corporate announcements, presentations, governance documents and relevant investor resources.', 'Financial reports|Corporate announcements|Presentations|Governance documents|Investor resources'],
  [102, 'sustainability.domain.com', 'Corporate Ecosystem', 'Sustainability Portal', 'Presents sustainability initiatives, environmental commitments, responsible business practices, sustainability activities and relevant progress information.', 'Sustainability initiatives|Environmental commitments|Responsible practices|Sustainability activities|Progress information'],

  // 7. Promotional Campaign URLs (Section 6, Sr. No. 103–106, is excluded)
  [107, 'domain.com/deals/black-friday', 'Promotional Campaign', 'Black Friday Deals', 'Promotes Black Friday offers, discounted subscriptions, software packages, campaign pricing and special purchasing opportunities.', 'Black Friday offers|Discounted subscriptions|Software packages|Campaign pricing'],
  [108, 'domain.com/deals/cyber-monday', 'Promotional Campaign', 'Cyber Monday Deals', 'Promotes Cyber Monday digital product offers, SaaS packages, software bundles and technology related promotional campaigns.', 'Digital product offers|SaaS packages|Software bundles|Technology campaigns'],
  [109, 'domain.com/deals/11-11-singles-day', 'Promotional Campaign', "11.11 Singles' Day Deals", "Runs 11.11 Singles' Day promotions offering special packages, discounts, software deals and limited campaign offers.", 'Special packages|Discounts|Software deals|Limited campaign offers'],
  [110, 'domain.com/deals/christmas', 'Promotional Campaign', 'Christmas Deals', 'Promotes Christmas seasonal offers, software packages, subscription discounts and holiday themed purchasing opportunities.', 'Seasonal offers|Software packages|Subscription discounts|Holiday purchasing'],
  [111, 'domain.com/deals/new-year', 'Promotional Campaign', 'New Year Deals', 'Promotes New Year offers, digital tools, business packages and special subscription deals for individuals and businesses.', 'New Year offers|Digital tools|Business packages|Subscription deals'],
  [112, 'domain.com/deals/boxing-day', 'Promotional Campaign', 'Boxing Day Deals', 'Runs Boxing Day campaigns featuring discounted software packages, digital products, subscriptions and promotional offers.', 'Discounted software packages|Digital products|Subscriptions|Promotional offers'],
  [113, 'domain.com/deals/year-end-clearance', 'Promotional Campaign', 'Year-End Clearance', 'Promotes year end clearance offers, special packages, discounted subscriptions and limited period purchasing opportunities.', 'Clearance offers|Special packages|Discounted subscriptions|Limited period'],
  [114, 'domain.com/deals/easter', 'Promotional Campaign', 'Easter Deals', 'Runs Easter seasonal promotional campaigns offering discounts, packages, software deals and special purchasing opportunities.', 'Seasonal discounts|Packages|Software deals|Special purchasing'],
  [115, 'domain.com/deals/valentines-day', 'Promotional Campaign', "Valentine's Day Deals", "Promotes Valentine's Day offers, special packages, discounts and themed promotional campaigns for software and digital products.", 'Themed offers|Special packages|Discounts|Software and digital products'],
  [116, 'domain.com/deals/summer-sale', 'Promotional Campaign', 'Summer Sale', 'Runs summer promotional campaigns featuring discounted software, digital packages, subscriptions and special offers.', 'Discounted software|Digital packages|Subscriptions|Special offers'],
  [117, 'domain.com/deals/back-to-business', 'Promotional Campaign', 'Back to Business Deals', 'Targets startups, businesses and professionals with offers designed to support productivity, operations, growth and business improvement.', 'Startups and businesses|Productivity|Operations|Growth'],
  [118, 'domain.com/deals/spring-sale', 'Promotional Campaign', 'Spring Sale', 'Promotes spring seasonal offers, discounted subscriptions, software bundles and limited period promotional packages.', 'Spring offers|Discounted subscriptions|Software bundles|Limited period packages'],
  [119, 'domain.com/deals/anniversary', 'Promotional Campaign', 'Anniversary Deals', 'Celebrates company or product anniversaries through special discounts, software bundles, subscription offers and customer promotions.', 'Special discounts|Software bundles|Subscription offers|Customer promotions'],
  [120, 'domain.com/deals/founders-day', 'Promotional Campaign', "Founders' Day Deals", 'Runs founder themed promotional campaigns combining company storytelling, special offers, software packages and campaign pricing.', 'Company storytelling|Special offers|Software packages|Campaign pricing'],
  [121, 'domain.com/deals/flash-sale', 'Promotional Campaign', 'Flash Sale', 'Promotes short duration offers, limited time pricing, special packages and selected digital products through time limited campaigns.', 'Short duration offers|Limited time pricing|Special packages|Selected products'],
  [122, 'domain.com/deals/lifetime-deal', 'Promotional Campaign', 'Lifetime Deal', 'Promotes lifetime access offers for selected products or packages, clearly defining access conditions, limitations, pricing and support terms.', 'Lifetime access|Access conditions|Limitations|Pricing and support terms'],
  [123, 'domain.com/deals/startup-small-business', 'Promotional Campaign', 'Startup & Small Business Deals', 'Targets startups and small businesses with affordable software packages, discounts, business tools and promotional subscription offers.', 'Affordable packages|Discounts|Business tools|Subscription offers'],
  [124, 'domain.com/deals/world-productivity-day', 'Promotional Campaign', 'World Productivity Day Deals', 'Promotes productivity software, automation tools, workflow solutions and digital packages connected to productivity improvement.', 'Productivity software|Automation tools|Workflow solutions|Digital packages'],
  [125, 'domain.com/deals/halloween', 'Promotional Campaign', 'Halloween Deals', 'Runs Halloween themed promotional campaigns offering discounts, software bundles, special pricing and seasonal deals.', 'Themed discounts|Software bundles|Special pricing|Seasonal deals'],
  [126, 'domain.com/deals/secret-deal', 'Promotional Campaign', 'Secret Deal', 'Provides exclusive, invitation based, referral based or targeted offers with special pricing and access conditions.', 'Invitation based offers|Referral based offers|Special pricing|Access conditions'],
];

/** Paths that already have a full page in routes.tsx; the directory links there instead of generating one. */
// Keys are written without the leading slash (they are lookup keys, not links).
const EXISTING: Record<string, string> = {
  // Campaign pages that have their own page under /pricing/deals_and_offers (data/deals.ts).
  ...Object.fromEntries(SEASONS.filter((x) => x.legacyPath).map((x) => [x.legacyPath!.slice(1), x.path])),
  '': '/', about: '/about', solutions: '/solutions', 'case-studies': '/case-studies', partners: '/about/partners',
  careers: '/about/careers', contact: '/contact-us', 'legal/terms': '/legal/terms', 'legal/privacy': '/legal/privacy',
  'legal/cookies': '/legal/cookies', 'legal/dpa': '/legal/dpa',
};

const groupFor = (sr: number): ArchGroup =>
  sr <= 75 ? 'Main Website Pages' : sr <= 83 ? 'Customer Ecosystem Subdomains' : sr <= 89 ? 'Business Ecosystem Subdomains'
    : sr <= 97 ? 'Technology Ecosystem Subdomains' : sr <= 102 ? 'Corporate Ecosystem Subdomains' : 'Promotional Campaign URLs';

function pathFor(url: string): string {
  if (url === 'domain.com') return '/';
  if (url.startsWith('domain.com/')) return url.slice('domain.com'.length);
  return `/subdomains/${url.split('.')[0]}`; // www.domain.com → /subdomains/www, docs.domain.com → /subdomains/docs
}

export const ARCH_ENTRIES: ArchEntry[] = ROWS.map(([srNo, urlFormat, category, title, purpose, topics]) => {
  const raw = pathFor(urlFormat);
  const known = EXISTING[raw.slice(1)];
  const path = known ?? raw;
  return {
    srNo, urlFormat, category, group: groupFor(srNo), title, path, purpose,
    slug: raw === '/' ? 'home' : raw.split('/').pop()!,
    topics: topics.split('|'),
    generated: known === undefined,
  };
});

export const ARCH_GROUPS: ArchGroup[] = [
  'Main Website Pages', 'Customer Ecosystem Subdomains', 'Business Ecosystem Subdomains',
  'Technology Ecosystem Subdomains', 'Corporate Ecosystem Subdomains', 'Promotional Campaign URLs',
];

/** Categories in PDF order, each listed once, with its entries. */
export const ARCH_DIRECTORY = ARCH_GROUPS.map((group) => {
  const inGroup = ARCH_ENTRIES.filter((e) => e.group === group);
  const categories = [...new Set(inGroup.map((e) => e.category))];
  return { group, categories: categories.map((category) => ({ category, entries: inGroup.filter((e) => e.category === category) })) };
});

export const GENERATED_ENTRIES = ARCH_ENTRIES.filter((e) => e.generated);
export const getArchEntry = (path: string) => GENERATED_ENTRIES.find((e) => e.path === path.replace(/\/+$/, ''));

/* ------------------------------------------------------------------ per-category page copy */

export interface CategoryCopy {
  family: ArchFamily;
  /** Why this kind of page exists on vetra.oxo1.com. */
  intro: string;
  /** Who the page is for. */
  audience: string[];
  /** Where to go next on the live site. */
  next: { label: string; to: string };
  /** What the team does with requests from this page. */
  howItWorks: [string, string][];
}

const CONTACT = { label: 'Contact our team', to: '/contact-us' };

export const CATEGORY_COPY: Record<string, CategoryCopy> = {
  'Main Website': { family: 'editorial', intro: 'vetra.oxo1.com is the home of Vozango Activity Analytics. Every product, solution, document and policy lives under one domain, so visitors always land on the same trusted address.', audience: ['Customers and prospects', 'Partners and investors', 'Search engines and crawlers'], next: { label: 'Go to the home page', to: '/' }, howItWorks: [['One address', 'All traffic resolves to https://vetra.oxo1.com, the canonical domain.'], ['Permanent redirects', 'Alternative hostnames send a 301 redirect so links and bookmarks keep working.'], ['Search friendly', 'Each page declares its canonical URL, so search engines index one copy only.']] },
  'About Us': { family: 'editorial', intro: 'Vozango helps product, HR and operations teams understand how people use their software and act on it automatically. This section explains who we are and how we work.', audience: ['Prospective customers', 'Candidates and partners', 'Journalists and analysts'], next: { label: 'Read About Vozango', to: '/about' }, howItWorks: [['Written by our team', 'Company pages are written and approved by the people they describe.'], ['Kept current', 'Pages are reviewed whenever the company changes, not once a year.'], ['Ask us anything', 'If something is missing, our team answers by email within one business day.']] },
  Products: { family: 'product', intro: 'Vozango is one platform with capture, analysis, AI and automation built in. Every capability works with the same SDK and the same data.', audience: ['Product and engineering leaders', 'Analytics and growth teams', 'Buyers comparing tools'], next: { label: 'Browse all features', to: '/features' }, howItWorks: [['Start free', `Every workspace starts with a ${TRIAL_LABEL}.`], ['Install one SDK', 'Auto-capture starts as soon as the SDK loads, with masking on the device.'], ['Scale when ready', `Choose ${PAID_PLAN_CHOICE} as volume and needs grow.`]] },
  Services: { family: 'product', intro: 'Our team helps customers plan, install and get value from Vozango, from tracking design to workflow automation and training.', audience: ['Teams new to product analytics', 'Enterprises with complex rollouts', 'Partners delivering projects'], next: { label: 'Talk to our team', to: '/contact-us' }, howItWorks: [['Scope', 'We agree goals, timelines and deliverables in writing before work starts.'], ['Deliver', 'Specialists install, configure and validate the setup with your team.'], ['Support', 'Ongoing help is available through your plan or a services agreement.']] },
  Solutions: { family: 'product', intro: 'Solutions package Vozango capabilities around a specific problem or industry, with ready-made dashboards, alerts and workflows.', audience: ['Business owners with a defined problem', 'Industry teams', 'Solution architects'], next: { label: 'Explore solutions', to: '/solutions' }, howItWorks: [['Pick a problem', 'Choose the outcome you need, such as lower churn or faster onboarding.'], ['Use the template', 'Start from dashboards and workflows built for that use case.'], ['Measure', 'Track results against a baseline from the first week.']] },
  Industries: { family: 'product', intro: 'Different industries track different journeys. Vozango ships templates and compliance settings for regulated and fast-moving sectors alike.', audience: ['Industry and vertical leaders', 'Compliance teams', 'Consultants'], next: { label: 'See industry solutions', to: '/solutions' }, howItWorks: [['Industry templates', 'Pre-built journeys and metrics for each sector.'], ['Compliance settings', 'Masking, residency and retention tuned to sector rules.'], ['Peer examples', 'Case studies from teams in the same industry.']] },
  Customers: { family: 'editorial', intro: 'Customer stories on the Vozango website are published only with written approval, and results are reported as the customer measured them.', audience: ['Prospective customers', 'Procurement and evaluation teams', 'Existing customers'], next: { label: 'Read case studies', to: '/case-studies' }, howItWorks: [['Approved', 'Every name, quote and logo is approved by the customer.'], ['Measured', 'Outcomes come from the customer’s own data, with the time frame stated.'], ['Reference calls', 'Evaluation teams can ask us to arrange a reference call.']] },
  Resources: { family: 'editorial', intro: 'Learning material for teams using or evaluating Vozango: written guides, research and live sessions led by our analysts and engineers.', audience: ['Analysts and product managers', 'Developers', 'Leaders building a data culture'], next: { label: 'Open the documentation', to: '/docs' }, howItWorks: [['Free to read', 'All resources are free; some live sessions ask you to register.'], ['Practical', 'Each piece ends with steps you can apply in your workspace.'], ['Updated', 'Content is reviewed when the product changes.']] },
  Business: { family: 'product', intro: 'Vozango works with partners, vendors and affiliates who help customers succeed. These pages explain each programme, what it asks of you and how to join.', audience: ['Agencies and consultancies', 'Technology vendors and suppliers', 'Creators and affiliates'], next: { label: 'See the partner programme', to: '/about/partners' }, howItWorks: [['Apply', 'Send your details through the relevant form or our contact page.'], ['Review', 'Our partnerships team reviews each application and replies by email.'], ['Onboard', 'Approved applicants receive an agreement, resources and a named contact.']] },
  Corporate: { family: 'editorial', intro: 'Official company information about Vozango: news, media resources, investor material and our commitments to people and the planet.', audience: ['Journalists and analysts', 'Investors', 'Candidates and the public'], next: { label: 'Read About Vozango', to: '/about' }, howItWorks: [['Official source', 'This is the authoritative place for statements from Vozango.'], ['On request', 'Detailed documents are shared on request through our contact page.'], ['Accountable', 'Each topic has an owner who answers questions about it.']] },
  'Trust & Security': { family: 'trust', intro: 'Trust is built into Vozango: masking on the device, encryption in transit and at rest, data residency in India, the EU or the US, and independent audits.', audience: ['Security and IT teams', 'Privacy and legal teams', 'Procurement reviewers'], next: { label: 'Visit the security page', to: '/about/security' }, howItWorks: [['Independently audited', 'Controls are audited against SOC 2 Type II and ISO 27001.'], ['Documents on request', 'Audit reports and questionnaires are shared under NDA.'], ['Direct contact', 'Security questions go straight to our security team.']] },
  Engagement: { family: 'trust', intro: 'We want to hear what works, what does not and what we should build next. Every message is read by a person and routed to the team that owns it.', audience: ['Customers and users', 'Partners', 'Anyone who uses our websites'], next: CONTACT, howItWorks: [['Submit', 'Share your feedback or complaint with as much detail as you can.'], ['Acknowledge', 'We confirm receipt and tell you who is handling it.'], ['Resolve', 'We follow up with the outcome and any changes we make.']] },
  Reporting: { family: 'trust', intro: 'Vozango takes concerns about conduct seriously. These channels let anyone raise a concern safely, and we do not tolerate retaliation against people who report in good faith.', audience: ['Employees and contractors', 'Customers and partners', 'Suppliers and the public'], next: CONTACT, howItWorks: [['Report', 'Raise the concern through a confidential channel, anonymously where supported.'], ['Review', 'An independent reviewer assesses it and keeps details on a need-to-know basis.'], ['Protect', 'People who report in good faith are protected from retaliation.']] },
  Support: { family: 'editorial', intro: 'Help for every Vozango customer: self-service articles, answers to common questions and direct contact with our support engineers.', audience: ['Workspace admins', 'Developers integrating the SDK', 'Billing contacts'], next: { label: 'Browse the documentation', to: '/docs' }, howItWorks: [['Search first', 'Most answers are in the documentation and FAQ.'], ['Open a request', 'Contact support with your workspace name and what you expected.'], ['Escalate', 'Urgent production issues are escalated to on-call engineers.']] },
  Contact: { family: 'editorial', intro: 'Reach the right Vozango team the first time. Each contact page routes your message to the people who can answer it.', audience: ['Prospective customers', 'Journalists and partners', 'Visitors to our offices'], next: CONTACT, howItWorks: [['Choose a topic', 'Pick the page that matches your question.'], ['Send details', 'Share your name, company and what you need.'], ['Hear back', 'The right team replies, usually within one business day.']] },
  Legal: { family: 'editorial', intro: 'The legal terms and notices that govern the Vozango website and platform, written as plainly as we can.', audience: ['Customers and their legal teams', 'Website visitors', 'Developers using our SDKs'], next: { label: 'Read the Terms of Service', to: '/legal/terms' }, howItWorks: [['Published', 'Current versions are always on vetra.oxo1.com with a revision date.'], ['Notified', 'Customers are told about significant changes at least 30 days ahead.'], ['Questions', 'Email legal@vetra.oxo1.com for anything this page does not answer.']] },
  'Customer Ecosystem': { family: 'product', intro: 'The customer ecosystem covers everything a Vozango customer uses after signing up: account, dashboard, support, learning, billing and feedback.', audience: ['Workspace owners and admins', 'Everyday users', 'Finance and billing contacts'], next: { label: 'Compare plans', to: '/pricing' }, howItWorks: [['One account', 'A single Vozango login covers every customer service.'], ['Role based', 'Admins control who can see billing, settings and data.'], ['Linked', 'Each service links to the others, so nothing is a dead end.']] },
  'Business Ecosystem': { family: 'product', intro: 'Portals for the businesses that work with Vozango: partners, vendors, affiliates and resellers, plus the marketplace and procurement.', audience: ['Partners and resellers', 'Vendors and suppliers', 'Affiliates'], next: { label: 'See the partner programme', to: '/about/partners' }, howItWorks: [['Register', 'Approved businesses receive portal access.'], ['Collaborate', 'Share opportunities, documents and updates in one place.'], ['Track', 'See status, approvals and performance at any time.']] },
  'Technology Ecosystem': { family: 'product', intro: 'Tools and references for engineers building on Vozango: SDKs, APIs, a safe sandbox, live status and the release history.', audience: ['Application developers', 'Platform and data engineers', 'Technical evaluators'], next: { label: 'Open the documentation', to: '/docs' }, howItWorks: [['Build', 'Use the SDKs and API with clear references and examples.'], ['Test', 'Try changes safely before they reach production.'], ['Operate', 'Follow status and release notes to stay up to date.']] },
  'Corporate Ecosystem': { family: 'editorial', intro: 'Dedicated portals for careers, trust, media, investors and sustainability, each owned by the team responsible for it.', audience: ['Candidates', 'Customers and auditors', 'Media and investors'], next: { label: 'Read About Vozango', to: '/about' }, howItWorks: [['Owned', 'Each portal has a named team that keeps it current.'], ['Verified', 'Statements are reviewed before they are published.'], ['Reachable', 'Every portal lists a contact for follow-up questions.']] },
  'Promotional Campaign': { family: 'promo', intro: 'Seasonal and limited campaigns on Vozango plans. Offer terms, eligibility and the final price are always confirmed in writing before you pay.', audience: ['New customers', 'Startups and small businesses', 'Existing customers planning an upgrade'], next: { label: 'See current deals', to: DEALS_HUB }, howItWorks: [['Check eligibility', 'Each campaign lists who can use it and when it runs.'], ['Claim the offer', 'Start a trial or ask our team to apply the offer to your plan.'], ['Confirmed in writing', 'You receive the final terms and price before any payment.']] },
};

/** Meta description: the Purpose itself, trimmed at a word boundary when it is longer than 165 characters. */
export const metaDescription = (purpose: string) => {
  if (purpose.length <= 165) return purpose;
  const cut = purpose.slice(0, 160);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '')}.`;
};
