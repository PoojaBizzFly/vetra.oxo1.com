import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock, Info, RotateCcw, ThumbsDown, ThumbsUp, Plus, Sparkles, Wrench } from 'lucide-react';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { CodeBlock } from '../components/ui/CodeBlock';
import { DocsSidebar, METHOD_STYLE } from '../components/sections/DocsSidebar';
import { useToast } from '../hooks/useToast';
import { usePageMeta } from '../hooks/usePageMeta';
import { docsData, getApiDetail, getArticleDetail, getBlogDetail, getChangelogDetail, getDoc, getErrorDetail } from '../data/docsData';
import type { Doc } from '../data/types';
import { docImages } from '../data/media';
import { DeepDive } from '../components/sections/DeepDive';
import { FlipTile, TiltSurface } from '../components/ui/Interactive3D';
import { SITE, absoluteUrl, useJsonLd } from '../lib/seo';
import { cn, hash } from '../lib/utils';
import NotFoundPage from './NotFoundPage';
import { Accent, TC } from '../lib/titleCase';

function ApiBody({ d }: { d: Doc }) {
  const api = getApiDetail(d);
  return (
    <>
      <div className="mt-6 flex items-center gap-3 overflow-x-auto rounded-xl border border-line bg-card p-3">
        <span className={cn('rounded px-2 py-1 font-mono text-xs font-bold', METHOD_STYLE[d.method!])}>{d.method}</span>
        <code className="whitespace-nowrap font-mono text-sm text-fg">https://api.vetra.oxo1.com{d.endpoint}</code>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-md border border-line px-2 py-1 text-muted">Auth: <span className="font-medium text-fg">Bearer secret key</span></span>
        <span className="rounded-md border border-line px-2 py-1 text-muted">Rate limit: <span className="font-medium text-fg">{api.rateLimit}</span></span>
        <span className="rounded-md border border-line px-2 py-1 text-muted">Version: <span className="font-medium text-fg">v1</span></span>
      </div>
      <h2 id="parameters" className="mt-10 text-xl font-bold text-fg"><TC>Parameters</TC></h2>
      <div className="mt-4 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="bg-card-2 text-left text-xs text-subtle"><tr><th className="px-4 py-2">Name</th><th className="px-4 py-2">Type</th><th className="px-4 py-2">Description</th></tr></thead>
          <tbody>
            {api.params.map((p) => (
              <tr key={p.name} className="border-t border-line">
                <td className="px-4 py-2.5 align-top"><code className="font-mono text-[13px] text-fg">{p.name}</code>{p.required && <span className="ml-2 text-[10px] font-semibold uppercase text-rose-500">required</span>}</td>
                <td className="px-4 py-2.5 align-top font-mono text-xs text-pulse">{p.type}</td>
                <td className="px-4 py-2.5 text-muted">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 id="request" className="mt-10 text-xl font-bold text-fg"><TC>Request</TC></h2>
      <CodeBlock className="mt-4" tabs={[{ label: 'cURL', language: 'bash', code: api.curl }, { label: 'Node.js', language: 'ts', code: api.js }]} />
      <h2 id="response" className="mt-10 text-xl font-bold text-fg"><TC>Response <span className="ml-2 rounded-md bg-growth/15 px-2 py-0.5 font-mono text-sm text-blue-700 dark:text-blue-300">{api.response.status}</span></TC></h2>
      <CodeBlock className="mt-4" tabs={[{ label: 'response.json', language: 'json', code: api.response.body }]} title="response.json" />
      <p className="mt-6 text-sm text-muted">Errors follow the standard format. See <Link to="/docs/error-400-bad-request" className="text-brand hover:underline">Error Codes</Link> and <Link to="/docs/rate-limits-and-quotas" className="text-brand hover:underline">Rate Limits</Link>.</p>
    </>
  );
}

function ErrorBody({ d }: { d: Doc }) {
  const e = getErrorDetail(d);
  return (
    <>
      <div className={cn('mt-6 flex items-start gap-3 rounded-xl border p-4', e.retryable ? 'border-amber-500/30 bg-amber-500/10' : 'border-sky-500/30 bg-sky-500/10')}>
        {e.retryable ? <RotateCcw className="h-5 w-5 shrink-0 text-amber-500" /> : <Info className="h-5 w-5 shrink-0 text-sky-500" />}
        <p className="text-sm text-fg">{e.retryable ? 'This error can be retried. Use exponential backoff with jitter and honour the Retry-After header.' : 'Do not retry this request unchanged. Fix the cause below first.'}</p>
      </div>
      <h2 className="mt-10 text-xl font-bold text-fg"><TC>Common causes</TC></h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">{e.causes.map((c) => <li key={c}>{c}</li>)}</ul>
      <h2 className="mt-10 text-xl font-bold text-fg"><TC>Example response</TC></h2>
      <CodeBlock className="mt-4" tabs={[{ label: `${e.code}.json`, language: 'json', code: e.example }]} title={`HTTP ${e.code}`} />
      <h2 className="mt-10 text-xl font-bold text-fg"><TC>Other error codes</TC></h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {docsData.filter((x) => x.section === 'Error Codes').map((x) => (
          <Link key={x.slug} to={`/docs/${x.slug}`} className={cn('rounded-lg border px-3 py-1.5 font-mono text-xs transition', x.slug === d.slug ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}>{x.title}</Link>
        ))}
      </div>
    </>
  );
}

function ChangelogBody({ d }: { d: Doc }) {
  const c = getChangelogDetail(d);
  const groups = [
    { title: 'Added', icon: Plus, items: c.added, cls: 'text-blue-500' },
    { title: 'Improved', icon: Sparkles, items: c.improved, cls: 'text-sky-500' },
    { title: 'Fixed', icon: Wrench, items: c.fixed, cls: 'text-amber-500' },
  ];
  return (
    <>
      <p className="mt-4 flex items-center gap-2 text-sm text-subtle"><Calendar className="h-4 w-4" /> Released {d.date}</p>
      <div className="mt-8 space-y-6">
        {groups.map((g) => (
          <div key={g.title} className="flat">
            <h2 className="flex items-center gap-2 font-semibold text-fg"><TC><g.icon className={cn('h-4 w-4', g.cls)} />{g.title}</TC></h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">{g.items.map((x) => <li key={x}>• {x}</li>)}</ul>
          </div>
        ))}
      </div>
      <CodeBlock className="mt-8" tabs={[{ label: 'upgrade', language: 'bash', code: `npm install @vozango/analytics-sdk@${d.title.replace('Release v', '')}` }]} title="Upgrade" />
    </>
  );
}

function BlogBody({ d }: { d: Doc }) {
  const b = getBlogDetail(d);
  const a = getArticleDetail(d);
  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-subtle">
        <span className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand to-pulse text-xs font-bold text-white">{b.author.split(' ').map((x) => x[0]).join('')}</span><span><span className="font-medium text-fg">{b.author}</span> · {b.role}</span></span>
        <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />{d.date}</span>
        <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{d.readTime} min read</span>
      </div>
      <aside className="flat mt-8" aria-label="Key takeaways">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">Key takeaways</p>
        <ul className="mt-3 space-y-2 text-sm leading-7 text-muted">
          <li>• {d.summary}</li>
          <li>• Every example uses the same typed event schema as the SDKs, so code can be copied straight into production.</li>
          <li>• Performance, privacy and reliability trade-offs are explained with real production numbers.</li>
        </ul>
      </aside>
      <div className="mt-8 space-y-5 leading-relaxed text-muted">
        <p className="text-lg text-fg">{d.summary}</p>
        <p>When we started building Vozango, we made a bet: behavioural data is only valuable if it is complete, fast and trustworthy. That bet shaped every engineering decision, from the size of our SDK to how we replicate events before acknowledging them.</p>
        <h2 className="pt-2 text-xl font-bold text-fg"><TC>The problem</TC></h2>
        <p>Traditional analytics pipelines trade latency for durability, or durability for cost. At billions of events per day, small inefficiencies add up to hours of delay and seven-figure infrastructure bills.</p>
        <CodeBlock tabs={[{ label: 'example', language: 'ts', code: a.code }]} />
        <h2 className="pt-2 text-xl font-bold text-fg"><TC>What we learned</TC></h2>
        <p>Measure first, then optimise the paths users actually use. The biggest wins came not from clever new algorithms but from removing work: fewer serialisations, fewer network hops, fewer bytes.</p>
        <blockquote className="border-l-4 border-brand pl-4 text-fg italic">“The fastest event is the one you never have to re-send.”</blockquote>
        <p>If problems like these excite you, <Link to="/about/careers" className="text-brand hover:underline">we’re hiring</Link>.</p>
      </div>
    </>
  );
}

/**
 * "At a glance" strip: the doc's first three steps as 3D flip tiles (hover / tap / Enter flips to the step
 * summary) on a surface that tilts toward the pointer. Content comes from the doc itself.
 */
function DocGlance({ d }: { d: Doc }) {
  const steps = getArticleDetail(d).steps.slice(0, 3);
  if (!steps.length) return null;
  return (
    <div className="mt-6">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-subtle">At a glance · flip a step</p>
      <div className="mt-3 h-44 sm:h-36">
        <TiltSurface max={5} idle={false}>
          <div className="grid h-full grid-cols-3 gap-2 [transform-style:preserve-3d] sm:gap-3">
            {steps.map((s, i) => (
              <FlipTile
                key={s.title}
                className="h-full rounded-xl"
                hover
                label={s.title}
                front={(
                  <div className="flex h-full flex-col justify-between rounded-xl border border-line bg-card p-3 shadow-sm">
                    <span className="font-mono text-xs font-semibold text-brand dark:text-indigo-300">Step {i + 1}</span>
                    <b className="line-clamp-3 text-sm leading-snug text-fg">{s.title}</b>
                    <span className="text-[11px] text-subtle">Tap to preview ↻</span>
                  </div>
                )}
                back={(
                  <div className="h-full overflow-hidden rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 p-3 text-xs leading-snug text-white shadow-md">
                    <p className="line-clamp-6">{s.text}</p>
                  </div>
                )}
              />
            ))}
          </div>
        </TiltSurface>
      </div>
    </div>
  );
}

function ArticleBody({ d }: { d: Doc }) {
  const a = getArticleDetail(d);
  return (
    <>
      <div className="mt-8 space-y-5 leading-relaxed text-muted">
        <p className="text-lg text-fg">{d.summary}</p>
        <div className="flex gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 text-sm text-fg"><Info className="h-5 w-5 shrink-0 text-sky-500" />This guide takes about 5 minutes. You’ll need a project API key from Settings → API Keys.</div>
      </div>
      {a.steps.map((s, i) => (
        <section key={s.title} className="mt-10">
          <h2 id={`step-${i + 1}`} className="flex items-center gap-3 text-xl font-bold text-fg"><TC>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/15 font-mono text-sm text-brand dark:text-blue-300">{i + 1}</span>{s.title}
          </TC></h2>
          <p className="mt-3 leading-relaxed text-muted">{s.text}</p>
          {i === 1 && <CodeBlock className="mt-4" tabs={[{ label: 'config.ts', language: 'ts', code: a.code }]} title="config.ts" />}
        </section>
      ))}
      {a.related.length > 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-bold text-fg"><TC>Related articles</TC></h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {a.related.map((r) => (
              <Link key={r.slug} to={`/docs/${r.slug}`} className="flat transition hover:border-brand/40">
                <p className="text-sm font-semibold text-fg">{r.title}</p><p className="mt-1 line-clamp-2 text-xs text-muted">{r.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export default function DocDetailPage() {
  const { slug = '' } = useParams();
  const d = getDoc(slug);
  // Keep the full title (plus " | Vozango") within the ~70 characters search results display.
  usePageMeta(d ? (`${d.title}: ${d.section}`.length <= 60 ? `${d.title}: ${d.section}` : d.title) : 'Not found', d ? `${d.summary} Part of the Vozango developer documentation: examples, payloads, best practices and FAQs.` : undefined, d ? { keywords: [d.title, d.section, 'vozango docs', 'analytics api'], image: docImages(d.section, hash(d.slug))[0], type: 'article' } : { noindex: true });
  const { toast } = useToast();
  useJsonLd('article', d ? {
    '@type': d.section === 'Engineering Blog' ? 'BlogPosting' : 'TechArticle',
    headline: d.title, description: d.summary, url: absoluteUrl(`/docs/${d.slug}`),
    ...(d.date ? { datePublished: d.date } : {}),
    image: docImages(d.section, hash(d.slug))[0],
    author: { '@type': 'Organization', name: SITE.brand }, publisher: { '@type': 'Organization', name: SITE.brand, logo: { '@type': 'ImageObject', url: `${SITE.url}/favicon.svg` } },
  } : null);
  const [voted, setVoted] = useState<string | null>(null);
  if (!d) return <NotFoundPage />;
  const idx = docsData.indexOf(d);
  const prev = docsData[idx - 1];
  const next = docsData[idx + 1];
  const vote = (v: string) => { setVoted(slug + v); toast({ kind: 'success', title: 'Thanks for the feedback!' }); };

  return (
    <>
    <div className="container-x grid gap-10 pb-10 pt-8 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_200px]">
      <aside><DocsSidebar current={d.slug} section={d.section} /></aside>
      <article className="min-w-0">
        <Breadcrumbs items={[{ label: 'Docs', to: '/docs' }, { label: d.section, to: `/docs/${docsData.find((x) => x.section === d.section)!.slug}` }, { label: d.title }]} />
        <p className="text-sm font-semibold text-pulse">{d.section}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-fg sm:text-4xl"><Accent>{d.heading ?? d.title}</Accent></h1>
        {d.section !== 'Engineering Blog' && d.section !== 'Guides & Tutorials' && d.section !== 'Getting Started' && d.section !== 'SDK Guides' && d.section !== 'Core Concepts' && <p className="mt-3 text-lg text-muted">{d.summary}</p>}

        <DocGlance d={d} />

        {d.section === 'API Reference' ? <ApiBody d={d} />
          : d.section === 'Error Codes' ? <ErrorBody d={d} />
            : d.section === 'Changelog' ? <ChangelogBody d={d} />
              : d.section === 'Engineering Blog' ? <BlogBody d={d} />
                : <ArticleBody d={d} />}

        <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-xl border border-line p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">Was this page helpful?</p>
          <div className="flex gap-2">
            {[['yes', ThumbsUp], ['no', ThumbsDown]].map(([v, I]) => {
              const C = I as typeof ThumbsUp;
              return <button key={v as string} onClick={() => vote(v as string)} className={cn('flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition', voted === slug + v ? 'border-brand bg-brand/10 text-fg' : 'border-line text-muted hover:text-fg')}><C className="h-4 w-4" />{v === 'yes' ? 'Yes' : 'No'}</button>;
            })}
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {prev ? <Link to={`/docs/${prev.slug}`} className="flat flex items-center gap-3 transition hover:border-brand/40"><ArrowLeft className="h-4 w-4 text-subtle" /><span className="min-w-0"><span className="block text-xs text-subtle">Previous</span><span className="block truncate text-sm font-medium text-fg">{prev.title}</span></span></Link> : <span />}
          {next && <Link to={`/docs/${next.slug}`} className="flat flex items-center justify-end gap-3 text-right transition hover:border-brand/40"><span className="min-w-0"><span className="block text-xs text-subtle">Next</span><span className="block truncate text-sm font-medium text-fg">{next.title}</span></span><ArrowRight className="h-4 w-4 text-subtle" /></Link>}
        </div>
      </article>
      <aside className="hidden xl:block">
        <div className="sticky top-24 space-y-4 text-sm">
          <p className="font-semibold text-fg">On this page</p>
          <ul className="space-y-2 text-muted">
            {(d.section === 'API Reference' ? ['Parameters', 'Request', 'Response'] : d.section === 'Error Codes' ? ['Common causes', 'Example response'] : d.section === 'Changelog' ? ['Added', 'Improved', 'Fixed'] : d.section === 'Engineering Blog' ? ['The problem', 'What we learned'] : ['Prerequisites', 'Configure', 'Verify', 'Go further']).map((h) => <li key={h} className="hover:text-fg">{h}</li>)}
          </ul>
          <div className="rounded-xl border border-line p-3 text-xs text-muted">Need help? <Link to="/contact-us" className="font-semibold text-brand hover:underline">Contact support</Link></div>
        </div>
      </aside>
    </div>
    <DeepDive kind="doc" name={d.title} topic={d.section} slug={d.slug} className="mt-6 border-t border-line"
      sections={['guide', 'how', 'workflows', 'architecture', 'benchmarks', 'comparison', 'faq', 'next']}
      next={[
        ...(next ? [{ label: next.title, to: `/docs/${next.slug}`, desc: `Next in ${next.section}.`, icon: 'book' as const }] : []),
        { label: 'Documentation home', to: '/docs', desc: 'Browse all guides, references and tutorials.', icon: 'compass' as const },
      ]} />
    </>
  );
}
