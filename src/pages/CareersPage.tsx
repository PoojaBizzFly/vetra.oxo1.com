import { useMemo, useState } from 'react';
import { AnimatePresence, m as motion } from 'framer-motion';
import { Briefcase, Clock, Coffee, Globe2, GraduationCap, HeartPulse, MapPin, Plane, Search } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { SectionHeading } from '../components/ui/SectionHeading';
import { Stagger, StaggerItem } from '../components/ui/Reveal';
import { SmartImage } from '../components/ui/Media';
import { Button } from '../components/ui/Button';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { IMAGES } from '../data/media';
import { cn } from '../lib/utils';
import { PageContent } from '../components/sections/PageContent';
import { PAGE_COPY } from '../data/pageContent';

const JOBS = [
  ['Senior Frontend Engineer, Dashboards', 'Engineering', 'Remote · EU'], ['Staff Backend Engineer, Ingestion (Rust)', 'Engineering', 'Bengaluru'],
  ['Machine Learning Engineer, Anomaly Detection', 'Data Science', 'Remote · Global'], ['SDK Engineer, Mobile', 'Engineering', 'Berlin'],
  ['Site Reliability Engineer', 'Engineering', 'Remote · US'], ['Product Designer, Analytics', 'Design', 'London'],
  ['Product Manager, Automation', 'Product', 'New York'], ['Security Engineer, AppSec', 'Security', 'Remote · EU'],
  ['Solutions Engineer', 'Sales', 'Singapore'], ['Enterprise Account Executive', 'Sales', 'New York'],
  ['Developer Advocate', 'Marketing', 'Remote · Global'], ['Customer Success Manager', 'Customer Success', 'Mumbai'],
] as const;

const PERKS = [
  { icon: Globe2, title: 'Remote-first', text: 'Work from anywhere with hubs in 6 cities.' },
  { icon: HeartPulse, title: 'Health covered', text: 'Premium medical, dental and mental health.' },
  { icon: GraduationCap, title: '$2,500 learning budget', text: 'Courses, books and conferences.' },
  { icon: Plane, title: '30 days off', text: 'Plus your birthday and a winter shutdown.' },
  { icon: Coffee, title: 'Home office setup', text: '$1,500 to build your ideal workspace.' },
  { icon: Briefcase, title: 'Meaningful equity', text: 'Everyone is an owner.' },
];

export default function CareersPage() {
  usePageMeta('Careers at Vetra', 'Join Vetra and build the behavioural intelligence layer for modern software. Remote-friendly engineering, product, design and go-to-market roles worldwide.', { keywords: ['vetra careers', 'analytics jobs', 'remote engineering jobs'] });
  const { openLead } = useModals();
  const [dept, setDept] = useState('All');
  const [q, setQ] = useState('');
  const depts = ['All', ...Array.from(new Set(JOBS.map((j) => j[1])))];
  const list = useMemo(() => JOBS.filter((j) => (dept === 'All' || j[1] === dept) && j[0].toLowerCase().includes(q.toLowerCase())), [dept, q]);

  return (
    <>
      <PageHero crumbs={[{ label: 'Careers' }]} eyebrow={`${JOBS.length} open roles`} title={<>Build the future of <span className="text-gradient">behavioural intelligence</span></>}
        subtitle="Join a remote-first team of engineers, scientists and designers solving hard problems at billions-of-events scale."
        aside={<SmartImage priority src={IMAGES.startupOffice} alt="Engineers working in a bright open-plan office" className="h-64 sm:h-80 max-h-[340px] w-full rounded-2xl border border-line" />}>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" onClick={() => openLead('career')}>Apply now</Button>
          <Button size="lg" variant="secondary" onClick={() => document.getElementById('open-roles')?.scrollIntoView({ behavior: 'smooth' })}>See open roles</Button>
        </div>
      </PageHero>

      <section className="container-x">
        <SectionHeading eyebrow="Benefits" title="Perks that matter" />
        <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PERKS.map((p) => (
            <StaggerItem key={p.title} className="flat flex gap-4">
              <p.icon className="h-6 w-6 shrink-0 text-pulse" />
              <div><p className="font-semibold text-fg">{p.title}</p><p className="text-sm text-muted">{p.text}</p></div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section className="container-x mt-24" id="open-roles">
        <SectionHeading eyebrow="Open positions" title="Find your role" />
        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search roles…" aria-label="Search roles"
              className="h-11 w-full rounded-xl border border-line bg-card pl-9 pr-3 text-sm text-fg focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
          </div>
          <div className="scrollbar-thin flex gap-2 overflow-x-auto">
            {depts.map((d) => (
              <button key={d} onClick={() => setDept(d)} className={cn('shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition', dept === d ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>{d}</button>
            ))}
          </div>
        </div>
        <ul className="mt-6 space-y-3">
          <AnimatePresence initial={false}>
            {list.map(([title, d, loc]) => (
              <motion.li key={title} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flat flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-fg">{title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted">
                    <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{d}</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{loc}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Full-time</span>
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => openLead('career', title)} aria-label={`Apply for ${title}`}>Apply</Button>
              </motion.li>
            ))}
          </AnimatePresence>
          {list.length === 0 && <li className="py-10 text-center text-sm text-muted">No roles match your filters.</li>}
        </ul>
      </section>
      <PageContent copy={PAGE_COPY.careers} />
    </>
  );
}
