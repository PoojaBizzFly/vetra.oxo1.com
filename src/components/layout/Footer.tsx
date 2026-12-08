import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Award, BadgeCheck, Gift, BookOpen, BrainCircuit, Briefcase, CalendarCheck, Handshake, Star, CircleCheck, Clock, Headset, Mail, Phone, PlayCircle, Rocket, ShieldCheck, Sparkles, Workflow, type LucideIcon } from 'lucide-react';
import { LogoMark } from '../ui/Logo';
import { SocialIcons } from '../ui/SocialIcons';
import { useModals } from '../../hooks/useModals';
import { featuresData } from '../../data/featuresData';
import { solutionsData } from '../../data/solutionsData';
import { integrationsData } from '../../data/integrationsData';

const pickFeatures = ['auto-event-tracking', 'session-replay', 'click-heatmaps', 'ai-anomaly-detection', 'funnel-analytics', 'active-vs-idle-time-tracker', 'rbac-permissions', 'real-time-alerts', 'custom-report-builder', 'offline-event-buffering'];
const pickSolutions = ['saas-platforms', 'edtech-and-lms-systems', 'fintech', 'banking', 'healthcare', 'e-commerce', 'hr-and-payroll-systems', 'logistics', 'manufacturing', 'enterprise-it-security'];
const pickIntegrations = ['react', 'nextjs', 'vite', 'nodejs', 'python', 'java-spring-boot', 'flutter', 'postgresql', 'slack', 'aws'];

const name = <T extends { slug: string }>(list: T[], slug: string, key: keyof T) => String(list.find((x) => x.slug === slug)?.[key] ?? slug);

type Group = { title: string; links: { label: string; to: string }[] };

/** Middle directory: each entry is one column; a column can stack several groups (sky9india style). */
const DIRECTORY: Group[][] = [
  [
    { title: 'Platform', links: [
      { label: 'Platform Overview', to: '/' },
      { label: 'How It Works', to: '/how-it-works' },
      { label: 'Architecture', to: '/architecture' },
      { label: 'Live Demo', to: '/demo' },
      { label: 'Pricing', to: '/pricing' },
    ] },
    { title: 'Legal', links: [
      { label: 'Privacy Policy', to: '/legal/privacy' },
      { label: 'Terms of Service', to: '/legal/terms' },
      { label: 'Cookie Policy', to: '/legal/cookies' },
      { label: 'Data Processing Agreement', to: '/legal/dpa' },
      { label: 'Service Level Agreement', to: '/legal/sla' },
      { label: 'Acceptable Use Policy', to: '/legal/acceptable-use' },
    ] },
  ],
  [{ title: 'Features', links: [...pickFeatures.map((s) => ({ label: name(featuresData, s, 'name'), to: `/features/${s}` })), { label: 'All Features →', to: '/features' }] }],
  [{ title: 'Industry Solutions', links: [...pickSolutions.map((s) => ({ label: name(solutionsData, s, 'name'), to: `/solutions/${s}` })), { label: 'All Solutions →', to: '/solutions' }] }],
  [{ title: 'SDKs & Integrations', links: [...pickIntegrations.map((s) => ({ label: name(integrationsData, s, 'name'), to: `/integrations/${s}` })), { label: 'All Integrations →', to: '/integrations' }] }],
  [
    { title: 'Documentation', links: [
      { label: 'Documentation Home', to: '/docs' },
      { label: 'Quickstart in 5 Minutes', to: '/docs/quickstart-in-5-minutes' },
      { label: 'JavaScript SDK Reference', to: '/docs/javascript-sdk-reference' },
      { label: 'Ingest Event Batch API', to: '/docs/ingest-event-batch' },
      { label: 'Analytics Overview API', to: '/docs/analytics-overview' },
    ] },
    { title: 'Resources', links: [
      { label: 'Error Codes', to: '/docs/error-429-too-many-requests' },
      { label: 'Changelog', to: '/docs/release-v3-4-0' },
      { label: 'Engineering Blog', to: '/docs/how-we-ingest-4-billion-events-a-day-at-4ms' },
      { label: 'Case Studies', to: '/case-studies' },
      { label: 'System Status', to: '/status' },
    ] },
  ],
];

const COMPANY = [
  { label: 'About Activity Analytics', to: '/about' },
  { label: 'Our Mission & Values', to: '/about#dd-overview' },
  { label: 'Careers', to: '/careers' },
  { label: 'Customer Success Stories', to: '/case-studies' },
  { label: 'Partners', to: '/partners' },
  { label: 'Security & Trust', to: '/security' },
  { label: 'Awards & Recognition', to: '/recognition' },
  { label: 'Deals & Offers', to: '/deals' },
  { label: 'Ask Me Anything (AMA)', to: '/ama' },
  { label: 'Contact Us', to: '/contact-us' },
  { label: 'Sitemap', to: '/sitemap' },
];

/** Extra pages not already listed in the directory columns, so the "Popular" chips never repeat a link. */
const POPULAR = [
  ...featuresData.filter((x) => !pickFeatures.includes(x.slug)).slice(0, 4).map((x) => ({ label: x.name, to: `/features/${x.slug}` })),
  ...solutionsData.filter((x) => !pickSolutions.includes(x.slug)).slice(0, 4).map((x) => ({ label: x.name, to: `/solutions/${x.slug}` })),
  ...integrationsData.filter((x) => !pickIntegrations.includes(x.slug)).slice(0, 4).map((x) => ({ label: `${x.name} SDK`, to: `/integrations/${x.slug}` })),
];

const GET_STARTED: { icon: LucideIcon; title: string; text: string; to: string; cta: string }[] = [
  { icon: Rocket, title: 'Start free', text: '10M events a month free, no credit card required.', to: '/signup', cta: 'Create account' },
  { icon: BookOpen, title: '5-minute quickstart', text: 'Install one SDK and see live events on your dashboard.', to: '/docs/quickstart-in-5-minutes', cta: 'Read the guide' },
  { icon: PlayCircle, title: 'Explore the live demo', text: 'Click through real dashboards, funnels and alerts.', to: '/demo', cta: 'Open demo' },
];

const COMPLIANCE = ['SOC 2 Type II', 'ISO 27001', 'GDPR', 'DPDP Act 2023', 'HIPAA ready', 'India data residency'];

const HIGHLIGHTS = ['Real-time Auto-capture', 'AI Anomaly Detection', 'India Data Residency'];

const INFO_CARDS: { icon: LucideIcon; title: string; sub: string; tag: string }[] = [
  { icon: Activity, title: 'Real-time Analytics', sub: 'Web, Mobile & Backend', tag: 'Live' },
  { icon: BrainCircuit, title: 'AI Insights', sub: 'Anomalies & Predictions', tag: 'AI-Powered' },
  { icon: Workflow, title: 'Workflow Automation', sub: 'Alerts, Playbooks & Webhooks', tag: 'Automate' },
  { icon: ShieldCheck, title: 'Enterprise Security', sub: 'SOC 2, ISO 27001 & DPDP', tag: 'Compliant' },
];

const BOTTOM_LINKS = [
  { label: 'Pricing', to: '/pricing' }, { label: 'Security', to: '/security' }, { label: 'Privacy Policy', to: '/legal/privacy' },
  { label: 'Terms & Conditions', to: '/legal/terms' }, { label: 'Deals & Offers', to: '/deals' }, { label: 'Sitemap', to: '/sitemap' }, { label: 'Contact Us', to: '/contact-us' },
];

function GroupHeading({ children }: { children: string }) {
  return (
    <>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-white">{children}</p>
      <span className="relative mt-3 block h-px bg-white/10" aria-hidden="true"><span className="absolute left-0 top-0 h-px w-10 bg-blue-500" /></span>
    </>
  );
}

function LinkList({ links }: { links: Group['links'] }) {
  return (
    <ul className="mt-4 space-y-3">
      {links.map((l) => (
        <li key={l.label}>
          <Link to={l.to} className="text-sm leading-snug text-slate-400 transition-colors hover:text-blue-400">{l.label}</Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Master footer, shown on every page. Always rendered in the logo palette (deep navy + cobalt),
 * independent of the light/dark theme. Layout follows sky9india.com: brand column with info cards
 * and contact details, a stacked multi-column directory, a Company column with highlights and CTAs,
 * and a bottom bar.
 */
export function Footer() {
  const { openAuth } = useModals();

  return (
    <footer className="relative mt-24 bg-[#060B19] text-slate-300">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/70 to-transparent" />

      {/* Tagline pill sitting on the top edge */}
      <div className="relative flex justify-center px-4">
        <p className="-mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#3B82F6] px-5 py-2.5 text-center text-sm font-bold italic text-white shadow-xl shadow-blue-900/40 sm:px-10 sm:text-base">
          <Sparkles className="h-4 w-4 shrink-0" /> Capture Once, Analyse in Real Time, Act Automatically
        </p>
      </div>

      <div className="container-x grid gap-12 py-14 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,5fr)_minmax(0,1.2fr)] xl:gap-0">
        {/* Brand column */}
        <div className="xl:border-r xl:border-white/10 xl:pr-8">
          <Link to="/" className="focus-ring inline-flex items-center gap-3 rounded-lg" aria-label="Activity Analytics — home">
            <LogoMark className="h-12 w-12 rounded-[14px] shadow-lg shadow-blue-600/40" animated />
            <span className="text-sm font-bold uppercase tracking-[0.16em] text-blue-300">Activity Analytics</span>
          </Link>
          <p className="mt-6 text-[15px] leading-7 text-slate-300">
            Activity Analytics is an AI-powered user-behaviour analytics and workflow-automation platform that helps product, engineering, operations and leadership teams capture every interaction, understand it in real time and act on it automatically.
          </p>
          <SocialIcons className="mt-6 flex gap-3" itemClassName="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition-colors duration-200 hover:border-blue-400/60 hover:bg-blue-600 hover:text-white" />

          <ul className="mt-7 space-y-3">
            {INFO_CARDS.map(({ icon: Icon, title, sub, tag }) => (
              <li key={title} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-400 ring-1 ring-blue-500/30"><Icon className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-white">{title}</span>
                  <span className="block text-xs text-slate-400">{sub}</span>
                </span>
                <span className="shrink-0 rounded-full border border-blue-500/40 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-300">{tag}</span>
              </li>
            ))}
          </ul>

          <ul className="mt-7 space-y-3 border-t border-white/10 pt-6 text-sm">
            <li><a href="tel:+912048559210" className="inline-flex items-center gap-3 text-lg font-bold text-blue-400 transition hover:text-blue-300"><Phone className="h-4 w-4" />+91 20 4855 9210</a></li>
            <li><a href="tel:+919823074512" className="inline-flex items-center gap-3 font-semibold text-blue-300 transition hover:text-blue-200"><Phone className="h-4 w-4" />+91 98230 74512 <span className="text-xs font-normal text-slate-500">(support)</span></a></li>
            <li><a href="mailto:support@vetra.oxo1.com" className="inline-flex items-center gap-3 text-slate-200 transition hover:text-white"><Mail className="h-4 w-4 text-blue-400" />support@vetra.oxo1.com</a></li>
            <li className="inline-flex items-center gap-3 text-slate-400"><Clock className="h-4 w-4 text-blue-400" />Mon – Fri · 9:00 AM – 7:00 PM IST</li>
          </ul>

          <Link to="/case-studies" className="focus-ring group mt-7 block rounded-xl border border-blue-500/25 bg-gradient-to-br from-blue-600/15 to-transparent p-4 transition hover:border-blue-400/60">
            <span className="flex items-center gap-1 text-amber-300" aria-label="Rated 4.8 out of 5">
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}
              <span className="ml-1.5 text-xs font-semibold text-white">4.8 / 5</span>
            </span>
            <span className="mt-2 block text-sm font-semibold text-white">Trusted by 2,400+ product, data and security teams</span>
            <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 group-hover:text-blue-300">Read customer stories <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></span>
          </Link>

          <Link to="/recognition" className="focus-ring group mt-4 flex items-center gap-3 rounded-xl border border-amber-400/30 bg-gradient-to-r from-amber-400/10 to-transparent p-3.5 transition-colors hover:border-amber-300/70" aria-label="Awards and recognition">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#0b132b] shadow-lg shadow-amber-500/20"><Award className="h-5 w-5" /></span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-white">Recognised & certified</span>
              <span className="block text-xs text-slate-400">SOC 2 Type II · ISO 27001 · DPDP ready</span>
            </span>
            <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link to="/deals" className="focus-ring group mt-3 flex items-center gap-3 rounded-xl border border-blue-500/25 p-3.5 transition-colors hover:border-blue-400/60">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"><Gift className="h-5 w-5" /></span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-white">Deals & offers</span>
              <span className="block text-xs text-slate-400">20% off annual plans · free migration</span>
            </span>
            <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-blue-400 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Directory + extra info underneath it, so the middle never sits empty beside the tall side columns */}
        <div className="flex flex-col gap-12 xl:px-8">
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 xl:grid-cols-5">
          {DIRECTORY.map((col, i) => (
            <div key={i} className="space-y-10">
              {col.map((g) => (
                <div key={g.title}>
                  <GroupHeading>{g.title}</GroupHeading>
                  <LinkList links={g.links} />
                </div>
              ))}
            </div>
          ))}
        </nav>

          {/* Get started */}
          <div className="border-t border-white/10 pt-10">
            <GroupHeading>Get Started</GroupHeading>
            <ul className="mt-5 grid gap-4 sm:grid-cols-3">
              {GET_STARTED.map(({ icon: Icon, title, text, to, cta }) => (
                <li key={title}>
                  <Link to={to} className="focus-ring group flex h-full flex-col rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:-translate-y-0.5 hover:border-blue-500/50 hover:bg-blue-600/[0.07]">
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-400 ring-1 ring-blue-500/30"><Icon className="h-4 w-4" /></span>
                      <span className="text-sm font-semibold text-white">{title}</span>
                    </span>
                    <span className="mt-3 flex-1 text-[13px] leading-relaxed text-slate-400">{text}</span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 group-hover:text-blue-300">{cta}<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular pages + compliance */}
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <div>
              <GroupHeading>Popular on Activity Analytics</GroupHeading>
              <ul className="mt-5 flex flex-wrap gap-2">
                {POPULAR.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="focus-ring inline-block rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-600/15 hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <GroupHeading>Trust & Compliance</GroupHeading>
              <ul className="mt-5 grid grid-cols-2 gap-2">
                {COMPLIANCE.map((c) => (
                  <li key={c}>
                    <Link to="/security" className="focus-ring flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-500/50 hover:text-white">
                      <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-400" />{c}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Help strip */}
          <div className="flex flex-col gap-4 rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-600/10 via-white/[0.02] to-blue-500/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-900/40"><Headset className="h-5 w-5" /></span>
              <div>
                <p className="text-sm font-semibold text-white">Need help choosing a plan or setting up?</p>
                <Link to="/status" className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400/70" /> All systems operational · View status
                </Link>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link to="/contact-us" className="focus-ring inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-900/40 transition hover:brightness-110">Talk to sales <ArrowRight className="h-3.5 w-3.5" /></Link>
              <a href="mailto:support@vetra.oxo1.com" className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-400/60 hover:text-white"><Mail className="h-3.5 w-3.5" /> Email support</a>
            </div>
          </div>
        </div>

        {/* Company column */}
        <div className="xl:border-l xl:border-white/10 xl:pl-8">
          <div className="grid gap-10 sm:grid-cols-2 xl:block">
            <div>
              <GroupHeading>Company</GroupHeading>
              <LinkList links={COMPANY} />
            </div>
            <div className="xl:mt-8 xl:border-t xl:border-white/10 xl:pt-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-400">Platform Highlights</p>
              <ul className="mt-4 space-y-2.5">
                {HIGHLIGHTS.map((h) => (
                  <li key={h} className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm font-semibold text-white">
                    <CircleCheck className="h-4 w-4 shrink-0 text-blue-400" />{h}
                  </li>
                ))}
              </ul>
              <Link to="/signup" className="focus-ring mt-6 flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-3 text-sm font-semibold text-white transition hover:border-blue-400/60">
                <span className="h-2 w-2 rounded-full bg-blue-400" /> Free Plan Available <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={() => openAuth('demo')} className="focus-ring mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] px-4 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-blue-900/40 transition hover:brightness-110">
                Book a Demo <CalendarCheck className="h-4 w-4" />
              </button>
              <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
                {[
                  { icon: Briefcase, title: "We're hiring", text: 'Engineering, design and customer success roles.', to: '/careers', cta: 'View open roles' },
                  { icon: Handshake, title: 'Partner with us', text: 'Agencies, resellers and technology partners.', to: '/partners', cta: 'Explore the program' },
                ].map(({ icon: Icon, title, text, to, cta }) => (
                  <Link key={to} to={to} className="focus-ring group flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-blue-500/50 hover:bg-blue-600/[0.07]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-400 ring-1 ring-blue-500/30"><Icon className="h-4 w-4" /></span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-white">{title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-400">{text}</span>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-400 group-hover:text-blue-300">{cta}<ArrowRight className="h-3 w-3" /></span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar (sky9india style): copyright left, plain text links right */}
      <div className="relative border-t border-white/10 bg-[#040815]">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-400 md:flex-row md:pr-24">
          <p className="text-center md:text-left">
            Copyright © 2026 vetra.oxo1.com. All rights reserved.
            <span className="mt-1 block font-semibold text-slate-200 sm:ml-2 sm:mt-0 sm:inline">
              Made with{' '}
              <a href="https://mengo.si/" target="_blank" rel="noopener noreferrer" translate="no" className="notranslate font-bold lowercase text-blue-400 underline underline-offset-2 transition-colors hover:text-blue-300">mengo.si</a>
            </span>
          </p>
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px]">
            {BOTTOM_LINKS.map((l) => <Link key={l.to} to={l.to} className="transition-colors hover:text-blue-400">{l.label}</Link>)}
          </nav>
        </div>
      </div>
    </footer>
  );
}
