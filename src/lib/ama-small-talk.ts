/**
 * Small talk for the "Ask Vozango" chat: parses public/docs/ama-small-talk.md and matches greetings, thanks, "help"
 * and other casual messages. Checked before the knowledge base (lib/ama-knowledge.ts).
 */
import { CHAT_SMALLTALK_FALLBACK, type ChatLink } from '../data/chatKnowledge';
import { safeHref } from './safe-href';

interface Group { name: string; replies: string[]; links: ChatLink[] }

export interface SmallTalk {
  /** In document order: when a message combines groups, the later one wins. */
  groups: Group[];
  /** Normalised trigger phrase → group index. */
  triggers: Map<string, number>;
  /** Words that may appear next to a trigger without changing its meaning ("hi there"). */
  ignored: Set<string>;
  /** Words in the longest trigger. */
  longest: number;
}

export interface SmallTalkReply { group: string; answer: string; links: ChatLink[] }

const MAX_LINKS = 3;
/** Longer messages are never small talk, even if every word is a trigger. */
const MAX_WORDS = 12;

/**
 * Lowercase, no punctuation, emoji or apostrophes, single spaces, stretched letters shortened ("hiiii" → "hi").
 * \p{M} keeps the vowel signs of Hindi and Marathi words.
 */
export function normalizeMessage(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/['’‘`\u200c\u200d]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .replace(/(\p{L})\1{2,}/gu, '$1')
    .trim();
}

export function parseSmallTalk(md: string): SmallTalk {
  const all: (Group & { triggers: string[] })[] = [];
  const ignored = new Set<string>();
  const list = (s: string) => s.split(',').map(normalizeMessage).filter(Boolean);
  for (const line of md.split(/\r?\n/)) {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) { all.push({ name: heading[1].trim(), replies: [], links: [], triggers: [] }); continue; }
    const field = line.match(/^(Ignored words|Triggers|Reply|Links):\s*(.+)$/i);
    if (!field) continue;
    const key = field[1].toLowerCase();
    const value = field[2].trim();
    if (key === 'ignored words') { for (const w of list(value)) ignored.add(w); continue; }
    const group = all.at(-1);
    if (!group) continue;
    if (key === 'triggers') group.triggers.push(...list(value));
    else if (key === 'reply') group.replies.push(value);
    else for (const m of value.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
      const to = safeHref(m[2]);
      if (to && group.links.length < MAX_LINKS && !group.links.some((l) => l.to === to)) group.links.push({ label: m[1].trim(), to });
    }
  }
  const groups: Group[] = [];
  const triggers = new Map<string, number>();
  let longest = 0;
  for (const { triggers: phrases, ...group } of all) {
    if (!group.replies.length || !phrases.length) continue; // incomplete groups are skipped
    groups.push(group);
    for (const t of phrases) {
      if (!triggers.has(t)) triggers.set(t, groups.length - 1);
      longest = Math.max(longest, t.split(' ').length);
    }
  }
  return { groups, triggers, ignored, longest };
}

/**
 * The small-talk reply for a message, or null when it should go to the knowledge base. Every word has to belong to
 * a trigger or be an ignored word, so one casual word inside a real question ("help with pricing") never matches.
 */
export function matchSmallTalk(talk: SmallTalk, message: string): SmallTalkReply | null {
  const text = normalizeMessage(message);
  if (!text) return null;
  let found = talk.triggers.get(text) ?? -1;
  if (found < 0) {
    const words = text.split(' ');
    if (words.length > MAX_WORDS) return null;
    for (let i = 0; i < words.length;) {
      let n = Math.min(talk.longest, words.length - i);
      while (n > 0 && !talk.triggers.has(words.slice(i, i + n).join(' '))) n--;
      if (n) { found = Math.max(found, talk.triggers.get(words.slice(i, i + n).join(' '))!); i += n; }
      else if (talk.ignored.has(words[i])) i++;
      else return null;
    }
    if (found < 0) return null;
  }
  const { name, replies, links } = talk.groups[found];
  const pick = [...text].reduce((sum, c) => sum + c.codePointAt(0)!, 0) % replies.length;
  return { group: name, answer: replies[pick], links };
}

let cache: Promise<SmallTalk> | null = null;

/**
 * Loads the small-talk file once per visit. If it is missing, slow or not the expected document (a static host may
 * answer with an HTML page), the built-in replies are used and the next call tries again. Never rejects.
 */
export function loadSmallTalk(): Promise<SmallTalk> {
  cache ??= fetch(`${import.meta.env.BASE_URL}docs/ama-small-talk.md`, { signal: AbortSignal.timeout(3000) })
    .then(async (res) => {
      const talk = parseSmallTalk(res.ok ? await res.text() : '');
      if (!talk.groups.length) throw new Error('small talk file unavailable');
      return talk;
    })
    .catch(() => { cache = null; return parseSmallTalk(CHAT_SMALLTALK_FALLBACK); });
  return cache;
}
