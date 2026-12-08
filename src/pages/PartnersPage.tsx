import { Link } from 'react-router-dom';
import { Handshake, Layers, Rocket } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { Stagger, StaggerItem } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { IntegrationCard } from '../components/sections/Cards';
import { usePageMeta } from '../hooks/usePageMeta';
import { integrationsData } from '../data/integrationsData';
import { DeepDive } from '../components/sections/DeepDive';
import { IMAGES } from '../data/media';

const TIERS = [
  { icon: Layers, title: 'Technology Partners', text: 'Build native integrations and get listed in the Vetra marketplace.' },
  { icon: Handshake, title: 'Consulting Partners', text: 'Implement Vetra for clients with certified training and co-selling.' },
  { icon: Rocket, title: 'Startup Programme', text: '$50K in credits and founder office hours for eligible startups.' },
];

export default function PartnersPage() {
  usePageMeta('Partner Programme', 'Join the Vetra partner ecosystem: technology integrations, consulting and agency partners, co-selling, certification and revenue share.', { keywords: ['analytics partner program', 'technology partners'] });
  const featured = ['snowflake', 'aws', 'slack', 'salesforce', 'okta', 'segment', 'databricks', 'vercel'].map((s) => integrationsData.find((i) => i.slug === s)!).filter(Boolean);
  return (
    <>
      <PageHero crumbs={[{ label: 'Partners' }]} eyebrow="Partner programme" title={<>Grow <span className="text-gradient">together</span></>}
        subtitle="Join 300+ technology and consulting partners helping teams turn behaviour into outcomes." />
      <section className="container-x">
        <Stagger className="grid gap-4 md:grid-cols-3">
          {TIERS.map((t) => (
            <StaggerItem key={t.title} className="flat">
              <t.icon className="h-7 w-7 text-pulse" />
              <h3 className="mt-4 font-semibold text-fg">{t.title}</h3>
              <p className="mt-1 text-sm text-muted">{t.text}</p>
              <Link to="/contact-us" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">Apply →</Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      <section className="container-x mt-24">
        <SectionHeading title="Featured technology partners" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((i) => <IntegrationCard key={i.slug} i={i} />)}
        </div>
      </section>
      <DeepDive kind="platform" name="the partner ecosystem" topic="operations" slug="partners" image={IMAGES.handshake} />
      <CTASection />
    </>
  );
}
