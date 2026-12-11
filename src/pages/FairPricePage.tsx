import { useDeferredValue, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useModals } from '../hooks/useModals';
import { m as motion, useScroll, useTransform } from 'framer-motion';
import { COUNTRIES, DISCOUNTS_APPROVED, GDP_SOURCE, TIERS, rateText, tierById, type CountryRow, type TierId } from '../data/fairPrice';
import { Reveal } from '../components/landing/KitReveal';
import { TypedText } from '../components/ui/TypedText';
import { usePageMeta } from '../hooks/usePageMeta';
import { breadcrumbLd, useJsonLd } from '../lib/seo';
import { PAID_PLAN_CHOICE } from '../data/plans.config';
import { PageFaq } from '../components/sections/PageContent';

/* /pricing/fair-price-guarantee: country-based pricing policy and the searchable discount-per-country
   table. Rates, tiers and countries all come from src/data/fairPrice.ts (GDP per capita: World Bank).
   The policy text is a DRAFT for the owner to approve; discount rates stay "To Be Confirmed" until
   DISCOUNTS_APPROVED is set. Ported from the design kit (Kit 4). */

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

function Heading({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: ReactNode }) {
  return (
    <Reveal className="pp-heading">
      <span className="ls-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {lead && <p>{lead}</p>}
    </Reveal>
  );
}

const Icon = ({ d: path }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
);

/* ---------- content (draft policy: owner and legal approval required before launch) ---------- */
const GLOBE = 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20';
const SHIELD = 'M9 12l2 2 4-4M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7z';
const HOW = [
  { icon: GLOBE, title: 'Based On Your Primary Country', body: 'Pricing follows the country where your business is registered and primarily operates, not where an individual user happens to log in from.' },
  { icon: 'M3 3v18h18M7 15l4-4 3 3 5-6', title: 'Linked To GDP Per Capita', body: 'Each country is placed in a pricing tier using its GDP per capita from the World Bank. Lower-income economies fall into tiers with a larger discount.' },
  { icon: SHIELD, title: 'Verified Before It Applies', body: 'A country discount is applied after a short verification of your business details. Once approved, it is applied to your Vetra subscription.' },
];

const RULES: { icon: string; title: string; body: string }[] = [
  { icon: GLOBE, title: 'Eligible Countries', body: 'Every country in the table below can apply. Countries without current GDP data are reviewed individually rather than excluded.' },
  { icon: 'M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4', title: 'Business Size', body: 'The programme is intended for small and mid-sized businesses, startups, non-profits and educational organisations. Large enterprises and subsidiaries of multinational groups pay standard pricing.' },
  { icon: SHIELD, title: 'Primary Country Verification', body: 'We confirm your primary country from business registration, tax or billing records. VPNs, virtual offices or a single team member abroad do not change your tier.' },
  { icon: 'M2 7h20v12H2zM2 11h20M6 15h4', title: 'Billing And Payment', body: 'The billing address and payment method must match the verified country. Prices are charged in the plan currency shown when you subscribe.' },
  { icon: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', title: 'Monthly And Annual Billing', body: 'Approved discounts apply to paid plans billed monthly, and to annual billing where it is offered. The free trial is already free and is not discounted.' },
  { icon: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', title: 'Validity And Policy Changes', body: 'Discounts are reviewed periodically as economic data is updated. If your tier changes, the new rate applies from your next renewal, never partway through a term.' },
  { icon: 'M9 9l6 6M15 9h.01M9 15h.01M20 12l-8 8-9-9V3h8z', title: 'Combining Offers', body: 'Country discounts cannot be combined with other promotions, coupons or seasonal campaigns. Where several apply, only the largest single discount is used.' },
  { icon: 'M12 3v18M5 7h14M5 7l-3 7a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0z', title: 'Fair Use', body: 'Vetra may withdraw a discount obtained with inaccurate information. We will tell you first and give you the chance to correct the details.' },
];

const STEPS = [
  { title: 'Select A Pricing Plan', body: `Choose the ${PAID_PLAN_CHOICE} plan that fits your team.` },
  { title: 'Select Your Primary Country', body: 'Find your country in the table below to see its tier.' },
  { title: 'Submit Business Details', body: 'Share your registered business name, country and website.' },
  { title: 'Request Discount Verification', body: 'Contact the Vetra team with your details to start a review.' },
  { title: 'Receive Eligibility Confirmation', body: 'We confirm your tier once your details have been checked.' },
  { title: 'Apply The Approved Discount', body: 'The approved rate is applied to your Vetra subscription.' },
];

/* FAQ answers restate the policy above (HOW, RULES, STEPS) so they never promise more than the page does. */
const FAQS = [
  { q: 'How is my country’s price decided?', a: 'Pricing follows the country where your business is registered and primarily operates. Each country is placed in a tier using its GDP per capita from the World Bank, and lower-income economies fall into tiers with a larger discount.' },
  { q: 'Who is eligible for Fair Pricing?', a: 'Small and mid-sized businesses, startups, non-profits and educational organisations. Large enterprises and subsidiaries of multinational groups pay standard pricing.' },
  { q: 'How do I apply?', a: 'Choose a plan, find your country in the table, then contact the Vetra team with your registered business name, country and website. Once your details are verified, the approved rate is applied to your subscription.' },
  { q: 'Does using a VPN or a team member abroad change my tier?', a: 'No. We confirm your primary country from business registration, tax or billing records. VPNs, virtual offices or a single team member abroad do not change your tier.' },
  { q: 'Can I combine Fair Pricing with other offers?', a: 'No. Country discounts cannot be combined with other promotions, coupons or seasonal campaigns. Where several apply, only the largest single discount is used.' },
  { q: 'What happens if my country’s tier changes?', a: 'Discounts are reviewed periodically as economic data is updated. If your tier changes, the new rate applies from your next renewal, never partway through a term.' },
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

function DiscountTable() {
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('all');
  const [tier, setTier] = useState<'all' | TierId>('all');
  // Default order: lowest GDP per capita first.
  const [sort, setSort] = useState<SortState>({ key: 'gdp', dir: 1 });
  const query = useDeferredValue(q.trim().toLowerCase());

  const regions = useMemo(() => [...new Set(COUNTRIES.map((c) => c.region))].sort(), []);
  const rows = useMemo(() => {
    const list = COUNTRIES.filter(
      (c) =>
        (region === 'all' || c.region === region) &&
        (tier === 'all' || c.tier === tier) &&
        (!query || c.name.toLowerCase().includes(query) || c.code3.toLowerCase() === query || c.code.toLowerCase() === query),
    );
    const val = (c: CountryRow): string | number | null =>
      sort.key === 'name' ? c.name : sort.key === 'code' ? c.code3 : sort.key === 'gdp' ? c.gdpPerCapita : c.tier === 'review' ? null : tierById(c.tier).rank;
    return [...list].sort((a, b) => {
      const x = val(a), y = val(b);
      // Rows without data always sit at the bottom, whichever direction is chosen.
      if (x == null || y == null) return x == null && y == null ? a.name.localeCompare(b.name) : x == null ? 1 : -1;
      const r = typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number);
      return (r || a.name.localeCompare(b.name)) * sort.dir;
    });
  }, [query, region, tier, sort]);

  const sortBy = (key: SortKey) => setSort((s) => ({ key, dir: s.key === key ? ((-s.dir) as 1 | -1) : key === 'discount' ? -1 : 1 }));
  const th = { sort, onSort: sortBy };
  const reset = () => { setQ(''); setRegion('all'); setTier('all'); };
  const filtered = q || region !== 'all' || tier !== 'all';

  return (
    <Reveal className="fp-table-card lpx-card">
      <div className="fp-controls">
        <label className="fp-search">
          <Icon d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.35-4.35" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search country or code…" aria-label="Search countries" />
        </label>
        <label className="fp-select">
          <span>Region</span>
          <select value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="all">All Regions</option>
            {regions.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label className="fp-select">
          <span>Tier</span>
          <select value={tier} onChange={(e) => setTier(e.target.value as 'all' | TierId)}>
            <option value="all">All Tiers</option>
            {TIERS.map((t) => <option key={t.id} value={t.id}>{t.label}{DISCOUNTS_APPROVED && t.discount ? ` (${t.discount}% off)` : ''}</option>)}
          </select>
        </label>
      </div>

      <div className="fp-meta" aria-live="polite">
        <span><b>{rows.length}</b> of {COUNTRIES.length} countries</span>
        {filtered && <button type="button" onClick={reset}>Clear Filters</button>}
      </div>

      <div className="fp-scroll" data-lenis-prevent>
        <table className="fp-table">
          <caption className="sr-only">Discount per country. Select a column header to sort.</caption>
          <thead>
            <tr>
              <Th {...th} k="name">Primary Country</Th>
              <Th {...th} k="code">Country Code</Th>
              <Th {...th} k="gdp">GDP Per Capita</Th>
              <Th {...th} k="discount">% Discount</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.code3}>
                <th scope="row" data-label="Primary country">{c.name}</th>
                <td data-label="Country code">{c.code3}</td>
                <td data-label="GDP per capita">{c.gdpPerCapita != null ? <>{usd.format(c.gdpPerCapita)} <small>{c.year}</small></> : 'Not Reported'}</td>
                <td data-label="% Discount">{rateText(tierById(c.tier))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="fp-empty">No countries match your search. <button type="button" onClick={reset}>Clear Filters</button></p>}
      </div>
      <p className="fp-source">
        Source: {GDP_SOURCE.publisher}, {GDP_SOURCE.dataset}, indicator <a href={GDP_SOURCE.url} target="_blank" rel="noopener noreferrer">{GDP_SOURCE.indicator}</a> ({GDP_SOURCE.label}), most recent reported year per country.
        Data last updated by the World Bank on {GDP_SOURCE.lastUpdated}; copy saved {GDP_SOURCE.fetchedAt}.
      </p>
    </Reveal>
  );
}

/* ---------- page ---------- */
export default function FairPricePage() {
  const { openAuth } = useModals();
  usePageMeta('Fair Pricing', 'Vetra’s Fair Pricing: country-based pricing linked to GDP per capita, with eligibility rules, how to apply and a discount table for every country.', { keywords: ['fair pricing', 'country based pricing', 'purchasing power pricing analytics'] });
  useJsonLd('breadcrumb', breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Pricing', path: '/pricing' }, { name: 'Fair Pricing', path: '/pricing/fair-price-guarantee' }]));

  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const slow = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const fast = useTransform(scrollYProgress, [0, 1], [0, -160]);

  const toTable = () => document.getElementById('discounts')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const counts = TIERS.map((t) => ({ t, n: COUNTRIES.filter((c) => c.tier === t.id).length }));
  const withData = COUNTRIES.filter((c) => c.gdpPerCapita != null).length;

  return (
    <div className="vx fp-page">
      <section className="pp-hero fp-hero" ref={hero}>
        <div className="pp-grid-bg" aria-hidden="true" />
        <div className="hero-plane pp-plane" aria-hidden="true" />
        <motion.div className="pp-par" style={{ y: slow }} aria-hidden="true"><div className="pp-orb pp-orb-a" /></motion.div>
        <motion.div className="pp-par" style={{ y: fast }} aria-hidden="true"><div className="pp-orb pp-orb-b" /></motion.div>
        <div className="lpx-container relative z-10 fp-hero-grid">
          <div>
            <nav className="pp-crumbs vx-in" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/pricing">Pricing</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Fair Pricing</span>
            </nav>
            <span className="lpx-eyebrow vx-in" style={d(0.05)}>Pricing Policy</span>
            <h1 className="pp-title">
              <TypedText text="Fair" accent="Pricing." accentClass="lpx-grad-text" />
            </h1>
            <p className="pp-lead vx-in" style={d(0.12)}>
              Great analytics should not depend on where your business is based. Vetra adjusts paid plan pricing by country, using GDP per capita, so teams in every economy pay a price that is fair for them.
            </p>
            <div className="pp-hero-actions vx-in" style={d(0.18)}>
              <button type="button" className="lpx-btn lpx-btn-primary btn-magnetic" onClick={toTable}><span className="relative z-10">Find Your Country</span></button>
              <Link className="lpx-btn lpx-btn-ghost" to="/pricing">View Plans</Link>
            </div>
            <div className="fp-hero-stats vx-in" style={d(0.24)}>
              <div><b>{COUNTRIES.length}</b><span>Countries Covered</span></div>
              <div><b>{TIERS.length - 1}</b><span>Pricing Tiers</span></div>
              <div><b>{withData}</b><span>With GDP Data</span></div>
            </div>
          </div>

          <aside className="fp-snapshot vx-tilt-in" aria-label="Countries per pricing tier">
            <div className="fp-snapshot-head">
              <span className="fp-snapshot-dot" aria-hidden="true" />
              <b>Pricing Tiers</b>
              <small>By GDP Per Capita</small>
            </div>
            <ul>
              {counts.map(({ t, n }, i) => (
                <li key={t.id} data-tier={t.id}>
                  <div className="fp-snapshot-row">
                    <span className="fp-badge" data-tier={t.id}>{t.label}</span>
                    <span className="fp-snapshot-val">{rateText(t, true)}</span>
                  </div>
                  <div className="fp-bar" aria-hidden="true">
                    <i className="vx-grow" style={{ width: `${(n / COUNTRIES.length) * 100}%`, ...d(0.5 + i * 0.1) }} />
                  </div>
                  <small>{n} countries</small>
                </li>
              ))}
            </ul>
            <p className="fp-snapshot-foot">Source: World Bank, GDP per capita (current US$), updated {GDP_SOURCE.lastUpdated}</p>
          </aside>
        </div>
      </section>

      {!DISCOUNTS_APPROVED && (
        <div className="lpx-container">
          <div className="fp-notice" role="note">
            <Icon d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
            <p><b>Rates are being finalised.</b> The tiers below show where each country sits today. Discount percentages appear as “Rate To Be Confirmed” until they are approved and published.</p>
          </div>
        </div>
      )}

      <section className="lpx-section">
        <div className="lpx-container">
          <Heading eyebrow="How It Works" title="How Country-Based Pricing Works." lead="Discounts vary by country. Your tier is set by the economy your business operates in, and confirmed before it is applied." />
          <div className="pp-cards" data-cols={3}>
            {HOW.map((c, i) => (
              <Reveal key={c.title} className="pp-card lpx-card" delay={i * 0.06}>
                <span className="pp-card-icon"><Icon d={c.icon} /></span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="fp-tiers">
            {counts.map(({ t, n }) => (
              <div key={t.id} className="fp-tier" data-tier={t.id}>
                <span className="fp-badge" data-tier={t.id}>{t.label}</span>
                <b>{rateText(t, true)}</b>
                <small>{t.minGdp == null ? 'No current GDP data' : t.maxGdp == null ? `GDP per capita ≥ ${usd.format(t.minGdp)}` : t.minGdp === 0 ? `GDP per capita < ${usd.format(t.maxGdp)}` : `${usd.format(t.minGdp)} – ${usd.format(t.maxGdp)}`}</small>
                <small>{n} countries</small>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="lpx-section">
        <div className="lpx-container">
          <Heading eyebrow="Eligibility" title="Eligibility And Rules." lead="Simple rules that keep pricing fair for every customer." />
          <div className="fp-rules">
            {RULES.map((r, i) => (
              <Reveal key={r.title} className="fp-rule lpx-card" delay={(i % 4) * 0.05}>
                <span className="fp-rule-check" aria-hidden="true"><Icon d={r.icon} /></span>
                <div>
                  <h3>{r.title}</h3>
                  <p>{r.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="lpx-section">
        <div className="lpx-container">
          <Heading eyebrow="How To Apply" title="Apply In Six Simple Steps." />
          <ol className="fp-steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="fp-step-li">
                <Reveal className="fp-step lpx-card" delay={(i % 3) * 0.06}>
                  <span className="pp-step-n">{i + 1}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
          <div className="fp-apply">
            <Link className="lpx-btn lpx-btn-primary btn-magnetic" to="/contact-us"><span className="relative z-10">Request Discount Verification</span></Link>
          </div>
        </div>
      </section>

      <section className="lpx-section" id="discounts">
        <div className="lpx-container">
          <Heading eyebrow="Discount Per Country" title="Find Your Country's Price." lead={<>Search, filter and sort all {COUNTRIES.length} countries. Listed from the lowest GDP per capita to the highest.</>} />
          <DiscountTable />
        </div>
      </section>

      <PageFaq faqs={FAQS} subtitle="Quick answers about country-based pricing, eligibility and verification. Can’t find yours? Our team is one message away." className="mb-24" />

      <section className="lpx-section">
        <div className="lpx-container">
          <Reveal className="pp-cta">
            <div>
              <h2>Questions About Your Country&apos;s Price?</h2>
              <p>Tell us where your business is based and we will confirm your tier.</p>
            </div>
            <div className="pp-cta-actions">
              <button type="button" className="lpx-btn lpx-btn-primary btn-magnetic" onClick={() => openAuth('signup')}><span className="relative z-10">Start Your Free Trial</span></button>
              <Link className="lpx-btn lpx-btn-ghost" to="/contact-us">Talk To Our Team</Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
