import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m as motion } from 'framer-motion';
import { ArrowRight, BadgePercent, CalendarClock, ExternalLink, Gift, GraduationCap, Rocket, ShieldCheck, Sparkles, Truck, X, type LucideIcon } from 'lucide-react';
import { BrandLockup } from '../components/ui/Logo';
import { PageFaq } from '../components/sections/PageContent';
import { PaymentIcons } from '../components/ui/PaymentIcons';
import { LeadModal } from '../components/layout/LeadModal';
import { useModals, type LeadKind } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { markFirstPageDone } from '../lib/hydration';

type Offer = {
  icon: LucideIcon; tag: string; title: string; text: string; terms: string;
  cta: { label: string; to?: string; lead?: LeadKind };
};

/** Current offers. Edit this list to change what the deals page and its pop-up show. */
const OFFERS: Offer[] = [
  { icon: BadgePercent, tag: 'Save 20%', title: '20% off annual plans', text: 'Pay yearly on Growth or Business and save 20% compared with monthly billing. Your price is locked for the full term.', terms: 'New annual subscriptions only. Prices in INR, GST extra.', cta: { label: 'Start free, upgrade later', to: '/signup' } },
  { icon: Truck, tag: 'Free', title: 'Free migration from your current tool', text: 'Our engineers move your events, funnels, dashboards and alerts from Google Analytics, Mixpanel, Amplitude or a home-grown setup, at no cost.', terms: 'For annual plans. Typical migration takes 1–3 weeks.', cta: { label: 'Request a meeting', lead: 'meeting' } },
  { icon: Rocket, tag: 'Startups', title: 'Startup programme', text: 'Early-stage teams get extended trial credits, onboarding sessions with a solutions engineer and a dedicated Slack channel.', terms: 'Eligibility is confirmed by our team after a short call.', cta: { label: 'Apply for the programme', to: '/contact-us' } },
  { icon: GraduationCap, tag: 'Education & NGOs', title: 'Education and non-profit pricing', text: 'Registered schools, universities, ed-tech research labs and NGOs get special pricing on every paid plan.', terms: 'Proof of registration required.', cta: { label: 'Request an application demo', lead: 'app-demo' } },
];

const FAQS = [
  { q: 'How do I claim an offer?', a: 'Click the button on the offer you want. For plan discounts, create your workspace and choose annual billing at checkout; the discount is applied automatically. For migration, startup and education offers, send the short form and our team will confirm your eligibility within one business day.' },
  { q: 'Can I combine two offers?', a: 'The annual discount can be combined with free migration. The startup and education programmes are separate price lists and cannot be stacked with the annual discount.' },
  { q: 'How long are these offers valid?', a: 'Offers run until further notice and are reviewed every quarter. If an offer changes, anything you have already signed up for keeps its original terms for the full contract period.' },
  { q: 'Which payment methods do you accept?', a: 'Visa, Mastercard, RuPay, UPI and net banking for monthly plans. Annual plans can also be paid by bank transfer against a GST invoice or purchase order.' },
];

const DEALS_URL = import.meta.env.VITE_DEALS_URL;

function OfferCard({ o, onLead }: { o: Offer; onLead: (k: LeadKind) => void }) {
  const cls = 'focus-ring mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#3B82F6] px-5 text-sm font-bold text-white shadow-lg shadow-blue-900/30 transition hover:brightness-110';
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-card p-6 transition-colors hover:border-brand/50">
      <div className="flex items-center justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand"><o.icon className="h-5 w-5" /></span>
        <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-300">{o.tag}</span>
      </div>
      <h3 className="mt-4 text-lg font-bold text-fg">{o.title}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-7 text-muted">{o.text}</p>
      <p className="mt-3 text-xs text-subtle">{o.terms}</p>
      {o.cta.to
        ? <Link to={o.cta.to} className={cls}>{o.cta.label} <ArrowRight className="h-4 w-4" /></Link>
        : <button type="button" onClick={() => onLead(o.cta.lead!)} className={cls}>{o.cta.label} <ArrowRight className="h-4 w-4" /></button>}
    </article>
  );
}

/**
 * Dedicated deals landing page. It has no site header or footer on purpose (campaign traffic lands
 * here), and shows the current offers in a pop-up as soon as it opens.
 */
export default function DealsPage() {
  usePageMeta('Deals & Offers — 20% Off Annual Plans, Free Migration', 'Current Activity Analytics offers: 20% off annual plans, free migration from your current analytics tool, startup programme and education pricing.', { keywords: ['analytics software offers', 'activity analytics discount', 'analytics free migration'] });
  const { openLead } = useModals();
  const [popup, setPopup] = useState(false);

  useEffect(() => {
    markFirstPageDone();
    window.scrollTo(0, 0);
    const t = window.setTimeout(() => setPopup(true), 600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!popup) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPopup(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [popup]);

  const lead = (k: LeadKind) => { setPopup(false); openLead(k); };

  return (
    <div className="min-h-screen bg-bg">
      <main id="main">
        <section className="relative overflow-hidden bg-gradient-to-br from-[#0b132b] via-[#0e1d4a] to-[#1d4ed8] text-white">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
          <div className="container-x relative py-8">
            <Link to="/" className="focus-ring inline-flex rounded-lg" aria-label="Activity Analytics home"><BrandLockup onDark /></Link>
            <div className="mx-auto max-w-3xl py-14 text-center sm:py-20">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-100"><Sparkles className="h-3.5 w-3.5" /> Limited-time offers</p>
              <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-5xl">Deals and offers on Activity Analytics</h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-blue-100/90 sm:text-lg">Save on annual plans, move from your current analytics tool for free, or join our startup and education programmes. Every offer includes onboarding from our team in India.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => setPopup(true)} className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-blue-700 transition hover:bg-blue-50"><Gift className="h-4 w-4" /> View all offers</button>
                <button type="button" onClick={() => openLead('demo-call')} className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl border border-white/30 px-6 text-sm font-semibold text-white transition hover:bg-white/10"><CalendarClock className="h-4 w-4" /> Request a demo call</button>
              </div>
            </div>
          </div>
        </section>

        <section className="container-x py-16" aria-labelledby="offers-title">
          <h2 id="offers-title" className="text-center text-3xl font-bold text-fg">Current offers</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted">Pick the offer that fits your team. Questions about eligibility? Call +91 20 4855 9210.</p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {OFFERS.map((o) => <OfferCard key={o.title} o={o} onLead={lead} />)}
          </div>
          {DEALS_URL && (
            <p className="mt-8 text-center text-sm text-muted">
              More offers are available on our partner platform listings.{' '}
              <a href={DEALS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">See partner offers <ExternalLink className="h-3.5 w-3.5" /></a>
            </p>
          )}
          <div className="mt-12 flex flex-col items-center justify-center gap-4 border-t border-line pt-8 sm:flex-row sm:justify-between">
            <p className="flex items-center gap-2 text-sm text-muted"><ShieldCheck className="h-4 w-4 text-brand" /> SOC 2 Type II and ISO 27001 certified. Cancel monthly plans any time.</p>
            <PaymentIcons label="We accept" />
          </div>
        </section>

        <PageFaq faqs={FAQS} title="Questions about our offers" className="mt-0 pb-20" />

        <p className="container-x pb-10 text-center text-xs text-subtle">
          © 2026 vetra.oxo1.com · <Link to="/" className="hover:text-brand">Back to the website</Link> · <Link to="/legal/terms" className="hover:text-brand">Terms</Link> · <Link to="/legal/privacy" className="hover:text-brand">Privacy</Link>
        </p>
      </main>

      <AnimatePresence>
        {popup && (
          <motion.div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="fixed inset-0 bg-[#030512]/75 backdrop-blur-sm" onClick={() => setPopup(false)} />
            <motion.div role="dialog" aria-modal="true" aria-labelledby="deals-popup-title" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-line bg-bg p-6 shadow-2xl sm:rounded-3xl sm:p-8">
              <button type="button" onClick={() => setPopup(false)} className="focus-ring absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-line text-muted transition hover:text-fg" aria-label="Close offers">
                <X className="h-4 w-4" />
              </button>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand"><Gift className="h-4 w-4" /> This month’s offers</p>
              <h2 id="deals-popup-title" className="mt-2 pr-10 text-2xl font-bold text-fg sm:text-3xl">Choose an offer to get started</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {OFFERS.map((o) => <OfferCard key={o.title} o={o} onLead={lead} />)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <LeadModal />
    </div>
  );
}
