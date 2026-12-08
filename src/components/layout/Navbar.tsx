import { useEffect, useRef, useState } from 'react';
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

const feature = (slug: string, desc?: string): MenuLink => {
  const f = featuresData.find((x) => x.slug === slug)!;
  return { label: f.name, to: `/features/${f.slug}`, icon: f.icon, desc: desc ?? f.stat };
};
const solution = (slug: string): MenuLink => {
  const s = solutionsData.find((x) => x.slug === slug)!;
  return { label: s.name, to: `/solutions/${s.slug}`, icon: s.icon, desc: s.group };
};
const sdk = (slug: string): MenuLink => {
  const i = integrationsData.find((x) => x.slug === slug)!;
  return { label: i.name, to: `/integrations/${i.slug}`, icon: i.icon, desc: i.category };
};

const MENUS: Record<string, MenuDef> = {
  About: {
    label: 'About', to: '/about', match: ['/about', '/careers', '/partners', '/case-studies', '/security', '/status', '/ama'],
    columns: [
      { title: 'Company', links: [
        { label: 'About Vetra', to: '/about', icon: 'building', desc: 'Our mission and team' },
        { label: 'Careers', to: '/careers', icon: 'briefcase', desc: 'We are hiring worldwide' },
        { label: 'Partners', to: '/partners', icon: 'handshake', desc: 'Agencies & technology partners' },
        { label: 'Ask Me Anything', to: '/ama', icon: 'chat', desc: 'Ask our team a question' },
      ] },
      { title: 'Trust', links: [
        { label: 'Customer stories', to: '/case-studies', icon: 'award', desc: 'Results from real teams' },
        { label: 'Security', to: '/security', icon: 'shieldCheck', desc: 'SOC 2 · ISO 27001 · GDPR' },
        { label: 'System status', to: '/status', icon: 'activity', desc: 'Live uptime and incidents' },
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
    label: 'SDKs', to: '/integrations', match: ['/integrations'],
    columns: [
      { title: 'Web & backend', links: ['react', 'nextjs', 'vite', 'nodejs', 'python', 'java-spring-boot'].map(sdk) },
      { title: 'Mobile & data', links: ['flutter', 'postgresql', 'redis', 'aws', 'slack', 'google-oauth'].map(sdk) },
    ],
    footer: { label: `All ${integrationsData.length} SDKs & integrations`, to: '/integrations', icon: 'plug' },
  },
  Analytics: {
    label: 'Analytics', to: '/demo', match: ['/demo', '/how-it-works', '/architecture'],
    columns: [
      { title: 'See it live', links: [
        { label: 'Live demo dashboard', to: '/demo', icon: 'dashboard', desc: 'Explore a real workspace' },
        { label: 'How it works', to: '/how-it-works', icon: 'workflow', desc: 'Send a test event' },
        { label: 'Architecture', to: '/architecture', icon: 'layers', desc: 'Edge to warehouse' },
      ] },
      { title: 'Analysis tools', links: ['funnel-analytics', 'retention-cohorts', 'path-analysis'].map((s) => feature(s)) },
    ],
    footer: { label: 'Open the interactive demo', to: '/demo', icon: 'lineChart' },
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
  { label: 'Pricing', to: '/pricing', match: ['/pricing'] },
  { label: 'Customers', to: '/case-studies', match: ['/case-studies'], wide: true },
  { label: 'Offers', to: '/deals', match: ['/deals'], wide: true },
  { label: 'AMA', to: '/ama', match: ['/ama'], wide: true },
];

const matches = (item: NavItem, path: string) => (item.to === '/' ? path === '/' : item.match.some((m) => path === m || path.startsWith(m + '/')));
/** A direct link (e.g. Customers) wins over the menu that also lists its page (About). */
const isActive = (item: NavItem, path: string) => {
  if (!matches(item, path)) return false;
  return item.menu ? !NAV.some((n) => !n.menu && n !== item && matches(n, path)) : true;
};

function Underline() {
  return <motion.span layoutId="nav-underline" className="absolute inset-x-2 -bottom-[3px] h-0.5 rounded-full bg-gradient-to-r from-blue-400 to-sky-400" transition={{ type: 'spring', damping: 30, stiffness: 380 }} />;
}

export function Navbar() {
  const { toggle } = useTheme();
  // The drawer portal needs document.body, which only exists after mount (not while prerendering).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { openSearch, openAuth } = useModals();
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

  return (
    <header className={cn('sticky top-0 z-50 border-b transition-colors duration-300',
      scrolled ? 'border-line bg-bg/[0.97] shadow-[0_10px_30px_-20px_rgba(0,0,0,.6)] backdrop-blur-xl' : 'border-line/60 bg-bg/95 backdrop-blur-md')}>
      <motion.div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-gradient-to-r from-blue-500 via-sky-400 to-blue-400" style={{ scaleX: progress }} />
      <div ref={barRef} className="container-x relative flex h-16 items-center gap-3 lg:h-[72px]">
        <Logo />

        <nav className="ml-1 hidden min-w-0 flex-1 items-center justify-center xl:flex 2xl:ml-4" aria-label="Primary">
          <ul className="flex items-center whitespace-nowrap 2xl:gap-0.5">
            {NAV.map((item) => {
              const active = isActive(item, location.pathname);
              const isOpen = open === item.label;
              return (
                <li key={item.label} ref={(el) => { itemRefs.current[item.label] = el; }} className={cn('relative', item.wide && 'hidden min-[1780px]:block')} onMouseEnter={() => enter(item.menu ? item.label : null)} onMouseLeave={leave}>
                  {item.menu ? (
                    <button
                      onClick={() => setOpen(isOpen ? null : item.label)}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      className={cn('focus-ring relative flex items-center gap-1 rounded-lg px-2 py-2 text-[14px] font-medium transition 2xl:px-2.5',
                        active ? 'text-blue-600 dark:text-blue-400' : isOpen ? 'text-fg' : 'text-fg/80 hover:text-fg')}
                    >
                      {item.label}
                      <ChevronDown className={cn('h-3.5 w-3.5 opacity-70 transition-transform', isOpen && 'rotate-180')} />
                      {active && <Underline />}
                    </button>
                  ) : (
                    <NavLink to={item.to} end={item.to === '/'}
                      className={cn('focus-ring relative block rounded-lg px-2 py-2 text-[14px] font-medium transition 2xl:px-2.5',
                        active ? 'text-blue-600 dark:text-blue-400' : 'text-fg/80 hover:text-fg')}>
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
                onMouseEnter={() => enter(openItem.label)} onMouseLeave={leave}
                style={menuPos}
                initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="absolute z-50 hidden pt-3 xl:block"
              >
                <div className="w-[560px] overflow-hidden rounded-2xl border border-line bg-card shadow-2xl shadow-black/30">
                  <div className="grid grid-cols-2 gap-x-4 p-4">
                    {openItem.menu.columns.map((col) => (
                      <div key={col.title}>
                        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-subtle">{col.title}</p>
                        <ul>
                          {col.links.map((l) => (
                            <li key={l.to}>
                              <Link to={l.to} className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-fg/5">
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-card-2 text-blue-500 transition group-hover:border-blue-500/50 dark:text-blue-400">
                                  <Icon name={l.icon} className="h-4 w-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate text-sm font-medium text-fg">{l.label}</span>
                                  {l.desc && <span className="block truncate text-xs text-subtle">{l.desc}</span>}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <Link to={openItem.menu.footer.to} className="flex items-center justify-between border-t border-line bg-gradient-to-r from-blue-500/10 via-transparent to-brand/10 px-5 py-3 text-sm font-semibold text-fg transition hover:text-blue-600 dark:hover:text-blue-400">
                    <span className="flex items-center gap-2"><Icon name={openItem.menu.footer.icon} className="h-4 w-4" />{openItem.menu.footer.label}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 xl:ml-0 2xl:gap-2">
          <button onClick={openSearch} aria-label="Search all pages (Ctrl+K)" title="Search (Ctrl+K)"
            className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card/60 text-fg/80 transition hover:border-blue-500/50 hover:text-fg">
            <Search className="h-4 w-4" />
          </button>
          {/* Both icons are always rendered and swapped by the .dark class, so server and client markup match. */}
          <button onClick={toggle} aria-label="Toggle light and dark theme" title="Toggle theme"
            className="focus-ring relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-line bg-card/60 text-fg/80 transition hover:border-blue-500/50 hover:text-fg">
            <Sun className="absolute h-4 w-4 translate-y-4 -rotate-90 opacity-0 transition-all duration-300 dark:translate-y-0 dark:rotate-0 dark:opacity-100" />
            <Moon className="absolute h-4 w-4 translate-y-0 rotate-0 opacity-100 transition-all duration-300 dark:-translate-y-4 dark:rotate-90 dark:opacity-0" />
          </button>
          <NavLink to="/contact-us" className={({ isActive: a }) => cn('focus-ring hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border px-3 text-sm font-semibold transition xl:flex min-[1440px]:px-4',
            a ? 'border-blue-500 bg-blue-100 text-blue-800 dark:border-blue-400 dark:bg-blue-500/25 dark:text-white'
              : 'border-blue-200 bg-blue-50 text-blue-700 hover:-translate-y-px hover:border-blue-400 hover:bg-blue-100 hover:shadow-md hover:shadow-blue-500/15 dark:border-blue-400/40 dark:bg-blue-500/15 dark:text-blue-100 dark:hover:border-blue-400 dark:hover:bg-blue-500/25')}>
            <Phone className="h-4 w-4" />
            {/* Icon only on smaller desktops, where the full label would crowd the menu. */}
            <span className="sr-only min-[1440px]:not-sr-only">Contact Us</span>
          </NavLink>
          <button onClick={() => openAuth('login')}
            className="focus-ring hidden h-10 items-center gap-2 whitespace-nowrap rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 shadow-sm transition hover:-translate-y-px hover:border-slate-400 hover:shadow-md dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/15 sm:flex">
            <LogIn className="hidden h-4 w-4 min-[1440px]:block" />
            Log In
          </button>
          <button onClick={() => openAuth('signup')}
            className="focus-ring group hidden h-10 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-blue-600 to-sky-500 pl-5 pr-1.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 ring-1 ring-inset ring-white/20 transition hover:-translate-y-px hover:shadow-xl hover:shadow-blue-600/40 hover:brightness-110 sm:flex">
            Start Free Trial
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 transition group-hover:translate-x-0.5"><ArrowRight className="h-4 w-4" /></span>
          </button>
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
                    return <Link key={item.label} to={item.to} className={cn('block border-b border-line py-3.5 font-medium', active ? 'text-blue-600 dark:text-blue-400' : 'text-fg')}>{item.label}</Link>;
                  }
                  const m = item.menu;
                  return (
                    <div key={item.label} className="border-b border-line">
                      <button className={cn('flex w-full items-center justify-between py-3.5 text-left font-medium', active ? 'text-blue-600 dark:text-blue-400' : 'text-fg')}
                        onClick={() => setMobileSection((s) => (s === m.label ? null : m.label))} aria-expanded={mobileSection === m.label}>
                        {m.label}
                        <ChevronDown className={cn('h-4 w-4 transition-transform', mobileSection === m.label && 'rotate-180')} />
                      </button>
                      <AnimatePresence initial={false}>
                        {mobileSection === m.label && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            <div className="grid gap-0.5 pb-3">
                              {m.columns.flatMap((c) => c.links).map((l) => (
                                <Link key={l.to} to={l.to} className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-muted hover:bg-fg/5 hover:text-fg">
                                  <Icon name={l.icon} className="h-4 w-4 shrink-0 text-blue-500" /><span className="truncate">{l.label}</span>
                                </Link>
                              ))}
                              <Link to={m.footer.to} className="flex items-center gap-2 px-2 py-2 text-sm font-semibold text-blue-600 dark:text-blue-400">{m.footer.label}<ArrowRight className="h-4 w-4" /></Link>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
                <Link to="/contact-us" className="block border-b border-line py-3.5 font-medium text-fg">Contact Us</Link>
              </nav>
              <div className="grid grid-cols-2 gap-2 border-t border-line p-4">
                <button onClick={() => { setMobile(false); openAuth('login'); }} className="h-11 rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-900 shadow-sm dark:border-white/25 dark:bg-white/10 dark:text-white">Log In</button>
                <button onClick={() => { setMobile(false); openAuth('signup'); }} className="h-11 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 text-sm font-bold text-white shadow-lg shadow-blue-600/30">Start Free Trial</button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>, document.body)}
    </header>
  );
}
