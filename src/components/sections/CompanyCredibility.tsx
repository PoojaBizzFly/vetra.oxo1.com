import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Award, BadgeCheck, Building2, Code2, Flag, Lock, ShieldCheck, Users } from 'lucide-react';
import { SectionHeading } from '../ui/SectionHeading';
import { AwardBadge } from '../recognition/AwardBadge';
import { verifiedAwards } from '../../data/recognition';
import { caseStudiesData } from '../../data/caseStudiesData';
import { useT } from '../../i18n';
import { TC } from '../../lib/titleCase';
import { cn } from '../../lib/utils';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Subtle entrance for a block of cards. The prerendered HTML is fully visible (no JavaScript needed to
 * read it); after hydration, a block that is still below the fold hides and fades its cards up, one
 * after another, when it scrolls into view. Off with prefers-reduced-motion.
 */
function useEntrance<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<'static' | 'hidden' | 'shown'>('static');
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState('hidden');
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setState('shown'); io.disconnect(); }
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const item = (i: number): { className: string; style?: CSSProperties } => ({
    className: cn('transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
      state === 'hidden' ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'),
    style: state === 'shown' ? { transitionDelay: `${Math.min(i, 8) * 80}ms` } : undefined,
  });
  return { ref, item };
}

/* ── Company excellence ───────────────────────────────────────────────────── */

type Fact = [value: string, label: string];
const STUDIES = caseStudiesData.slice(0, 3).map((c) => [c.metrics[0].value, `${c.metrics[0].label} · ${c.company}`] as Fact);

/** Every figure below is already published elsewhere on the site (security, status, footer, case studies). */
const PILLARS: { icon: typeof Code2; title: string; intro: string; facts: Fact[]; link: { to: string; label: string } }[] = [
  {
    icon: Code2,
    title: 'Engineering standards',
    intro: 'Security and quality are designed in, reviewed in code and checked by independent auditors.',
    facts: [
      ['SOC 2 Type II', 'Independent CPA audit every year'],
      ['120+', 'Controls tested continuously'],
      ['TLS 1.3 · AES-256', 'Encryption in transit and at rest'],
      ['On-device', 'Sensitive fields masked before ingestion'],
    ],
    link: { to: '/about/security', label: 'Read the security overview' },
  },
  {
    icon: Activity,
    title: 'Reliability metrics',
    intro: 'A real-time platform has to stay fast and available, so we publish the numbers we run to.',
    facts: [
      ['99.99%', 'Uptime commitment in our SLA'],
      ['4.1ms', 'Event latency at the edge'],
      ['4B+', 'Events processed every day'],
      ['3', 'Data regions: India, EU and US'],
    ],
    link: { to: '/resources/status', label: 'View live system status' },
  },
  {
    icon: Users,
    title: 'Customer impact',
    intro: 'We count a release as done when customers can point to the result it delivered.',
    facts: [['2,400+', 'Customers in 27 countries'], ...STUDIES],
    link: { to: '/case-studies', label: 'Read the case studies' },
  },
];

export function CompanyExcellence({ className }: { className?: string }) {
  const t = useT();
  const { ref, item } = useEntrance<HTMLDivElement>();
  return (
    <section className={cn('container-x mt-24', className)} aria-labelledby="about-excellence-title">
      <SectionHeading
        eyebrow="Company Excellence"
        title={<span id="about-excellence-title">Built to a higher standard</span>}
        subtitle="How we engineer, run and measure the platform that 2,400+ teams rely on every day."
      />
      <div ref={ref} className="mt-12 grid gap-5 lg:grid-cols-3">
        {PILLARS.map((p, i) => {
          const a = item(i);
          return (
            <article key={p.title} className={cn('glass group relative flex flex-col overflow-hidden p-6 sm:p-7', a.className)} style={a.style}>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] opacity-60 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-pulse text-white shadow-lg shadow-brand/25">
                <p.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-xl font-bold text-fg"><TC>{p.title}</TC></h3>
              <p className="mt-2 text-sm leading-6 text-muted">{p.intro}</p>
              <dl className="mt-5 grid flex-1 grid-cols-2 gap-3">
                {p.facts.map(([value, label]) => (
                  <div key={label} className="rounded-xl border border-line bg-card/70 p-3">
                    <dt className="sr-only">{label}</dt>
                    <dd>
                      <span className={cn('block font-bold tabular-nums text-fg', value.length > 10 ? 'text-base' : 'text-xl')} dir="ltr">{value}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-muted">{label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <Link to={p.link.to} className="focus-ring group/l mt-5 inline-flex items-center gap-1.5 self-start rounded text-sm font-semibold text-brand hover:underline dark:text-indigo-300">
                {t(p.link.label)} <ArrowRight className="h-4 w-4 transition-transform group-hover/l:translate-x-0.5" aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ── Awards & recognition ─────────────────────────────────────────────────── */

/** Same certifications and wording as /security. */
const CERTIFICATIONS: { name: string; status: 'Audited' | 'Certified' | 'Compliant' | 'By agreement'; detail: string }[] = [
  { name: 'SOC 2 Type II', status: 'Audited', detail: 'Annual independent audit of security, availability and confidentiality' },
  { name: 'ISO 27001', status: 'Certified', detail: 'Information security management system in every region' },
  { name: 'GDPR', status: 'Compliant', detail: 'DPA, standard contractual clauses and EU data residency' },
  { name: 'DPDP Act (India)', status: 'Compliant', detail: 'In-country processing in the Mumbai region' },
  { name: 'CCPA / CPRA', status: 'Compliant', detail: 'Consumer rights requests and opt-outs automated' },
  { name: 'HIPAA', status: 'By agreement', detail: 'Business associate agreement by custom agreement' },
];

export interface Milestone { year: string; phase: string; text: string }

function GroupTitle({ icon: Icon, children }: { icon: typeof Award; children: string }) {
  return (
    <h3 className="flex items-center gap-2.5 text-lg font-bold text-fg">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand dark:text-indigo-300"><Icon className="h-4 w-4" aria-hidden="true" /></span>
      <TC>{children}</TC>
    </h3>
  );
}

/**
 * Industry awards, certifications and milestones. Awards come only from data/recognition.ts, which lists
 * an award once it is issued and verifiable; until then the awards slot says so instead of showing badges.
 */
export function AwardsRecognition({ milestones, className }: { milestones: readonly Milestone[]; className?: string }) {
  const t = useT();
  const awards = useEntrance<HTMLDivElement>();
  const certs = useEntrance<HTMLUListElement>();
  const steps = useEntrance<HTMLOListElement>();
  return (
    <section className={cn('container-x mt-24', className)} aria-labelledby="about-awards-title">
      <SectionHeading
        eyebrow="Awards & Recognition"
        title={<span id="about-awards-title">Credentials you can verify</span>}
        subtitle="Independent certifications, awards and the milestones behind them. We list an award only once it has been issued and can be checked with the issuer."
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        {/* Industry awards */}
        <div>
          <GroupTitle icon={Award}>Industry awards</GroupTitle>
          <div ref={awards.ref} className="mt-4">
            {verifiedAwards.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {verifiedAwards.map((a, i) => {
                  const it = awards.item(i);
                  return <div key={a.id} className={it.className} style={it.style}><AwardBadge item={a} /></div>;
                })}
              </div>
            ) : (
              <Wrap {...awards.item(0)}>
                <div className="glass relative h-full overflow-hidden p-6">
                  <div className="pointer-events-none absolute -end-10 -top-10 h-36 w-36 rounded-full bg-amber-400/15 blur-2xl" aria-hidden="true" />
                  <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 shadow-lg shadow-amber-500/25">
                    <Award className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h4 className="relative mt-4 font-semibold text-fg"><TC>Awards are published only once verified</TC></h4>
                  <p className="relative mt-2 text-sm leading-6 text-muted">{t('We do not display badges we have not earned. When an industry programme or review platform recognises Vozango, it appears here with a link to the issuer.')}</p>
                  <Link to="/about/recognition" className="focus-ring relative mt-4 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand hover:underline dark:text-indigo-300">
                    {t('See recognition programmes')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </Wrap>
            )}
          </div>
        </div>

        {/* Certifications */}
        <div>
          <GroupTitle icon={ShieldCheck}>Certifications</GroupTitle>
          <ul ref={certs.ref} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {CERTIFICATIONS.map((c, i) => {
              const it = certs.item(i);
              const Icon = c.status === 'By agreement' ? Lock : c.status === 'Compliant' ? BadgeCheck : ShieldCheck;
              return (
                <li key={c.name} className={cn('glass flex flex-col p-5 hover:border-growth/40', it.className)} style={it.style}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-growth/15 text-growth"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                    <span className="rounded-full border border-growth/30 bg-growth/10 px-2.5 py-0.5 text-[11px] font-bold text-growth">{t(c.status)}</span>
                  </div>
                  <h4 className="mt-3 font-semibold text-fg" dir="ltr">{c.name}</h4>
                  <p className="mt-1 text-sm leading-6 text-muted">{c.detail}</p>
                </li>
              );
            })}
          </ul>
          <Link to="/about/security" className="focus-ring mt-4 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-brand hover:underline dark:text-indigo-300">
            {t('View certificate details')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Milestones */}
      <div className="mt-12">
        <GroupTitle icon={Flag}>Milestones</GroupTitle>
        <div className="relative mt-6">
        <div className="pointer-events-none absolute inset-x-6 top-[22px] hidden h-px bg-gradient-to-r from-brand/10 via-brand/50 to-brand/10 xl:block" aria-hidden="true" />
        <ol ref={steps.ref} className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {milestones.map((m, i) => {
            const it = steps.item(i);
            const last = i === milestones.length - 1;
            return (
              <li key={m.year} className={cn('relative', it.className)} style={it.style}>
                <span className={cn('relative z-10 flex h-11 w-11 items-center justify-center rounded-full border text-xs font-bold',
                  last ? 'border-transparent bg-gradient-to-br from-brand to-pulse text-white shadow-lg shadow-brand/30' : 'border-line bg-card text-fg')}>
                  {last ? <Building2 className="h-4 w-4" aria-hidden="true" /> : m.year.slice(2)}
                </span>
                <div className="glass mt-3 p-4">
                  <p className="font-mono text-xs font-bold text-brand dark:text-indigo-300">{m.year}</p>
                  <h4 className="mt-1 font-semibold text-fg"><TC>{m.phase}</TC></h4>
                  <p className="mt-1 text-sm leading-6 text-muted">{m.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
        </div>
      </div>
    </section>
  );
}

function Wrap({ className, style, children }: { className: string; style?: CSSProperties; children: ReactNode }) {
  return <div className={className} style={style}>{children}</div>;
}
