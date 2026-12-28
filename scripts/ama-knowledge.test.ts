// Tests for the "Ask Vozango" chat: small talk, then the knowledge base, then the fallback.
// Usage: npm test (modules are loaded through Vite, like the other scripts here)
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom', logLevel: 'error' });
after(() => server.close());
const { matchSmallTalk, normalizeMessage, parseSmallTalk, loadSmallTalk } = await server.ssrLoadModule('/src/lib/ama-small-talk.ts');
const { reply } = await server.ssrLoadModule('/src/lib/ama-knowledge.ts');
const { CHAT_CHIPS, CHAT_KB, CHAT_SMALLTALK_FALLBACK } = await server.ssrLoadModule('/src/data/chatKnowledge.ts');
const { searchIndex } = await server.ssrLoadModule('/src/data/pagesRegistry.ts');
const { safeHref } = await server.ssrLoadModule('/src/lib/safe-href.ts');

const md = readFileSync(new URL('../public/docs/ama-small-talk.md', import.meta.url), 'utf8');
const talk = parseSmallTalk(md);
const group = (q: string) => matchSmallTalk(talk, q)?.group;
const kbAnswer = (id: string) => CHAT_KB.find((e: { id: string }) => e.id === id).answer;

test('messages are normalised', () => {
  assert.equal(normalizeMessage('  HELLO!!!  '), 'hello');
  assert.equal(normalizeMessage("What's   up?? 👋"), 'whats up');
  assert.equal(normalizeMessage('hiiiii'), 'hi');
  assert.equal(normalizeMessage('नमस्कार!'), 'नमस्कार');
});

test('casual messages get the right small-talk group', () => {
  const cases: Record<string, string[]> = {
    Greetings: ['hi', 'Hello!', 'hey there', 'GOOD MORNING.', 'hellooooo', 'hi 👋', 'hi vozango'],
    'Check-ins': ['how are you?', 'Hi, how are you?', "what's up"],
    Thanks: ['thanks', 'Thank you so much!', 'ok thanks', 'thx'],
    Farewells: ['bye', 'ok bye', 'thanks, bye!', 'good night'],
    Apologies: ['sorry', 'oops'],
    Acknowledgements: ['ok', 'Okay.', 'great'],
    Confirmations: ['yes', 'no thanks', 'got it', 'hmmm'],
    'About The Assistant': ['who are you?', 'are you a bot?'],
    Help: ['help', 'ok, help', 'Help me please!', 'what can you do?', 'मदत'],
    Humour: ['tell me a joke', 'lol'],
    Tests: ['test', 'testing 1 2 3'],
    'Talk To A Person': ['talk to a human', 'Can I speak to someone?'],
    'Greetings (Hindi)': ['नमस्ते', 'namaste ji'],
    'Greetings (Marathi)': ['नमस्कार', 'हाय', 'namaskar'],
    'Check-ins (Hindi)': ['आप कैसे हैं?', 'kaise ho'],
    'Check-ins (Marathi)': ['कसे आहात?', 'kasa ahes'],
    'Thanks (Hindi)': ['धन्यवाद', 'shukriya'],
    'Thanks (Marathi)': ['खूप धन्यवाद'],
  };
  for (const [name, qs] of Object.entries(cases)) for (const q of qs) assert.equal(group(q), name, q);
});

test('a casual word inside a real question goes to the knowledge base', () => {
  const cases: Record<string, string> = {
    'help with pricing': 'pricing',
    'test export': 'integrations',
    'hi, how much does it cost?': 'pricing',
    'thanks but how do I cancel': 'switch',
    'ok so what SDKs are there': 'sdks',
    'hello, is it GDPR compliant?': 'security',
  };
  for (const [q, id] of Object.entries(cases)) {
    assert.equal(matchSmallTalk(talk, q), null, q);
    assert.equal(reply(q, talk).text, kbAnswer(id), q);
  }
});

test('small talk does not take over topic buttons or knowledge-base keys', () => {
  for (const c of CHAT_CHIPS) assert.equal(matchSmallTalk(talk, c.label), null, c.label);
  const taken = CHAT_KB.flatMap((e: { keys: string[] }) => e.keys).filter((k: string) => matchSmallTalk(talk, k));
  // Deliberate: these get a short reply with a contact link.
  assert.deepEqual(taken.sort(), ['agent', 'help', 'human']);
});

test('undocumented questions still get the contact fallback', () => {
  for (const q of ['zxqv blorp', 'कल मौसम कैसा रहेगा', '?']) {
    const a = reply(q, talk);
    assert.match(a.text, /^I don’t have an answer/, q);
    assert.equal(a.action, 'contact', q);
  }
});

test('small-talk links are safe and point to real pages', () => {
  const paths = new Set(searchIndex.map((e: { path: string }) => e.path));
  for (const t of [talk, parseSmallTalk(CHAT_SMALLTALK_FALLBACK)]) for (const g of t.groups) for (const l of g.links) {
    assert.equal(safeHref(l.to), l.to);
    assert.ok(paths.has(l.to), `${g.name}: ${l.to}`);
  }
  const bad = parseSmallTalk('## X\nTriggers: hi\nReply: Hello\nLinks: [a](javascript:alert(1)) · [b](//evil.com) · [c](/contact-us)');
  assert.deepEqual(matchSmallTalk(bad, 'hi').links, [{ label: 'c', to: '/contact-us' }]);
});

test('the loader falls back when the file is unavailable, then recovers and caches', async (t) => {
  const responses = [() => { throw new Error('offline'); }, () => new Response('', { status: 404 }), () => new Response('<!doctype html><title>App</title>'), () => new Response(md)];
  const mock = t.mock.method(globalThis, 'fetch', async () => responses.shift()!());
  for (let i = 0; i < 3; i++) {
    const fallback = await loadSmallTalk();
    assert.equal(fallback.groups.length, 4);
    assert.equal(matchSmallTalk(fallback, 'hi')?.group, 'Greetings');
  }
  assert.equal((await loadSmallTalk()).groups.length, talk.groups.length);
  await loadSmallTalk();
  assert.equal(mock.mock.callCount(), 4);
});
