/**
 * Title Case for headings: the first letter of every word is capitalised ("Try it now" → "Try It Now").
 * Words that must keep their exact form are left alone: URLs, domains, code (tracker.track, @vozango/react),
 * and brand/tech spellings such as iOS, npm or cURL. Hyphenated words capitalise each part (Real-Time).
 */
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { hasTranslation, translate, useLang, type LangCode } from '../i18n';

/** Heading text in the active language: a dictionary translation when there is one, else English Title Case. */
function localHeading(text: string, lang: LangCode): string {
  return lang !== 'en' && hasTranslation(text) ? translate(lang, text) : titleCase(text);
}

const KEEP = new Set(['iOS', 'iPadOS', 'macOS', 'npm', 'pnpm', 'cURL', 'gRPC', 'eBPF', 'vs', 'e.g.', 'i.e.', 'etc.']);

function capWord(word: string): string {
  if (!word || KEEP.has(word.replace(/[^\w.]+$/, ''))) return word;
  // Code, paths, domains, handles and versions keep their exact spelling.
  const core = word.replace(/^["'“‘([]+/, '');
  // Numbers stay as they are, but a number-led compound still capitalises its words ("14-day" → "14-Day").
  if (/^\d[\d,]*-[A-Za-z]/.test(core)) return word.split('-').map((p, i) => (i === 0 ? p : capWord(p))).join('-');
  if (/[./@_=:<>(){}[\]\\]\w/.test(core) || /^[\d$#@]/.test(core)) return word;
  return word.split('-').map((part) => {
    const i = part.search(/[A-Za-z]/);
    if (i < 0) return part;
    // Mixed-case tokens (iPhone, eBPF) are proper nouns: keep them.
    if (/[a-z]/.test(part[i]) && /[A-Z]/.test(part.slice(i + 1))) return part;
    return part.slice(0, i) + part[i].toUpperCase() + part.slice(i + 1);
  }).join('-');
}

export function titleCase(text: string): string {
  return text.split(/(\s+)/).map((w) => (/^\s+$/.test(w) ? w : capWord(w))).join('');
}

/** Title-case every text node inside a heading, keeping nested elements (gradient spans, links) intact. */
export function titleCaseNode(node: ReactNode, lang: LangCode = 'en'): ReactNode {
  if (typeof node === 'string') return localHeading(node, lang);
  if (Array.isArray(node)) return Children.map(node, (c) => titleCaseNode(c, lang));
  if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    if (el.props.children === undefined) return el;
    return cloneElement(el, undefined, titleCaseNode(el.props.children, lang));
  }
  return node;
}

/** Wrap heading content: <h2><TC>Built for your industry</TC></h2> renders "Built For Your Industry". */
export function TC({ children }: { children?: ReactNode }) {
  const lang = useLang();
  return <>{titleCaseNode(children, lang)}</>;
}

const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'from', 'in', 'into', 'is', 'it', 'its', 'of', 'on', 'or', 'our', 'the', 'their', 'this', 'that', 'to', 'us', 'we', 'with', 'you', 'your', 'vs', 'vs.']);
const isSmall = (w: string) => { const b = w.toLowerCase().replace(/[^a-z.]/g, ''); return !b || SMALL.has(b); };

/**
 * Split a heading into [plain, accent]: the accent is the second sentence of a two-sentence heading
 * ("See Your Users Clearly. | Act Instantly.") or the closing key phrase, about a third of the words
 * ("Your Behaviour Analytics | Command Centre"). The accent never starts on a filler word: it grows
 * back to the nearest content word ("Built For | Billions Of Events").
 */
export function splitAccent(text: string): [string, string] {
  const t = text.trim();
  const two = t.match(/^(.+?[.!?:।؟])\s+(\S.*)$/);
  if (two) return [`${two[1]} `, two[2]];
  const words = t.split(/\s+/);
  const n = words.length;
  if (n === 1) return ['', t];
  let start = n - Math.min(3, Math.max(1, Math.round(n / 3)));
  while (start > 1 && isSmall(words[start])) start--;
  while (start < n - 1 && isSmall(words[start])) start++;
  return [`${words.slice(0, start).join(' ')} `, words.slice(start).join(' ')];
}

/**
 * Display-heading content with a gradient accent on its key phrase. A plain string gets one
 * automatically; JSX that already marks its own accent span is only title-cased. `light` is for
 * headings on dark/brand backgrounds, where the standard blue gradient would lack contrast.
 */
export function Accent({ children, light = false }: { children?: ReactNode; light?: boolean }) {
  const lang = useLang();
  // A single wrapper that only carries an id (<span id="x">Title</span>): accent its text.
  if (isValidElement(children)) {
    const el = children as ReactElement<{ children?: ReactNode }>;
    if (typeof el.props.children === 'string') return cloneElement(el, undefined, <Accent light={light}>{el.props.children}</Accent>);
  }
  if (typeof children !== 'string') return <TC>{children}</TC>;
  const [plain, accent] = splitAccent(localHeading(children, lang));
  return <>{plain}<span className={light ? 'text-gradient-light' : 'text-gradient'}>{accent}</span></>;
}

/**
 * A short, punchy version of a long results headline for display headings: keeps the claim and its
 * number and drops the trailing "how" clause ("Cut payroll errors by 63% with behaviour-driven fixes"
 * → "Cut payroll errors by 63%"). The full sentence stays in SEO titles and body copy.
 */
export function shortHeadline(text: string): string {
  if (text.length <= 40) return text;
  const m = text.match(/^(.*?)\s+(?:with|using|by measuring|across|than|from)\s/i);
  const cut = m?.[1]?.trim();
  return cut && cut.split(/\s+/).length >= 3 ? cut : text;
}
