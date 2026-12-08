import { Link } from 'react-router-dom';
import { Download, FileCheck2, Globe, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { SmartImage } from '../components/ui/Media';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { useToast } from '../hooks/useToast';
import { usePageMeta } from '../hooks/usePageMeta';
import { featuresData } from '../data/featuresData';
import { IMAGES } from '../data/media';
import { DeepDive } from '../components/sections/DeepDive';

const CERTS = [
  { name: 'SOC 2 Type II', detail: 'Annual audit · Security, Availability, Confidentiality' },
  { name: 'ISO 27001', detail: 'Certified ISMS across all regions' },
  { name: 'GDPR', detail: 'DPA, SCCs and EU data residency' },
  { name: 'HIPAA', detail: 'BAA available on Enterprise' },
  { name: 'CCPA / CPRA', detail: 'Consumer rights automation' },
  { name: 'DPDP Act (India)', detail: 'In-country processing in Mumbai' },
];

const CONTROLS = [
  { icon: Lock, title: 'Encryption everywhere', text: 'TLS 1.3 in transit, AES-256 at rest, customer-managed keys via AWS KMS, GCP KMS or Azure Key Vault.' },
  { icon: KeyRound, title: 'Access control', text: 'SSO (SAML/OIDC), SCIM, granular RBAC, IP allow-lists and just-in-time admin access.' },
  { icon: Globe, title: 'Data residency', text: 'Pin data to EU (Frankfurt), US (Virginia) or India (Mumbai). Backups stay in-region.' },
  { icon: FileCheck2, title: 'Privacy controls', text: 'Edge PII masking, consent gates, configurable retention and automated DSAR deletion.' },
];

export default function SecurityPage() {
  usePageMeta('Security & Compliance', 'Vetra security: SOC 2 Type II, ISO 27001, GDPR, HIPAA, PII masking on device, customer-managed keys, audit logs and US, EU or India data residency.', { keywords: ['analytics security', 'gdpr analytics', 'hipaa analytics', 'soc 2'] });
  const { toast } = useToast();
  const govFeatures = featuresData.filter((f) => f.category === 'Govern & Secure');
  return (
    <>
      <PageHero crumbs={[{ label: 'Security & Compliance' }]} eyebrow={<><ShieldCheck className="h-3.5 w-3.5 text-growth" /> Trust Center</>}
        title={<>Security that <span className="text-gradient">earns trust</span></>}
        subtitle="Behaviour data is sensitive. Vetra is engineered with privacy by design, independently audited and built to meet the strictest regulatory requirements."
        aside={<SmartImage priority src={IMAGES.securityCode} alt="Security engineering — encrypted data streams" className="h-64 sm:h-80 max-h-[340px] w-full rounded-2xl border border-line" />}>
        <Button onClick={() => toast({ kind: 'success', title: 'Request received', description: 'Our security team will share the SOC 2 report under NDA.' })}>
          <Download className="h-4 w-4" /> Request SOC 2 report
        </Button>
      </PageHero>

      <section className="container-x">
        <Stagger className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {CERTS.map((c) => (
            <StaggerItem key={c.name} className="flat flex items-start gap-3">
              <ShieldCheck className="h-6 w-6 shrink-0 text-growth" />
              <div><p className="font-semibold text-fg">{c.name}</p><p className="mt-0.5 text-xs text-muted">{c.detail}</p></div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Controls" title="Defence in depth" />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {CONTROLS.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.05} className="flat flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-growth/10 text-growth"><c.icon className="h-5 w-5" /></span>
              <div><h3 className="font-semibold text-fg">{c.title}</h3><p className="mt-1 text-sm text-muted">{c.text}</p></div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Governance features" title="Built-in governance tooling" />
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {govFeatures.map((f) => (
            <Link key={f.slug} to={`/features/${f.slug}`} className="flat flex items-center gap-3 transition hover:border-brand/40">
              <Icon name={f.icon} className="h-5 w-5 text-pulse" /><span className="text-sm font-medium text-fg">{f.name}</span>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted">
          Read our <Link className="text-brand hover:underline" to="/legal/dpa">Data Processing Agreement</Link>, <Link className="text-brand hover:underline" to="/legal/privacy">Privacy Policy</Link> and <Link className="text-brand hover:underline" to="/legal/sla">SLA</Link>.
        </p>
      </section>
      <DeepDive kind="platform" name="security" topic="security" slug="security" sections={['guide', 'architecture', 'benchmarks', 'comparison', 'faq', 'next']} />
      <CTASection title="Questions from your security team?" subtitle="We’ll walk them through our architecture, controls and audit reports." />
    </>
  );
}
