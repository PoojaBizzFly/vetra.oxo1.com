import { useDeferredValue, useMemo, useState, type ReactNode } from 'react';
import { COUNTRIES, DISCOUNT_LEVELS, GDP_SOURCE, SUPPORT_EMAIL, countByLevel, searchText, type CountryRow, type DiscountLevel } from '../../data/fairPrice';
import { Reveal } from '../landing/KitReveal';

/* Fair Price Guarantee building blocks, shared by /pricing/fair-price-guarantee and the Fair Price section of
   /pricing: eligibility rules, the four application steps and the searchable discount-per-country table.
   They use the kit classes, so render them inside a `.vx` wrapper. Styles: styles/fair-price.css. */

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const MAIL_SUBJECT = encodeURIComponent('Fair Price Guarantee application');
export const MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${MAIL_SUBJECT}`;

export function Heading({ eyebrow, title, lead, id }: { eyebrow: string; title: string; lead?: ReactNode; id?: string }) {
  return (
    <Reveal className="pp-heading">
      <span className="ls-eyebrow">{eyebrow}</span>
      <h2 id={id}>{title}</h2>
      {lead && <p>{lead}</p>}
    </Reveal>
  );
}

export const Icon = ({ d: path }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
);

/* ---------- policy ---------- */
export const RULES: { icon: string; title: string; body: ReactNode }[] = [
  { icon: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', title: 'Annual Billing Only', body: 'The discount applies to paid plans billed annually. Monthly billing is charged at the standard price.' },
  { icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4', title: 'Judged On Business Size And Need', body: 'We decide eligibility from your business size and profitability, supported by documents that show why the discount is needed. Mid-size and large companies do not qualify.' },
  { icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20', title: 'Global Companies Use Group HQ', body: 'If your organisation has members in several countries, the country of your ultimate headquarters (group HQ) is your only primary country, wherever individual users sit.' },
  { icon: 'M2 7h20v12H2zM2 11h20M6 15h4', title: 'One Primary Country, Priced In USD', body: 'Standard pricing is set in US dollars. You choose a single primary country, and it must match both the country that issued your credit or debit card and where most of your users are physically located.' },
  { icon: 'M3 3v18h18M7 15l4-4 3 3 5-6', title: 'Follows World Bank GDP Data', body: 'Discounts reflect the World Bank’s GDP per capita for each country. If that figure changes for your primary country, we may adjust the discount to match.' },
  { icon: 'M9 9l6 6M15 9h.01M9 15h.01M20 12l-8 8-9-9V3h8z', title: 'No Stacking, No Negotiated Contracts', body: 'The guarantee does not apply to enterprise or individually negotiated contracts, and it cannot be combined with any other discount, such as a non-profit discount.' },
  { icon: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5', title: 'This Page Is The Datasheet', body: 'The country table on this page is the authoritative list of discount tiers. Discounts are granted at our discretion, and terms may change for new customers at any time.' },
];

export const STEPS: { title: string; body: ReactNode }[] = [
  { title: 'Start Free And Try Vozango', body: 'Create a free account and start your trial, or book a demo. Upgrade only when you are ready.' },
  {
    title: 'Email Our Support Team',
    body: (
      <>
        Write to <a href={MAILTO} className="fp-mail">{SUPPORT_EMAIL}</a> with your full name, your primary country, proof that your organisation operates mainly in that country (for example your LinkedIn page or official website) and documents that show the business need, such as summary financial statements, profitability figures or budget constraints.
      </>
    ),
  },
  { title: 'Get Our Decision', body: 'We reply with an approval or an explanation. If you are approved, we send a secure link to add a valid credit or debit card issued in your primary country. Nothing is charged at this step; the card only confirms your country.' },
  { title: 'Confirm And Upgrade', body: 'Reply to let us know your card is verified. We move your organisation to annual billing with your lifetime discount applied, and it stays for as long as your subscription remains active.' },
];

/* ---------- discount table ---------- */
type SortKey = 'name' | 'code' | 'gdp' | 'discount';
type SortState = { key: SortKey; dir: 1 | -1 };

function Th({ k, sort, onSort, children }: { k: SortKey; sort: SortState; onSort: (k: SortKey) => void; children: ReactNode }) {
  const active = sort.key === k;
  return (
    <th scope="col" aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className="fp-sort" onClick={() => onSort(k)} data-active={active}>
        {children}
        <span aria-hidden="true">{active ? (sort.dir === 1 ? '↑' : '↓') : '↕'}</span>
      </button>
    </th>
  );
}

export function DiscountBadge({ level }: { level: DiscountLevel }) {
  return <span className="fp-badge" data-level={level}>{level}%</span>;
}

export function DiscountTable() {
  const [q, setQ] = useState('');
  const [level, setLevel] = useState<'all' | DiscountLevel>('all');
  // Default order: the datasheet order, lowest GDP per capita first (undefined GDP last).
  const [sort, setSort] = useState<SortState>({ key: 'gdp', dir: 1 });
  const query = useDeferredValue(q.trim().toLowerCase());

  const rows = useMemo(() => {
    const list = COUNTRIES.filter((c) => (level === 'all' || c.discount === level) && (!query || searchText(c).includes(query)));
    const val = (c: CountryRow): string | number | null => (sort.key === 'name' ? c.name : sort.key === 'code' ? c.code : sort.key === 'gdp' ? c.gdp : c.discount);
    return [...list].sort((a, b) => {
      const x = val(a), y = val(b);
      // Rows without GDP data always sit at the bottom, whichever direction is chosen.
      if (x == null || y == null) return x == null && y == null ? a.name.localeCompare(b.name) : x == null ? 1 : -1;
      const r = typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number);
      return (r || a.name.localeCompare(b.name)) * sort.dir;
    });
  }, [query, level, sort]);

  const sortBy = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key ? ((-s.dir) as 1 | -1) : key === 'discount' ? -1 : 1 }));
  const th = { sort, onSort: sortBy };
  const reset = () => { setQ(''); setLevel('all'); };
  const filtered = q !== '' || level !== 'all';
  const chips: ('all' | DiscountLevel)[] = ['all', ...DISCOUNT_LEVELS];

  return (
    <Reveal className="fp-table-card lpx-card">
      <div className="fp-controls">
        <label className="fp-search">
          <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.35-4.35" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your country or code…" aria-label="Search countries by name or code" />
        </label>
        <div className="fp-chips" role="group" aria-label="Filter by lifetime discount">
          {chips.map((c) => (
            <button key={c} type="button" className="fp-chip" aria-pressed={level === c} onClick={() => setLevel(c)}>
              {c === 'all' ? 'All' : `${c}%`}
              <small>{c === 'all' ? COUNTRIES.length : countByLevel(c)}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="fp-meta" aria-live="polite">
        <span><b>{rows.length}</b> of {COUNTRIES.length} countries</span>
        {filtered && <button type="button" onClick={reset}>Clear Filters</button>}
      </div>

      <div className="fp-scroll" data-lenis-prevent>
        <table className="fp-table">
          <caption className="sr-only">Lifetime discount per primary country. Select a column header to sort.</caption>
          <thead>
            <tr>
              <Th {...th} k="name">Primary Country</Th>
              <Th {...th} k="code">Country Code</Th>
              <Th {...th} k="gdp">GDP Per Capita</Th>
              <Th {...th} k="discount">% Lifetime Discount</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.code}>
                <th scope="row" data-label="Primary country">{c.name}</th>
                <td data-label="Country code">{c.code}</td>
                <td data-label="GDP per capita">{c.gdp != null ? usd.format(c.gdp) : <span className="fp-undefined" title="No current World Bank figure">Undefined</span>}</td>
                <td data-label="% Lifetime discount"><DiscountBadge level={c.discount} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="fp-empty">No countries match your search. <button type="button" onClick={reset}>Clear Filters</button></p>}
      </div>
      <p className="fp-source">
        GDP per capita: {GDP_SOURCE.publisher}, <a href={GDP_SOURCE.url} target="_blank" rel="noopener noreferrer">{GDP_SOURCE.label}</a>. “Undefined” means the World Bank publishes no current figure for that country.
        This table is the authoritative datasheet for the Fair Price Guarantee.
      </p>
    </Reveal>
  );
}

/** The seven eligibility rules as a card list. */
export function FairPriceRules() {
  return (
    <ol className="fp-rules">
      {RULES.map((r, i) => (
        <li key={r.title}>
          <Reveal className="fp-rule lpx-card" delay={(i % 4) * 0.05}>
            <span className="fp-rule-check" aria-hidden="true"><Icon d={r.icon} /></span>
            <div>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

/** The four application steps. */
export function FairPriceSteps() {
  return (
    <ol className="fp-steps" data-count={STEPS.length}>
      {STEPS.map((s, i) => (
        <li key={s.title} className="fp-step-li">
          <Reveal className="fp-step lpx-card" delay={(i % 4) * 0.06}>
            <span className="pp-step-n">{i + 1}</span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
