import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Mail, RotateCcw, Rocket, SendHorizontal, Sparkles, X } from 'lucide-react';
import { CHAT_CHIPS, CHAT_GREETING, CHAT_KB, CHAT_SMALLTALK, type ChatAction, type ChatLink } from '../../data/chatKnowledge';
import { searchPages } from '../../data/pagesRegistry';
import { useModals } from '../../hooks/useModals';

interface Msg { id: number; from: 'bot' | 'user'; text: string; links?: ChatLink[]; action?: ChatAction; chips?: boolean }

const STORE = 'vetra-chat';
const STOP = new Set('a an and are as at be by can could do does for from get have how i if in is it me my of on or our please should tell the there this to us vetra was we what when where which who why will with would you your'.split(' '));
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.\s-]/g, ' ').replace(/\s+/g, ' ').trim();
const stem = (w: string) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);

/** Best knowledge-base answer for a question, or a page-search fallback. Runs entirely in the browser. */
function reply(question: string): Omit<Msg, 'id' | 'from'> {
  const text = norm(question);
  for (const s of CHAT_SMALLTALK) if (s.keys.test(text) && text.split(' ').length <= 4) return { text: s.answer, chips: true };

  const padded = ` ${text} `;
  const tokens = new Set(text.split(' ').map(stem));
  let best = { score: 0, i: -1 };
  CHAT_KB.forEach((e, i) => {
    let score = 0;
    for (const k of e.keys) {
      if (k.includes(' ')) { if (padded.includes(` ${k} `)) score += 2 + k.split(' ').length; }
      else if (tokens.has(stem(k))) score += STOP.has(k) ? 0.5 : 1.5;
    }
    if (score > best.score) best = { score, i };
  });
  if (best.score >= 1.5) {
    const e = CHAT_KB[best.i];
    return { text: e.answer, links: e.links, action: e.action };
  }

  const terms = text.split(' ').filter((w) => w.length > 2 && !STOP.has(w));
  const found = new Map<string, ChatLink>();
  const add = (q: string) => searchPages(q, 3).forEach((p) => found.size < 3 && found.set(p.path, { label: p.title, to: p.path }));
  if (terms.length) add(terms.join(' '));
  if (!found.size) [...terms].sort((a, b) => b.length - a.length).slice(0, 3).forEach(add);
  if (found.size) return { text: 'I don’t have a direct answer for that, but these pages look relevant. If they don’t help, our team will reply personally.', links: [...found.values()], action: 'contact' };
  return { text: 'I don’t have an answer for that yet. Our team can help: send a message or book a short call.', action: 'contact', chips: true };
}

const greeting = (): Msg[] => [{ id: 0, from: 'bot', text: CHAT_GREETING, chips: true }];
function load(): Msg[] {
  try { const v = JSON.parse(sessionStorage.getItem(STORE) ?? 'null'); if (Array.isArray(v) && v.length) return v; } catch { /* ignore */ }
  return greeting();
}

export default function ChatPanel({ onClose }: { onClose: () => void }) {
  const { openAuth, openLead } = useModals();
  const navigate = useNavigate();
  const [msgs, setMsgs] = useState<Msg[]>(load);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef(0);

  useEffect(() => { inputRef.current?.focus({ preventScroll: true }); return () => window.clearTimeout(timer.current); }, []);
  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-40))); } catch { /* ignore */ } }, [msgs]);
  useEffect(() => { const el = logRef.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); }, [msgs, typing]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const ask = (q: string) => {
    const question = q.trim();
    if (!question || typing) return;
    const id = Date.now();
    setMsgs((m) => [...m.map((x) => ({ ...x, chips: false })), { id, from: 'user', text: question.slice(0, 500) }]);
    setInput('');
    setTyping(true);
    const answer = reply(question);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: id + 1, from: 'bot', ...answer }]);
    }, reduced ? 150 : Math.min(1400, 500 + answer.text.length * 3));
  };

  const submit = (e: FormEvent) => { e.preventDefault(); ask(input); };
  const reset = () => { window.clearTimeout(timer.current); setTyping(false); setMsgs(greeting()); inputRef.current?.focus(); };
  const doAction = (a: ChatAction) => {
    if (a === 'signup') { onClose(); openAuth('signup'); }
    else if (a === 'demo') { onClose(); openLead('demo-call'); }
    else { onClose(); navigate('/contact-us'); }
  };
  const ACTION: Record<ChatAction, { label: string; Icon: typeof Rocket }> = {
    signup: { label: 'Start Free', Icon: Rocket },
    demo: { label: 'Book A Demo', Icon: CalendarDays },
    contact: { label: 'Contact The Team', Icon: Mail },
  };

  return (
    <div role="dialog" aria-label="Ask Vetra chat assistant" className="chat-panel pointer-events-auto fixed inset-x-3 bottom-3 z-[70] flex h-[min(600px,calc(100svh-88px))] flex-col overflow-hidden rounded-3xl border border-line bg-card text-fg shadow-2xl shadow-black/40 sm:inset-x-auto sm:right-4 sm:w-[390px] md:bottom-6 md:right-6">
      <header className="chat-head relative flex items-center gap-3 px-4 py-3.5 text-white">
        <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
          <i className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-indigo-600 bg-emerald-400" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <b className="block text-[15px] font-bold leading-tight">Ask Vetra</b>
          <small className="block text-xs text-white/75">Instant Answers · Online</small>
        </span>
        <button type="button" onClick={reset} className="focus-ring grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white" aria-label="Start a new conversation" title="New conversation">
          <RotateCcw className="h-4 w-4" />
        </button>
        <button type="button" onClick={onClose} className="focus-ring grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white" aria-label="Close chat" title="Close">
          <X className="h-5 w-5" />
        </button>
      </header>

      <div ref={logRef} className="chat-log flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" role="log" aria-live="polite">
        {msgs.map((m) => (
          <div key={m.id} className={m.from === 'user' ? 'chat-row-user flex justify-end' : 'chat-row-bot flex gap-2'}>
            {m.from === 'bot' && <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" /></span>}
            <div className={m.from === 'user' ? 'max-w-[82%]' : 'min-w-0 max-w-[86%]'}>
              <p className={m.from === 'user' ? 'chat-bubble-user rounded-2xl rounded-br-md px-3.5 py-2.5 text-sm leading-relaxed text-white' : 'rounded-2xl rounded-tl-md border border-line bg-fg/[.04] px-3.5 py-2.5 text-sm leading-relaxed text-fg'}>{m.text}</p>
              {(m.links?.length || m.action) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {m.links?.map((l) => (
                    <Link key={l.to} to={l.to} className="focus-ring inline-flex items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-fg transition hover:border-brand/60 hover:text-brand">
                      {l.label}<ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  ))}
                  {m.action && (() => { const { label, Icon } = ACTION[m.action]; return (
                    <button type="button" onClick={() => doAction(m.action!)} className="chat-bubble-user focus-ring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white transition hover:brightness-110">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />{label}
                    </button>
                  ); })()}
                </div>
              )}
              {m.chips && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {CHAT_CHIPS.map((c) => (
                    <button key={c.id} type="button" onClick={() => ask(c.label)} className="focus-ring rounded-full border border-brand/30 bg-brand/[.07] px-3 py-1.5 text-xs font-semibold text-brand transition hover:border-brand/60 hover:bg-brand/15">
                      {c.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex gap-2" aria-label="Assistant is typing">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" /></span>
            <span className="chat-typing inline-flex items-center gap-1 rounded-2xl rounded-tl-md border border-line bg-fg/[.04] px-3.5 py-3"><i /><i /><i /></span>
          </div>
        )}
      </div>

      <form onSubmit={submit} className="border-t border-line p-3">
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-fg/[.03] py-1.5 pl-3.5 pr-1.5 transition focus-within:border-brand/60 focus-within:ring-2 focus-within:ring-brand/20">
          <label htmlFor="chat-input" className="sr-only">Type your question</label>
          <input id="chat-input" ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} autoComplete="off"
            placeholder="Type your question…" className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-subtle" />
          <button type="submit" disabled={!input.trim() || typing} className="chat-bubble-user focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white transition hover:brightness-110 disabled:opacity-40" aria-label="Send question">
            <SendHorizontal className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-[11px] text-subtle">Automated answers from Vetra’s help content.</p>
      </form>
    </div>
  );
}
