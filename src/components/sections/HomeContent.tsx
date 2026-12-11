import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, BarChart3, Check, Code2, Cog, Crown, Headphones, Lock, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { TC } from '../../lib/titleCase';
import { useScrollProgress } from '../../lib/motion';

/* Text-rich home page sections. Each one is self-contained so the home page can interleave them with its visuals. */

const PROBLEMS = [
  {
    badge: '~4 ms edge',
    title: 'Data that arrives too late',
    problem: 'Most analytics stacks batch events overnight. By the time a broken checkout or a failing onboarding step shows up in a report, thousands of users have already been affected and the revenue is gone.',
    answer: 'Activity Analytics checks every event and adds context at the edge in about four milliseconds, so dashboards, alerts and AI anomaly detection work on data that is seconds old, not a day old.',
  },
  {
    badge: '100% auto-capture',
    title: 'Tracking that is always incomplete',
    problem: 'Hand-written tracking code covers only what someone remembered to tag. New screens ship without events, names drift between teams, and nobody trusts the numbers enough to make decisions.',
    answer: 'Zero-code auto-capture records every click, input, page view and API call from day one, while typed schemas in code keep your key business events consistent and reviewable.',
  },
  {
    badge: '< 1 min action',
    title: 'Insight that never becomes action',
    problem: 'Even when teams find a problem, acting on it means exporting CSVs, opening tickets and chasing people across tools. The insight is lost before anything changes.',
    answer: 'Alerts, playbooks, webhooks and reverse ETL push insight into Slack, Teams, your CRM and your support desk automatically, so the right person acts within minutes.',
  },
];

export function HomeProblems() {
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Why It Matters" title={<>The problems we <span className="text-gradient">solve every day</span></>}
        subtitle="Product, engineering and operations teams across India and around the world face the same three obstacles when they try to understand how people really use their software." />
      <Stagger className="mt-12 grid gap-6 lg:grid-cols-3">
        {PROBLEMS.map((p, i) => (
          <StaggerItem key={p.title} className="h-full">
            <div className="glass group relative flex h-full flex-col overflow-hidden p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-[0_22px_50px_-24px_rgba(79,70,229,0.38)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/45">
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.3] bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                aria-hidden="true"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-7 items-center rounded-full border border-brand/25 bg-brand/10 px-2.5 font-mono text-xs font-bold text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                  0{i + 1}
                </span>
                <span className="rounded-full border border-line bg-card-2/80 px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted">
                  {p.badge}
                </span>
              </div>

              <h3 className="mt-4 text-lg font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                <TC>{p.title}</TC>
              </h3>

              <div className="mt-4 flex flex-1 flex-col gap-2.5">
                <div className="rounded-xl border border-rose-500/15 bg-rose-500/[0.04] p-3.5 dark:border-rose-400/20 dark:bg-rose-500/[0.06]">
                  <span className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Legacy gap
                  </span>
                  <p className="text-sm leading-6 text-muted">{p.problem}</p>
                </div>

                <div className="flex justify-center py-0.5" aria-hidden="true">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-brand/25 bg-card text-brand transition-transform duration-300 group-hover:translate-y-0.5 group-hover:border-brand/50 motion-reduce:transition-none dark:border-indigo-400/30 dark:text-indigo-300">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="flex-1 rounded-xl border border-brand/20 bg-gradient-to-br from-brand/[0.06] to-growth/[0.04] p-3.5 transition-colors group-hover:border-brand/40 dark:border-indigo-400/25 dark:from-indigo-500/[0.12] dark:to-violet-500/[0.08] dark:group-hover:border-indigo-400/45">
                  <span className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand dark:text-indigo-300">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    With Activity Analytics
                  </span>
                  <p className="text-sm leading-6 text-fg/90">{p.answer}</p>
                </div>
              </div>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

const STEPS = [
  { title: 'Install one SDK', time: '10 minutes', text: 'Add a single package to your web, mobile or server application and paste your project key. Auto-capture starts immediately, sensitive fields are masked on the device, and events are batched and compressed so performance is unaffected.' },
  { title: 'Shape your tracking plan', time: 'Day 1–3', text: 'Register the five to ten events that matter most to your business as typed schemas in code. Connect identity after login and group users by account, so every chart can roll up from individual people to companies, teams and plans.' },
  { title: 'Build dashboards and alerts', time: 'Week 1', text: 'Create one dashboard per business outcome, such as activation, conversion or retention. Set alerts on the metrics that matter and route them to the channels your teams already use. AI anomaly detection watches everything else.' },
  { title: 'Automate and scale', time: 'Month 1', text: 'Turn the most common responses into playbooks: notify sales when a trial account activates, open a ticket when errors spike, or sync churn-risk scores to your CRM. Then roll out to more teams, products and regions.' },
];

export function HomeSteps() {
  const list = useRef<HTMLDivElement>(null);
  useScrollProgress(list);
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Getting Started" title={<>Install to impact in <span className="text-gradient">four steps</span></>}
        subtitle="A typical rollout takes two to four weeks. Each step delivers value on its own, so teams see results long before the full plan is in place." />
      <div ref={list}>
        {/* Scroll-scrubbed progress track: fills as the reader moves through the four steps. */}
        <div className="relative mt-12 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <span data-sp-line className="absolute inset-0 rounded-full bg-gradient-to-r from-brand via-cobalt to-pulse" />
        </div>
        <ol className="mt-8 grid gap-5 md:grid-cols-2">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.05}>
              <li
                data-sp-step
                className="glass group flex h-full gap-4 p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-brand/45 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/45 sm:gap-5 sm:p-6"
              >
                <span className="sp-node flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-cobalt font-mono text-sm font-bold text-white shadow-md shadow-brand/20 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
                  {i + 1}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                      <TC>{s.title}</TC>
                    </h3>
                    <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                      {s.time}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-muted">{s.text}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

const ROLES: { icon: LucideIcon; tag: string; role: string; text: string; outcomes: string[]; to: string }[] = [
  { icon: BarChart3, tag: 'Growth', role: 'Product & growth teams', to: '/solutions/product-led-growth', text: 'Understand which features drive activation and retention, find exactly where users drop off, and measure every release against a clear baseline.', outcomes: ['Activation and retention funnels', 'Feature adoption by cohort', 'Experiment readouts'] },
  { icon: Code2, tag: 'SDKs', role: 'Engineering teams', to: '/integrations', text: 'Ship typed SDKs instead of fragile tracking code, connect errors to real user impact, and keep schemas reviewable in pull requests.', outcomes: ['Typed SDKs for 70+ platforms', 'Error-to-churn correlation', 'Schema validation at the edge'] },
  { icon: Cog, tag: 'Ops', role: 'Operations teams', to: '/solutions/operational-dashboards', text: 'Watch live operational KPIs, detect bottlenecks in internal tools and processes, and automate the response before SLAs are breached.', outcomes: ['Live process dashboards', 'Active vs. idle time insight', 'Automated escalations'] },
  { icon: Headphones, tag: 'CX', role: 'Customer experience', to: '/solutions/call-center-performance', text: 'See the journey behind every ticket, replay sessions with sensitive fields masked, and reduce repeat questions with better self-service.', outcomes: ['Replay links in tickets', 'Friction and rage-click alerts', 'Self-service success rates'] },
  { icon: Lock, tag: 'Security', role: 'Security & compliance', to: '/security', text: 'Detect risky access patterns, keep tamper-proof audit trails, and prove compliance with DPDP, GDPR, SOC 2 and ISO 27001 requirements.', outcomes: ['Anomalous access alerts', 'Tamper-proof audit logs', 'Regional data residency'] },
  { icon: Crown, tag: 'Leadership', role: 'Leadership', to: '/case-studies', text: 'Get one trusted set of real-time KPIs with clear definitions, so every team works from the same numbers and decisions happen faster.', outcomes: ['North-star metric tracking', 'Cross-team scorecards', 'Weekly AI summaries'] },
];

export function HomeRoles() {
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Built For Every Team" title={<>One platform for <span className="text-gradient">six teams</span></>}
        subtitle="Activity Analytics replaces disconnected tools with a single, well-managed event stream that every team can use in its own way." />
      <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ROLES.map(({ icon: I, tag, role, text, outcomes, to }) => (
          <StaggerItem key={role} className="h-full">
            <Link
              to={to}
              className="glass focus-ring group relative flex h-full flex-col overflow-hidden p-6 transition-[transform,border-color,box-shadow,background-color] duration-300 hover:-translate-y-1.5 hover:border-brand/50 hover:shadow-[0_24px_52px_-24px_rgba(79,70,229,0.42)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/50 dark:hover:shadow-[0_24px_52px_-24px_rgba(99,102,241,0.35)]"
            >
              {/* Top gradient sweep bar */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.22] bg-gradient-to-r from-[#7c3aed] via-[#4f46e5] to-[#3b82f6] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none dark:from-[#a78bfa] dark:via-[#818cf8] dark:to-[#60a5fa]"
                aria-hidden="true"
              />
              {/* Soft corner glow on hover */}
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-brand/15 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none dark:bg-indigo-500/20"
                aria-hidden="true"
              />

              <div className="relative flex items-center justify-between gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand/20 bg-brand/10 text-brand transition-all duration-300 group-hover:scale-105 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#7c3aed] group-hover:to-[#4f46e5] group-hover:text-white group-hover:shadow-md motion-reduce:transition-none dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <I className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-line bg-card-2/80 px-2.5 py-0.5 text-[11px] font-semibold text-muted transition-colors group-hover:border-brand/30 group-hover:text-brand dark:group-hover:border-indigo-400/35 dark:group-hover:text-indigo-300">
                  {tag}
                </span>
              </div>

              <h3 className="relative mt-4 text-lg font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                <TC>{role}</TC>
              </h3>
              <p className="relative mt-2 text-sm leading-7 text-muted">{text}</p>

              <ul className="relative mt-4 space-y-1.5">
                {outcomes.map((o) => (
                  <li
                    key={o}
                    className="flex items-center gap-2 rounded-lg bg-card-2/70 px-2.5 py-1.5 text-sm text-fg/90 transition-colors group-hover:bg-brand/[0.06] dark:bg-card-2/50 dark:group-hover:bg-indigo-500/[0.1]"
                  >
                    <Check className="h-4 w-4 shrink-0 text-brand dark:text-indigo-300" aria-hidden="true" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>

              <span className="relative mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand dark:text-indigo-300">
                <span>Learn more</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transition-none" aria-hidden="true" />
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

const COMPARE = [
  ['Time to first insight', 'Minutes', 'Weeks of tagging', 'Days'],
  ['Event coverage', 'Automatic, 100%', 'Only what is tagged', 'Partial'],
  ['Data freshness', 'Seconds', 'Hours', 'Daily batches'],
  ['AI anomaly detection & root cause', 'Built in', 'Not available', 'Paid add-on'],
  ['Session replay with masking', 'Included', 'Separate tool', 'Separate tool'],
  ['Automated workflows & webhooks', 'Playbooks built in', 'Custom scripts', 'Limited'],
  ['India data residency', 'Yes, plus EU & US', 'Depends on vendor', 'Usually US only'],
  ['Pricing', 'Free trial, then monthly plans', 'Engineering time', 'Per-seat licences'],
];

export function HomeComparison() {
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Comparison" title={<>Why teams switch to <span className="text-gradient">Activity Analytics</span></>}
        subtitle="Compared with hand-built tracking and traditional analytics suites, teams get complete data faster, with privacy controls and automation included." />
      <Reveal className="glass mx-auto mt-12 max-w-6xl overflow-x-auto">
        <table className="w-full min-w-[680px] text-sm">
          <caption className="sr-only">Activity Analytics compared with manual tracking and legacy analytics</caption>
          <thead className="bg-card-2/90 text-left text-xs uppercase tracking-wider text-subtle">
            <tr>
              <th className="px-5 py-4 font-semibold">Capability</th>
              <th className="bg-brand/[0.06] px-5 py-4 font-semibold text-brand dark:bg-indigo-500/[0.12] dark:text-indigo-300">Activity Analytics</th>
              <th className="px-5 py-4 font-semibold">Manual tracking</th>
              <th className="px-5 py-4 font-semibold">Legacy analytics</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map(([c, a, m, l]) => (
              <tr key={c} className="border-t border-line transition-colors hover:bg-brand/[0.025] dark:hover:bg-indigo-500/[0.05]">
                <td className="px-5 py-3.5 font-medium text-fg">{c}</td>
                <td className="bg-brand/[0.04] px-5 py-3.5 font-semibold text-fg dark:bg-indigo-500/[0.08]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 shrink-0 text-brand dark:text-indigo-300" aria-hidden="true" />
                    {a}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-muted">{m}</td>
                <td className="px-5 py-3.5 text-muted">{l}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
    </section>
  );
}

const INDIA = [
  { title: 'Data stays in India', text: 'Choose our India region at signup and your events are stored and processed in India, with EU and US regions available for global teams.' },
  { title: 'DPDP Act ready', text: 'Consent enforcement, purpose limitation, data-principal rights and breach workflows aligned with the Digital Personal Data Protection Act, 2023.' },
  { title: 'Support in IST', text: 'An engineering-led support team in Pune answers calls and tickets during Indian business hours, with 24×7 cover for critical incidents.' },
  { title: 'INR billing with GST', text: 'Transparent rupee pricing, GST-compliant invoices and payment by UPI, net banking or card, with annual plans for enterprises.' },
];

export function HomeIndia() {
  return (
    <section className="container-x mt-28">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
        <Reveal>
          <span className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-pulse" />Made For Indian Businesses</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl"><TC>Enterprise analytics <span className="text-gradient">for India</span></TC></h2>
          <p className="mt-5 leading-8 text-muted">Indian SaaS companies, banks, insurers, hospitals, EdTech platforms and retailers use Activity Analytics to understand digital journeys across web and mobile apps. Data residency, compliance and support are designed around how Indian businesses operate, without compromising the scale global products need.</p>
          <p className="mt-4 leading-8 text-muted">Whether you serve users in Tier-1 cities on fast fibre or in smaller towns on patchy mobile networks, offline buffering and lightweight SDKs make sure every interaction is captured accurately.</p>
          <Link to="/contact-us" className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline dark:text-indigo-300">
            Talk to our India team <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2">
          {INDIA.map((x, idx) => (
            <StaggerItem key={x.title} className="h-full">
              <div className="glass group relative flex h-full flex-col overflow-hidden p-5 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-brand/45 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:hover:border-indigo-400/45">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-[0.25] bg-gradient-to-r from-[#7c3aed] to-[#4f46e5] transition-transform duration-500 group-hover:scale-x-100 motion-reduce:transition-none dark:from-[#a78bfa] dark:to-[#6366f1]"
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                    <TC>{x.title}</TC>
                  </h3>
                  <span className="font-mono text-[11px] text-subtle">0{idx + 1}</span>
                </div>
                <p className="mt-2 text-sm leading-7 text-muted">{x.text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

const TIMELINE = [
  { when: 'First day', what: 'Live events, auto-captured funnels and a first dashboard shared with your team.' },
  { when: 'First week', what: 'Typed tracking plan, identity linking and alerts routed to Slack or Teams.' },
  { when: 'First month', what: 'Automated playbooks, warehouse sync and measurable improvement on one key outcome.' },
  { when: 'First quarter', what: 'Company-wide adoption, AI-driven insights and a proven return on investment.' },
];

export function HomeTimeline() {
  const list = useRef<HTMLOListElement>(null);
  useScrollProgress(list);
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="What To Expect" title={<>Your first <span className="text-gradient">90 days</span></>}
        subtitle="Every customer gets guided onboarding. Here is what a typical rollout looks like." />
      <ol ref={list} className="relative mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-4">
        <span className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-line md:block" aria-hidden="true" />
        <span data-sp-line className="absolute left-[12.5%] right-[12.5%] top-[23px] hidden h-[3px] rounded-full bg-gradient-to-r from-brand via-cobalt to-pulse shadow-[0_0_12px_rgba(59,130,246,.6)] md:block" aria-hidden="true" />
        {TIMELINE.map((t, i) => (
          <Reveal key={t.when} delay={i * 0.05}>
            <li data-sp-step className="group relative flex h-full flex-col items-center text-center">
              <span className="sp-node relative z-10 mx-auto flex h-12 w-12 items-center justify-center rounded-full border-4 border-bg bg-gradient-to-br from-brand to-cobalt font-mono text-sm font-bold text-white shadow-md shadow-brand/20 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
                {i + 1}
              </span>
              <div className="glass mt-4 flex-1 p-4 transition-[transform,border-color,box-shadow] duration-300 group-hover:-translate-y-1 group-hover:border-brand/45 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 dark:group-hover:border-indigo-400/45 sm:p-5">
                <h3 className="font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-indigo-300">
                  <TC>{t.when}</TC>
                </h3>
                <p className="mt-2 text-sm leading-7 text-muted">{t.what}</p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
