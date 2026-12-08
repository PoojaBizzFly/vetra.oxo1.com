import { useMemo, useState, type FormEvent } from 'react';
import { ArrowDown, CheckCircle2, Clock, EyeOff, Loader2, MessageCircleQuestion, MessagesSquare, Search, Send, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { PageHero } from '../components/sections/PageHero';
import { PageFaq } from '../components/sections/PageContent';
import { SectionHeading } from '../components/ui/SectionHeading';
import { usePageMeta } from '../hooks/usePageMeta';
import { useToast } from '../hooks/useToast';
import { cn } from '../lib/utils';
import { validateEmail, validateName } from '../lib/validation';
import { AMA_CATEGORIES, QUESTION_MAX, QUESTION_MIN, askedBy, submitQuestion, useMyPendingQuestions, usePublishedQuestions, type AmaCategory } from '../lib/ama';

const inputCls = 'h-11 w-full rounded-xl border border-line bg-bg/60 px-3.5 text-sm text-fg placeholder:text-subtle focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30';
const labelCls = 'mb-1.5 block text-sm font-medium text-fg';
const errCls = 'mt-1.5 text-xs text-red-500';

const STEPS = [
  { icon: MessageCircleQuestion, title: 'Ask', text: 'Type your question and pick a topic. Add your name, or switch on anonymous mode.' },
  { icon: ShieldCheck, title: 'We review', text: 'Our team reads every question and shortlists the ones most useful to everyone.' },
  { icon: UserRound, title: 'Experts answer', text: 'Founders, engineers and specialists write clear, honest answers.' },
  { icon: MessagesSquare, title: 'Published here', text: 'Selected questions and answers appear on this page for everyone to read.' },
];

const FAQS = [
  { q: 'Is it really anonymous?', a: 'Yes. When you switch on “Ask anonymously”, we do not ask for or store your name, and the published question shows “Anonymous”. An email address is optional and only used to tell you when your question is answered; it is never published.' },
  { q: 'Will every question be answered?', a: 'We read every question. Questions that are useful to many people are shortlisted and answered on this page. Account-specific questions are answered privately by our support team if you leave an email address.' },
  { q: 'How long does it take to get an answer?', a: 'Most shortlisted questions are answered within five working days. Urgent product or billing issues are faster through support on +91 20 4855 9210.' },
  { q: 'What kind of questions can I ask?', a: 'Anything about our product, pricing, security, integrations, roadmap, careers or the company. Please do not share passwords, personal data of others or confidential customer information.' },
  { q: 'Can I ask more than one question?', a: 'Of course. After you submit one question the form resets so you can ask another straight away.' },
];

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function AskForm() {
  const { toast } = useToast();
  const empty = { question: '', category: '' as AmaCategory | '', name: '', email: '', anonymous: false, consent: false };
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<null | { anonymous: boolean }>(null);
  const len = f.question.trim().length;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string | undefined> = {
      question: !len ? 'Please type your question' : len < QUESTION_MIN ? `Please add a little more detail (at least ${QUESTION_MIN} characters)` : len > QUESTION_MAX ? `Please keep it under ${QUESTION_MAX} characters` : undefined,
      category: f.category ? undefined : 'Please choose a topic',
      name: f.anonymous ? undefined : validateName(f.name),
      email: f.email.trim() ? validateEmail(f.email) : undefined,
      consent: f.consent ? undefined : 'Please accept the guidelines to continue',
    };
    const clean = Object.fromEntries(Object.entries(er).filter(([, v]) => v)) as Record<string, string>;
    setErrors(clean);
    if (Object.keys(clean).length) {
      document.getElementById(`ama-${Object.keys(clean)[0]}`)?.focus();
      return;
    }
    setLoading(true);
    try {
      await submitQuestion({ question: f.question, category: f.category as AmaCategory, anonymous: f.anonymous, name: f.name, email: f.email });
      setDone({ anonymous: f.anonymous });
      setF(empty);
      toast({ kind: 'success', title: 'Question sent', description: 'Thank you! Our team will review it shortly.' });
    } catch {
      toast({ kind: 'error', title: 'Could not send your question', description: 'Please check your connection and try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-line bg-card/60 px-6 py-12 text-center" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-growth/15 text-growth"><CheckCircle2 className="h-7 w-7" /></span>
        <h3 className="mt-5 text-xl font-bold text-fg">Thank you, your question is in!</h3>
        <p className="mt-2 max-w-md text-sm leading-7 text-muted">
          {done.anonymous ? 'It was sent anonymously, so your name will not appear anywhere.' : 'If it is selected, it will be published with your name.'} You can see it now under “Questions our community asked”, marked “Awaiting answer”. Answers usually arrive within five working days.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href="#my-questions" className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:brightness-110"><ArrowDown className="h-4 w-4" /> See my question</a>
          <button type="button" onClick={() => setDone(null)} className="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-5 text-sm font-semibold text-fg transition hover:bg-fg/5">
            Ask another question
          </button>
        </div>
      </div>
    );
  }

  const set = (k: 'question' | 'name' | 'email' | 'category') => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div>
        <label htmlFor="ama-question" className={labelCls}>Your question</label>
        <textarea id="ama-question" rows={5} value={f.question} onChange={set('question')} maxLength={QUESTION_MAX + 50}
          placeholder="For example: How do you keep customer data safe?"
          aria-invalid={Boolean(errors.question)} aria-describedby="ama-question-help"
          className={cn(inputCls, 'h-auto resize-y py-3 leading-6', errors.question && 'border-red-500')} />
        <div className="mt-1.5 flex justify-between gap-3 text-xs" id="ama-question-help">
          <span className="text-red-500">{errors.question}</span>
          <span className={cn('shrink-0 tabular-nums', len > QUESTION_MAX ? 'text-red-500' : 'text-subtle')}>{len} / {QUESTION_MAX}</span>
        </div>
      </div>

      <div>
        <label htmlFor="ama-category" className={labelCls}>Topic</label>
        <select id="ama-category" value={f.category} onChange={set('category')} aria-invalid={Boolean(errors.category)}
          className={cn(inputCls, 'cursor-pointer', !f.category && 'text-subtle', errors.category && 'border-red-500')}>
          <option value="" disabled>Choose a topic</option>
          {AMA_CATEGORIES.map((c) => <option key={c} value={c} className="text-fg">{c}</option>)}
        </select>
        {errors.category && <p className={errCls}>{errors.category}</p>}
      </div>

      {/* Anonymous switch */}
      <button type="button" role="switch" aria-checked={f.anonymous} onClick={() => setF((p) => ({ ...p, anonymous: !p.anonymous }))}
        className={cn('focus-ring flex w-full items-center gap-4 rounded-xl border p-4 text-left transition', f.anonymous ? 'border-brand/60 bg-brand/10' : 'border-line hover:border-fg/30')}>
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', f.anonymous ? 'bg-brand text-white' : 'bg-fg/5 text-muted')}><EyeOff className="h-5 w-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-fg">Ask anonymously</span>
          <span className="block text-xs leading-5 text-muted">Your name is not collected and the question is published as “Anonymous”.</span>
        </span>
        <span className={cn('relative h-6 w-11 shrink-0 rounded-full transition', f.anonymous ? 'bg-brand' : 'bg-fg/20')} aria-hidden="true">
          <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', f.anonymous ? 'left-[22px]' : 'left-0.5')} />
        </span>
      </button>

      <div className="grid gap-5 sm:grid-cols-2">
        {!f.anonymous && (
          <div>
            <label htmlFor="ama-name" className={labelCls}>Your name</label>
            <input id="ama-name" value={f.name} onChange={set('name')} autoComplete="name" placeholder="Shown with your question" aria-invalid={Boolean(errors.name)} className={cn(inputCls, errors.name && 'border-red-500')} />
            {errors.name && <p className={errCls}>{errors.name}</p>}
          </div>
        )}
        <div className={cn(f.anonymous && 'sm:col-span-2')}>
          <label htmlFor="ama-email" className={labelCls}>Email <span className="font-normal text-subtle">(optional)</span></label>
          <input id="ama-email" type="email" value={f.email} onChange={set('email')} autoComplete="email" inputMode="email" placeholder="We will tell you when it is answered" aria-invalid={Boolean(errors.email)} className={cn(inputCls, errors.email && 'border-red-500')} />
          {errors.email ? <p className={errCls}>{errors.email}</p> : <p className="mt-1.5 text-xs text-subtle">Never published or shared.</p>}
        </div>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-muted">
          <input id="ama-consent" type="checkbox" checked={f.consent} onChange={(e) => setF((p) => ({ ...p, consent: e.target.checked }))} className="mt-1 h-4 w-4 shrink-0 accent-blue-600" />
          <span>I agree that my question may be published on this page, and I have not included passwords or other people’s personal data.</span>
        </label>
        {errors.consent && <p className={errCls}>{errors.consent}</p>}
      </div>

      <button type="submit" disabled={loading} className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110 disabled:opacity-70 sm:w-auto">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {loading ? 'Sending…' : 'Submit question'}
      </button>
    </form>
  );
}

function PublishedList() {
  const all = usePublishedQuestions();
  const mine = useMyPendingQuestions();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<AmaCategory | 'All'>('All');
  const cats = useMemo(() => AMA_CATEGORIES.filter((c) => all.some((q) => q.category === c)), [all]);
  const shown = all.filter((q) => (cat === 'All' || q.category === cat) && (!query.trim() || `${q.question} ${q.answer}`.toLowerCase().includes(query.trim().toLowerCase())));

  return (
    <section id="answers" className="container-x mt-24 scroll-mt-24" aria-labelledby="answers-title">
      <SectionHeading eyebrow="Answered" title={<span id="answers-title">Questions our community asked</span>} subtitle="Real questions from visitors and customers, answered by the people who build Activity Analytics." />
      <div className="mx-auto mt-10 max-w-4xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search answered questions" aria-label="Search answered questions" className={cn(inputCls, 'pl-10')} />
        </div>
        <div className="scrollbar-thin -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="radiogroup" aria-label="Filter by topic">
          {(['All', ...cats] as const).map((c) => (
            <button key={c} type="button" role="radio" aria-checked={cat === c} onClick={() => setCat(c)}
              className={cn('focus-ring h-9 shrink-0 rounded-full border px-4 text-sm transition', cat === c ? 'border-brand bg-brand text-white' : 'border-line text-muted hover:border-fg/30 hover:text-fg')}>
              {c}
            </button>
          ))}
        </div>

        {mine.length > 0 && (
          <div id="my-questions" className="mt-8 scroll-mt-28 rounded-2xl border border-amber-500/40 bg-amber-500/[0.06] p-5 sm:p-6" aria-labelledby="my-questions-title">
            <h3 id="my-questions-title" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300"><Clock className="h-4 w-4" /> Your questions ({mine.length})</h3>
            <ol className="mt-2 divide-y divide-amber-500/20">
              {mine.map((q) => (
                <li key={q.id} className="py-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-subtle">
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-700 dark:text-amber-300">Awaiting answer</span>
                    <span className="rounded-full bg-brand/10 px-2.5 py-0.5 font-semibold text-brand">{q.category}</span>
                    <span>Asked by {askedBy(q)}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={q.createdAt}>{fmtDate(q.createdAt)}</time>
                  </div>
                  <p className="mt-2.5 flex gap-3 text-base font-semibold leading-7 text-fg"><span className="font-mono text-brand" aria-hidden="true">Q.</span>{q.question}</p>
                  <p className="mt-1 pl-7 text-sm text-muted">{q.status === 'shortlisted' ? 'Good news: our team has shortlisted your question and is preparing an answer.' : 'Our team will review it soon. Once answered, it appears in the list below for everyone.'}</p>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-subtle">Only you can see questions that are still waiting for an answer.</p>
          </div>
        )}

        {shown.length === 0 ? (
          <p className="mt-10 text-center text-muted">No answered questions match your search yet. Ask it above and we may answer it here.</p>
        ) : (
          <ol className="mt-8 divide-y divide-line border-y border-line">
            {shown.map((q) => (
              <li key={q.id} className="py-7">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-subtle">
                  <span className="rounded-full bg-brand/10 px-2.5 py-0.5 font-semibold text-brand">{q.category}</span>
                  <span>Asked by {askedBy(q)}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={q.publishedAt ?? q.createdAt}>{fmtDate(q.publishedAt ?? q.createdAt)}</time>
                </div>
                <h3 className="mt-3 flex gap-3 text-lg font-semibold leading-7 text-fg"><span className="font-mono text-brand" aria-hidden="true">Q.</span>{q.question}</h3>
                <div className="mt-3 flex gap-3 text-[15px] leading-7 text-muted">
                  <span className="font-mono font-semibold text-growth" aria-hidden="true">A.</span>
                  <div>
                    <p>{q.answer}</p>
                    {q.answeredBy && <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-subtle">— {q.answeredBy}</p>}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

export default function AmaPage() {
  usePageMeta('Ask Me Anything (AMA) — Ask Our Team a Question', 'Ask the Activity Analytics team anything about our product, pricing, security, roadmap or careers. Submit with your name or anonymously and read published answers.', { keywords: ['ask me anything', 'AMA', 'activity analytics questions', 'ask the founders'] });
  const published = usePublishedQuestions();

  return (
    <>
      <PageHero crumbs={[{ label: 'Ask Me Anything' }]} eyebrow={<><Sparkles className="h-3.5 w-3.5 text-amber-500" /> Ask Me Anything (AMA)</>}
        title={<>Ask our team <span className="text-gradient">anything</span></>}
        subtitle="Curious about our product, pricing, security, roadmap or what it is like to work here? Ask the people who build Activity Analytics. Use your name or stay anonymous: it is your choice."
        aside={
          <div className="relative flex h-64 flex-col justify-center gap-3 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-[#0b132b] via-[#0e1d4a] to-[#1d4ed8] p-6 sm:h-80 sm:p-8">
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white/10 px-4 py-3 text-sm text-white backdrop-blur">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">Anonymous asked</p>
              <p className="mt-1">Can we keep all our data inside India?</p>
            </div>
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-white px-4 py-3 text-sm text-slate-800 shadow-xl">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">Security team answered</p>
              <p className="mt-1">Yes. Pick the India region and everything stays in Mumbai.</p>
            </div>
            <p className="mt-2 text-center text-xs text-blue-100/80">{published.length}+ questions answered publicly</p>
          </div>
        }>
        <div className="flex flex-wrap gap-3">
          <a href="#ask" className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:brightness-110"><MessageCircleQuestion className="h-4 w-4" /> Ask a question</a>
          <a href="#answers" className="focus-ring inline-flex h-12 items-center gap-2 rounded-xl border border-line px-6 text-sm font-semibold text-fg transition hover:border-fg/40 hover:bg-fg/5"><MessagesSquare className="h-4 w-4" /> Read answers</a>
        </div>
      </PageHero>

      <section id="ask" className="container-x mt-10 scroll-mt-24" aria-labelledby="ask-title">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div>
            <span className="eyebrow"><span className="h-1.5 w-1.5 rounded-full bg-pulse" />Your question</span>
            <h2 id="ask-title" className="mt-4 text-3xl font-bold tracking-tight text-fg sm:text-4xl">Ask in under a minute</h2>
            <p className="mt-4 leading-8 text-muted">No account needed. Write your question, choose a topic and send it. Switch on anonymous mode if you would rather not share your name.</p>
            <ol className="mt-8 space-y-6">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card text-brand"><s.icon className="h-5 w-5" /></span>
                  <div>
                    <p className="font-semibold text-fg"><span className="mr-1.5 font-mono text-xs text-subtle">0{i + 1}</span>{s.title}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl border border-line bg-card/40 p-5 sm:p-8">
            <AskForm />
          </div>
        </div>
      </section>

      <PublishedList />

      <PageFaq faqs={FAQS} title="About Ask Me Anything" />
    </>
  );
}
