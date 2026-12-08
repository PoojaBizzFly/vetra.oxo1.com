/**
 * Ask Me Anything (AMA): question store used by the public /ama page and the /ama/admin dashboard.
 *
 * FRONTEND ONLY. Questions are kept in this browser's localStorage, and every new question is also
 * posted to the lead webhook (VITE_LEAD_WEBHOOK_URL, type "ama") so the team receives it.
 * To go live with a shared inbox, replace the bodies of the functions in the "Storage" section with
 * calls to your API; the pages only use the exported functions and the `useAmaQuestions` hook.
 */
import { useEffect, useState } from 'react';
import { submitLead } from './leads';
import { AMA_PUBLISHED } from '../data/amaData';

export const AMA_CATEGORIES = [
  'Product & features',
  'Pricing & plans',
  'Security & privacy',
  'Integrations & SDKs',
  'Careers & culture',
  'Company & roadmap',
  'Other',
] as const;
export type AmaCategory = (typeof AMA_CATEGORIES)[number];

/** new → shortlisted → answered → published; archived hides a question without deleting it. */
export type AmaStatus = 'new' | 'shortlisted' | 'answered' | 'published' | 'archived';

export interface AmaQuestion {
  id: string;
  question: string;
  category: AmaCategory;
  anonymous: boolean;
  name?: string;
  email?: string;
  status: AmaStatus;
  answer?: string;
  answeredBy?: string;
  createdAt: string;
  publishedAt?: string;
}

export const QUESTION_MIN = 15;
export const QUESTION_MAX = 500;

/** Public display name for a question's author. */
export const askedBy = (q: Pick<AmaQuestion, 'anonymous' | 'name'>) => (q.anonymous || !q.name ? 'Anonymous' : q.name);

// ---------------------------------------------------------------- Storage (swap for an API later)

const KEY = 'vetra-ama-v1';
/** IDs of questions asked from this browser, so visitors see their own questions while they wait. */
const MINE_KEY = 'vetra-ama-mine';
const EVENT = 'site:ama-change';

function read(): AmaQuestion[] {
  if (typeof localStorage === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as AmaQuestion[]; } catch { return []; }
}
function write(list: AmaQuestion[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}
const newId = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);

function myIds(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(MINE_KEY) || '[]') as string[]; } catch { return []; }
}

export function listQuestions(): AmaQuestion[] {
  return read().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function submitQuestion(input: { question: string; category: AmaCategory; anonymous: boolean; name?: string; email?: string }) {
  const q: AmaQuestion = {
    id: newId(),
    question: input.question.trim(),
    category: input.category,
    anonymous: input.anonymous,
    // Anonymous questions never store a name; the email (optional) is only used to notify the asker.
    name: input.anonymous ? undefined : input.name?.trim() || undefined,
    email: input.email?.trim() || undefined,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  await submitLead('ama', { question: q.question, category: q.category, anonymous: String(q.anonymous), name: q.name, email: q.email });
  localStorage.setItem(MINE_KEY, JSON.stringify([q.id, ...myIds()]));
  write([q, ...read()]);
  return q;
}

export function updateQuestion(id: string, patch: Partial<Omit<AmaQuestion, 'id' | 'createdAt'>>) {
  write(read().map((q) => {
    if (q.id !== id) return q;
    const next = { ...q, ...patch };
    if (patch.status === 'published' && !q.publishedAt) next.publishedAt = new Date().toISOString();
    if (patch.status && patch.status !== 'published') next.publishedAt = undefined;
    return next;
  }));
}

export function deleteQuestion(id: string) {
  write(read().filter((q) => q.id !== id));
}

/** Adds a handful of example questions so the dashboard can be tried out. */
export function addSampleQuestions() {
  const now = Date.now();
  const samples: [string, AmaCategory, boolean, string?][] = [
    ['Can I keep all of my event data inside India for compliance?', 'Security & privacy', false, 'Ananya Kulkarni'],
    ['Is there a discount for early-stage startups in India?', 'Pricing & plans', true],
    ['Do you support tracking inside Flutter apps as well as React web apps?', 'Integrations & SDKs', false, 'Rohit Deshmukh'],
    ['What does a typical first week look like for a new engineer on your team?', 'Careers & culture', true],
    ['Will natural-language queries work in Hindi in the future?', 'Company & roadmap', false, 'Meera Iyer'],
  ];
  write([
    ...samples.map(([question, category, anonymous, name], i): AmaQuestion => ({
      id: newId(), question, category, anonymous, name: anonymous ? undefined : name, status: 'new',
      createdAt: new Date(now - i * 3_600_000 * 7).toISOString(),
    })),
    ...read(),
  ]);
}

// ---------------------------------------------------------------- React

/** All stored questions, kept in sync across tabs and components. Empty during prerendering. */
export function useAmaQuestions() {
  const [list, setList] = useState<AmaQuestion[]>([]);
  useEffect(() => {
    const sync = () => setList(listQuestions());
    sync();
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) sync(); };
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', onStorage); };
  }, []);
  return list;
}

/** Questions this visitor asked that are not published yet (archived ones are hidden). Newest first. */
export function useMyPendingQuestions(): AmaQuestion[] {
  const all = useAmaQuestions();
  const mine = new Set(myIds());
  return all.filter((q) => mine.has(q.id) && q.status !== 'published' && q.status !== 'archived');
}

/** Questions shown on the public page: the curated list in amaData.ts plus any published from this browser's dashboard. */
export function usePublishedQuestions(): AmaQuestion[] {
  const local = useAmaQuestions().filter((q) => q.status === 'published' && q.answer);
  const curated = AMA_PUBLISHED.filter((c) => !local.some((l) => l.id === c.id));
  return [...local, ...curated].sort((a, b) => (b.publishedAt ?? b.createdAt).localeCompare(a.publishedAt ?? a.createdAt));
}

/** TypeScript for the published list, for pasting into src/data/amaData.ts so it goes live for everyone. */
export function exportPublished(list: AmaQuestion[]): string {
  const rows = [...list.filter((q) => q.status === 'published' && q.answer), ...AMA_PUBLISHED.filter((c) => !list.some((l) => l.id === c.id))]
    .map(({ email: _email, ...q }) => ({ ...q, name: q.anonymous ? undefined : q.name }));
  return `export const AMA_PUBLISHED: AmaQuestion[] = ${JSON.stringify(rows, null, 2)};\n`;
}
