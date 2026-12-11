import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Icon } from '../ui/Icon';
import type { CaseStudy, Feature, Integration, Solution } from '../../data/types';
import { TC, shortHeadline } from '../../lib/titleCase';

export function FeatureCard({ f, className }: { f: Feature; className?: string }) {
  return (
    <div className={className}>
      <Link to={`/features/${f.slug}`} className="flat group flex h-full flex-col">
        <div className="flex items-start justify-between">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand/20 to-pulse/20 text-pulse ring-1 ring-inset ring-line">
            <Icon name={f.icon} className="h-5 w-5" />
          </span>
          <span className="rounded-md border border-line px-2 py-0.5 font-mono text-[10px] text-subtle">{f.stat}</span>
        </div>
        <h3 className="mt-4 text-lg font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-blue-300"><TC>{f.name}</TC></h3>
        <p className="mt-2 flex-1 text-[15px] leading-7 text-muted">{f.summary}</p>
        <span className="mt-4 flex items-center gap-1 text-xs font-semibold text-brand dark:text-blue-300">
          Learn more <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </div>
  );
}

export function SolutionCard({ s }: { s: Solution }) {
  return (
    <Link to={`/solutions/${s.slug}`} className="flat group flex h-full gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-growth/10 text-growth ring-1 ring-inset ring-growth/20">
          <Icon name={s.icon} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-subtle"><TC>{s.group}</TC></p>
          <h3 className="mt-0.5 text-lg font-semibold text-fg group-hover:text-gradient"><TC>{s.name}</TC></h3>
          <p className="mt-1.5 text-[15px] leading-7 text-muted">{s.summary}</p>
        </div>
      </Link>
  );
}

export function IntegrationCard({ i }: { i: Integration }) {
  return (
    <Link to={`/integrations/${i.slug}`} className="flat group flex h-full flex-col">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl font-bold text-white shadow-md" style={{ background: `linear-gradient(135deg, ${i.color}, ${i.color}99)` }}>
            <Icon name={i.icon} className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-blue-300"><TC>{i.name}</TC></h3>
            <p className="text-[11px] text-subtle">{i.category}</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">{i.summary}</p>
      </Link>
  );
}

export function CaseStudyCard({ c }: { c: CaseStudy }) {
  return (
    <Link to={`/case-studies/${c.slug}`} className="group flex h-full flex-col">
        <div className="relative flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#0f0f2a] to-[#4338ca] px-5 py-4 transition group-hover:brightness-110">
          <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-white">
            <span className="h-6 w-6 shrink-0 rounded-md ring-1 ring-white/30" style={{ background: c.logoColor }} /><span className="truncate">{c.company}</span>
          </span>
          <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[11px] text-white">{c.industry}</span>
        </div>
        <div className="flex flex-1 flex-col pt-5">
          <h3 className="text-lg font-semibold leading-snug text-fg transition-colors group-hover:text-brand dark:group-hover:text-blue-300"><TC>{shortHeadline(c.headline)}</TC></h3>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4">
            {c.metrics.map((m) => (
              <div key={m.label}>
                <p className="font-mono text-base font-bold text-fg">{m.value}</p>
                <p className="text-[11px] leading-tight text-subtle">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Link>
  );
}
