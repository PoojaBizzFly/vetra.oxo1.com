import { useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { TiltSurface } from '../components/ui/Interactive3D';
import { COUNTRIES, DISCOUNT_LEVELS, GDP_SOURCE, SUPPORT_EMAIL, countByLevel } from '../data/fairPrice';
import { DiscountBadge, DiscountTable, FairPriceRules, FairPriceSteps, Heading, MAILTO } from '../components/sections/FairPriceBlocks';
import { Reveal } from '../components/landing/KitReveal';
import { TypedText } from '../components/ui/TypedText';
import { usePageMeta } from '../hooks/usePageMeta';
import { breadcrumbLd, useJsonLd } from '../lib/seo';
import { PageFaq } from '../components/sections/PageContent';

/* /pricing/fair-price-guarantee: Vozango's Fair Price Guarantee. Lifetime discounts for qualifying companies,
   set per primary country (data/fairPrice.ts is the datasheet), with eligibility rules, the four-step
   application and a searchable, filterable discount-per-country table. Styles: styles/fair-price.css. */

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties;

/* FAQ answers restate the rules and steps above, so they never promise more than the page does. */
const FAQS = [
  { q: 'What is the Fair Price Guarantee?', a: 'A lifetime discount on annual plans for qualifying small companies, set by the GDP per capita of your primary country and by how much your organisation needs it. Mid-size and large companies do not qualify.' },
  { q: 'How long does the discount last?', a: 'For life: once approved, the discount stays on your annual subscription for as long as it remains active. If the World Bank GDP per capita for your primary country changes, we may adjust it.' },
  { q: 'Which country counts as my primary country?', a: 'One country only. It must match the country that issued your credit or debit card and where most of your users are physically located. Companies with members in several countries use the country of their group headquarters.' },
  { q: 'Does it work with monthly billing or other discounts?', a: 'No. It applies to annual billing only, and it does not stack with other discounts such as the non-profit discount. Enterprise and negotiated contracts are not included.' },
  { q: 'How do I apply?', a: `Start a free account, then email ${SUPPORT_EMAIL} with your full name, primary country, proof that you operate mainly there and documents showing the business need. If approved, you verify a card from your primary country (no charge) and we upgrade you to annual billing with the discount applied.` },
  { q: 'Why does my country show “Undefined” GDP?', a: 'The World Bank publishes no current GDP per capita for a few countries and territories. Each of them still has a discount tier set in the table.' },
];

/* ---------- page ---------- */
export default function FairPricePage() {
  usePageMeta(
    'Fair Price Guarantee: Lifetime Discounts by Country',
    'Vozango’s Fair Price Guarantee: lifetime discounts for qualifying companies based on their country’s GDP per capita and business need. Eligibility rules, how to apply and the discount for every country.',
    { keywords: ['fair price guarantee', 'country based pricing', 'gdp per capita discount', 'purchasing power pricing analytics'] },
  );
  useJsonLd('breadcrumb', breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Pricing', path: '/pricing' }, { name: 'Fair Price Guarantee', path: '/pricing/fair-price-guarantee' }]));

  const hero = useRef<HTMLElement>(null);

  const toTable = () => document.getElementById('discounts')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const counts = DISCOUNT_LEVELS.map((level) => ({ level, n: countByLevel(level) }));
  const discounted = COUNTRIES.filter((c) => c.discount > 0).length;

  const actions = (
    <>
      <Link className="lpx-btn lpx-btn-primary btn-magnetic" to="/book-a-demo"><span className="relative z-10">Book a Demo</span></Link>
      <a className="lpx-btn lpx-btn-ghost" href={MAILTO}>Contact Support</a>
    </>
  );

  return (
    <div className="vx fp-page">
      <section className="pp-hero fp-hero" ref={hero}>
        <div className="pp-grid-bg" aria-hidden="true" />
        <div className="hero-plane pp-plane" aria-hidden="true" />
        <div className="lpx-container relative z-10 fp-hero-grid">
          <div>
            <nav className="pp-crumbs vx-in" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/pricing">Pricing</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Fair Price Guarantee</span>
            </nav>
            <span className="lpx-eyebrow vx-in" style={d(0.05)}>Lifetime discounts for qualifying companies in specific countries</span>
            <h1 className="pp-title">
              <TypedText text="Fair Price" accent="Guarantee." accentClass="lpx-grad-text" />
            </h1>
            <p className="pp-lead vx-in" style={d(0.12)}>
              Vozango offers a lifetime discount that factors in two things: the GDP per capita of your country, and how much your organisation genuinely needs the discount. We judge that need on business size, profitability and other factors at our discretion. The guarantee is for smaller companies and does not apply to mid-size or large companies.
            </p>
            <div className="pp-hero-actions vx-in" style={d(0.18)}>
              <button type="button" className="lpx-btn lpx-btn-primary btn-magnetic" onClick={toTable}><span className="relative z-10">Find Your Country</span></button>
              <Link className="lpx-btn lpx-btn-ghost" to="/pricing">View Plans</Link>
            </div>
            <div className="fp-hero-stats vx-in" style={d(0.24)}>
              <div><b>{COUNTRIES.length}</b><span>Countries Listed</span></div>
              <div><b>{discounted}</b><span>With A Discount</span></div>
              <div><b>Up To 90%</b><span>Lifetime Discount</span></div>
            </div>
          </div>

          <TiltSurface max={6} idle={false} perspective={1400}>
          <aside className="fp-snapshot vx-tilt-in" aria-label="Countries per discount level">
            <div className="fp-snapshot-head">
              <span className="fp-snapshot-dot" aria-hidden="true" />
              <b>Lifetime Discount</b>
              <small>Countries Per Level</small>
            </div>
            <ul>
              {counts.map(({ level, n }, i) => (
                <li key={level} data-level={level}>
                  <div className="fp-snapshot-row">
                    <DiscountBadge level={level} />
                    <span className="fp-snapshot-val">{level === 0 ? 'Standard Price' : `${level}% Off For Life`}</span>
                  </div>
                  <div className="fp-bar" aria-hidden="true">
                    <i className="vx-grow" style={{ width: `${(n / COUNTRIES.length) * 100}%`, ...d(0.5 + i * 0.1) }} />
                  </div>
                  <small>{n} countries</small>
                </li>
              ))}
            </ul>
            <p className="fp-snapshot-foot">GDP per capita: {GDP_SOURCE.publisher}, {GDP_SOURCE.label}</p>
          </aside>
          </TiltSurface>
        </div>
      </section>

      <section className="lpx-section" aria-labelledby="fp-rules-title">
        <div className="lpx-container">
          <Heading id="fp-rules-title" eyebrow="Section 1" title="Eligibility And Rules." lead="Read these before you apply. They decide whether your organisation qualifies and how the discount is applied." />
          <FairPriceRules />
        </div>
      </section>

      <section className="lpx-section" id="discounts" aria-labelledby="fp-table-title">
        <div className="lpx-container">
          <Heading
            id="fp-table-title"
            eyebrow="Section 2"
            title="Discount Per Country."
            lead={<>Search for your country or filter by discount. All {COUNTRIES.length} countries are listed from the lowest GDP per capita to the highest; select a column to sort.</>}
          />
          <DiscountTable />
        </div>
      </section>

      <section className="lpx-section" aria-labelledby="fp-apply-title">
        <div className="lpx-container">
          <Heading id="fp-apply-title" eyebrow="Section 3" title="How Do I Apply?" lead="Four steps, from free account to a lifetime discount." />
          <FairPriceSteps />
          <div className="fp-apply">{actions}</div>
        </div>
      </section>

      <PageFaq faqs={FAQS} subtitle="Quick answers about the Fair Price Guarantee. Can’t find yours? Our support team is one email away." className="mb-24" />

      <section className="lpx-section">
        <div className="lpx-container">
          <Reveal className="pp-cta">
            <div>
              <h2>Ready To Apply?</h2>
              <p>Start free, then email {SUPPORT_EMAIL} with your primary country and business details.</p>
            </div>
            <div className="pp-cta-actions">{actions}</div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
