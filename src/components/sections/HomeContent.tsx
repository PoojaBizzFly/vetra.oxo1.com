import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Check, Code2, Cog, Crown, Headphones, Lock, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Reveal, Stagger, StaggerItem } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';

/* Text-rich home page sections. Each one is self-contained so the home page can interleave them with its visuals. */

const PROBLEMS = [
  {
    title: 'Data that arrives too late',
    problem: 'Most analytics stacks batch events overnight. By the time a broken checkout or a failing onboarding step shows up in a report, thousands of users have already been affected and the revenue is gone.',
    answer: 'Activity Analytics validates and enriches every event at the edge in about four milliseconds, so dashboards, alerts and AI anomaly detection work on data that is seconds old, not a day old.',
  },
  {
    title: 'Tracking that is always incomplete',
    problem: 'Hand-written tracking code covers only what someone remembered to tag. New screens ship without events, names drift between teams, and nobody trusts the numbers enough to make decisions.',
    answer: 'Zero-code auto-capture records every click, input, page view and API call from day one, while typed schemas in code keep your key business events consistent and reviewable.',
  },
  {
    title: 'Insight that never becomes action',
    problem: 'Even when teams find a problem, acting on it means exporting CSVs, opening tickets and chasing people across tools. The insight is lost before anything changes.',
    answer: 'Alerts, playbooks, webhooks and reverse ETL push insight into Slack, Teams, your CRM and your support desk automatically, so the right person acts within minutes.',
  },
];

export function HomeProblems() {
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Why it matters" title={<>The problems we <span className="text-gradient">solve every day</span></>}
        subtitle="Product, engineering and operations teams across India and around the world face the same three obstacles when they try to understand how people really use their software." />
      <Stagger className="mt-12 grid gap-5 lg:grid-cols-3">
        {PROBLEMS.map((p, i) => (
          <StaggerItem key={p.title} className="flat flex h-full flex-col">
            <span className="font-mono text-xs font-bold text-brand">0{i + 1}</span>
            <h3 className="mt-2 text-lg font-semibold text-fg">{p.title}</h3>
            <p className="mt-3 flex gap-2 text-sm leading-7 text-muted"><X className="mt-1 h-4 w-4 shrink-0 text-rose-500" />{p.problem}</p>
            <p className="mt-3 flex gap-2 border-t border-line pt-3 text-sm leading-7 text-fg/90"><Check className="mt-1 h-4 w-4 shrink-0 text-brand" />{p.answer}</p>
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
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Getting started" title={<>From install to impact in <span className="text-gradient">four steps</span></>}
        subtitle="A typical rollout takes two to four weeks. Each step delivers value on its own, so teams see results long before the full plan is in place." />
      <ol className="mt-12 grid gap-5 md:grid-cols-2">
        {STEPS.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.05}>
            <li className="flat flex h-full gap-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-cobalt font-mono text-sm font-bold text-white">{i + 1}</span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-fg">{s.title}</h3>
                  <span className="rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">{s.time}</span>
                </div>
                <p className="mt-2 text-sm leading-7 text-muted">{s.text}</p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

const ROLES: { icon: LucideIcon; role: string; text: string; outcomes: string[]; to: string }[] = [
  { icon: BarChart3, role: 'Product & growth teams', to: '/solutions/product-led-growth', text: 'Understand which features drive activation and retention, find exactly where users drop off, and measure every release against a clear baseline.', outcomes: ['Activation and retention funnels', 'Feature adoption by cohort', 'Experiment readouts'] },
  { icon: Code2, role: 'Engineering teams', to: '/integrations', text: 'Ship typed SDKs instead of fragile tracking code, connect errors to real user impact, and keep schemas reviewable in pull requests.', outcomes: ['Typed SDKs for 70+ platforms', 'Error-to-churn correlation', 'Schema validation at the edge'] },
  { icon: Cog, role: 'Operations teams', to: '/solutions/operational-dashboards', text: 'Watch live operational KPIs, detect bottlenecks in internal tools and processes, and automate the response before SLAs are breached.', outcomes: ['Live process dashboards', 'Active vs. idle time insight', 'Automated escalations'] },
  { icon: Headphones, role: 'Customer experience', to: '/solutions/call-center-performance', text: 'See the journey behind every ticket, replay sessions with sensitive fields masked, and deflect repeat questions with better self-service.', outcomes: ['Replay links in tickets', 'Friction and rage-click alerts', 'Self-service success rates'] },
  { icon: Lock, role: 'Security & compliance', to: '/security', text: 'Detect risky access patterns, keep immutable audit trails, and prove compliance with DPDP, GDPR, SOC 2 and ISO 27001 requirements.', outcomes: ['Anomalous access alerts', 'Immutable audit logs', 'Regional data residency'] },
  { icon: Crown, role: 'Leadership', to: '/case-studies', text: 'Get one trusted set of real-time KPIs with clear definitions, so every team works from the same numbers and decisions happen faster.', outcomes: ['North-star metric tracking', 'Cross-team scorecards', 'Weekly AI summaries'] },
];

export function HomeRoles() {
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Built for every team" title={<>One platform, <span className="text-gradient">six teams</span>, shared truth</>}
        subtitle="Activity Analytics replaces disconnected tools with a single, governed event stream that every team can use in its own way." />
      <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ROLES.map(({ icon: I, role, text, outcomes, to }) => (
          <StaggerItem key={role} className="h-full">
            <Link to={to} className="flat group flex h-full flex-col transition-colors hover:border-brand/40">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand"><I className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-semibold text-fg">{role}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{text}</p>
              <ul className="mt-4 space-y-1.5">
                {outcomes.map((o) => <li key={o} className="flex gap-2 text-sm text-fg/90"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand" />{o}</li>)}
              </ul>
              <span className="mt-auto flex items-center gap-1 pt-5 text-sm font-semibold text-brand">Learn more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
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
  ['Pricing', 'Free tier, then usage-based', 'Engineering time', 'Per-seat licences'],
];

export function HomeComparison() {
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="Comparison" title={<>Why teams switch to <span className="text-gradient">Activity Analytics</span></>}
        subtitle="Compared with hand-built tracking and traditional analytics suites, teams get complete data faster, with privacy controls and automation included." />
      <Reveal className="mx-auto mt-12 max-w-6xl overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[680px] text-sm">
          <caption className="sr-only">Activity Analytics compared with manual tracking and legacy analytics</caption>
          <thead className="bg-card-2 text-left text-xs uppercase tracking-wider text-subtle">
            <tr><th className="px-5 py-4 font-semibold">Capability</th><th className="px-5 py-4 font-semibold text-brand">Activity Analytics</th><th className="px-5 py-4 font-semibold">Manual tracking</th><th className="px-5 py-4 font-semibold">Legacy analytics</th></tr>
          </thead>
          <tbody>
            {COMPARE.map(([c, a, m, l]) => (
              <tr key={c} className="border-t border-line">
                <td className="px-5 py-3.5 font-medium text-fg">{c}</td>
                <td className="px-5 py-3.5 font-semibold text-fg"><span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 shrink-0 text-brand" />{a}</span></td>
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
          <span className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-pulse" />Made for Indian businesses</span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">Enterprise analytics, <span className="text-gradient">built for India</span></h2>
          <p className="mt-5 leading-8 text-muted">Indian SaaS companies, banks, insurers, hospitals, EdTech platforms and retailers use Activity Analytics to understand digital journeys across web and mobile apps. Data residency, compliance and support are designed around how Indian businesses operate, without compromising the scale global products need.</p>
          <p className="mt-4 leading-8 text-muted">Whether you serve users in Tier-1 cities on fast fibre or in smaller towns on patchy mobile networks, offline buffering and lightweight SDKs make sure every interaction is captured accurately.</p>
          <Link to="/contact-us" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">Talk to our India team <ArrowRight className="h-4 w-4" /></Link>
        </Reveal>
        <Stagger className="grid gap-4 sm:grid-cols-2">
          {INDIA.map((x) => (
            <StaggerItem key={x.title} className="flat h-full">
              <h3 className="font-semibold text-fg">{x.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{x.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

const TIMELINE = [
  { when: 'First day', what: 'Live events, auto-captured funnels and a first dashboard shared with your team.' },
  { when: 'First week', what: 'Typed tracking plan, identity stitching and alerts routed to Slack or Teams.' },
  { when: 'First month', what: 'Automated playbooks, warehouse sync and measurable improvement on one key outcome.' },
  { when: 'First quarter', what: 'Company-wide adoption, AI-driven insights and a proven return on investment.' },
];

export function HomeTimeline() {
  return (
    <section className="container-x mt-28">
      <SectionHeading eyebrow="What to expect" title={<>Your first <span className="text-gradient">90 days</span></>}
        subtitle="Every customer gets guided onboarding. Here is what a typical rollout looks like." />
      <ol className="relative mx-auto mt-12 grid max-w-6xl gap-5 md:grid-cols-4">
        <span className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-brand/0 via-brand/60 to-brand/0 md:block" aria-hidden="true" />
        {TIMELINE.map((t, i) => (
          <Reveal key={t.when} delay={i * 0.05}>
            <li className="relative text-center">
              <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-full border-4 border-bg bg-gradient-to-br from-brand to-cobalt font-mono text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 font-semibold text-fg">{t.when}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{t.what}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
