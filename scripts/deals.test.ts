// Tests for the date-driven deals (src/data/deals.ts) and the footer list built from them.
// Usage: npm test. Every date is checked at IST midnight boundaries, so results must not depend on the machine's timezone.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom', logLevel: 'error' });
after(() => server.close());
const { getFooterDeals, getSeasonRuns, seasonRunForPath, formatOfferDate } = await server.ssrLoadModule('/src/data/deals.ts');
const { istDay, istDayStart } = await server.ssrLoadModule('/src/lib/istDate.ts');

const at = (ist: string) => Date.parse(`${ist}+05:30`);
type Deal = { id: string; startsAt?: Date };
const ids = (list: Deal[]) => list.map((o) => o.id.replace(/^(upcoming-)?(season-)?/, ''));
const ALWAYS_ON = ['annual-20', 'free-migration', 'startups', 'education'];
const footer = (ms: number) => {
  const { live, upcoming } = getFooterDeals(ms);
  return { live: ids(live).filter((id) => !ALWAYS_ON.includes(id)), upcoming: ids(upcoming) };
};

const MATRIX: [day: string, live: string[], upcoming: string[]][] = [
  ['2026-11-30', ['black-friday'], ['christmas', 'boxing-day', 'year-end-clearance']],
  ['2026-12-19', ['christmas'], ['boxing-day', 'year-end-clearance', 'new-years-eve']],
  ['2026-12-25', ['christmas'], ['boxing-day', 'year-end-clearance', 'new-years-eve']],
  ['2026-12-26', ['boxing-day'], ['year-end-clearance', 'new-years-eve', 'new-year']],
  ['2026-12-28', ['boxing-day', 'year-end-clearance'], ['new-years-eve', 'new-year', 'q1-team-kickstart']],
  ['2026-12-30', ['year-end-clearance'], ['new-years-eve', 'new-year', 'q1-team-kickstart']],
  ['2026-12-31', ['new-years-eve', 'year-end-clearance'], ['new-year', 'q1-team-kickstart', 'valentines']],
  ['2027-01-01', ['new-year', 'q1-team-kickstart'], ['valentines', 'spring', 'easter']],
  ['2027-01-31', ['new-year', 'q1-team-kickstart'], ['valentines', 'spring', 'easter']],
  ['2027-02-01', [], ['valentines', 'spring', 'easter']],
  ['2027-12-31', ['new-years-eve', 'year-end-clearance'], ['new-year', 'valentines', 'spring']],
];

for (const [day, live, upcoming] of MATRIX) {
  test(`footer deals on ${day}`, () => {
    for (const time of ['00:00:00', '12:00:00', '23:59:59']) assert.deepEqual(footer(at(`${day}T${time}`)), { live, upcoming }, time);
    // The footer evaluates the start of the IST day: same answer.
    assert.deepEqual(footer(istDayStart(day)), { live, upcoming });
  });
}

test('every day for two years: nothing expired, no overlap, upcoming sorted and capped', () => {
  for (let ms = at('2026-12-01T12:00:00'); ms < at('2028-12-31T00:00:00'); ms += 86_400_000) {
    const { live, upcoming } = getFooterDeals(ms);
    for (const o of live) assert.ok((!o.startsAt || +o.startsAt <= ms) && (!o.endsAt || ms < +o.endsAt), `${o.id} ${istDay(ms)}`);
    const starts = upcoming.map((o: { startsAt: Date }) => +o.startsAt);
    assert.ok(starts.length > 0 && starts.length <= 3 && starts.every((s: number) => s > ms));
    assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
    assert.equal(ids(live).filter((id) => ids(upcoming).includes(id)).length, 0);
  }
});

test('the IST day and year roll over at midnight IST', () => {
  assert.equal(istDay(Date.parse('2026-12-31T18:29:59Z')), '2026-12-31');
  assert.equal(istDay(Date.parse('2026-12-31T18:30:00Z')), '2027-01-01');
  assert.equal(istDayStart('2027-01-01'), Date.parse('2026-12-31T18:30:00Z'));
});

test('dates are shown in IST and campaign pages use the same window', () => {
  const run = seasonRunForPath('/deals/christmas', at('2026-12-19T10:00:00'));
  assert.equal(run.active, true);
  assert.equal(formatOfferDate(run.startsAt), 'Dec 1, 2026');
  assert.equal(formatOfferDate(new Date(+run.endsAt - 1)), 'Dec 25, 2026');
  assert.equal(seasonRunForPath('/deals/christmas', at('2026-12-26T00:00:00')).active, false);
  assert.equal(seasonRunForPath('/deals/halloween'), null);
  assert.equal(getSeasonRuns(at('2026-12-31T10:00:00')).live[0].code, 'NYE26');
});

test('every campaign has its own page under /pricing/deals_and_offers, and old /deals URLs redirect to it', async () => {
  const { SEASONS, DEALS_HUB, dealSlug, seasonBySlug } = await server.ssrLoadModule('/src/data/deals.ts');
  const { canonicalAliasPath } = await server.ssrLoadModule('/src/lib/routeAlias.ts');
  assert.equal(DEALS_HUB, '/pricing/deals_and_offers');
  assert.equal(dealSlug('year-end-clearance'), 'year_end_clearance');
  for (const s of SEASONS) {
    assert.equal(s.path, `${DEALS_HUB}/${dealSlug(s.id)}`);
    assert.match(s.path, /^\/pricing\/deals_and_offers\/[a-z0-9_]+$/);
    assert.equal(seasonBySlug(dealSlug(s.id)).id, s.id);
    if (s.legacyPath) assert.equal(canonicalAliasPath(s.legacyPath), s.path);
  }
  assert.equal(canonicalAliasPath('/deals'), DEALS_HUB);
  assert.equal(seasonBySlug('year-end-clearance'), undefined, 'hyphenated slugs are not pages (only the canonical underscore slug)');
});

test('footer deal links point at the campaign pages', () => {
  const { live, upcoming } = getFooterDeals(at('2026-12-28T10:00:00'));
  for (const o of [...live, ...upcoming].filter((x: { kind: string }) => x.kind === 'seasonal')) assert.match(o.path, /^\/pricing\/deals_and_offers\/[a-z0-9_]+$/);
});
