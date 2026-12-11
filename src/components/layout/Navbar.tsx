import { useEffect, useRef, useState } from 'react';
import { externalAuth } from '../../lib/authLinks';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, m as motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, ChevronDown, LogIn, Menu, Moon, Phone, Search, Sun, X } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { Icon, type IconName } from '../ui/Icon';
import { useTheme } from '../../hooks/useTheme';
import { useModals } from '../../hooks/useModals';
import { cn } from '../../lib/utils';
import { featuresData, FEATURE_CATEGORIES, CATEGORY_META } from '../../data/featuresData';
import { solutionsData } from '../../data/solutionsData';
import { integrationsData } from '../../data/integrationsData';
import { lockScroll } from '../../lib/smoothScroll';

interface MenuLink { label: string; to: string; icon: IconName; desc?: string }
interface MenuDef { label: string; to: string; match: string[]; columns: { title: string; links: MenuLink[] }[]; footer: MenuLink }
/** `wide`: shown in the desktop bar only on wide screens (it is always in the mobile menu). */
interface NavItem { label: string; to: string; match: string[]; menu?: MenuDef; wide?: boolean }

const feature = (slug: string, desc?: string, base = '/features'): MenuLink => {
  const f = featuresData.find((x) => x.slug === slug)!;
  return { label: f.name, to: `${base}/${f.slug}`, icon: f.icon, desc: desc ?? f.stat };
};
const solution = (slug: string): MenuLink => {
  const s = solutionsData.find((x) => x.slug === slug)!;
  return { label: s.name, to: `/solutions/${s.slug}`, icon: s.icon, desc: s.group };
};
const sdk = (slug: string): MenuLink => {
  const i = integrationsData.find((x) => x.slug === slug)!;
  return { label: i.name, to: `/sdks/${i.slug}`, icon: i.icon, desc: i.category };
};

const MENUS: Record<string, MenuDef> = {
  About: {
    label: 'About', to: '/about', match: ['/about', '/careers', '/partners', '/security', '/recognition'],
    columns: [
      { title: 'Company', links: [
        { label: 'About Vetra', to: '/about', icon: 'building', desc: 'Our mission and team' },
        { label: 'Our Story', to: '/about/our-story', icon: 'sparkles', desc: 'Founding journey & milestones' },
        { label: 'Leadership', to: '/about/leadership', icon: 'users', desc: 'Founders & senior team' },
        { label: 'Careers', to: '/about/careers', icon: 'briefcase', desc: 'We are hiring worldwide' },
        { label: 'Partners', to: '/about/partners', icon: 'handshake', desc: 'Agencies & technology partners' },
      ] },
      { title: 'Trust', links: [
        { label: 'Security', to: '/about/security', icon: 'shieldCheck', desc: 'SOC 2 · ISO 27001 · GDPR' },
        { label: 'Recognition', to: '/about/recognition', icon: 'award', desc: 'Verified awards and review platforms' },
      ] },
    ],
    footer: { label: 'Talk to our team', to: '/contact-us', icon: 'chat' },
  },
  Features: {
    label: 'Features', to: '/features', match: ['/features'],
    columns: [
      { title: 'By capability', links: FEATURE_CATEGORIES.map((c) => ({ label: c, to: `/features?category=${encodeURIComponent(c)}`, icon: CATEGORY_META[c].icon })) },
      { title: 'Popular', links: ['auto-event-tracking', 'session-replay', 'click-heatmaps', 'funnel-analytics', 'ai-anomaly-detection', 'real-time-alerts'].map((s) => feature(s)) },
    ],
    footer: { label: `Browse all ${featuresData.length} features`, to: '/features', icon: 'sparkles' },
  },
  Solutions: {
    label: 'Solutions', to: '/solutions', match: ['/solutions'],
    columns: [
      { title: 'Industries', links: ['saas-platforms', 'fintech', 'healthcare', 'e-commerce', 'edtech-and-lms-systems', 'logistics'].map(solution) },
      { title: 'Use cases', links: ['product-led-growth', 'churn-prevention', 'fraud-detection', 'hr-and-payroll-systems', 'enterprise-it-security', 'customer-support-deflection'].map(solution) },
    ],
    footer: { label: `Explore ${solutionsData.length} solutions`, to: '/solutions', icon: 'compass' },
  },
  SDKs: {
    label: 'SDKs', to: '/sdks', match: ['/sdks', '/integrations'],
    columns: [
      { title: 'Web & backend', links: ['react', 'nextjs', 'vite', 'nodejs', 'python', 'java-spring-boot'].map(sdk) },
      { title: 'Mobile & data', links: ['flutter', 'postgresql', 'redis', 'aws', 'slack', 'google-oauth'].map(sdk) },
    ],
    footer: { label: `All ${integrationsData.length} SDKs & integrations`, to: '/sdks', icon: 'plug' },
  },
  Analytics: {
    label: 'Analytics', to: '/analytics', match: ['/analytics', '/demo', '/how-it-works', '/architecture'],
    columns: [
      { title: 'See it live', links: [
        { label: 'Live demo dashboard', to: '/analytics/demo', icon: 'dashboard', desc: 'Explore a real workspace' },
        { label: 'How it works', to: '/analytics/how-it-works', icon: 'workflow', desc: 'Send a test event' },
        { label: 'Architecture', to: '/analytics/architecture', icon: 'layers', desc: 'Edge to warehouse' },
      ] },
      { title: 'Analysis tools', links: ['funnel-analytics', 'retention-cohorts', 'path-analysis'].map((s) => feature(s, undefined, '/analytics/capabilities')) },
    ],
    footer: { label: 'Open the interactive demo', to: '/analytics', icon: 'lineChart' },
  },
  Resources: {
    label: 'Resources', to: '/resources', match: ['/resources', '/status', '/sitemap', '/legal'],
    columns: [
      { title: 'Help', links: [
        { label: 'Resource Library', to: '/resources', icon: 'book', desc: 'Guides, reports & insights' },
        { label: 'Contact us', to: '/resources/contact-us', icon: 'mail', desc: 'Sales, support and demos' },
        { label: 'System status', to: '/resources/status', icon: 'activity', desc: 'Live uptime and incidents' },
        { label: 'Sitemap', to: '/resources/sitemap', icon: 'map', desc: 'Every page in one place' },
      ] },
      { title: 'Policies', links: [
        { label: 'Privacy policy', to: '/resources/legal/privacy', icon: 'lock', desc: 'How we handle your data' },
        { label: 'Terms of service', to: '/resources/legal/terms', icon: 'scroll', desc: 'Using Activity Analytics' },
        { label: 'Service level agreement', to: '/resources/legal/sla', icon: 'gauge', desc: '99.99% uptime commitment' },
      ] },
    ],
    footer: { label: 'Browse resource library', to: '/resources', icon: 'book' },
  },
  Docs: {
    label: 'Docs', to: '/docs', match: ['/docs'],
    columns: [
      { title: 'Get started', links: [
        { label: 'Quickstart', to: '/docs/quickstart-in-5-minutes', icon: 'rocket', desc: 'First event in 5 minutes' },
        { label: 'API reference', to: '/docs/ingest-event-batch', icon: 'code', desc: 'REST endpoints' },
        { label: 'JavaScript SDK', to: '/docs/javascript-sdk-reference', icon: 'braces', desc: 'Browser & Node' },
      ] },
      { title: 'Resources', links: [
        { label: 'Error codes', to: '/docs/error-400-bad-request', icon: 'alert', desc: 'Causes and fixes' },
        { label: 'Changelog', to: '/docs/release-v3-4-0', icon: 'scroll', desc: "What's new" },
        { label: 'Engineering blog', to: '/docs/how-we-ingest-4-billion-events-a-day-at-4ms', icon: 'news', desc: 'Deep technical posts' },
      ] },
    ],
    footer: { label: 'Documentation home', to: '/docs', icon: 'book' },
  },
};

const NAV: NavItem[] = [
  { label: 'Home', to: '/', match: [] },
  ...['About', 'Features', 'Solutions', 'SDKs', 'Analytics', 'Docs'].map((k) => ({ label: k, to: MENUS[k].to, match: MENUS[k].match, menu: MENUS[k] })),
  { label: 'Resources', to: MENUS.Resources.to, match: MENUS.Resources.match, menu: MENUS.Resources },
  { label: 'Pricing', to: '/pricing', match: ['/pricing'] },
];

const matches = (item: NavItem, path: string) => (item.to === '/' ? path === '/' : item.match.some((m) => path === m || path.startsWith(m + '/')));
/** A direct link wins over a menu that also lists its page. */
const isActive = (item: NavItem, path: string) => {
  if (!matches(item, path)) return false;
  return item.menu ? !NAV.some((n) => !n.menu && n !== item && matches(n, path)) : true;
};

function Underline() {
  return (
    <motion.span
      layoutId="nav-underline"
      className="pointer-events-none absolute inset-x-2.5 -bottom-[2px] h-0.5 rounded-full bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
      transition={{ type: 'spring', damping: 30, stiffness: 380 }}
    />
  );
}

const activeNavCls =
  'border-brand/30 bg-gradient-to-r from-[#7c3aed]/12 via-[#4f46e5]/12 to-[#3b82f6]/10 text-brand shadow-[0_4px_16px_-8px_rgba(79,70,229,0.45)] hover:border-brand/50 hover:bg-brand/[0.16] hover:shadow-[0_6px_22px_-8px_rgba(99,102,241,0.58)] dark:border-indigo-400/35 dark:from-[#a78bfa]/15 dark:via-[#6366f1]/15 dark:to-[#3b82f6]/12 dark:text-indigo-300 dark:hover:border-indigo-400/55 dark:hover:bg-indigo-500/25';

export function Navbar() {
  const { toggle } = useTheme();
  // The drawer portal needs document.body, which only exists after mount (not while prerendering).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { openSearch } = useModals();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const location = useLocation();
  const closeTimer = useRef<number | undefined>(undefined);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setOpen(null); setMobile(false); }, [location.pathname, location.search]);
  useEffect(() => { lockScroll(mobile); }, [mobile]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(null); setMobile(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const enter = (label: string | null) => { window.clearTimeout(closeTimer.current); setOpen(label); };
  const leave = () => { closeTimer.current = window.setTimeout(() => setOpen(null), 140); };

  const barRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const openIdx = NAV.findIndex((n) => n.label === open);
  const openItem = openIdx >= 0 ? NAV[openIdx] : undefined;
  const [menuPos, setMenuPos] = useState<{ top: number; left?: number; right?: number } | null>(null);
  // Place the panel under its menu item: left-aligned for the first items, right-aligned for the rest.
  useEffect(() => {
    const li = open ? itemRefs.current[open] : null;
    const bar = barRef.current;
    if (!li || !bar) { setMenuPos(null); return; }
    const b = bar.getBoundingClientRect(); const r = li.getBoundingClientRect();
    setMenuPos(openIdx < 4 ? { top: r.bottom - b.top, left: r.left - b.left } : { top: r.bottom - b.top, right: b.right - r.right });
  }, [open, openIdx]);

  const currentFull = `${location.pathname}${location.search}`;

  return (
    <header className={cn('sticky top-0 z-50 border-b transition-colors duration-300',
      scrolled ? 'border-line bg-bg/[0.97] shadow-[0_10px_30px_-20px_rgba(0,0,0,.6)] backdrop-blur-xl' : 'border-line/60 bg-bg/95 backdrop-blur-md')}>
      <motion.div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6]" style={{ scaleX: progress }} />
      <div ref={barRef} className="container-x relative flex h-16 items-center gap-3 lg:h-[72px]">
        <Logo compact />

        <nav className="ml-1 hidden min-w-0 flex-1 items-center justify-center xl:flex 2xl:ml-4" aria-label="Primary">
          <ul className="flex w-full max-w-[900px] items-center justify-between gap-1 whitespace-nowrap">
            {NAV.map((item) => {
              const active = isActive(item, location.pathname);
              const isOpen = open === item.label;
              return (
                <li
                  key={item.label}
                  ref={(el) => { itemRefs.current[item.label] = el; }}
                  className={cn('relative', item.wide && 'hidden min-[1780px]:block')}
                  onMouseEnter={() => enter(item.menu ? item.label : null)}
                  onMouseLeave={leave}
                >
                  {item.menu ? (
                    <div
                      className={cn(
                        'relative flex items-center rounded-full border transition-all duration-200',
                        active
                          ? activeNavCls
                          : isOpen
                            ? 'border-transparent bg-brand/[0.06] text-fg dark:bg-indigo-500/10'
                            : 'border-transparent text-fg/80 hover:bg-brand/[0.05] hover:text-fg dark:hover:bg-indigo-500/10',
                      )}
                    >
                      <NavLink
                        to={item.to}
                        data-active={active ? 'true' : undefined}
                        onClick={() => setOpen(null)}
                        className="focus-ring relative rounded-l-full py-1.5 pl-2.5 pr-1 text-[14px] font-medium transition-colors 2xl:pl-3"
                      >
                        {item.label}
                      </NavLink>
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : item.label)}
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                        aria-label={`Toggle ${item.label} menu`}
                        className="focus-ring rounded-r-full py-1.5 pl-0.5 pr-2 text-current opacity-75 transition hover:opacity-100"
                      >
                        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', isOpen && 'rotate-180')} />
                      </button>
                      {active && <Underline />}
                    </div>
                  ) : (
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      data-active={active ? 'true' : undefined}
                      className={cn(
                        'focus-ring relative block rounded-full border px-3 py-1.5 text-[14px] font-medium transition-all duration-200',
                        active
                          ? activeNavCls
                          : 'border-transparent text-fg/80 hover:bg-brand/[0.05] hover:text-fg dark:hover:bg-indigo-500/10',
                      )}
                    >
                      {item.label}
                      {active && <Underline />}
                    </NavLink>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Dropdown panel lives at header level, not inside the <li>: Google Translate ignores text added
            inside an item it has already translated, so a panel mounted there would stay in English. */}
        <AnimatePresence>
          {openItem?.menu && menuPos && (
            <motion.div
              key={openItem.label}
              onMouseEnter={() => enter(openItem.label)}
              onMouseLeave={leave}
              style={menuPos}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute z-50 hidden pt-3 xl:block"
            >
              <div className="w-[580px] overflow-hidden rounded-2xl border border-line bg-card shadow-2xl shadow-black/30">
                <div className="grid grid-cols-2 gap-x-4 p-4">
                  {openItem.menu.columns.map((col) => (
                    <div key={col.title}>
                      <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle">{col.title}</p>
                      <ul>
                        {col.links.map((l) => {
                          const subActive = currentFull === l.to || location.pathname === l.to;
                          return (
                            <li key={l.to}>
                              <Link
                                to={l.to}
                                className={cn(
                                  'group flex items-center gap-3 rounded-xl border p-2 transition',
                                  subActive
                                    ? 'border-brand/25 bg-brand/[0.07] dark:border-indigo-400/30 dark:bg-indigo-500/15'
                                    : 'border-transparent hover:bg-fg/5',
                                )}
                              >
                                <span
                                  className={cn(
                                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition',
                                    subActive
                                      ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white'
                                      : 'border-line bg-card-2 text-brand group-hover:border-brand/45 dark:text-indigo-300',
                                  )}
                                >
                                  <Icon name={l.icon} className="h-4 w-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className={cn('block truncate text-sm font-medium', subActive ? 'text-brand dark:text-indigo-200' : 'text-fg')}>{l.label}</span>
                                  {l.desc && <span className="block truncate text-xs text-subtle">{l.desc}</span>}
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
                <Link
                  to={openItem.menu.footer.to}
                  className="flex items-center justify-between border-t border-line bg-gradient-to-r from-[#7c3aed]/10 via-transparent to-[#4f46e5]/10 px-5 py-3 text-sm font-semibold text-fg transition hover:text-brand dark:hover:text-indigo-300"
                >
                  <span className="flex items-center gap-2">
                    <Icon name={openItem.menu.footer.icon} className="h-4 w-4 text-brand dark:text-indigo-300" />
                    {openItem.menu.footer.label}
                    <span className="rounded-full border border-line bg-card-2 px-2 py-0.5 font-mono text-[10px] font-medium text-subtle">
                      {openItem.menu.footer.to}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 xl:ml-0 2xl:gap-2">
          {/* Search pill ("Search" + "/" key) on wide screens, icon-only below; opens with "/" or Ctrl+K too. */}
          <button type="button" onClick={openSearch} aria-label="Search the website" aria-keyshortcuts="/ Control+K" title="Search (/ or Ctrl+K)"
            className="focus-ring group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-card/60 text-fg/80 transition hover:border-brand/50 hover:text-fg min-[1440px]:w-auto min-[1440px]:justify-start min-[1440px]:pl-3.5 min-[1440px]:pr-1.5">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden text-sm font-medium min-[1440px]:inline">Search</span>
            <kbd className="hidden h-6 min-w-6 place-items-center rounded-[7px] border border-line bg-fg/[.05] px-1.5 font-sans text-xs font-semibold text-muted transition group-hover:text-fg min-[1440px]:grid">/</kbd>
          </button>
          {/* Both icons are always rendered and swapped by the .dark class, so server and client markup match. */}
          <button onClick={toggle} aria-label="Toggle light and dark theme" title="Toggle theme"
            className="focus-ring relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-line bg-card/60 text-fg/80 transition hover:border-brand/50 hover:text-fg">
            <Sun className="absolute h-4 w-4 translate-y-4 -rotate-90 opacity-0 transition-all duration-300 dark:translate-y-0 dark:rotate-0 dark:opacity-100" />
            <Moon className="absolute h-4 w-4 translate-y-0 rotate-0 opacity-100 transition-all duration-300 dark:-translate-y-4 dark:rotate-90 dark:opacity-0" />
          </button>
          <NavLink to="/contact-us" className={({ isActive: a }) => cn('focus-ring hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border px-3 text-sm font-semibold transition xl:flex min-[1600px]:px-4',
            a ? 'border-brand/50 bg-brand/15 text-brand shadow-[0_4px_16px_-8px_rgba(79,70,229,0.5)] dark:border-indigo-400/60 dark:bg-indigo-500/25 dark:text-white'
              : 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:-translate-y-px hover:border-indigo-400 hover:bg-indigo-100 hover:shadow-md hover:shadow-indigo-500/15 dark:border-indigo-400/40 dark:bg-indigo-500/15 dark:text-indigo-100 dark:hover:border-indigo-400 dark:hover:bg-indigo-500/25')}>
            <Phone className="h-4 w-4" />
            {/* Icon only below 1600px, so the menu links keep generous spacing. */}
            <span className="sr-only min-[1600px]:not-sr-only">Contact Us</span>
          </NavLink>
          <a {...externalAuth('login')}
            className="focus-ring hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-px hover:border-slate-400 hover:shadow-md dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/15 sm:flex">
            <LogIn className="hidden h-4 w-4 min-[1600px]:block" />
            Log In
          </a>
          <a {...externalAuth('signup')}
            className="focus-ring group hidden h-10 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-blue-600 to-sky-500 pl-5 pr-1.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 ring-1 ring-inset ring-white/20 transition hover:-translate-y-px hover:shadow-xl hover:shadow-blue-600/40 hover:brightness-110 sm:flex">
            Start Free Trial
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 transition group-hover:translate-x-0.5"><ArrowRight className="h-4 w-4" /></span>
          </a>
          <button onClick={() => setMobile(true)} aria-label="Open menu"
            className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line text-fg xl:hidden">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile & tablet drawer: portalled so the header's backdrop blur can't trap the fixed panel */}
      {mounted && createPortal(<AnimatePresence>
        {mobile && (
          <>
            <motion.div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} />
            <motion.aside
              className="fixed inset-y-0 right-0 z-[70] flex w-[min(90vw,400px)] flex-col border-l border-line bg-bg xl:hidden"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              aria-label="Mobile navigation"
            >
              <div className="flex h-16 items-center justify-between border-b border-line px-4">
                <Logo />
                <button onClick={() => setMobile(false)} className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line" aria-label="Close menu"><X className="h-5 w-5" /></button>
              </div>
              <nav className="flex-1 overflow-y-auto px-4 py-2" aria-label="Mobile primary">
                {NAV.map((item) => {
                  const active = isActive(item, location.pathname);
                  if (!item.menu) {
                    return (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={() => setMobile(false)}
                        className={cn('block border-b border-line py-3.5 font-medium', active ? 'text-brand dark:text-indigo-300' : 'text-fg')}
                      >
                        {item.label}
                      </Link>
                    );
                  }
                  const m = item.menu;
                  const expanded = mobileSection === m.label;
                  return (
                    <div key={item.label} className="border-b border-line">
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          to={m.to}
                          onClick={() => setMobile(false)}
                          className={cn('flex-1 py-3.5 font-medium', active ? 'text-brand dark:text-indigo-300' : 'text-fg')}
                        >
                          {m.label}
                        </Link>
                        <button
                          type="button"
                          onClick={() => setMobileSection((s) => (s === m.label ? null : m.label))}
                          aria-expanded={expanded}
                          aria-label={`Expand ${m.label} sub-items`}
                          className="focus-ring flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-fg/5 hover:text-fg"
                        >
                          <ChevronDown className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} />
                        </button>
                      </div>
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            <div className="grid gap-0.5 pb-3">
                              {m.columns.flatMap((c) => c.links).map((l) => {
                                const subActive = currentFull === l.to || location.pathname === l.to;
                                return (
                                  <Link
                                    key={l.to}
                                    to={l.to}
                                    onClick={() => setMobile(false)}
                                    className={cn(
                                      'flex items-center gap-3 rounded-lg px-2 py-2 text-sm',
                                      subActive ? 'bg-brand/10 font-medium text-brand dark:bg-indigo-500/15 dark:text-indigo-200' : 'text-muted hover:bg-fg/5 hover:text-fg',
                                    )}
                                  >
                                    <Icon name={l.icon} className="h-4 w-4 shrink-0 text-brand dark:text-indigo-300" />
                                    <span className="truncate">{l.label}</span>
                                  </Link>
                                );
                              })}
                              <Link to={m.footer.to} onClick={() => setMobile(false)} className="flex items-center gap-2 px-2 py-2 text-sm font-semibold text-brand dark:text-indigo-300">
                                {m.footer.label}
                                <ArrowRight className="h-4 w-4" />
                              </Link>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
                <Link to="/contact-us" onClick={() => setMobile(false)} className="block border-b border-line py-3.5 font-medium text-fg">Contact Us</Link>
              </nav>
              <div className="grid grid-cols-2 gap-2 border-t border-line p-4">
                <a {...externalAuth('login', () => setMobile(false))} className="flex h-11 items-center justify-center rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-900 shadow-sm dark:border-white/25 dark:bg-white/10 dark:text-white">Log In</a>
                <a {...externalAuth('signup', () => setMobile(false))} className="flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-sky-500 text-sm font-bold text-white shadow-lg shadow-blue-600/30">Start Free Trial</a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>, document.body)}
    </header>
  );
}
