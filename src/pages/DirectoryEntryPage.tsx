import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Clock, Gift, Globe2, Layers, Lock, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { FaqList } from '../components/sections/FaqList';
import { CTASection } from '../components/sections/CTASection';
import { SectionHeading } from '../components/ui/SectionHeading';
import { ButtonLink } from '../components/ui/Button';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { usePageMeta } from '../hooks/usePageMeta';
import { useJsonLd } from '../lib/seo';
import { isFirstPage } from '../lib/hydration';
import { cn } from '../lib/utils';
import { ARCH_ENTRIES, CATEGORY_COPY, getArchEntry, metaDescription, type ArchEntry, type CategoryCopy } from '../data/siteArchitecture';
import NotFoundPage from './NotFoundPage';
import { TRIAL_LABEL } from '../data/plans.config';

/**
 * One renderer for every generated page in the site architecture manifest (data/siteArchitecture.ts).
 * All copy comes from the entry's PDF Purpose, its topics and its category. The layout and motion follow
 * the category's family:
 *  - editorial (about, corporate, legal, resources, support, contact): calm masked reveals
 *  - product (products, solutions, business and technology ecosystems): staggered cards, a route diagram, tabs
 *  - trust (trust & security, engagement, reporting): high-contrast compliance blocks with check-in transitions
 *  - promo (/deals/*): shimmering badge, countdown and offer card entrance with no layout shift
 * Every animation is skipped for reduced motion and always settles at full opacity.
 */
export default function DirectoryEntryPage() {
  const { pathname } = useLocation();
  const entry = getArchEntry(pathname);
  return entry ? <EntryView key={entry.path} entry={entry} /> : <NotFoundPage />;
}

function EntryView({ entry }: { entry: ArchEntry }) {
  const copy = CATEGORY_COPY[entry.category];
  const fam = copy.family;
  const seoTitle = entry.title.length < 10 ? `${entry.title} · ${entry.category}` : entry.title;
  usePageMeta(seoTitle, metaDescription(entry.purpose), { keywords: [entry.title, entry.category, ...entry.topics] });
  const related = ARCH_ENTRIES.filter((e) => e.category === entry.category && e.srNo !== entry.srNo);
  useJsonLd('arch-page', {
    '@context': 'https://schema.org', '@type': 'WebPage', name: entry.title, description: entry.purpose,
    url: `https://vetra.oxo1.com${entry.path}`, isPartOf: { '@type': 'WebSite', name: 'Vetra', url: 'https://vetra.oxo1.com' },
  });

  const faqs = [
    { q: `What does the ${entry.title} page cover?`, a: entry.purpose },
    { q: `Who is ${entry.title} for?`, a: `It is written for ${listText(copy.audience.map((a) => a.toLowerCase()))}. ${copy.intro}` },
    { q: 'What topics are included?', a: `This page covers ${listText(entry.topics.map((t) => t.toLowerCase()))}, as set out in its purpose.` },
    { q: 'How does it work?', a: copy.howItWorks.map(([t, d]) => `${t}: ${d}`).join(' ') },
    { q: 'Where should I go next?', a: `Use “${copy.next.label}” below, or contact our team at contact@vetra.oxo1.com and we will point you to the right place.` },
  ];

  const crumbs = entry.path.startsWith('/about/')
    ? [{ label: 'About', to: '/about' }, { label: entry.title }]
    : entry.path === '/resources'
      ? [{ label: 'Resources' }]
      : [{ label: 'Site Directory', to: '/sitemap' }, { label: entry.category }, { label: entry.title }];

  return (
    <div className={`dx dx-${fam}`}>
      <PageHero
        crumbs={crumbs}
        eyebrow={<><FamilyIcon fam={fam} /> {entry.category} · No. {entry.srNo}</>}
        title={entry.title}
        subtitle={entry.purpose}
        aside={<HeroAside entry={entry} copy={copy} />}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink to={copy.next.to}>{copy.next.label} <ArrowRight className="h-4 w-4" /></ButtonLink>
          <ButtonLink to="/contact-us" variant="secondary">Ask our team</ButtonLink>
        </div>
      </PageHero>

      {/* What the page covers: one card per topic named in the Purpose. */}
      <section id="covers" className="container-x mt-10">
        <SectionHeading eyebrow="Purpose" title="What this page covers" subtitle={`Everything ${entry.title} is responsible for, taken from its purpose in the Vetra site architecture.`} />
        <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {entry.topics.map((t, i) => (
            <StaggerItem key={t} className={cn('dx-card group relative h-full rounded-2xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-brand/40', fam === 'trust' && 'border-2 border-fg/15 dark:border-white/20')}>
              <span className="font-mono text-xs font-semibold text-brand dark:text-indigo-300">{String(i + 1).padStart(2, '0')}</span>
              <p className="mt-3 text-base font-semibold text-fg">{t}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {fam === 'product' && <ProductTabs entry={entry} copy={copy} />}
      {fam === 'editorial' && <EditorialBody entry={entry} copy={copy} />}
      {fam === 'trust' && <TrustBlocks entry={entry} copy={copy} />}
      {fam === 'promo' && <PromoSteps entry={entry} copy={copy} />}

      <section id="faq" className="container-x mt-24 max-w-4xl">
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" subtitle={`Quick answers about ${entry.title}. Can’t find yours? Our team is one message away.`} />
        <FaqList className="mt-10" items={faqs} />
      </section>

      {related.length > 0 && (
        <section id="related" className="container-x mt-24">
          <SectionHeading eyebrow={entry.category} title="Related pages" subtitle={`Other pages in ${entry.category}.`} />
          <Stagger className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <StaggerItem key={r.srNo}>
                <Link to={r.path} className="focus-ring group flex h-full items-start justify-between gap-3 rounded-2xl border border-line bg-card p-4 transition hover:border-brand/40">
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-fg">{r.title}</span>
                    <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-muted">{r.purpose}</span>
                  </span>
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-brand" />
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <CTASection title={ctaTitle(entry, fam)} subtitle={`Start with a ${TRIAL_LABEL}, or talk to our team about your plans.`} />
    </div>
  );
}

const listText = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function ctaTitle(e: ArchEntry, fam: string) {
  if (fam === 'promo') return `Claim the ${e.title.replace(/ Deals?$/, '')} offer`;
  if (fam === 'trust') return 'Questions about trust? Ask us directly.';
  if (fam === 'product') return `Put ${e.title} to work`;
  return 'See your users clearly. Act instantly.';
}

function FamilyIcon({ fam }: { fam: string }) {
  const Icon = fam === 'trust' ? ShieldCheck : fam === 'promo' ? Gift : fam === 'product' ? Layers : Sparkles;
  return <Icon className="h-3.5 w-3.5 text-brand dark:text-indigo-300" />;
}

/* ------------------------------------------------------------------ hero asides */

function HeroAside({ entry, copy }: { entry: ArchEntry; copy: CategoryCopy }) {
  if (copy.family === 'promo') return <OfferCard entry={entry} />;
  if (copy.family === 'trust') {
    return (
      <div className="dx-pop rounded-3xl border-2 border-fg/15 bg-card p-6 shadow-xl shadow-slate-900/10 dark:border-white/20">
        <p className="flex items-center gap-2 text-sm font-bold text-fg"><ShieldCheck className="h-5 w-5 text-brand dark:text-indigo-300" /> How we handle this</p>
        <ul className="mt-5 space-y-4">
          {copy.howItWorks.map(([t, d], i) => (
            <li key={t} className="dx-check flex gap-3" style={{ '--i': i } as CSSProperties}>
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span><b className="block text-sm text-fg">{t}</b><span className="text-sm leading-relaxed text-muted">{d}</span></span>
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-center gap-2 rounded-xl bg-fg/[0.04] px-3 py-2 text-xs font-medium text-fg dark:bg-white/[0.06]"><Lock className="h-3.5 w-3.5" /> Confidential and handled by the responsible team</p>
      </div>
    );
  }
  if (copy.family === 'product') {
    return (
      <div className="dx-pop rounded-3xl border border-line bg-card p-6 shadow-xl shadow-slate-900/10">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-subtle">Route map</p>
        <div className="mt-5 grid gap-3">
          <Node label="Address" value={entry.urlFormat.replace('domain.com', 'vetra.oxo1.com')} />
          <span className="dx-flow mx-auto h-6 w-px" aria-hidden="true" />
          <Node label="Served at" value={`vetra.oxo1.com${entry.path}`} accent />
          <span className="dx-flow mx-auto h-6 w-px" aria-hidden="true" />
          <div className="flex flex-wrap justify-center gap-2">
            {entry.topics.map((t, i) => <span key={t} className="dx-badge rounded-full border border-line bg-card-2 px-3 py-1 text-xs font-medium text-fg" style={{ '--i': i } as CSSProperties}>{t}</span>)}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="dx-pop rounded-3xl border border-line bg-card p-6 shadow-xl shadow-slate-900/10">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-subtle">On this page</p>
      <ol className="mt-4 space-y-2.5">
        {[['#covers', 'What this page covers'], ['#details', 'Why it matters'], ['#faq', 'Common questions'], ['#related', 'Related pages']].map(([h, l], i) => (
          <li key={h}><a href={h} className="focus-ring group flex items-center gap-3 rounded-lg text-sm font-medium text-fg transition hover:text-brand"><span className="font-mono text-xs text-subtle">0{i + 1}</span>{l}<ArrowRight className="ml-auto h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" /></a></li>
        ))}
      </ol>
      <p className="mt-5 flex items-center gap-2 rounded-xl bg-fg/[0.04] px-3 py-2 font-mono text-xs text-muted dark:bg-white/[0.06]"><Globe2 className="h-3.5 w-3.5 shrink-0" /><span className="truncate">vetra.oxo1.com{entry.path}</span></p>
    </div>
  );
}

function Node({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={cn('rounded-2xl border px-4 py-3 text-center', accent ? 'border-brand/40 bg-brand/[0.06]' : 'border-line bg-card-2/60')}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle">{label}</p>
      <p className="mt-1 break-all font-mono text-sm font-semibold text-fg">{value}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ editorial */

/** Calm masked reveal (clip from the bottom up). First, prerendered page and reduced motion: shown as is. */
function MaskReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={isFirstPage() ? false : { clipPath: 'inset(0 0 100% 0)', opacity: 0.001, y: 10 }}
      whileInView={{ clipPath: 'inset(0 0 0% 0)', opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function EditorialBody({ entry, copy }: { entry: ArchEntry; copy: CategoryCopy }) {
  return (
    <section id="details" className="container-x mt-24 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <MaskReveal><p className="eyebrow">Why it matters</p></MaskReveal>
        <MaskReveal delay={0.05}><h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">About {entry.title}</h2></MaskReveal>
        <MaskReveal delay={0.1}><p className="mt-5 text-lg leading-relaxed text-muted">{entry.purpose}</p></MaskReveal>
        <MaskReveal delay={0.15}><p className="mt-4 leading-relaxed text-muted">{copy.intro}</p></MaskReveal>
        <div role="list" className="mt-8 space-y-5 border-l-2 border-brand/30 pl-6">
          {copy.howItWorks.map(([t, d], i) => (
            <MaskReveal key={t} delay={0.05 * i}>
              <div role="listitem" className="relative">
                <span className="absolute -left-[33px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[9px] font-bold text-white">{i + 1}</span>
                <h3 className="text-base font-semibold text-fg">{t}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
              </div>
            </MaskReveal>
          ))}
        </div>
      </div>
      <Reveal className="h-fit rounded-3xl border border-line bg-card p-6">
        <p className="flex items-center gap-2 text-sm font-bold text-fg"><Users className="h-4 w-4 text-brand dark:text-indigo-300" /> Who it is for</p>
        <ul className="mt-4 space-y-3">
          {copy.audience.map((a) => <li key={a} className="flex items-start gap-2.5 text-sm text-muted"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand dark:text-indigo-300" />{a}</li>)}
        </ul>
        <ButtonLink to={copy.next.to} variant="secondary" className="mt-6">{copy.next.label} <ArrowRight className="h-4 w-4" /></ButtonLink>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ product */

function ProductTabs({ entry, copy }: { entry: ArchEntry; copy: CategoryCopy }) {
  const tabs = ['Overview', 'Who it is for', 'How it works'] as const;
  const [tab, setTab] = useState<(typeof tabs)[number]>('Overview');
  const uid = useId();
  return (
    <section id="details" className="container-x mt-24 max-w-5xl">
      <SectionHeading eyebrow="Details" title={`Inside ${entry.title}`} />
      <div role="tablist" aria-label={`${entry.title} details`} className="mx-auto mt-8 flex w-fit flex-wrap justify-center gap-1 rounded-full border border-line bg-card p-1">
        {tabs.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} aria-controls={`${uid}-panel`} onClick={() => setTab(t)}
            className={cn('focus-ring relative rounded-full px-4 py-2 text-sm font-semibold transition-colors', tab === t ? 'text-white' : 'text-muted hover:text-fg')}>
            {tab === t && <motion.span layoutId={`${uid}-pill`} className="absolute inset-0 rounded-full bg-brand" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="relative">{t}</span>
          </button>
        ))}
      </div>
      <div id={`${uid}-panel`} role="tabpanel" className="relative mt-8 min-h-[150px] rounded-3xl border border-line bg-card p-6 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            {tab === 'Overview' && (
              <div className="grid gap-6 md:grid-cols-2">
                <p className="text-lg leading-relaxed text-fg">{entry.purpose}</p>
                <p className="leading-relaxed text-muted">{copy.intro}</p>
              </div>
            )}
            {tab === 'Who it is for' && (
              <ul className="grid gap-3 sm:grid-cols-3">
                {copy.audience.map((a) => <li key={a} className="flex items-start gap-2.5 rounded-2xl bg-card-2/60 p-4 text-sm font-medium text-fg"><Users className="mt-0.5 h-4 w-4 shrink-0 text-brand dark:text-indigo-300" />{a}</li>)}
              </ul>
            )}
            {tab === 'How it works' && (
              <ol className="grid gap-4 sm:grid-cols-3">
                {copy.howItWorks.map(([t, d], i) => (
                  <li key={t} className="rounded-2xl bg-card-2/60 p-4">
                    <span className="font-mono text-xs font-semibold text-brand dark:text-indigo-300">Step {i + 1}</span>
                    <p className="mt-2 font-semibold text-fg">{t}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{d}</p>
                  </li>
                ))}
              </ol>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ trust */

function TrustBlocks({ entry, copy }: { entry: ArchEntry; copy: CategoryCopy }) {
  return (
    <section id="details" className="container-x mt-24">
      <SectionHeading eyebrow="Our commitments" title={`How ${entry.title} works`} subtitle={copy.intro} />
      <Stagger className="mt-10 grid gap-4 md:grid-cols-3">
        {copy.howItWorks.map(([t, d], i) => (
          <StaggerItem key={t} className="h-full rounded-2xl border-2 border-fg/15 bg-card p-6 dark:border-white/20">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white dark:bg-white dark:text-slate-900">{i + 1}</span>
            <h3 className="mt-4 text-lg font-semibold text-fg">{t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
          </StaggerItem>
        ))}
      </Stagger>
      <Reveal className="mt-6 grid gap-4 rounded-2xl border-2 border-emerald-600/30 bg-emerald-50 p-6 text-emerald-950 md:grid-cols-[auto_1fr] md:items-center dark:border-emerald-400/30 dark:bg-emerald-950/40 dark:text-emerald-50">
        <ShieldCheck className="h-8 w-8 text-emerald-700 dark:text-emerald-300" />
        <div>
          <p className="font-semibold">Who can use this</p>
          <p className="mt-1 text-sm leading-relaxed">{listText(copy.audience)}. Questions go to contact@vetra.oxo1.com and are routed to the responsible team.</p>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ promo */

function PromoSteps({ entry, copy }: { entry: ArchEntry; copy: CategoryCopy }) {
  return (
    <section id="details" className="container-x mt-24">
      <SectionHeading eyebrow="How it works" title={`Using the ${entry.title.replace(/ Deals?$/, '')} offer`} subtitle={copy.intro} />
      <Stagger className="mt-10 grid gap-4 md:grid-cols-3">
        {copy.howItWorks.map(([t, d], i) => (
          <StaggerItem key={t} className="dx-offer h-full rounded-2xl border border-line bg-card p-6">
            <span className="font-mono text-xs font-semibold text-brand dark:text-indigo-300">Step {i + 1}</span>
            <h3 className="mt-2 text-lg font-semibold text-fg">{t}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
          </StaggerItem>
        ))}
      </Stagger>
      <Reveal className="mt-6 rounded-2xl border border-line bg-card-2/50 p-6">
        <p className="font-semibold text-fg">Who it is for</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">{listText(copy.audience)}. Offers cannot be combined unless our team confirms it in writing.</p>
      </Reveal>
    </section>
  );
}

/** Next start date for campaigns tied to a calendar day; null for always-on or invitation-only campaigns. */
function campaignDate(slug: string, now: Date): Date | null {
  const y = now.getFullYear();
  const fixed: Record<string, [number, number]> = {
    christmas: [11, 25], 'new-year': [0, 1], 'boxing-day': [11, 26], 'valentines-day': [1, 14], halloween: [9, 31],
    '11-11-singles-day': [10, 11], 'year-end-clearance': [11, 20], 'spring-sale': [2, 20], 'summer-sale': [5, 21], 'world-productivity-day': [5, 20],
  };
  const build = (year: number): Date | null => {
    if (fixed[slug]) return new Date(year, fixed[slug][0], fixed[slug][1]);
    if (slug === 'black-friday' || slug === 'cyber-monday') {
      const nov1 = new Date(year, 10, 1);
      const thanksgiving = 1 + ((4 - nov1.getDay() + 7) % 7) + 21;
      return new Date(year, 10, thanksgiving + (slug === 'black-friday' ? 1 : 4));
    }
    if (slug === 'easter') { // anonymous Gregorian algorithm
      const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
      const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, mm = Math.floor((a + 11 * h + 22 * l) / 451);
      return new Date(year, Math.floor((h + l - 7 * mm + 114) / 31) - 1, ((h + l - 7 * mm + 114) % 31) + 1);
    }
    return null;
  };
  const d = build(y);
  if (!d) return null;
  const endOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return now < endOfDay ? d : build(y + 1);
}

function OfferCard({ entry }: { entry: ArchEntry }) {
  // The countdown only renders after mount, so the prerendered HTML and hydration always match (fixed-width cells: no layout shift).
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const start = now ? campaignDate(entry.slug, now) : null;
  const live = Boolean(now && start && now >= start);
  const ms = now && start ? Math.max(0, start.getTime() - now.getTime()) : 0;
  const parts = [['Days', Math.floor(ms / 86400000)], ['Hours', Math.floor(ms / 3600000) % 24], ['Min', Math.floor(ms / 60000) % 60], ['Sec', Math.floor(ms / 1000) % 60]] as const;
  const timed = entry.slug !== 'secret-deal' && entry.slug !== 'lifetime-deal' && entry.slug !== 'flash-sale' && entry.slug !== 'anniversary' && entry.slug !== 'founders-day' && entry.slug !== 'back-to-business' && entry.slug !== 'startup-small-business';
  return (
    <div className="dx-offer-card relative overflow-hidden rounded-3xl border border-line bg-card p-6 shadow-xl shadow-indigo-900/10">
      <span className="dx-shimmer inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white"><Sparkles className="h-3.5 w-3.5" /> {live ? 'Live now' : timed ? 'Coming up' : entry.slug === 'secret-deal' ? 'Invitation only' : 'Limited campaign'}</span>
      <p className="mt-4 text-2xl font-bold tracking-tight text-fg">{entry.title}</p>
      <p className="mt-1 text-sm text-muted">{entry.topics.join(' · ')}</p>
      {timed ? (
        <div className="mt-6" aria-live="off">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-subtle"><Clock className="h-3.5 w-3.5" /> {live ? 'Running today' : `Starts ${start ? start.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : 'soon'}`}</p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {parts.map(([l, v]) => (
              <div key={l} className="rounded-xl border border-line bg-card-2/60 px-2 py-3 text-center">
                <p className="font-mono text-2xl font-bold tabular-nums text-fg">{now ? String(v).padStart(2, '0') : '--'}</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-subtle">{l}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-6 rounded-xl border border-line bg-card-2/60 p-4 text-sm leading-relaxed text-muted">{entry.slug === 'secret-deal' ? 'Available by invitation or referral. Ask our team whether you qualify.' : 'Runs for a limited window. Ask our team for the current dates and terms.'}</p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink to="/deals">See all deals <ArrowRight className="h-4 w-4" /></ButtonLink>
        <ButtonLink to="/contact-us" variant="secondary">Ask about this offer</ButtonLink>
      </div>
    </div>
  );
}
