import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Archive, ArchiveRestore, CheckCircle2, ClipboardCopy, Download, ExternalLink, EyeOff, Globe, Inbox, Lock, MessageSquareReply, Search, Star, Trash2, X } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../hooks/useToast';
import { cn } from '../lib/utils';
import {
  AMA_CATEGORIES, addSampleQuestions, askedBy, deleteQuestion, exportPublished, updateQuestion, useAmaQuestions,
  type AmaCategory, type AmaQuestion, type AmaStatus,
} from '../lib/ama';

const inputCls = 'h-10 w-full rounded-lg border border-line bg-bg/60 px-3 text-sm text-fg placeholder:text-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30';

const STATUS: Record<AmaStatus, { label: string; cls: string }> = {
  new: { label: 'New', cls: 'bg-sky-500/15 text-sky-600 dark:text-sky-300' },
  shortlisted: { label: 'Shortlisted', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-300' },
  answered: { label: 'Answered', cls: 'bg-violet-500/15 text-violet-600 dark:text-violet-300' },
  published: { label: 'Published', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' },
  archived: { label: 'Archived', cls: 'bg-fg/10 text-subtle' },
};
const TABS: (AmaStatus | 'all')[] = ['all', 'new', 'shortlisted', 'answered', 'published', 'archived'];

const PASSCODE = import.meta.env.VITE_AMA_ADMIN_PASSCODE as string | undefined;
const UNLOCK_KEY = 'vetra-ama-admin';

const fmt = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/**
 * Optional passcode screen (set VITE_AMA_ADMIN_PASSCODE). This only keeps casual visitors out: the
 * real protection must come from the backend once questions are stored on a server.
 */
function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code === PASSCODE) { sessionStorage.setItem(UNLOCK_KEY, '1'); onUnlock(); } else setErr('That passcode is not correct');
  };
  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm rounded-2xl border border-line bg-card/60 p-6 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand"><Lock className="h-5 w-5" /></span>
      <h2 className="mt-4 text-lg font-bold text-fg">Team access only</h2>
      <p className="mt-1 text-sm text-muted">Enter the admin passcode to manage AMA questions.</p>
      <input type="password" value={code} onChange={(e) => { setCode(e.target.value); setErr(''); }} aria-label="Passcode" autoFocus className={cn(inputCls, 'mt-5 h-11')} />
      {err && <p className="mt-2 text-xs text-red-500">{err}</p>}
      <button type="submit" className="focus-ring mt-4 h-11 w-full rounded-xl bg-brand text-sm font-semibold text-white hover:brightness-110">Unlock</button>
    </form>
  );
}

function AnswerEditor({ q, onClose }: { q: AmaQuestion; onClose: () => void }) {
  const { toast } = useToast();
  const [answer, setAnswer] = useState(q.answer ?? '');
  const [by, setBy] = useState(q.answeredBy ?? '');
  const save = (publish: boolean) => {
    if (answer.trim().length < 20) { toast({ kind: 'error', title: 'Answer is too short', description: 'Write at least a sentence or two before saving.' }); return; }
    updateQuestion(q.id, { answer: answer.trim(), answeredBy: by.trim() || undefined, status: publish ? 'published' : q.status === 'published' ? 'published' : 'answered' });
    toast({ kind: 'success', title: publish ? 'Published on the AMA page' : 'Answer saved' });
    onClose();
  };
  return (
    <div className="mt-4 space-y-3 rounded-xl border border-brand/40 bg-brand/[0.04] p-4">
      <label className="block text-xs font-semibold uppercase tracking-wider text-subtle" htmlFor={`ans-${q.id}`}>Answer</label>
      <textarea id={`ans-${q.id}`} rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write a clear, friendly answer…" className={cn(inputCls, 'h-auto resize-y py-2.5 leading-6')} autoFocus />
      <input value={by} onChange={(e) => setBy(e.target.value)} placeholder="Answered by (e.g. Security team)" aria-label="Answered by" className={inputCls} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => save(true)} className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-sm font-semibold text-white hover:brightness-110"><Globe className="h-4 w-4" /> Save & publish</button>
        <button type="button" onClick={() => save(false)} className="focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-sm font-semibold text-white hover:brightness-110"><CheckCircle2 className="h-4 w-4" /> Save answer</button>
        <button type="button" onClick={onClose} className="focus-ring h-9 rounded-lg border border-line px-3.5 text-sm text-fg hover:bg-fg/5">Cancel</button>
      </div>
    </div>
  );
}

function QuestionRow({ q }: { q: AmaQuestion }) {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const shortlisted = q.status === 'shortlisted';
  const act = 'focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition';

  return (
    <li className="py-5">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className={cn('rounded-full px-2.5 py-0.5 font-semibold', STATUS[q.status].cls)}>{STATUS[q.status].label}</span>
        <select value={q.category} onChange={(e) => updateQuestion(q.id, { category: e.target.value as AmaCategory })} aria-label="Category"
          className="h-7 cursor-pointer rounded-full border border-line bg-transparent px-2.5 text-xs text-fg focus:border-brand focus:outline-none">
          {AMA_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <span className="flex items-center gap-1 text-subtle">{q.anonymous && <EyeOff className="h-3.5 w-3.5" />}{askedBy(q)}</span>
        {q.email && <a href={`mailto:${q.email}`} className="text-brand hover:underline">{q.email}</a>}
        <span className="text-subtle">· {fmt(q.createdAt)}</span>
      </div>
      <p className="mt-2.5 text-[15px] font-medium leading-7 text-fg">{q.question}</p>
      {q.answer && !editing && (
        <p className="mt-2 border-l-2 border-emerald-500/60 pl-3 text-sm leading-6 text-muted">{q.answer}{q.answeredBy && <span className="block pt-1 text-xs text-subtle">— {q.answeredBy}</span>}</p>
      )}
      {editing ? <AnswerEditor q={q} onClose={() => setEditing(false)} /> : (
        <div className="mt-3 flex flex-wrap gap-2">
          {q.status !== 'archived' && q.status !== 'published' && (
            <button type="button" onClick={() => updateQuestion(q.id, { status: shortlisted ? (q.answer ? 'answered' : 'new') : 'shortlisted' })}
              className={cn(act, shortlisted ? 'border-amber-500/60 bg-amber-500/10 text-amber-600 dark:text-amber-300' : 'border-line text-fg hover:bg-fg/5')} aria-pressed={shortlisted}>
              <Star className={cn('h-3.5 w-3.5', shortlisted && 'fill-current')} /> {shortlisted ? 'Shortlisted' : 'Shortlist'}
            </button>
          )}
          <button type="button" onClick={() => setEditing(true)} className={cn(act, 'border-line text-fg hover:bg-fg/5')}><MessageSquareReply className="h-3.5 w-3.5" /> {q.answer ? 'Edit answer' : 'Answer'}</button>
          {q.status === 'published' ? (
            <button type="button" onClick={() => { updateQuestion(q.id, { status: 'answered' }); toast({ kind: 'info', title: 'Removed from the AMA page' }); }} className={cn(act, 'border-line text-fg hover:bg-fg/5')}><EyeOff className="h-3.5 w-3.5" /> Unpublish</button>
          ) : q.answer && q.status !== 'archived' ? (
            <button type="button" onClick={() => { updateQuestion(q.id, { status: 'published' }); toast({ kind: 'success', title: 'Published on the AMA page' }); }} className={cn(act, 'border-emerald-500/60 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-300')}><Globe className="h-3.5 w-3.5" /> Publish</button>
          ) : null}
          {q.status === 'archived' ? (
            <button type="button" onClick={() => updateQuestion(q.id, { status: q.answer ? 'answered' : 'new' })} className={cn(act, 'border-line text-fg hover:bg-fg/5')}><ArchiveRestore className="h-3.5 w-3.5" /> Restore</button>
          ) : (
            <button type="button" onClick={() => updateQuestion(q.id, { status: 'archived' })} className={cn(act, 'border-line text-muted hover:bg-fg/5')}><Archive className="h-3.5 w-3.5" /> Archive</button>
          )}
          <button type="button" onClick={() => { if (window.confirm('Delete this question permanently?')) { deleteQuestion(q.id); toast({ kind: 'info', title: 'Question deleted' }); } }}
            className={cn(act, 'border-line text-red-500 hover:bg-red-500/10')}><Trash2 className="h-3.5 w-3.5" /> Delete</button>
        </div>
      )}
    </li>
  );
}

function ExportDialog({ code, onClose }: { code: string; onClose: () => void }) {
  const { toast } = useToast();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="export-title" onClick={(e) => e.stopPropagation()} className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-t-2xl border border-line bg-bg p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="export-title" className="text-lg font-bold text-fg">Publish for every visitor</h2>
            <p className="mt-1 text-sm leading-6 text-muted">Until a backend is connected, questions you publish here are only visible in this browser. To show them to everyone, copy this code into <code className="rounded bg-fg/10 px-1 text-xs">src/data/amaData.ts</code> (replacing the existing list) and redeploy. Email addresses are removed.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line"><X className="h-4 w-4" /></button>
        </div>
        <pre translate="no" className="notranslate scrollbar-thin mt-4 flex-1 overflow-auto rounded-xl border border-line bg-[#0A0F1F] p-4 font-mono text-xs leading-5 text-sky-200">{code}</pre>
        <button type="button" onClick={async () => { await navigator.clipboard.writeText(code); toast({ kind: 'success', title: 'Copied to clipboard' }); }}
          className="focus-ring mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:brightness-110"><ClipboardCopy className="h-4 w-4" /> Copy code</button>
      </div>
    </div>
  );
}

export default function AmaAdminPage() {
  usePageMeta('AMA Admin — Manage Questions', 'Team dashboard for reviewing, categorising, shortlisting, answering and publishing Ask Me Anything questions submitted on the website.', { noindex: true });
  const all = useAmaQuestions();
  const [unlocked, setUnlocked] = useState(!PASSCODE);
  useEffect(() => { if (PASSCODE && sessionStorage.getItem(UNLOCK_KEY)) setUnlocked(true); }, []);
  const [tab, setTab] = useState<AmaStatus | 'all'>('all');
  const [cat, setCat] = useState<AmaCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'new' | 'old'>('new');
  const [exportCode, setExportCode] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = { all: all.length } as Record<AmaStatus | 'all', number>;
    (Object.keys(STATUS) as AmaStatus[]).forEach((s) => { c[s] = all.filter((q) => q.status === s).length; });
    return c;
  }, [all]);

  const shown = all
    .filter((q) => (tab === 'all' ? q.status !== 'archived' : q.status === tab))
    .filter((q) => cat === 'all' || q.category === cat)
    .filter((q) => !query.trim() || `${q.question} ${q.answer ?? ''} ${q.name ?? ''} ${q.email ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (sort === 'new' ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)));

  return (
    <section className="container-x py-10 sm:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">Team dashboard</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-fg sm:text-4xl">Ask Me Anything — questions</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Review new questions, sort them by topic, shortlist the best ones, write answers and publish them to the <Link to="/ama" className="font-semibold text-brand hover:underline">AMA page</Link>.</p>
        </div>
        {unlocked && (
          <div className="flex flex-wrap gap-2">
            <Link to="/ama" target="_blank" className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-fg hover:bg-fg/5"><ExternalLink className="h-4 w-4" /> View AMA page</Link>
            <button type="button" onClick={() => setExportCode(exportPublished(all))} className="focus-ring inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:brightness-110"><Download className="h-4 w-4" /> Export published</button>
          </div>
        )}
      </div>

      {!unlocked ? <Gate onUnlock={() => setUnlocked(true)} /> : (
        <>
          <p className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm leading-6 text-amber-700 dark:text-amber-200">
            <strong>Front-end preview:</strong> questions are saved in this browser only, and each new question is also sent to the lead webhook when it is configured. Connect a backend to share one inbox across the team.
          </p>

          {/* Stats */}
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 sm:grid-cols-4">
            {([['all', 'Total questions'], ['new', 'Waiting for review'], ['shortlisted', 'Shortlisted'], ['published', 'Published']] as const).map(([k, l]) => (
              <div key={k}>
                <dt className="text-xs text-subtle">{l}</dt>
                <dd className="mt-1 font-mono text-3xl font-bold text-fg">{counts[k]}</dd>
              </div>
            ))}
          </dl>

          {/* Tabs */}
          <div className="scrollbar-thin -mx-4 mt-6 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter by status">
            {TABS.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                className={cn('focus-ring inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition', tab === t ? 'bg-brand text-white' : 'text-muted hover:bg-fg/5 hover:text-fg')}>
                {t === 'all' ? 'All active' : STATUS[t].label}
                <span className={cn('rounded-full px-1.5 text-[11px]', tab === t ? 'bg-white/20' : 'bg-fg/10')}>{t === 'all' ? counts.all - counts.archived : counts[t]}</span>
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_220px_160px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search questions, answers, names or emails" aria-label="Search" className={cn(inputCls, 'pl-9')} />
            </div>
            <select value={cat} onChange={(e) => setCat(e.target.value as AmaCategory | 'all')} aria-label="Filter by category" className={cn(inputCls, 'cursor-pointer')}>
              <option value="all">All categories</option>
              {AMA_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value as 'new' | 'old')} aria-label="Sort" className={cn(inputCls, 'cursor-pointer')}>
              <option value="new">Newest first</option>
              <option value="old">Oldest first</option>
            </select>
          </div>

          {all.length === 0 ? (
            <div className="mt-10 flex flex-col items-center py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-fg/5 text-subtle"><Inbox className="h-7 w-7" /></span>
              <p className="mt-4 font-semibold text-fg">No questions yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted">Questions submitted on the AMA page appear here. You can also add a few examples to try the dashboard.</p>
              <button type="button" onClick={addSampleQuestions} className="focus-ring mt-5 h-10 rounded-xl border border-line px-4 text-sm font-semibold text-fg hover:bg-fg/5">Add example questions</button>
            </div>
          ) : shown.length === 0 ? (
            <p className="mt-10 text-center text-muted">No questions match these filters.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line border-b border-line">
              {shown.map((q) => <QuestionRow key={q.id} q={q} />)}
            </ul>
          )}
        </>
      )}

      {exportCode && <ExportDialog code={exportCode} onClose={() => setExportCode(null)} />}
    </section>
  );
}
