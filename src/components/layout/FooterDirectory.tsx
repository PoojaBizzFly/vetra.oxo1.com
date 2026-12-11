import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { ARCH_DIRECTORY, ARCH_ENTRIES } from '../../data/siteArchitecture';
import { cn } from '../../lib/utils';

/** Footer link text: darker and medium weight in both themes so it reads clearly (well above 4.5:1). */
const linkCls = 'footer-link focus-ring inline-block rounded text-sm font-medium leading-snug transition-colors';

const ALL_CATEGORIES = ARCH_DIRECTORY.flatMap((g) => g.categories);

function Category({ category, entries }: (typeof ALL_CATEGORIES)[number]) {
  return (
    <nav aria-label={category} className="break-inside-avoid pb-6">
      <p className="footer-heading text-[12.5px] font-extrabold uppercase leading-4 tracking-[0.1em]">{category}</p>
      <ul className="mt-3 space-y-2">
        {entries.map((e) => (
          <li key={e.srNo} className="break-inside-avoid">
            <Link to={e.path} className={linkCls} title={e.urlFormat}>
              {e.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Full site directory under the main footer (data/siteArchitecture.ts, Sr. No. 1–126 without Section 6).
 * Flows all categories in a single balanced multi-column layout under ONE divider line so columns
 * pack evenly without empty row gaps. On phones the directory collapses behind a toggle while links
 * remain in the HTML for crawlers.
 */
export function FooterDirectory() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="border-t border-line">
      <div className="container-x py-4 md:pb-4 md:pt-9">
        <div className={cn('flex justify-end md:hidden', open && 'mb-5')}>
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
          <div className="columns-2 gap-x-6 sm:columns-3 lg:columns-4 xl:columns-6">
            {ALL_CATEGORIES.map((c) => (
              <Category key={c.category} {...c} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
