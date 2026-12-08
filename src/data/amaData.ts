import type { AmaQuestion } from '../lib/ama';

/**
 * Answered AMA questions shown to every visitor on /ama (and prerendered for search engines).
 * To publish more: answer and publish them in /ama/admin, click "Export published" and paste the
 * result over this list. Never include askers' email addresses here.
 */
export const AMA_PUBLISHED: AmaQuestion[] = [
  {
    id: 'ama-data-in-india',
    question: 'Can we keep all of our analytics data inside India?',
    category: 'Security & privacy',
    anonymous: true,
    status: 'published',
    answer: 'Yes. Choose the India region when you create a workspace and every event, session replay and report is stored and processed in our Mumbai data centre. Nothing leaves the country unless you turn on a cross-region export yourself. This setup is built for the DPDP Act 2023 and is what our banking, healthcare and ed-tech customers use.',
    answeredBy: 'Security team',
    createdAt: '2026-11-18T09:30:00.000Z',
    publishedAt: '2026-11-20T10:00:00.000Z',
  },
  {
    id: 'ama-startup-pricing',
    question: 'We are a five-person startup. Is there a plan that will not break our budget?',
    category: 'Pricing & plans',
    anonymous: true,
    status: 'published',
    answer: 'The Starter plan is free for up to 1 million events a month with five seats, which is enough for most early products. When you grow, our startup programme adds extended trial credits and onboarding sessions with a solutions engineer. Annual billing saves another 20%, and all invoices are in INR with GST.',
    answeredBy: 'Pricing team',
    createdAt: '2026-11-12T06:10:00.000Z',
    publishedAt: '2026-11-14T08:00:00.000Z',
  },
  {
    id: 'ama-no-code-tracking',
    question: 'Do our developers have to add tracking code to every button?',
    category: 'Product & features',
    anonymous: true,
    status: 'published',
    answer: 'No. After you add the SDK once, auto-capture records clicks, page views, form submissions and errors automatically. Developers only add custom events for business actions such as "loan approved" or "course completed", usually a few lines each.',
    answeredBy: 'Product team',
    createdAt: '2026-11-05T11:45:00.000Z',
    publishedAt: '2026-11-07T09:00:00.000Z',
  },
  {
    id: 'ama-flutter-sdk',
    question: 'Our customer app is built in Flutter and the admin panel in React. Can one workspace cover both?',
    category: 'Integrations & SDKs',
    anonymous: true,
    status: 'published',
    answer: 'Yes. Install the Flutter SDK in the mobile app and the JavaScript SDK in the React panel, then send both to the same project. Users are matched across devices by the user ID you pass when they log in, so funnels and journeys show the complete path from phone to desktop.',
    answeredBy: 'Developer relations',
    createdAt: '2026-10-28T07:20:00.000Z',
    publishedAt: '2026-10-30T10:30:00.000Z',
  },
  {
    id: 'ama-hiring-freshers',
    question: 'Do you hire freshers, and is remote work possible?',
    category: 'Careers & culture',
    anonymous: true,
    status: 'published',
    answer: 'We run a graduate engineering programme every year with structured mentoring for the first six months. Most roles are hybrid from our Pune office, and some senior roles are fully remote within India. Open positions are listed on our careers page, where you can apply directly.',
    answeredBy: 'People team',
    createdAt: '2026-10-20T05:00:00.000Z',
    publishedAt: '2026-10-22T09:15:00.000Z',
  },
  {
    id: 'ama-indian-languages',
    question: 'Will the AI assistant understand questions in Hindi or other Indian languages?',
    category: 'Company & roadmap',
    anonymous: true,
    status: 'published',
    answer: 'Hindi support for natural-language queries is in private preview with a small group of customers, and Marathi, Tamil and Bengali are next on the roadmap. You can already translate this website into 18 languages from the language button in the header.',
    answeredBy: 'Founders',
    createdAt: '2026-10-11T08:40:00.000Z',
    publishedAt: '2026-10-14T11:00:00.000Z',
  },
];
