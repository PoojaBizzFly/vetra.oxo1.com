import { useState, type ReactNode } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { useCopy } from '../../hooks/useCopy';
import { cn } from '../../lib/utils';

const KEYWORDS = new Set([
  'import', 'from', 'export', 'default', 'const', 'let', 'var', 'function', 'return', 'await', 'async', 'new', 'if', 'else',
  'for', 'while', 'class', 'extends', 'public', 'private', 'void', 'def', 'struct', 'fn', 'func', 'package', 'use', 'true',
  'false', 'null', 'None', 'True', 'False', 'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'ORDER', 'AS', 'SUM', 'DESC', 'interval',
  'resource', 'val', 'override', 'fun', 'init', 'var', 'do', 'end', 'defer', 'type', 'interface', 'include', 'self', 'this',
  'curl', 'npm', 'install', 'pip', 'process', 'try', 'catch', 'yield', 'of', 'in', 'static', 'final', 'module', 'mut',
]);

const TOKEN = /(\/\/[^\n]*|#(?![{\w-]*["'])[^\n]*|--[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`|@\w+|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;

function highlight(code: string, language: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  const allowHash = ['python', 'yaml', 'ruby', 'bash', 'sh', 'hcl', 'elixir'].includes(language);
  const allowDashDash = language === 'sql';
  for (const m of code.matchAll(TOKEN)) {
    const tok = m[0];
    const idx = m.index ?? 0;
    if (idx > last) out.push(code.slice(last, idx));
    let cls = '';
    if (tok.startsWith('//')) cls = 'text-slate-500 italic';
    else if (tok.startsWith('#')) cls = allowHash ? 'text-slate-500 italic' : '';
    else if (tok.startsWith('--')) cls = allowDashDash ? 'text-slate-500 italic' : '';
    else if (/^["'`]/.test(tok)) cls = 'text-blue-300';
    else if (tok.startsWith('@')) cls = 'text-amber-300';
    else if (/^\d/.test(tok)) cls = 'text-orange-300';
    else if (KEYWORDS.has(tok)) cls = 'text-blue-300';
    else if (/^[A-Z][a-zA-Z0-9]+$/.test(tok)) cls = 'text-sky-300';
    else if (code[idx + tok.length] === '(') cls = 'text-sky-300';
    out.push(cls ? <span key={key++} className={cls}>{tok}</span> : tok);
    last = idx + tok.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export interface CodeTab { label: string; language: string; code: string }

export function CodeBlock({ tabs, className, title }: { tabs: CodeTab[]; className?: string; title?: string }) {
  const [active, setActive] = useState(0);
  const { copied, copy } = useCopy();
  const current = tabs[Math.min(active, tabs.length - 1)];
  return (
    <div className={cn('ink overflow-hidden rounded-2xl border border-white/10 bg-[#0A0F1F] shadow-2xl shadow-black/30', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[0.03] px-3">
        <div className="flex min-w-0 items-center gap-1 overflow-x-auto scrollbar-thin py-2">
          <div className="mr-2 hidden gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-blue-400/80" />
          </div>
          {title && tabs.length === 1 ? (
            <span className="truncate px-2 font-mono text-xs text-slate-400">{title}</span>
          ) : tabs.map((t, i) => (
            <button
              key={t.label}
              onClick={() => setActive(i)}
              className={cn('shrink-0 rounded-md px-2.5 py-1 font-mono text-xs transition',
                i === active ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200')}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => copy(current.code)}
          className="focus-ring flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-blue-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre translate="no" className="notranslate scrollbar-thin overflow-x-auto p-4 text-[13px] leading-relaxed text-slate-200">
        <code className="font-mono">{highlight(current.code, current.language)}</code>
      </pre>
    </div>
  );
}

export function CopyCommand({ command, className }: { command: string; className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      onClick={() => copy(command)}
      className={cn('ink focus-ring group flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#0A0F1F] px-4 py-3 text-left font-mono text-sm text-slate-200 transition hover:border-brand/60', className)}
      aria-label={`Copy command: ${command}`}
    >
      <Terminal className="h-4 w-4 shrink-0 text-pulse" />
      <span className="min-w-0 flex-1 truncate"><span className="text-slate-500">$ </span>{command}</span>
      {copied ? <Check className="h-4 w-4 shrink-0 text-blue-400" /> : <Copy className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-white" />}
    </button>
  );
}
