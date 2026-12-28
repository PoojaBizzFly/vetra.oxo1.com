import { useEffect, useMemo, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, LayoutGrid, MessageSquarePlus, Search, X } from 'lucide-react';
import { Icon } from '../ui/Icon';
import { cn } from '../../lib/utils';
import { scrollToY } from '../../lib/smoothScroll';
import {
  CATEGORIES, DIRECTORY, KINDS, LETTERS, POPULAR, categoryCount, categoryName, hasLetter, letterOf,
  type DirectoryItem, type IntegrationKind,
} from '../../data/integrations-directory';

/* Integrations Directory: search, type tabs, sort, categories, A–Z and link lists, all client-side.
   Content comes only from src/data/integrations-directory.ts. */

type Sort = 'popular' | 'az' | 'category';
const SORTS: { id: Sort; label: string; phrase: string }[] = [
  { id: 'popular', label: 'Most Popular', phrase: 'most popular' },
  { id: 'az', label: 'A to Z', phrase: 'name' },
  { id: 'category', label: 'Category', phrase: 'category' },
];
const PAGE = 12;
const LETTER_RE = /^([A-Z]|0-9)$/;

const tokensOf = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);

/** Relevance of one item for the typed words; 0 means at least one word does not match (AND search). */
function scoreOf(d: DirectoryItem, tokens: string[]) {
  if (!tokens.length) return 1;
  const name = d.name.toLowerCase();
  const group = `${categoryName(d.category)} ${d.keywords}`.toLowerCase();
  const rest = `${d.summary} ${d.audience} ${d.kind}`.toLowerCase();
  let score = 0;
  for (const t of tokens) {
    if (name.includes(t)) score += 5;
    else if (group.includes(t)) score += 3;
    else if (rest.includes(t)) score += 1;
    else return 0;
  }
  return score;
}

const byName = (a: DirectoryItem, b: DirectoryItem) => a.name.localeCompare(b.name);
const SORTERS: Record<Sort, (a: DirectoryItem, b: DirectoryItem) => number> = {
  popular: (a, b) => (a.popular ?? 999) - (b.popular ?? 999) || byName(a, b),
  az: byName,
  category: (a, b) => categoryName(a.category).localeCompare(categoryName(b.category)) || byName(a, b),
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  if (!tokens.length) return <>{text}</>;
  const re = new RegExp(`(${tokens.map(escapeRe).join('|')})`, 'gi');
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? <mark key={i} className="rounded bg-brand/15 px-0.5 text-inherit dark:bg-blue-400/25">{part}</mark> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

/* Search terms offered under "Top searches": [what is typed, label]. Only terms with results are shown. */
const TOP_SEARCH_TERMS: [string, string][] = [
  ['sdk', 'SDK integrations'],
  ['warehouse', 'Warehouse integrations'],
  ['alerts', 'Alert integrations'],
  ['crm', 'CRM integrations'],
  ['sso', 'SSO integrations'],
  ['mobile', 'Mobile app integrations'],
  ['webhook', 'Webhook integrations'],
  ['automation', 'Automation integrations'],
  ['billing', 'Billing integrations'],
  ['kubernetes', 'Kubernetes integrations'],
];
const countFor = (q: string) => DIRECTORY.filter((d) => scoreOf(d, tokensOf(q)) > 0).length;
const TOP_SEARCHES = TOP_SEARCH_TERMS.filter(([q]) => countFor(q) > 0);
const TIP_WORDS = ['React', 'warehouse', 'Slack', 'alerts', 'SSO'].filter((w) => countFor(w) > 0);

function ShowMoreList({ title, items }: { title: string; items: ReactNode[] }) {
  const [all, setAll] = useState(false);
  return (
    <div>
      <h3 className="text-base font-bold text-fg">{title}</h3>
      <ul className="mt-3 space-y-1">{(all ? items : items.slice(0, 5)).map((it, i) => <li key={i}>{it}</li>)}</ul>
      {items.length > 5 && (
        <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className="focus-ring mt-2 inline-flex min-h-9 items-center rounded-lg text-sm font-semibold text-brand hover:underline dark:text-blue-300">
          {all ? 'Show less' : `Show more (${items.length - 5})`}
        </button>
      )}
    </div>
  );
}

const listBtn = 'focus-ring inline-flex min-h-9 w-full items-center justify-between gap-3 rounded-lg px-2 text-left text-sm text-muted transition-colors hover:bg-brand/5 hover:text-fg';

export function IntegrationsDirectory() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [letter, setLetter] = useState('');
  const [kind, setKind] = useState<IntegrationKind | 'All'>('All');
  const [sort, setSort] = useState<Sort>('popular');
  const [shown, setShown] = useState(PAGE);
  const [focused, setFocused] = useState(false);
  const [ready, setReady] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  /* Read ?q=, ?category= and ?letter= once on mount (validated), then keep them in the address. */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const pq = p.get('q');
    const pc = p.get('category');
    const pl = p.get('letter');
    if (pq) setQ(pq.slice(0, 80));
    if (pc && CATEGORIES.some((c) => c.id === pc)) setCat(pc);
    if (pl && LETTER_RE.test(pl)) setLetter(pl);
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (cat) p.set('category', cat);
    if (letter) p.set('letter', letter);
    const s = p.toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${s ? `?${s}` : ''}`);
  }, [q, cat, letter, ready]);
  /* Any filter change starts the list again at 12. */
  useEffect(() => setShown(PAGE), [q, cat, letter, kind, sort]);

  const tokens = useMemo(() => tokensOf(q), [q]);
  const scored = useMemo(() => DIRECTORY.map((d) => ({ d, s: scoreOf(d, tokens) })).filter((x) => x.s > 0), [tokens]);
  /* Everything except the type tab: the tab counts follow this. */
  const base = useMemo(() => scored.filter(({ d }) => (!cat || d.category === cat) && (!letter || letterOf(d.name) === letter)), [scored, cat, letter]);
  const kindCount = (k: IntegrationKind | 'All') => (k === 'All' ? base.length : base.filter(({ d }) => d.kind === k).length);
  const list = useMemo(() => {
    const rows = base.filter(({ d }) => kind === 'All' || d.kind === kind);
    return rows.sort((a, b) => (tokens.length ? b.s - a.s : 0) || SORTERS[sort](a.d, b.d)).map((x) => x.d);
  }, [base, kind, sort, tokens.length]);
  const suggestions = useMemo(() => [...scored].sort((a, b) => b.s - a.s || byName(a.d, b.d)).slice(0, 5).map((x) => x.d), [scored]);

  const filtered = Boolean(q.trim() || cat || letter || kind !== 'All');
  const clearAll = () => { setQ(''); setCat(''); setLetter(''); setKind('All'); };
  const toResults = () => {
    const el = results.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 96;
    if (!scrollToY(y)) window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  /* The link lists below the results start a fresh view; the sidebar and tabs combine with the search. */
  const pickCategory = (id: string) => { setQ(''); setCat(id); setLetter(''); setKind('All'); toResults(); };
  const pickSearch = (term: string) => { setQ(term); setCat(''); setLetter(''); setKind('All'); toResults(); };
  const pickLetter = (l: string) => { setLetter((cur) => (cur === l ? '' : l)); toResults(); };

  const heading = cat ? categoryName(cat) : letter ? `Integrations Starting With ${letter}` : 'All Integrations';
  const sortPhrase = tokens.length ? 'relevance' : SORTS.find((s) => s.id === sort)!.phrase;
  const visible = list.slice(0, shown);
  const left = list.length - visible.length;
  const onBlur = (e: FocusEvent<HTMLDivElement>) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false); };

  return (
    <>
      {/* Search */}
      <section className="container-x" aria-label="Search integrations">
        <div role="search" className="relative mx-auto max-w-3xl" onFocus={() => setFocused(true)} onBlur={onBlur}>
          <label htmlFor="integration-search" className="sr-only">Search integrations</label>
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" aria-hidden="true" />
          <input
            ref={input}
            id="integration-search"
            type="search"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') { setQ(''); } }}
            placeholder="Search integrations: React, Snowflake, Slack, SSO…"
            aria-controls="integration-suggestions"
            aria-expanded={focused && tokens.length > 0}
            className="h-14 w-full rounded-2xl border border-line bg-card pl-14 pr-14 text-base text-fg shadow-sm placeholder:text-subtle focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" onClick={() => { setQ(''); input.current?.focus(); }} aria-label="Clear search" className="focus-ring absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:bg-brand/10 hover:text-fg">
              <X className="h-4 w-4" />
            </button>
          )}
          {focused && tokens.length > 0 && (
            <div id="integration-suggestions" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-card shadow-xl">
              {suggestions.length ? (
                <ul aria-label="Suggested integrations">
                  {suggestions.map((d) => (
                    <li key={d.slug}>
                      <Link to={d.href} className="focus-ring flex min-h-12 items-center gap-3 px-4 py-2 text-sm hover:bg-brand/5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: `linear-gradient(135deg, ${d.color}, ${d.color}99)` }}><Icon name={d.icon} className="h-4 w-4" aria-hidden="true" /></span>
                        <span className="min-w-0 flex-1 truncate font-medium text-fg"><Highlight text={d.name} tokens={tokens} /></span>
                        <span className="shrink-0 text-xs text-subtle">{categoryName(d.category)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-3 text-sm text-muted">No integrations match “{q.trim()}”.</p>
              )}
            </div>
          )}
        </div>

        {/* Type tabs */}
        <div role="tablist" aria-label="Integration type" className="scrollbar-thin mx-auto mt-6 flex max-w-full gap-2 overflow-x-auto pb-1 lg:justify-center">
          {(['All', ...KINDS] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={kind === k}
              aria-controls="integration-results"
              onClick={() => setKind(k)}
              className={cn('focus-ring inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors',
                kind === k ? 'border-brand bg-brand text-white' : 'border-line bg-card text-muted hover:border-brand/50 hover:text-fg')}
            >
              {k}<span className={cn('rounded-full px-1.5 font-mono text-xs', kind === k ? 'bg-white/20' : 'bg-brand/10 text-subtle')}>{kindCount(k)}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Sidebar + results */}
      <section className="container-x mt-10 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <fieldset>
            <legend className="text-xs font-bold uppercase tracking-[0.14em] text-subtle">Sort Integrations By</legend>
            <div className="mt-2 flex flex-wrap gap-x-4 lg:flex-col">
              {SORTS.map((s) => (
                <label key={s.id} className="flex min-h-9 cursor-pointer items-center gap-2 text-sm text-muted hover:text-fg">
                  <input type="radio" name="integration-sort" value={s.id} checked={sort === s.id} onChange={() => setSort(s.id)} className="h-4 w-4 accent-[rgb(37_99_235)]" />
                  {s.label}
                </label>
              ))}
            </div>
          </fieldset>
          <nav aria-label="Integration categories" className="mt-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-subtle">Categories</h2>
            <ul className="scrollbar-thin -mx-1 mt-2 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
              {[{ id: '', name: 'All Integrations', count: DIRECTORY.length }, ...CATEGORIES.map((c) => ({ id: c.id, name: c.name, count: categoryCount(c.id) }))].filter((c) => c.count > 0).map((c) => (
                <li key={c.id || 'all'} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => { setCat(c.id); setLetter(''); }}
                    aria-current={cat === c.id ? 'true' : undefined}
                    className={cn('focus-ring flex min-h-10 w-full items-center justify-between gap-3 whitespace-nowrap rounded-lg px-3 text-left text-sm transition-colors',
                      cat === c.id ? 'bg-brand/10 font-semibold text-fg' : 'text-muted hover:bg-brand/5 hover:text-fg')}
                  >
                    {c.name}<span className="font-mono text-xs text-subtle">{c.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div ref={results} id="integration-results" className="min-w-0 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-fg">{heading}</h2>
              <p aria-live="polite" className="mt-1 text-sm text-muted">
                {list.length ? `${1}–${visible.length} of ${list.length} integrations by ${sortPhrase}` : '0 integrations'}
              </p>
            </div>
            {filtered && (
              <button type="button" onClick={clearAll} className="focus-ring inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-card px-3 text-sm font-semibold text-fg hover:border-brand/50">
                <X className="h-4 w-4" aria-hidden="true" /> Clear filters
              </button>
            )}
          </div>

          {list.length ? (
            <>
              <ul className="mt-6 grid gap-4 xl:grid-cols-2">
                {visible.map((d) => (
                  <li key={d.slug}>
                    <Link to={d.href} className="focus-ring group flex h-full gap-4 rounded-2xl border border-line bg-card p-5 transition-colors hover:border-brand/60">
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${d.color}, ${d.color}99)` }}>
                        <Icon name={d.icon} className="h-7 w-7" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-semibold text-fg transition-colors group-hover:text-brand dark:group-hover:text-blue-300"><Highlight text={d.name} tokens={tokens} /></span>
                          <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold text-muted">{d.kind}</span>
                        </span>
                        <span className="mt-1.5 block text-sm leading-relaxed text-muted"><Highlight text={d.summary} tokens={tokens} /></span>
                        <span className="mt-2 block text-xs text-subtle">{categoryName(d.category)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {left > 0 && (
                <div className="mt-8 text-center">
                  <button type="button" onClick={() => setShown((n) => n + PAGE)} className="focus-ring inline-flex min-h-11 items-center rounded-xl border border-line bg-card px-6 text-sm font-semibold text-fg hover:border-brand/50">
                    Load more ({left} left)
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-card px-6 py-12 text-center">
              <p className="text-lg font-semibold text-fg">No integrations match these filters.</p>
              <p className="mt-2 text-sm text-muted">
                Try a shorter word, or one of these: {TIP_WORDS.map((w, i) => (
                  <span key={w}>{i > 0 && ', '}<button type="button" onClick={() => pickSearch(w)} className="focus-ring rounded font-semibold text-brand hover:underline dark:text-blue-300">{w}</button></span>
                ))}.
              </p>
              <button type="button" onClick={clearAll} className="focus-ring mt-5 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-brand px-4 text-sm font-semibold text-white">
                <X className="h-4 w-4" aria-hidden="true" /> Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Looking for something else? */}
      <section className="container-x mt-20">
        <h2 className="text-2xl font-bold text-fg">Looking For Something Else?</h2>
        <div className="mt-6 grid overflow-hidden rounded-2xl border border-line bg-card sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: MessageSquarePlus, title: 'Request An Integration', text: 'Tell us which tool you need Vozango to connect to.', to: '/contact-us', cta: 'Contact us' },
            { icon: Code2, title: 'Build On The API', text: 'Query everything with the versioned REST and GraphQL API.', to: '/features/public-rest-and-graphql-api', cta: 'See the API' },
            { icon: LayoutGrid, title: 'See What Vozango Does', text: 'Capture, analysis, AI insights and workflow automation.', to: '/features', cta: 'Explore features' },
            { icon: BookOpen, title: 'Learn More', text: 'Setup guides, SDK references and tutorials.', to: '/docs', cta: 'Read the docs' },
          ].map((c, i) => (
            <div key={c.title} className={cn('flex flex-col gap-2 p-6', i > 0 && 'border-t border-line sm:border-t-0', i % 2 === 1 && 'sm:border-l', i >= 2 && 'sm:border-t lg:border-t-0', i === 2 && 'lg:border-l')}>
              <c.icon className="h-6 w-6 text-brand dark:text-blue-300" aria-hidden="true" />
              <h3 className="font-semibold text-fg">{c.title}</h3>
              <p className="text-sm text-muted">{c.text}</p>
              <Link to={c.to} className="focus-ring mt-auto inline-flex min-h-9 items-center gap-1 self-start rounded text-sm font-semibold text-brand hover:underline dark:text-blue-300">{c.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          ))}
        </div>
      </section>

      {/* A–Z */}
      <section className="container-x mt-16 text-center" aria-labelledby="by-title">
        <h2 id="by-title" className="text-2xl font-bold text-fg">Integrations By Title</h2>
        <div className="mx-auto mt-5 flex max-w-4xl flex-wrap justify-center gap-1.5">
          {LETTERS.map((l) =>
            hasLetter(l) ? (
              <button key={l} type="button" onClick={() => pickLetter(l)} aria-pressed={letter === l} aria-label={`Integrations starting with ${l}`}
                className={cn('focus-ring flex h-10 min-w-10 items-center justify-center rounded-lg border px-2 text-sm font-semibold transition-colors',
                  letter === l ? 'border-brand bg-brand text-white' : 'border-line bg-card text-fg hover:border-brand/60')}>
                {l}
              </button>
            ) : (
              <span key={l} aria-hidden="true" className="flex h-10 min-w-10 items-center justify-center rounded-lg border border-transparent px-2 text-sm text-subtle/50">{l}</span>
            ),
          )}
        </div>
      </section>

      {/* Link lists */}
      <section className="container-x mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        <ShowMoreList title="Top Searches" items={TOP_SEARCHES.map(([term, label]) => (
          <button type="button" onClick={() => pickSearch(term)} className={listBtn}>{label}<span className="font-mono text-xs text-subtle">{countFor(term)}</span></button>
        ))} />
        <ShowMoreList title="Popular Integrations" items={POPULAR.map((d) => (
          <Link to={d.href} className={listBtn}>{d.name}<ArrowRight className="h-3.5 w-3.5 text-subtle" aria-hidden="true" /></Link>
        ))} />
        <ShowMoreList title="Top Integrations By Category" items={CATEGORIES.filter((c) => categoryCount(c.id) > 0).map((c) => (
          <button type="button" onClick={() => pickCategory(c.id)} className={listBtn}>{c.name}<span className="font-mono text-xs text-subtle">{categoryCount(c.id)}</span></button>
        ))} />
      </section>
    </>
  );
}
