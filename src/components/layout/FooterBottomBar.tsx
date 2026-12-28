import { Link } from 'react-router-dom';
import { FooterPaymentBadges } from '../ui/PaymentIcons';
import { useToday } from '../../hooks/useToday';
import { useT } from '../../i18n';
import { cn } from '../../lib/utils';


/** The bottom-bar links, in this exact order, separated by "·". (API Integration lives in the footer's Technology Ecosystem group.) */
export const FOOTER_BOTTOM_LINKS = [
  { label: 'Privacy Policy', to: '/legal/privacy' },
  { label: 'Terms and Conditions', to: '/legal/terms' },
  { label: 'Sitemap', to: '/resources/sitemap' },
] as const;

/**
 * The bottom of every footer (site footer and /landing_page footer), so both render the same thing:
 * row 1 is "WE ACCEPT" + the card badges, centred, with no line above it; one divider; row 2 is a
 * 3-part grid (copyright · "Made with mengo.si" · the links) that stacks centred below xl.
 * No background of its own: it sits on the parent footer's surface (site footer and /landing_page alike).
 * `data-footer-bar` lets the floating chat/scroll buttons and the deals dock lift above it.
 * `containerClassName` only sets the horizontal edges, so the bar lines up with the columns above it.
 */
export function FooterBottomBar({ containerClassName = 'container-x' }: { containerClassName?: string }) {
  const t = useT();
  const currentYear = useToday().slice(0, 4);
  return (
    <div data-footer-bar className="footer-bar relative bg-transparent">
      <div className={containerClassName}>
        <FooterPaymentBadges className="py-3.5" />
      </div>
      <div className="border-t border-line">
        <div className={cn(containerClassName, 'grid grid-cols-1 justify-items-center gap-2 py-3.5 text-center text-[13px] leading-5 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:items-center xl:gap-8')}>
          {/* Left: copyright, year from today's date (useToday), so it rolls over by itself. Phones stack: links · copyright · credit. */}
          <p className="footer-text order-2 m-0 xl:order-none xl:justify-self-start">
            © {currentYear} Vozango. {t('All rights reserved.')}
          </p>
          <p className="order-3 m-0 font-semibold text-fg xl:order-none">
            {t('Made with')}{' '}
            <a href="https://mengo.si/" target="_blank" rel="noopener noreferrer" translate="no" className="notranslate font-bold lowercase text-blue-700 underline underline-offset-2 transition-colors hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300">mengo.si</a>
          </p>
          <nav aria-label="Legal and site links" className="order-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 xl:order-none xl:justify-self-end">
            {FOOTER_BOTTOM_LINKS.map((l, i) => (
              <span key={l.to} className="inline-flex items-center gap-x-2">
                {i > 0 && <span aria-hidden="true" className="footer-text opacity-60">·</span>}
                <Link to={l.to} className="footer-link focus-ring rounded transition-colors">
                  {t(l.label)}
                </Link>
              </span>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
