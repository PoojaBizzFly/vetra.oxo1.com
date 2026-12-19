// Tests that stand-in issuer names ("Issuer A", "TBD") can never reach the award cards (src/data/awards.ts).
// Usage: npm test
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom', logLevel: 'error' });
after(() => server.close());
const { AWARDS_DATA, awardIssuer } = await server.ssrLoadModule('/src/data/awards.ts');

test('stand-in, empty and unverified issuers are hidden', () => {
  for (const issuer of [undefined, '', '  ', 'Issuer A', 'issuer b', 'Assurer C', 'Issuer', 'Placeholder Issuer A', 'Sample', 'Sample issuer', 'TBD', 'tba', 'N/A', 'Unverified']) {
    assert.equal(awardIssuer({ issuer }), null, String(issuer));
  }
  assert.equal(awardIssuer({ issuer: 'G2', placeholder: true }), null);
});

test('real issuer names are shown', () => {
  for (const issuer of ['G2', 'Clutch', 'Issuer Services Ltd', 'Unknown Worlds']) assert.equal(awardIssuer({ issuer }), issuer);
  assert.equal(awardIssuer({ issuer: ' Capterra ' }), 'Capterra');
});

test('the awards list holds no stand-in text', () => {
  assert.doesNotMatch(JSON.stringify(AWARDS_DATA), /\b(issuer|assurer) [a-z]\b|\bsample\b|\bTBD\b|PH-\d/i);
});
