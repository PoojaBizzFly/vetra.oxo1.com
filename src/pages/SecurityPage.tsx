import { Link } from 'react-router-dom';
import { ArrowRight, Download, FileCheck2, Globe, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { useToast } from '../hooks/useToast';
import { usePageMeta } from '../hooks/usePageMeta';
import { featuresData } from '../data/featuresData';
import { DeepDive } from '../components/sections/DeepDive';
import { TC } from '../lib/titleCase';
import { TopicScene } from '../components/ui/TopicScene';
import { FlipCard } from '../components/ui/Motion3D';

const CERTS = [
  { name: 'SOC 2 Type II', detail: 'Annual audit · Security, Availability, Confidentiality', specs: ['Independent CPA audit every year', '120+ controls tested continuously', 'Report shared under NDA'], to: '/analytics/architecture', cta: 'See the architecture' },
  { name: 'ISO 27001', detail: 'Certified security management system (ISMS) in all regions', specs: ['ISMS scope covers every region', 'Annual follow-up audits', 'Risk register reviewed quarterly'], to: '/analytics/architecture', cta: 'How we run it' },
  { name: 'GDPR', detail: 'DPA, SCCs and EU data residency', specs: ['Frankfurt-only EU storage', 'Data deletion requests (DSAR) via API in under 24h', 'SCCs built into the DPA'], to: '/legal/dpa', cta: 'Read the DPA' },
  { name: 'HIPAA', detail: 'BAA by custom agreement', specs: ['Signed BAA by custom agreement', 'PHI masked before it leaves the device', 'Audit log of every PHI access'], to: '/solutions/healthcare', cta: 'Healthcare solution' },
  { name: 'CCPA / CPRA', detail: 'Consumer rights automation', specs: ['"Do not sell" signals honoured', 'Opt-out synced across SDKs', 'Automated access requests'], to: '/legal/privacy', cta: 'Privacy policy' },
  { name: 'DPDP Act (India)', detail: 'In-country processing in Mumbai', specs: ['Data pinned to Mumbai region', 'Consent manager integration', 'Breach workflow in 72 hours'], to: '/features/data-residency-controls', cta: 'Data residency' },
];

const CONTROLS = [
  { icon: Lock, title: 'Encryption everywhere', text: 'TLS 1.3 in transit, AES-256 at rest, customer-managed keys via AWS KMS, GCP KMS or Azure Key Vault.' },
  { icon: KeyRound, title: 'Access control', text: 'SSO (SAML/OIDC), SCIM, detailed RBAC, IP allow-lists and temporary (just-in-time) admin access.' },
  { icon: Globe, title: 'Data residency', text: 'Pin data to EU (Frankfurt), US (Virginia) or India (Mumbai). Backups stay in-region.' },
  { icon: FileCheck2, title: 'Privacy controls', text: 'Edge PII masking, consent checks, configurable retention and automated deletion requests (DSAR).' },
];

export default function SecurityPage() {
  usePageMeta('Security & Compliance', 'Vozango security: SOC 2 Type II, ISO 27001, GDPR, HIPAA, PII masking on device, customer-managed keys, audit logs and US, EU or India data residency.', { keywords: ['analytics security', 'gdpr analytics', 'hipaa analytics', 'soc 2'] });
  const { toast } = useToast();
  const govFeatures = featuresData.filter((f) => f.category === 'Govern & Secure');
  return (
    <>
      <PageHero crumbs={[{ label: 'Security & Compliance' }]} eyebrow={<><ShieldCheck className="h-3.5 w-3.5 text-growth" /> Trust Center</>}
        title={<>Security that <span className="text-gradient">earns trust</span></>}
        subtitle="Behaviour data is sensitive. Vozango is built with privacy by design, independently audited and designed to meet the strictest regulatory requirements."
        aside={<TopicScene kind="shield" className="h-64 sm:h-80 max-h-[340px] w-full rounded-2xl border border-line" />}>
        <Button onClick={() => toast({ kind: 'success', title: 'Request received', description: 'Our security team will share the SOC 2 report under NDA.' })}>
          <Download className="h-4 w-4" /> Request SOC 2 report
        </Button>
      </PageHero>

      <section className="container-x">
        {/* 3D flip badges: hover (desktop), tap (touch) or keyboard focus flips to the technical detail. */}
        <Stagger className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3">
          {CERTS.map((c) => (
            <StaggerItem key={c.name}>
              <FlipCard label={c.name} className="min-h-[196px]"
                front={
                  <div className="glass flex h-full flex-col p-5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-growth/15 text-growth"><ShieldCheck className="h-6 w-6" /></span>
                    <p className="mt-4 font-semibold text-fg">{c.name}</p>
                    <p className="mt-1 text-sm text-muted">{c.detail}</p>
                    <p className="mt-auto pt-3 text-[11px] font-medium uppercase tracking-wider text-subtle"><span className="pointer-fine:inline hidden">Hover</span><span className="pointer-fine:hidden">Tap</span> for details</p>
                  </div>
                }
                back={
                  <div className="flex h-full flex-col rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 p-5 text-white shadow-xl shadow-blue-900/30">
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-100">{c.name}</p>
                    <ul className="mt-3 space-y-1.5 text-sm">
                      {c.specs.map((x) => <li key={x} className="flex gap-2"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-white" />{x}</li>)}
                    </ul>
                    <Link to={c.to} className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-white underline-offset-4 hover:underline">{c.cta} <ArrowRight className="h-3.5 w-3.5" /></Link>
                  </div>
                } />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Controls" title="Security at every layer" />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {CONTROLS.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.05} className="flat flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-growth/10 text-growth"><c.icon className="h-5 w-5" /></span>
              <div><h3 className="font-semibold text-fg"><TC>{c.title}</TC></h3><p className="mt-1 text-sm text-muted">{c.text}</p></div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Governance Features" title="Built-in governance tools" />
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
