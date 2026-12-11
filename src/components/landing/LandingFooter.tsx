import { Link } from 'react-router-dom';
import { externalAuth } from '../../lib/authLinks';
import type { MouseEvent } from 'react';
import { LogoMark } from '../ui/Logo';
import { SocialIcons } from '../ui/SocialIcons';
import { scrollToY } from '../../lib/smoothScroll';

/* Footer used only on /vetra (the site footer is hidden there). Every link points at a section on this page
   or an existing route. Social icons reuse the site's own profile links (src/data/site.ts). */

type L = { label: string; href: string };
const COLS: { title: string; links: L[] }[] = [
  { title: 'Product', links: [
    { label: 'Features', href: '#showcase' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Integrations', href: '#integrations' },
    { label: 'Pricing', href: '#pricing' },
  ] },
  { title: 'Company', links: [
    { label: 'About Vetra', href: '/about' },
    { label: 'Contact', href: '/contact-us' },
    { label: 'Recognition', href: '/recognition' },
    { label: 'Careers', href: '/careers' },
  ] },
  { title: 'Resources', links: [
    { label: 'Documentation', href: '/docs' },
    { label: 'FAQs', href: '#faq' },
    { label: 'Case Studies', href: '/case-studies' },
    { label: 'System Status', href: '/status' },
  ] },
  { title: 'Legal', links: [
    { label: 'Privacy Policy', href: '/legal/privacy' },
    { label: 'Terms & Conditions', href: '/legal/terms' },
    { label: 'Cookie Policy', href: '/legal/cookies' },
    { label: 'Fair Pricing', href: '/pricing/fair-price-guarantee' },
  ] },
];

export const scrollToSection = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - (id === 'top' ? 0 : 64);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!scrollToY(Math.max(0, y), { immediate: reduce })) window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
};

const toSection = (e: MouseEvent<HTMLAnchorElement>, hash: string) => {
  if (!document.getElementById(hash.slice(1))) return;
  e.preventDefault();
  scrollToSection(hash.slice(1));
};

export function LandingFooter() {
  return (
    <footer className="vx l7 l7f" aria-labelledby="l7f-title">
      <div className="l7f-glow" aria-hidden="true" />
      <div className="lpx-container l7f-in">
        <div className="l7f-top">
          <div className="l7f-brand">
            <a href="#top" className="l7f-logo" onClick={(e) => toSection(e, '#top')} aria-label="Vetra, back to top">
              <LogoMark className="h-[42px] w-[42px] rounded-[12px]" />
              <span>Vetra</span>
            </a>
            <p id="l7f-title" className="l7f-tagline">Activity analytics &amp; workflow automation.</p>
            <p className="l7f-desc">
              Capture user activity automatically, understand behaviour with AI, and trigger workflows in real time, with
              privacy built in from the first byte.
            </p>
            <div className="l7f-actions">
              <a {...externalAuth('signup')} className="l7-btn l7-btn-primary">Get Started Free</a>
              <a {...externalAuth('login')} className="l7-btn l7-btn-ghost">Sign In</a>
            </div>
            <SocialIcons className="l7f-social mt-6 flex gap-2.5" />
          </div>

          <nav className="l7f-cols" aria-label="Vetra footer">
            {COLS.map((c) => (
              <div key={c.title} className="l7f-col">
                <h3>{c.title}</h3>
                <ul>
                  {c.links.map((l) => (
                    <li key={l.label}>
                      {l.href.startsWith('#') ? <a href={l.href} onClick={(e) => toSection(e, l.href)}>{l.label}</a> : <Link to={l.href}>{l.label}</Link>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="l7f-bar">
          <p>
            © 2026 vetra.oxo1.com. All rights reserved.
            {/* Same credit as the main footer (layout/Footer.tsx), in theme-aware colours. */}
            <span className="mt-1 block text-xs font-semibold text-slate-800 dark:text-[#e6ecf5] sm:ml-2 sm:mt-0 sm:inline">
              Made with{' '}
              <a href="https://mengo.si/" target="_blank" rel="noopener noreferrer" translate="no" className="notranslate font-bold lowercase text-blue-700 underline underline-offset-2 transition-colors hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300">mengo.si</a>
            </span>
          </p>
          <div className="l7f-bar-links">
            <Link to="/">Main Website</Link>
            <Link to="/sitemap">All Pages</Link>
            <Link to="/integrations">API Integration</Link>
            <a href="#top" onClick={(e) => toSection(e, '#top')}>Back To Top ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
