import { Link } from 'react-router-dom';
import { ArrowRight, Award, BadgeCheck, Globe2, Lock, ShieldCheck, Star, Users, Zap } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { PageFaq } from '../components/sections/PageContent';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Stagger, StaggerItem } from '../components/ui/Reveal';
import { ButtonLink } from '../components/ui/Button';
import { usePageMeta } from '../hooks/usePageMeta';

const CERTS = [
  { name: 'SOC 2 Type II', body: 'Independent annual audit of our security, availability and confidentiality controls. The full report is shared with customers under NDA.' },
  { name: 'ISO/IEC 27001', body: 'Our information security management system is certified across every region we operate in, including our India (Mumbai) data centre.' },
  { name: 'DPDP Act 2023 ready', body: 'In-country processing, consent records and data-principal rights tooling built for India’s Digital Personal Data Protection Act.' },
  { name: 'GDPR compliant', body: 'Data Processing Agreement, Standard Contractual Clauses and EU data residency in Frankfurt for European customers.' },
  { name: 'HIPAA ready', body: 'Business Associate Agreement available on Enterprise plans, with PHI masking on the device before data leaves the browser.' },
  { name: 'CCPA / CPRA', body: 'Automated consumer-rights requests, opt-out signals and configurable retention for customers serving California residents.' },
];

const MILESTONES: { icon: typeof Star; value: string; label: string; text: string }[] = [
  { icon: Star, value: '4.8 / 5', label: 'Average customer rating', text: 'Based on post-onboarding and renewal surveys from our customers.' },
  { icon: Users, value: '2,400+', label: 'Teams trust us', text: 'Product, data and security teams in SaaS, banking, ed-tech, healthcare and retail.' },
  { icon: Zap, value: '4 ms', label: 'Median ingest latency', text: 'Events are captured and ready to query almost instantly, even at peak volume.' },
  { icon: Globe2, value: '3 regions', label: 'Data residency', text: 'India, EU and US regions, plus a self-hosted relay for regulated workloads.' },
];

const FAQS = [
  { q: 'Can I get a copy of your SOC 2 Type II report?', a: 'Yes. Customers and prospects in an active evaluation can request the latest report from the Security page or by emailing support@vetra.oxo1.com. We share it under a standard mutual NDA, usually within two business days.' },
  { q: 'How often are your certifications renewed?', a: 'The SOC 2 Type II audit covers a rolling twelve-month period and is repeated every year. ISO 27001 has an annual surveillance audit and a full recertification every three years.' },
  { q: 'Where does the 4.8 / 5 rating come from?', a: 'It is the average score from surveys we send to customer admins after onboarding and before renewal. We publish the average across all responses, not a selected subset.' },
  { q: 'Can we use your badges in our own compliance documents?', a: 'You can reference our certifications in vendor assessments and procurement documents. For logos or co-marketing use, please contact our team so we can share the approved assets.' },
];

/** Dedicated landing page for the recognition badge shown in the site footer. */
export default function RecognitionPage() {
  usePageMeta('Awards, Certifications & Recognition', 'Activity Analytics recognition: SOC 2 Type II and ISO 27001 certified, DPDP and GDPR ready, rated 4.8/5 by customers and trusted by 2,400+ teams.', { keywords: ['activity analytics certifications', 'soc 2 analytics india', 'iso 27001 analytics platform'] });
  return (
    <>
      <PageHero crumbs={[{ label: 'Recognition' }]} eyebrow={<><Award className="h-3.5 w-3.5 text-amber-500" /> Recognition</>}
        title={<>Recognised for <span className="text-gradient">security and trust</span></>}
        subtitle="Independent audits, customer ratings and the results our platform delivers every day. This is the evidence behind the badge you see across our website."
        aside={
          <div className="flex h-64 items-center justify-center rounded-2xl border border-line bg-gradient-to-br from-[#0b132b] via-[#0e1d4a] to-[#1d4ed8] sm:h-80">
            <div className="text-center text-white">
              <span className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#0b132b] shadow-2xl shadow-amber-500/30 ring-8 ring-white/10"><Award className="h-14 w-14" /></span>
              <p className="mt-5 text-lg font-bold">Certified & trusted</p>
              <p className="mt-1 text-sm text-blue-100/80">SOC 2 Type II · ISO 27001 · DPDP ready</p>
            </div>
          </div>
        }>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/security" size="lg">Visit the Trust Center <ArrowRight className="h-4 w-4" /></ButtonLink>
          <ButtonLink to="/case-studies" size="lg" variant="secondary">Read customer stories</ButtonLink>
        </div>
      </PageHero>

      <section className="container-x" aria-labelledby="certs-title">
        <SectionHeading eyebrow="Certifications" title={<span id="certs-title">Independently audited and certified</span>} subtitle="Each certification below is verified by an accredited third party or backed by contractual commitments you can review before you sign." />
        <Stagger className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {CERTS.map((c) => (
            <StaggerItem key={c.name} className="flat">
              <p className="flex items-center gap-2.5 text-lg font-bold text-fg"><BadgeCheck className="h-5 w-5 text-growth" /> {c.name}</p>
              <p className="mt-2 text-sm leading-7 text-muted">{c.body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24" aria-labelledby="milestones-title">
        <SectionHeading eyebrow="Customer recognition" title={<span id="milestones-title">What our customers and our numbers say</span>} />
        <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {MILESTONES.map((m) => (
            <div key={m.label} className="flat">
              <m.icon className="h-6 w-6 text-brand" />
              <p className="mt-3 text-3xl font-bold text-fg">{m.value}</p>
              <p className="mt-1 font-semibold text-fg">{m.label}</p>
              <p className="mt-2 text-sm leading-7 text-muted">{m.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x mt-24">
        <div className="flex flex-col items-start gap-6 border-y border-line py-10 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand"><Lock className="h-6 w-6" /></span>
            <div>
              <p className="text-lg font-bold text-fg">Running a vendor security review?</p>
              <p className="mt-1 max-w-xl text-sm leading-7 text-muted">Our security team completes questionnaires, shares audit reports under NDA and joins calls with your InfoSec team.</p>
            </div>
          </div>
          <Link to="/contact-us" className="focus-ring inline-flex items-center gap-2 font-semibold text-brand hover:underline"><ShieldCheck className="h-4 w-4" /> Contact our security team</Link>
        </div>
      </section>

      <PageFaq faqs={FAQS} title="Questions about our recognition" />
    </>
  );
}
