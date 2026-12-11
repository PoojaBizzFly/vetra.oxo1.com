import { Check, Minus } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { PricingCalculator } from '../components/sections/PricingCalculator';
import { CTASection } from '../components/sections/CTASection';
import { FaqList } from '../components/sections/FaqList';
import { softwareLd, useJsonLd } from '../lib/seo';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal } from '../components/ui/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { DeepDive } from '../components/sections/DeepDive';
import { PLANS, PAID_PLANS, TOP_PLAN, TRIAL_DAYS, PLAN_CURRENCY, FEATURED_PLAN, fmtEvents, fmtPlanPrice } from '../data/plans.config';
import { FairPricePromo, PlanCards } from '../components/sections/PlanCards';
import { PricingScaleCanvas } from '../components/sections/PricingScaleCanvas';

/** Comparison rows, generated from the app's plan catalogue (no hardcoded per-plan values). */
const gbs = (mb: number) => (mb >= 1000 ? `${+(mb / 1000).toFixed(1)} GB` : `${mb} MB`);
const MATRIX: [string, (boolean | string)[]][] = [
  ['Price', PLANS.map((p) => (p.isTrial ? `Free · ${p.trialDays} days` : fmtPlanPrice(p)))],
  ['Events per month', PLANS.map((p) => fmtEvents(p.limits.maxEventsPerMonth))],
  ['Users', PLANS.map((p) => String(p.limits.maxUsers))],
  ['Applications', PLANS.map((p) => String(p.limits.maxApplications))],
  ['Data retention', PLANS.map((p) => `${p.limits.retentionDays} days`)],
  ['Reports', PLANS.map((p) => String(p.limits.maxReports))],
  ['Storage', PLANS.map((p) => gbs(p.limits.maxStorageMb))],
  ['AI tokens per month', PLANS.map((p) => fmtEvents(p.limits.maxAiTokensPerMonth))],
  ['API calls per month', PLANS.map((p) => fmtEvents(p.limits.maxApiCallsPerMonth))],
  ['AI assistant', PLANS.map((p) => p.flags.aiAssistant)],
  ['Webhooks', PLANS.map((p) => p.flags.webhooks)],
  ['Scheduled reports', PLANS.map((p) => p.flags.scheduledReports)],
  ['Data export', PLANS.map((p) => p.flags.dataExport)],
  ['Custom roles', PLANS.map((p) => p.flags.customRoles)],
  ['White-label branding', PLANS.map((p) => p.flags.whiteLabel)],
  ['Custom domain', PLANS.map((p) => p.flags.customDomain)],
  ['SSO (SAML)', PLANS.map((p) => p.flags.ssoSaml)],
  ['Priority support', PLANS.map((p) => p.flags.prioritySupport)],
  ['Audit log retention', PLANS.map((p) => `${p.flags.auditLogRetentionDays} days`)],
];

const FAQS = [
  ['Is there a free trial?', `Yes. Every new workspace can start with a ${TRIAL_DAYS}-day free trial, then choose ${PAID_PLANS.map((p) => p.name).join(', ')} to keep going.`],
  ['What counts as an event?', 'Any call to track(), an auto-captured interaction, or a server-side event sent to Vetra. Each plan includes a monthly event allowance, shown in the table above.'],
  ['How am I billed?', `Plans are billed monthly in ${PLAN_CURRENCY}. Prices in other currencies on this page are converted estimates; your invoice is in ${PLAN_CURRENCY}.`],
  ['Which plan should I pick?', `Most teams start on ${FEATURED_PLAN.name}. Use the plan finder above: set your monthly events, users and applications and it recommends the smallest plan that fits.`],
  ['Can I switch plans later?', 'Yes. You can move to a larger or smaller plan from your workspace billing settings as your usage changes.'],
  ['What if I need more than the largest plan?', `If you need more than ${TOP_PLAN.name} includes (${fmtEvents(TOP_PLAN.limits.maxEventsPerMonth)} events, ${TOP_PLAN.limits.maxUsers} users), or SSO and custom agreements, talk to our team and we will put together a plan for you.`],
];

export default function PricingPage() {
  useJsonLd('software', softwareLd('Vetra Activity Analytics', `User activity analytics and workflow automation. Plans: ${PAID_PLANS.map((p) => p.name).join(', ')}, with a ${TRIAL_DAYS}-day free trial.`));
  usePageMeta('Pricing & Plan Finder', `Vetra plans: ${PAID_PLANS.map((p) => `${p.name} ${fmtPlanPrice(p)}`).join(', ')}. ${TRIAL_DAYS}-day free trial, monthly billing and a plan finder.`, { keywords: ['analytics pricing', 'event based pricing', 'product analytics cost'] });
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Pricing' }]}
        eyebrow="Simple, Monthly Plans"
        title={<>Pricing that <span className="text-gradient">scales with you</span></>}
        subtitle={`Start with a ${TRIAL_DAYS}-day free trial, then pick the plan that fits your events, users and applications. The same plans you will see after Sign Up.`}
        scene={false}
        aside={<PricingScaleCanvas />}
      />

      <section className="container-x">
        <PlanCards offers />
        <FairPricePromo className="mt-6" />
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Plan Finder" title="Find your plan" subtitle="Set your expected monthly events, users and applications. We recommend the smallest plan that fits." />
        <Reveal className="mt-10"><PricingCalculator /></Reveal>
      </section>

      <section className="container-x mt-24">
        <SectionHeading title="Compare plans" />
        <Reveal className="glass mt-10 overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="p-4 text-left font-medium text-subtle">Feature</th>
                {PLANS.map((p) => <th key={p.planId} className="p-4 text-center font-semibold text-fg">{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {MATRIX.map(([label, vals]) => (
                <tr key={label} className="border-b border-line last:border-0">
                  <td className="p-4 text-muted">{label}</td>
                  {vals.map((v, i) => (
                    <td key={i} className="p-4 text-center">
                      {v === true ? <Check className="mx-auto h-4 w-4 text-growth" aria-label="Included" /> : v === false ? <Minus className="mx-auto h-4 w-4 text-subtle" aria-label="Not included" /> : <span className="font-medium text-fg">{v}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" subtitle="Everything you need to know about plans, billing and limits. Can’t find yours? Our team is one message away." />
        <FaqList className="mt-10" items={FAQS.map(([q, a]) => ({ q, a }))} />
      </section>
      <DeepDive kind="platform" name="pricing" topic="saas" slug="pricing" sections={['guide', 'benchmarks', 'comparison', 'next']} />
      <CTASection />
    </>
  );
}
