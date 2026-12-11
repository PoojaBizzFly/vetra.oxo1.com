import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { m as motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Handshake, Layers, Rocket } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { Stagger, StaggerItem } from '../components/ui/Reveal';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Icon } from '../components/ui/Icon';
import { usePageMeta } from '../hooks/usePageMeta';
import { integrationsData } from '../data/integrationsData';
import { DeepDive } from '../components/sections/DeepDive';
import { PartnerNetworkCanvas } from '../components/sections/PartnerNetworkCanvas';
import { TC } from '../lib/titleCase';
import { cn } from '../lib/utils';

const TIERS = [
  {
    id: 'tech',
    icon: Layers,
    badge: 'Build & List',
    bar: 'from-[#7c3aed] to-[#4f46e5]',
    perks: ['Open REST & Streaming API', 'Marketplace listing'],
    title: 'Technology Partners',
    text: 'Build native integrations and get listed in the Vetra marketplace.',
  },
  {
    id: 'consulting',
    icon: Handshake,
    badge: 'Co-Sell',
    bar: 'from-[#6366f1] to-[#3b82f6]',
    perks: ['Certified training', 'Deal registration'],
    title: 'Consulting Partners',
    text: 'Implement Vetra for clients with certified training and joint selling.',
  },
  {
    id: 'startup',
    icon: Rocket,
    badge: '$50K Credits',
    bar: 'from-[#8b5cf6] to-[#06b6d4]',
    perks: ['Founder advisory', 'Sandbox workspaces'],
    title: 'Startup Programme',
    text: '$50K in credits and regular advice sessions for founders of eligible startups.',
  },
];

const FEATURED_SLUGS = ['snowflake', 'aws', 'slack', 'salesforce', 'okta', 'segment', 'databricks', 'vercel'];

export default function PartnersPage() {
  usePageMeta('Partner Programme', 'Join the Vetra partner network: technology integrations, consulting and agency partners, joint selling, certification and revenue share.', { keywords: ['analytics partner program', 'technology partners'] });
  const featured = useMemo(
    () => FEATURED_SLUGS.map((s) => integrationsData.find((i) => i.slug === s)!).filter(Boolean),
    [],
  );
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(featured.map((i) => i.category)))],
    [featured],
  );
  const [activeCat, setActiveCat] = useState('All');
  const [selectedTier, setSelectedTier] = useState('consulting');
  const visiblePartners = useMemo(
    () => (activeCat === 'All' ? featured : featured.filter((i) => i.category === activeCat)),
    [featured, activeCat],
  );

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Partners' }]}
        eyebrow="Partner Programme"
        title={<>Grow <span className="text-gradient">together</span></>}
        subtitle="Join 300+ technology and consulting partners helping teams turn behaviour data into results."
        scene={false}
        aside={<PartnerNetworkCanvas />}
      />

      {/* PARTNER TIERS */}
      <section className="container-x">
        <Stagger className="grid gap-5 md:grid-cols-3">
          {TIERS.map((t) => {
            const isSelected = selectedTier === t.id;
            return (
              <StaggerItem key={t.title} className="h-full">
                <div
                  onMouseEnter={() => setSelectedTier(t.id)}
                  onClick={() => setSelectedTier(t.id)}
                  className={cn(
                    'glass group relative flex h-full flex-col justify-between overflow-hidden p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
                    isSelected
                      ? 'border-brand/55 shadow-[0_22px_50px_-24px_rgba(79,70,229,0.4)] ring-1 ring-brand/20 dark:border-indigo-400/55 dark:ring-indigo-400/20'
                      : 'hover:border-brand/40 dark:hover:border-indigo-400/40',
                  )}
                >
                  <div
                    className={cn(
                      'pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                      t.bar,
                      isSelected ? 'scale-x-100' : 'scale-x-[0.25] group-hover:scale-x-100',
                    )}
                    aria-hidden="true"
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-300 motion-reduce:transition-none',
                          isSelected
                            ? 'border-transparent bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] text-white shadow-md'
                            : 'border-brand/20 bg-brand/10 text-brand dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300',
                        )}
                      >
                        <t.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full border border-brand/25 bg-brand/[0.07] px-2.5 py-0.5 text-[11px] font-semibold text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                        {t.badge}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                      <TC>{t.title}</TC>
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{t.text}</p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {t.perks.map((perk) => (
                        <span
                          key={perk}
                          className="rounded-md border border-line bg-card-2/80 px-2 py-0.5 text-[11px] font-medium text-muted"
                        >
                          {perk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    to="/contact-us"
                    className="focus-ring mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline dark:text-indigo-300"
                  >
                    <span>Apply</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                  </Link>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* FEATURED TECHNOLOGY PARTNERS */}
      <section className="container-x mt-24">
        <SectionHeading
          eyebrow="Ecosystem"
          title="Featured technology partners"
          subtitle="Native connectors and co-engineered integrations across data warehouses, cloud, messaging, and identity."
        />

        <div className="mt-8 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter featured technology partners">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCat === cat}
              onClick={() => setActiveCat(cat)}
              className={cn(
                'focus-ring relative isolate rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                activeCat === cat
                  ? 'border-transparent text-white'
                  : 'border-line bg-card/60 text-muted hover:border-brand/40 hover:text-fg',
              )}
            >
              {activeCat === cat && (
                <motion.span
                  layoutId="partner-cat-pill"
                  aria-hidden="true"
                  className="absolute -inset-px -z-10 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] shadow-md shadow-brand/25"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visiblePartners.map((i) => (
            <Link
              key={i.slug}
              to={`/integrations/${i.slug}`}
              className="glass focus-ring group relative flex h-full flex-col overflow-hidden p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-[0_18px_40px_-22px_rgba(79,70,229,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/45"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-bold text-white shadow-md transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                    style={{ background: `linear-gradient(135deg, ${i.color}, ${i.color}99)` }}
                  >
                    <Icon name={i.icon} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                      <TC>{i.name}</TC>
                    </h3>
                    <p className="text-[11px] text-subtle">{i.category}</p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-subtle transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand motion-reduce:transition-none dark:group-hover:text-indigo-300"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{i.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <DeepDive kind="platform" name="the partner network" topic="operations" slug="partners" />
      <CTASection />
    </>
  );
}
