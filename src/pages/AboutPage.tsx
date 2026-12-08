import { Compass, Eye, HeartHandshake, Rocket } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CTASection } from '../components/sections/CTASection';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Reveal, Stagger, StaggerItem } from '../components/ui/Reveal';
import { SmartImage } from '../components/ui/Media';
import { Counter } from '../components/ui/Counter';
import { ButtonLink } from '../components/ui/Button';
import { usePageMeta } from '../hooks/usePageMeta';
import { IMAGES } from '../data/media';
import { DeepDive } from '../components/sections/DeepDive';

const VALUES = [
  { icon: Eye, title: 'Clarity over noise', text: 'We turn overwhelming data into answers people can act on. Every dashboard, alert and AI summary we ship has to answer one question: what should someone do next? If a chart does not help a product manager, an engineer or an operations lead make a better decision, it does not belong in the product.' },
  { icon: HeartHandshake, title: 'Privacy is a feature', text: 'We protect end users as seriously as we serve customers. Sensitive fields are masked at the source, data stays in the region you choose (including India), and every access is logged. Compliance with SOC 2, ISO 27001, GDPR and the DPDP Act is built into the platform, not bolted on afterwards.' },
  { icon: Rocket, title: 'Ship, learn, repeat', text: 'Small teams, fast feedback, measurable outcomes. We release improvements every week, talk to customers every day and measure each change against the result it was meant to deliver. What works stays, what does not is removed, and the reasoning is written down so everyone learns from it.' },
  { icon: Compass, title: 'Own the outcome', text: 'We measure success by customer results, not activity. A launch is only finished when a customer has faster onboarding, higher conversion or fewer support tickets to show for it. Our success and support teams in India and abroad stay with each account until those results are visible.' },
];

const TIMELINE = [
  ['2021', 'Founded to fix analytics for internal enterprise tools.'],
  ['2022', 'Launched auto-event tracking and active vs. idle time.'],
  ['2023', 'Series A · first 500 customers · SOC 2 Type I.'],
  ['2024', 'AI anomaly detection and the workflow builder ship.'],
  ['2025', 'Series B · EU & India regions · ISO 27001.'],
  ['2026', 'Natural-language analytics GA · 2,400+ customers.'],
];

const TEAM = [
  ['Aarav Shah', 'Co-founder & CEO'], ['Lena Fischer', 'Co-founder & CTO'], ['Marcus Hale', 'VP Engineering'], ['Priya Raman', 'Head of Data Science'],
  ['Diego Alvarez', 'VP Sales'], ['Yuki Tanaka', 'Head of Design'], ['Grace Okoye', 'CISO'], ['Noah Bennett', 'VP Customer Success'],
];

export default function AboutPage() {
  usePageMeta('About Vetra', 'Meet the team behind Vetra Activity Analytics: our mission to make behavioural intelligence accessible, our values, leadership, investors and company story.', { keywords: ['about vetra', 'analytics company', 'behavioural intelligence'] });
  return (
    <>
      <PageHero crumbs={[{ label: 'About' }]} eyebrow="Our mission" title={<>Making every user action <span className="text-gradient">understood</span></>}
        subtitle="We believe software should adapt to the people who use it. Vetra gives teams the behavioural intelligence to make that happen — responsibly."
        aside={<SmartImage priority src={IMAGES.teamWorking} alt="The Vetra team collaborating around a table" className="h-64 sm:h-80 max-h-[340px] w-full rounded-2xl border border-line" />} />

      <section className="container-x grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[[2400, '+', 'Customers'], [180, '', 'Team members'], [27, '', 'Countries'], [4, 'B+', 'Events / day']].map(([v, s, l]) => (
          <div key={l as string} className="flat text-center">
            <Counter value={v as number} suffix={s as string} className="text-gradient font-mono text-3xl font-bold" />
            <p className="mt-1 text-sm text-muted">{l as string}</p>
          </div>
        ))}
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Values" title="What we believe" />
        <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <StaggerItem key={v.title} className="flat">
              <v.icon className="h-6 w-6 text-pulse" />
              <h3 className="mt-4 text-lg font-semibold text-fg">{v.title}</h3>
              <p className="mt-2 text-sm text-muted">{v.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24 max-w-3xl">
        <SectionHeading eyebrow="Our story" title="From one pain point to a platform" />
        <ol className="relative mt-12 space-y-8 border-l border-line pl-8">
          {TIMELINE.map(([y, t], i) => (
            <Reveal key={y} delay={i * 0.05}>
              <li className="relative">
                <span className="absolute -left-[41px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-brand bg-bg"><span className="h-2 w-2 rounded-full bg-pulse" /></span>
                <p className="font-mono text-sm font-semibold text-brand dark:text-blue-300">{y}</p>
                <p className="mt-1 text-fg">{t}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="container-x mt-24">
        <SectionHeading eyebrow="Leadership" title="The people behind Vetra" />
        <Stagger className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {TEAM.map(([n, r], i) => (
            <StaggerItem key={n} className="flat text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: `linear-gradient(135deg, hsl(${230 + i * 18} 80% 60%), hsl(${190 + i * 12} 80% 50%))` }}>
                {n.split(' ').map((x) => x[0]).join('')}
              </div>
              <p className="mt-3 font-semibold text-fg">{n}</p>
              <p className="text-xs text-muted">{r}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <div className="mt-10 text-center"><ButtonLink to="/careers">We’re hiring — see open roles</ButtonLink></div>
      </section>
      <DeepDive kind="platform" name="behaviour intelligence" topic="saas" slug="about" image={IMAGES.indianTeamMeeting} sections={['overview', 'guide', 'how', 'architecture', 'benchmarks', 'faq', 'next']} />
      <CTASection />
    </>
  );
}
