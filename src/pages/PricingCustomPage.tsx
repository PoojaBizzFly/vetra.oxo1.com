import { Link } from 'react-router-dom';
import { CalendarClock, Check, FileSignature, Headphones, KeyRound, MessageSquare, Scale, ShieldCheck } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { PageFaq } from '../components/sections/PageContent';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Stagger, StaggerItem } from '../components/ui/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { formatPlanMoney, useCountry } from '../lib/currency';
import { TC } from '../lib/titleCase';
import { PLAN_CURRENCY, fmtPlanPrice } from '../data/plans.config';
import { CUSTOM_EXTRAS, TIERS } from '../data/pricingTiers';
import { useT } from '../i18n';

const CUSTOM = TIERS.find((x) => x.key === 'custom')!;

const BENEFITS = [
  { icon: Scale, title: 'Volume pricing', text: 'Event, user and application limits sized to your traffic, priced per volume rather than per plan.' },
  { icon: KeyRound, title: 'SSO and access control', text: 'SAML single sign-on, custom roles and audit logs for security and compliance teams.' },
  { icon: FileSignature, title: 'Your contract and invoicing', text: 'Custom terms, a data processing agreement, purchase orders and invoicing that fits your procurement.' },
  { icon: Headphones, title: 'Dedicated success manager', text: 'One named contact for onboarding, migration and quarterly reviews, plus priority support with an agreed SLA.' },
];

const STEPS = [
  ['Tell us what you need', 'Share your monthly events, team size, applications and must-have features.'],
  ['Get a tailored quote', 'We reply within one business day with limits, pricing and contract terms.'],
  ['Pilot and go live', 'Start with a guided pilot and a migration plan, then roll out to every team.'],
];

const FAQS = [
  { q: 'When do I need a Custom plan?', a: `When you need more than Pro includes, or SSO, a custom contract, invoicing against a purchase order or an agreed SLA.` },
  { q: 'How is Custom priced?', a: `It starts ${fmtPlanPrice(CUSTOM.plan)} and scales with your volume and the features you add. You get a written quote before anything is billed.` },
  { q: 'How fast can we get a quote?', a: 'Within one business day of your message or demo call.' },
];

/** /pricing/custom: Enterprise & Custom Quote. */
export default function PricingCustomPage() {
  const t = useT();
  const { currency } = useCountry();
  const exact = currency === PLAN_CURRENCY;
  usePageMeta('Enterprise & Custom Quote', 'Get a custom Vozango plan: volume pricing, SSO, custom contracts, invoicing and a dedicated success manager. Talk to sales or book a demo.', { keywords: ['enterprise analytics pricing', 'custom analytics quote', 'analytics sso pricing'] });
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Pricing', to: '/pricing' }, { label: 'Enterprise & Custom Quote' }]}
        eyebrow="Custom Plan"
        title={<>Enterprise and <span className="text-gradient">custom pricing</span></>}
        subtitle={t('For organisations that need more than our self-serve plans: higher limits, SSO, custom contracts and a dedicated team. Custom starts from {price} a month.', { price: `${exact ? '' : '≈ '}${formatPlanMoney(CUSTOM.plan.price.monthly, CUSTOM.plan.currency, currency)}` })}
        scene="roi"
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact-us?topic=sales" className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-pulse px-6 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:brightness-110">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />{t('Contact Sales')}
          </Link>
          <Link to="/book-a-demo" className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl border border-line px-6 text-sm font-semibold text-fg transition hover:border-brand/50 hover:bg-fg/5">
            <CalendarClock className="h-4 w-4" aria-hidden="true" />{t('Book a Demo')}
          </Link>
        </div>
      </PageHero>

      <section className="container-x">
        <SectionHeading eyebrow="What You Get" title="Built around your organisation" />
        <Stagger className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <StaggerItem key={b.title} className="glass flex flex-col p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand dark:text-indigo-300"><b.icon className="h-5 w-5" aria-hidden="true" /></span>
              <h3 className="mt-4 font-semibold text-fg"><TC>{b.title}</TC></h3>
              <p className="mt-2 text-sm leading-6 text-muted">{t(b.text)}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24 grid gap-8 lg:grid-cols-2">
        <div className="glass p-7">
          <h2 className="text-xl font-bold text-fg"><TC>Custom starting limits</TC></h2>
          <ul className="mt-5 space-y-2.5">
            {CUSTOM.plan.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-muted"><Check className="mt-0.5 h-4 w-4 shrink-0 text-growth" aria-hidden="true" />{f}</li>)}
          </ul>
        </div>
        <div className="glass border-brand/50 p-7 ring-1 ring-brand/30">
          <h2 className="text-xl font-bold text-fg"><TC>Plus, on Custom</TC></h2>
          <ul className="mt-5 space-y-2.5">
            {CUSTOM_EXTRAS.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-muted"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand dark:text-indigo-300" aria-hidden="true" />{t(f)}</li>)}
          </ul>
        </div>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="How It Works" title="From first call to go-live" />
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="glass p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand to-pulse text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 font-semibold text-fg"><TC>{title}</TC></h3>
              <p className="mt-2 text-sm leading-6 text-muted">{t(text)}</p>
            </li>
          ))}
        </ol>
      </section>

      <PageFaq faqs={FAQS} subtitle="Quick answers about Custom plans and quotes." />
      <CTASection />
    </>
  );
}
