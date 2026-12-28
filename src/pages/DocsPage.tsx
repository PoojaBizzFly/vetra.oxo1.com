import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, FlaskConical, Layers, Newspaper, Rocket, ScrollText, TriangleAlert } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { CopyCommand } from '../components/ui/CodeBlock';
import { Stagger, StaggerItem } from '../components/ui/Reveal';
import { METHOD_STYLE } from '../components/sections/DocsSidebar';
import { useModals } from '../hooks/useModals';
import { usePageMeta } from '../hooks/usePageMeta';
import { DOC_SECTIONS, docsBySection, docsData } from '../data/docsData';
import type { DocSection } from '../data/types';
import { cn } from '../lib/utils';
import { DeepDive } from '../components/sections/DeepDive';
import { TC } from '../lib/titleCase';

const SECTION_ICON: Record<DocSection, typeof BookOpen> = {
  'Getting Started': Rocket, 'SDK Guides': Code2, 'API Reference': Layers, 'Core Concepts': BookOpen,
  'Guides & Tutorials': FlaskConical, 'Error Codes': TriangleAlert, Changelog: ScrollText, 'Engineering Blog': Newspaper,
};

export default function DocsPage() {
  usePageMeta('Developer Documentation', 'Vozango developer docs: 5-minute quickstart, SDK guides for 70+ frameworks, REST API reference, error codes, tutorials, changelog and engineering blog.', { keywords: ['analytics sdk docs', 'event tracking api', 'developer documentation'] });
  const { openSearch } = useModals();
  const api = docsBySection('API Reference');
  return (
    <>
      <PageHero crumbs={[{ label: 'Docs' }]} eyebrow={`${docsData.length} Pages Of Documentation`} title={<>Vozango <span className="text-gradient">Developer Docs</span></>}
        subtitle="Everything you need to add tracking, query data and automate with Vozango, from a 5-minute quickstart to the full REST API reference.">
        <div className="flex max-w-xl flex-col gap-3 sm:flex-row">
          <button onClick={openSearch} className="flex h-12 flex-1 items-center gap-3 rounded-xl border border-line bg-card px-4 text-left text-sm text-subtle hover:border-brand/50">
            Search the docs… <kbd className="ml-auto rounded border border-line px-1.5 py-0.5 font-mono text-[10px]">Ctrl K</kbd>
          </button>
          <Link to="/docs/quickstart-in-5-minutes" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cobalt px-5 text-sm font-semibold text-white">Quickstart <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <CopyCommand command="npm install @vozango/analytics-sdk" className="mt-4 max-w-xl" />
      </PageHero>

      <section className="container-x">
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DOC_SECTIONS.map((s) => {
            const docs = docsBySection(s);
            const I = SECTION_ICON[s];
            return (
              <StaggerItem key={s}>
                <Link to={`/docs/${docs[0].slug}`} className="flat group flex h-full flex-col transition hover:border-brand/40">
                  <I className="h-6 w-6 text-pulse" />
                  <h2 className="mt-4 font-semibold text-fg"><TC>{s}</TC></h2>
                  <p className="mt-1 text-sm text-muted">{docs.length} articles</p>
                  <ul className="mt-3 flex-1 space-y-1">
                    {docs.slice(0, 3).map((d) => <li key={d.slug} className="truncate text-xs text-subtle">• {d.title}</li>)}
                  </ul>
                  <span className="mt-4 flex items-center gap-1 text-xs font-semibold text-brand dark:text-blue-300">Browse <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" /></span>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      <section className="container-x mt-20">
        <h2 className="text-2xl font-bold text-fg"><TC>REST API endpoints</TC></h2>
        <p className="mt-1 text-sm text-muted">Base URL <code className="rounded bg-fg/5 px-1.5 py-0.5 font-mono text-xs">https://api.vetra.oxo1.com</code></p>
        <div className="glass mt-6 divide-y divide-line">
          {api.map((d) => (
            <Link key={d.slug} to={`/docs/${d.slug}`} className="flex flex-col gap-1 px-5 py-3 transition hover:bg-fg/5 sm:flex-row sm:items-center sm:gap-4">
              <span className={cn('w-16 shrink-0 rounded px-2 py-0.5 text-center font-mono text-[11px] font-bold', METHOD_STYLE[d.method!])}>{d.method}</span>
              <code className="min-w-0 truncate font-mono text-sm text-fg sm:w-80">{d.endpoint}</code>
              <span className="truncate text-sm text-muted">{d.summary}</span>
            </Link>
          ))}
        </div>
      </section>
      <DeepDive kind="platform" name="the Vozango platform" topic="developer" slug="hub-docs" scene="stack" />
    </>
  );
}
