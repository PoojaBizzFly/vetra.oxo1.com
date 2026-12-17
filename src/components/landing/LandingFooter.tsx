import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GET_STARTED_RETURN, externalAuth } from '../../lib/authLinks';
import type { MouseEvent } from 'react';
import { LogoMark } from '../ui/Logo';
import { SocialIcons } from '../ui/SocialIcons';
import { scrollToY } from '../../lib/smoothScroll';
import { FooterBottomBar } from '../layout/FooterBottomBar';

/* Footer used only on /vetra (the site footer is hidden there). Every link points at a section on this page
   or an existing route. Social icons reuse the site's own profile links (src/data/site.ts). */

type L = { label: string; href: string };
const COLS: { title: string; links: L[] }[] = [
  { title: 'Product', links: [
    { label: 'Features', href: '#showcase' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Integrations', href: '#integrations' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Live & Upcoming Deals', href: '/deals' },
  ] },
  { title: 'Company', links: [
    { label: 'About Vetra', href: '/about' },
    { label: 'Contact', href: '/contact-us' },
    { label: 'Recognition', href: '/about/recognition' },
    { label: 'Careers', href: '/about/careers' },
  ] },
  { title: 'Resources', links: [
    { label: 'Documentation', href: '/docs' },
    { label: 'FAQs', href: '#faq' },
    { label: 'Case Studies', href: '/case-studies' },
    { label: 'System Status', href: '/resources/status' },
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
              <a {...externalAuth('signup', undefined, GET_STARTED_RETURN)} className="l7-btn l7-btn-primary">
                Get Started <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link to="/book-a-demo" className="l7-btn l7-btn-ghost">Book a Demo</Link>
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
      </div>

      {/* Same payment badges and copyright / legal bar as the site footer (layout/FooterBottomBar.tsx). */}
      <FooterBottomBar containerClassName="lpx-container" />
    </footer>
  );
}
