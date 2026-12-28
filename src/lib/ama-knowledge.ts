/** Picks the answer for a question in the "Ask Vozango" chat (components/chat/ChatPanel.tsx). */
import { CHAT_KB, type ChatAction, type ChatLink } from '../data/chatKnowledge';
import { searchPages } from '../data/pagesRegistry';
import { matchSmallTalk, type SmallTalk } from './ama-small-talk';

export interface ChatReply { text: string; links?: ChatLink[]; action?: ChatAction; chips?: boolean }

const STOP = new Set('a an and are as at be by can could do does for from get have how i if in is it me my of on or our please should tell the there this to us vozango was we what when where which who why will with would you your'.split(' '));
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9.\s-]/g, ' ').replace(/\s+/g, ' ').trim();
const stem = (w: string) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);

/** Small talk first, then the best knowledge-base answer, then a page-search fallback. Runs entirely in the browser. */
export function reply(question: string, talk: SmallTalk): ChatReply {
  const casual = matchSmallTalk(talk, question);
  if (casual) return { text: casual.answer, links: casual.links, chips: !casual.links.length };

  const text = norm(question);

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
