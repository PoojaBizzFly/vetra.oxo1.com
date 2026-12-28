import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { PricingCalculator } from '../components/sections/PricingCalculator';
import { CTASection } from '../components/sections/CTASection';
import { PageFaq } from '../components/sections/PageContent';
import { softwareLd, useJsonLd } from '../lib/seo';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { DeepDive } from '../components/sections/DeepDive';
import { TRIAL_DAYS, PLAN_CURRENCY, fmtPlanPrice } from '../data/plans.config';
import { TIERS } from '../data/pricingTiers';
import { PlanCards } from '../components/sections/PlanCards';
import { CompareTable } from '../components/sections/CompareTable';
import { DealsOffersSection } from '../components/sections/DealsOffers';
import { DiscountTable, FairPriceRules, FairPriceSteps, Heading } from '../components/sections/FairPriceBlocks';
import { PricingScaleCanvas } from '../components/sections/PricingScaleCanvas';
import { COUNTRIES } from '../data/fairPrice';
import { useT } from '../i18n';

const tier = (k: string) => TIERS.find((x) => x.key === k)!;
const PRO = tier('pro'), CUSTOM = tier('custom');

const FAQS = [
  ['What do Free, Pro and Custom include?', `Free is a ${TRIAL_DAYS}-day trial with no card required. Pro is ${fmtPlanPrice(PRO.plan)}, billed monthly, with full analytics, automation and AI. Custom starts ${fmtPlanPrice(CUSTOM.plan)} and adds volume pricing, SSO, custom contracts and a dedicated success manager.`],
  ['Why are prices shown in my currency?', `We detect your country from your IP address and convert prices to your local currency at today’s exchange rate. Plans are billed in ${PLAN_CURRENCY}, so converted amounts are estimates; your invoice is in ${PLAN_CURRENCY}.`],
  ['What counts as an event?', 'Any call to track(), an auto-captured interaction, or a server-side event sent to Vozango. Each plan includes a monthly event allowance, shown in the comparison table.'],
  ['How do seasonal deals work?', 'During each campaign the Deals & Offers section shows a promo code, the discount and when it ends. Enter the code at checkout on Pro. Seasonal codes cannot be combined with the Fair Price Guarantee.'],
  ['Can I switch plans later?', 'Yes. You can move to a larger or smaller plan from your workspace billing settings as your usage changes.'],
  ['When should I ask for a Custom quote?', `When you need more than Pro includes, or SSO, a custom contract, invoicing or an agreed SLA. Talk to sales or book a demo and we will put a plan together.`],
];

export default function PricingPage() {
  const t = useT();
  useJsonLd('software', softwareLd('Vozango Activity Analytics', `User activity analytics and workflow automation. Plans: Free, Pro and Custom. ${TRIAL_DAYS}-day free trial.`));
  usePageMeta('Pricing: Free, Pro & Custom Plans', `Vozango plans: Free ${TRIAL_DAYS}-day trial, Pro ${fmtPlanPrice(PRO.plan)} and Custom quotes. Prices in your currency, seasonal deals and the Fair Price Guarantee.`, { keywords: ['analytics pricing', 'event based pricing', 'product analytics cost', 'analytics deals'] });
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Pricing' }]}
        eyebrow="Free · Pro · Custom"
        title={<>Pricing that <span className="text-gradient">scales with you</span></>}
        subtitle={t('Start free, move to Pro when you are ready, or ask for a Custom plan. Prices show in your own currency, and Pro is the same plan you choose after Sign Up.')}
        scene={false}
        aside={<PricingScaleCanvas />}
      />

      <section id="plans" aria-label={t('Plans')} className="container-x scroll-mt-28">
        <PlanCards showDemo={false} />
      </section>

      <DealsOffersSection className="container-x mt-24" />

      <section id="fair-price" aria-labelledby="fp-section-title" className="vx mt-24 scroll-mt-28">
        <div className="lpx-container">
          <Heading
            id="fp-section-title" eyebrow="Fair Price Guarantee" title="Fair Pricing For Every Country."
            lead={<>Qualifying smaller companies get a lifetime discount set by their country’s GDP per capita. Check the rules, apply in four steps and find your country below. <Link to="/pricing/fair-price-guarantee" className="fp-mail">Read the full guarantee</Link>.</>}
          />
          {/* The discount table comes first, right under the section heading; rules and steps follow it. */}
          <h3 className="mb-3 text-center text-2xl font-bold text-fg">{t('Lifetime discount per country')}</h3>
          <p className="mx-auto mb-8 max-w-2xl text-center text-sm text-muted">{t('Search your country or filter by discount. All {n} countries are listed from the lowest GDP per capita to the highest.', { n: COUNTRIES.length })}</p>
          <DiscountTable />
          <div className="mt-16"><FairPriceRules /></div>
          <h3 className="mb-8 mt-16 text-center text-2xl font-bold text-fg">{t('How to apply')}</h3>
          <FairPriceSteps />
          <p className="mt-8 text-center">
            <Link to="/pricing/fair-price-guarantee" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline dark:text-indigo-300">
              {t('Fair Price Guarantee: full terms and FAQs')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Plan Finder" title="Find your plan" subtitle="Set your expected monthly events, users and applications. We recommend the smallest plan that fits." />
        <Reveal className="mt-10"><PricingCalculator /></Reveal>
      </section>

      <section id="compare" className="container-x mt-24 scroll-mt-28">
        <SectionHeading title="Compare plans" subtitle={t('Every limit and feature of Free, Pro and the plan Custom starts from.')} />
        <CompareTable className="mt-10" />
      </section>

      <PageFaq faqs={FAQS.map(([q, a]) => ({ q, a }))} subtitle="Everything you need to know about plans, billing and limits. Can’t find yours? Our team is one message away." />
      <DeepDive kind="platform" name="pricing" topic="saas" slug="pricing" sections={['guide', 'benchmarks', 'comparison', 'next']} />
      <CTASection />
    </>
  );
}

