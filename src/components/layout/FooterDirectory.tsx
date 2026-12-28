import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { ARCH_DIRECTORY, ARCH_ENTRIES, type ArchEntry } from '../../data/siteArchitecture';
import { cn } from '../../lib/utils';
import { DEALS_ENABLED, getFooterDeals, type UnifiedOffer } from '../../data/deals';
import { useToday } from '../../hooks/useToday';
import { IST_TIME_ZONE, istDayStart } from '../../lib/istDate';
import { linkCls, listCls } from './footerStyles';
import { FooterHeading } from './FooterHeading';

const CATEGORY = Object.fromEntries(ARCH_DIRECTORY.flatMap((g) => g.categories).map((c) => [c.category, c.entries]));
const pick = (...categories: string[]): ArchEntry[] => categories.flatMap((c) => CATEGORY[c] ?? []);

interface Group { title: string; entries: ArchEntry[]; /** Site routes listed after the entries, in the same style. */ links?: { label: string; to: string }[]; deals?: boolean; /** Starts a new column on desktop (5 columns). */ col?: boolean }

/**
 * Section 2: the fixed standard. Groups in the standard order; `col` marks the first group of each of the
 * 5 desktop columns. Where the site splits a standard group into several one-link categories, they are
 * shown together under one heading built from the site's own names (Products & Solutions,
 * Engagement & Reporting). Main Website is not in the standard and is kept last (an extra group).
 */
const GROUPS: Group[] = [
  // Column 1
  { title: 'About Us', entries: pick('About Us') },
  { title: 'Products & Solutions', entries: pick('Products', 'Services', 'Solutions', 'Industries') },
  { title: 'Customers', entries: pick('Customers') },
  { title: 'Resources', entries: pick('Resources') },
  // Column 2
  { title: 'Business', entries: pick('Business'), col: true },
  { title: 'Corporate', entries: pick('Corporate') },
  { title: 'Trust & Security', entries: pick('Trust & Security') },
  // Column 3
  { title: 'Engagement & Reporting', entries: pick('Engagement', 'Reporting'), col: true },
  { title: 'Support', entries: pick('Support') },
  { title: 'Contact', entries: pick('Contact') },
  { title: 'Legal', entries: pick('Legal') },
  // Column 4
  { title: 'Customer Ecosystem', entries: pick('Customer Ecosystem'), col: true },
  { title: 'Business Ecosystem', entries: pick('Business Ecosystem') },
  { title: 'Technology Ecosystem', entries: pick('Technology Ecosystem'), links: [{ label: 'API Integration', to: '/sdks' }] },
  // Column 5
  { title: 'Corporate Ecosystem', entries: pick('Corporate Ecosystem'), col: true },
  // Deals: only offers that are live now or scheduled, from the shared evaluator in data/deals.ts.
  ...(DEALS_ENABLED ? [{ title: 'Deals', entries: [], deals: true }] : []),
  { title: 'Main Website', entries: pick('Main Website') },
];

const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: IST_TIME_ZONE });

function GroupNav({ group }: { group: Group }) {
  return (
    <nav aria-label={group.title} className={cn('break-inside-avoid pb-8', group.col && 'lg:break-before-column')}>
      <FooterHeading>{group.title}</FooterHeading>
      <ul className={`mt-4 ${listCls}`}>
        {group.entries.map((e) => (
          <li key={e.srNo}>
            <Link to={e.path} className={linkCls} title={e.urlFormat}>
              {e.title}
            </Link>
          </li>
        ))}
        {group.links?.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className={linkCls}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const subHeadCls = 'mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase leading-4 tracking-[0.08em]';

/**
 * The footer Deals group: same date logic as the Offers pop-up and /deals (data/deals.ts), so
 * expired campaigns and static deal pages never show. Live offers first (green), then the next
 * few (indigo, with their start date), then "See all offers". With nothing to list, one line says so.
 */
function DealsNav({ group, live, upcoming }: { group: Group; live: UnifiedOffer[]; upcoming: UnifiedOffer[] }) {
  return (
    <nav aria-label={group.title} className={cn('break-inside-avoid pb-8', group.col && 'lg:break-before-column')}>
      <FooterHeading>{group.title}</FooterHeading>
      {live.length > 0 && (
        <div className="mt-4" data-footer-deals="live">
          <p className={cn(subHeadCls, 'text-emerald-700 dark:text-emerald-400')}>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Live now
          </p>
          <ul className={listCls}>
            {live.map((o) => (
              <li key={o.id}>
                <Link to={o.path ?? '/pricing/deals_and_offers#live-offers'} className={linkCls}>{o.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {upcoming.length > 0 && (
        <div className="mt-4" data-footer-deals="upcoming">
          <p className={cn(subHeadCls, 'text-indigo-700 dark:text-indigo-300')}>Upcoming</p>
          <ul className={listCls}>
            {upcoming.map((o) => (
              <li key={o.id}>
                <Link to={o.path ?? '/pricing/deals_and_offers#upcoming-offers'} className={linkCls}>{o.title}</Link>
                {o.startsAt && (
                  <span className="footer-text -mt-0.5 block pb-1 text-[11px] leading-4 opacity-80">
                    Starts {shortDate(o.startsAt)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {live.length + upcoming.length === 0 && (
        <p className="footer-text mt-4 text-[13px] leading-5" data-footer-deals="empty">No offers are running right now.</p>
      )}
      <ul className={cn('mt-4', listCls)}>
        <li>
          <Link to="/pricing/deals_and_offers" className={cn(linkCls, 'font-bold text-fg')}>
            See all offers →
          </Link>
        </li>
      </ul>
    </nav>
  );
}

/**
 * Footer section 2: every standard group with all its links, in 5 columns on desktop (fixed column
 * breaks), 3 columns on tablets and 1 on phones, always in reading order. The Deals group lists only live
 * and upcoming offers, synced with `src/data/deals.ts`.
 */
export function FooterDirectory() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const { live, upcoming } = getFooterDeals(istDayStart(useToday()));

  return (
    <div data-footer-s2 className="border-t border-line">
      <div className="container-x pb-4 pt-6 md:pt-10">
        <div className={cn('flex md:hidden', open && 'mb-8')}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={panelId}
            className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-line bg-card/70 px-3 py-1.5 text-xs font-semibold text-fg"
          >
            {open ? 'Hide' : 'Show'} all {ARCH_ENTRIES.length} pages
            <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')} />
          </button>
        </div>

        <div id={panelId} className={cn(open ? 'block' : 'hidden', 'md:block')}>
          <div className="columns-1 gap-x-8 md:columns-3 lg:columns-5">
            {GROUPS.map((g) =>
              g.deals ? (
                <DealsNav key={g.title} group={g} live={live} upcoming={upcoming} />
              ) : (
                g.entries.length > 0 && <GroupNav key={g.title} group={g} />
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
