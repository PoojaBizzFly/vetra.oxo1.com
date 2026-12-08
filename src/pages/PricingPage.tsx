import { Check, Minus } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { PricingCalculator } from '../components/sections/PricingCalculator';
import { CTASection } from '../components/sections/CTASection';
import { FaqList } from '../components/sections/FaqList';
import { softwareLd, useJsonLd } from '../lib/seo';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { cn } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { CurrencySwitcher } from '../components/ui/CurrencySwitcher';
import { formatMoney, useCurrency } from '../lib/currency';

const PLANS = [
  { name: 'Starter', price: 0, period: 'forever', desc: 'For side projects and early-stage products.', cta: 'Start free', mode: 'signup' as const,
    features: ['1M events / month', '5 seats', 'Auto-capture & funnels', '30-day retention', 'Community support'] },
  { name: 'Growth', price: 99, period: '/mo + usage', desc: 'For scaling teams that need AI and automation.', cta: 'Start 14-day trial', mode: 'signup' as const, popular: true,
    features: ['Up to 25M events / month', 'Unlimited dashboards', 'AI anomaly detection', 'Session replay & heatmaps', 'Workflows & alerts', '12-month retention'] },
  { name: 'Enterprise', price: null, period: '', desc: 'For regulated and high-volume organisations.', cta: 'Talk to sales', mode: 'demo' as const,
    features: ['50M+ events / month', 'SSO, SCIM & RBAC', 'Data residency & CMK', 'HIPAA BAA & DPA', '99.99% SLA', 'Dedicated success team'] },
];

const MATRIX: [string, (boolean | string)[]][] = [
  ['Monthly events', ['1M', '25M', 'Unlimited']],
  ['Auto-event tracking', [true, true, true]],
  ['Funnels, journeys & cohorts', [true, true, true]],
  ['Session replay', ['1K / mo', '50K / mo', 'Unlimited']],
  ['AI anomaly detection', [false, true, true]],
  ['Natural-language queries', [false, true, true]],
  ['Workflow automation', [false, '25 workflows', 'Unlimited']],
  ['RBAC permissions', ['Basic', 'Advanced', 'Custom roles']],
  ['SSO / SCIM', [false, false, true]],
  ['Data residency (EU · US · IN)', [false, true, true]],
  ['Audit logs', [false, '90 days', 'Unlimited']],
  ['Support', ['Community', 'Email · 24h', '24/7 · 1h SLA']],
];

const FAQS = [
  ['What counts as an event?', 'Any call to track(), an auto-captured interaction, or a server-side event. Identify calls and page views on Starter are free.'],
  ['What happens if I exceed my volume?', 'Nothing breaks. We keep ingesting and bill overage at your tier rate. You can set hard caps and alerts in billing settings.'],
  ['Can I switch plans anytime?', 'Yes. Upgrades are prorated immediately; downgrades take effect at the next billing cycle.'],
  ['Do you offer discounts?', 'Annual billing saves 20%. We also offer startup, education and non-profit programmes.'],
  ['Is there a self-hosted option?', 'Enterprise customers can self-host the edge relay and choose single-tenant deployments in their own cloud.'],
];

export default function PricingPage() {
  useJsonLd('software', softwareLd('Vetra Activity Analytics', 'Usage-based user activity analytics and workflow automation with a free Starter plan.'));
  usePageMeta('Pricing & Event Calculator', 'Transparent, usage-based analytics pricing from 100K to 50M+ events a month. Free Starter plan, Growth and Enterprise tiers, annual savings and a live cost calculator.', { keywords: ['analytics pricing', 'event based pricing', 'product analytics cost'] });
  const { openAuth } = useModals();
  const currency = useCurrency();
  return (
    <>
      <PageHero crumbs={[{ label: 'Pricing' }]} eyebrow="Simple, usage-based" title={<>Pricing that <span className="text-gradient">scales with you</span></>}
        subtitle="Start free with 1M events. Pay only for what you track as you grow — from 100K to 50M+ events a month." />

      <section className="container-x">
        <div className="mb-10 flex flex-col items-center gap-2 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-sm font-medium text-muted">Currency</span>
            <CurrencySwitcher value={currency} />
          </div>
          <p className="min-h-4 text-xs text-subtle">
            {currency === 'INR' ? 'Prices in rupees exclude 18% GST. GST invoices for Indian businesses.' : currency === 'USD' ? 'Billed in US dollars.' : 'Converted from US dollars at a fixed rate; your invoice shows the exact amount.'}
          </p>
        </div>
        <Stagger className="grid gap-5 lg:grid-cols-3">
          {PLANS.map((p) => (
            <StaggerItem key={p.name} className={cn('glass relative flex flex-col p-7', p.popular && 'border-brand/60 ring-1 ring-brand/40')}>
              {p.popular && <span className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-brand to-pulse px-3 py-1 text-xs font-semibold text-white">Most popular</span>}
              <h3 className="text-lg font-semibold text-fg">{p.name}</h3>
              <p className="mt-1 text-sm text-muted">{p.desc}</p>
              <p className="mt-6"><span className="text-4xl font-bold text-fg">{p.price === null ? 'Custom' : formatMoney(p.price, currency)}</span> <span className="text-sm text-subtle">{p.period}</span></p>
              <ul className="mt-6 flex-1 space-y-2.5">
                {p.features.map((f) => <li key={f} className="flex items-center gap-2 text-sm text-muted"><Check className="h-4 w-4 text-growth" />{f}</li>)}
              </ul>
              <Button className="mt-8 w-full" variant={p.popular ? 'primary' : 'secondary'} onClick={() => openAuth(p.mode)}>{p.cta}</Button>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Calculator" title="Estimate your monthly bill" subtitle="Drag the slider to model your event volume. Pricing is tiered — the more you track, the less you pay per event." />
        <Reveal className="mt-10"><PricingCalculator /></Reveal>
      </section>

      <section className="container-x mt-24">
        <SectionHeading title="Compare plans" />
        <Reveal className="glass mt-10 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="p-4 text-left font-medium text-subtle">Feature</th>
                {PLANS.map((p) => <th key={p.name} className="p-4 text-center font-semibold text-fg">{p.name}</th>)}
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
        <SectionHeading title="Pricing FAQ" subtitle="Everything you need to know about plans, billing, limits and discounts." />
        <FaqList className="mt-10" items={FAQS.map(([q, a]) => ({ q, a }))} />
      </section>
      <DeepDive kind="platform" name="pricing" topic="saas" slug="pricing" sections={['guide', 'benchmarks', 'comparison', 'next']} />
      <CTASection />
    </>
  );
}
