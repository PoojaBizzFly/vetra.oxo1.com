import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CompareTable } from '../components/sections/CompareTable';
import { PlanCards } from '../components/sections/PlanCards';
import { CTASection } from '../components/sections/CTASection';
import { PageFaq } from '../components/sections/PageContent';
import { SectionHeading } from '../components/ui/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { PLAN_CURRENCY, TRIAL_DAYS } from '../data/plans.config';
import { useT } from '../i18n';


const FAQS = [
  { q: 'Which plan should I start on?', a: `Most teams start on Free for ${TRIAL_DAYS} days, then move to Pro. Choose Custom when you need more than Pro includes.` },
  { q: 'What does the Custom column show?', a: `Custom starts from the limits shown in its column, and we raise them to fit you. It also adds SSO, custom contracts and a dedicated success manager.` },
  { q: 'Are prices exact?', a: `Plans are billed in ${PLAN_CURRENCY}. If you see another currency, it is converted at today’s exchange rate and is an estimate.` },
];

/** /pricing/compare: every limit and feature of the four tiers, side by side. */
export default function PricingComparePage() {
  const t = useT();
  usePageMeta('Compare Plans: Free vs Pro vs Custom', 'Compare Vozango’s Free, Pro and Custom plans side by side: events, users, applications, retention, AI, webhooks, SSO and support.', { keywords: ['compare analytics plans', 'analytics plan comparison', 'vozango plans'] });
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Pricing', to: '/pricing' }, { label: 'Compare Plans' }]}
        eyebrow="Compare Plans"
        title={<>Free, Pro and Custom, <span className="text-gradient">side by side</span></>}
        subtitle={t('Every limit and feature in one table, with prices in your own currency. Pick the smallest plan that fits; you can move up or down at any time.')}
        scene="kpis"
      >
        <Link to="/pricing#plans" className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:brightness-110">
          {t('See plans & pricing')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHero>
      <section className="container-x">
        <CompareTable />
      </section>
      <section className="container-x mt-24">
        <SectionHeading title="Choose your plan" />
        <div className="mt-10"><PlanCards /></div>
      </section>
      <PageFaq faqs={FAQS} subtitle="Quick answers about choosing between plans." />
      <CTASection />
    </>
  );
}
