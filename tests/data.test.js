// Checks on data.js and the CFPB refresh script. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { BANKS as FETCH_BANKS, patchSource } from '../scripts/fetch-cfpb.js';

const SOURCE = readFileSync(new URL('../data.js', import.meta.url), 'utf8');
const load = (src = SOURCE) =>
  vm.runInNewContext(`${src}\n;({ BANKS, OPPORTUNITIES, TRUIST_CATEGORIES, CFPB_AS_OF })`);

test('complaint rate is complaints per $100B of deposits', () => {
  for (const b of load().BANKS) {
    assert.equal(b.complaints_normalized, +(b.complaints / b.deposits_billions * 100).toFixed(1), b.id);
    assert.ok(b.complaints > 0 && b.deposits_billions > 0, b.id);
  }
});

test('rating and category splits add up to 100%', () => {
  const { BANKS, TRUIST_CATEGORIES } = load();
  for (const b of BANKS) {
    assert.equal(Object.values(b.rating_dist).reduce((a, n) => a + n, 0), 100, b.id);
  }
  assert.equal(TRUIST_CATEGORIES.reduce((a, c) => a + c.pct, 0), 100);
});

test('RICE score follows the formula and the list is sorted by it', () => {
  const { OPPORTUNITIES } = load();
  for (const o of OPPORTUNITIES) {
    assert.equal(o.rice, Math.round((o.reach * o.impact * (o.confidence / 100)) / o.effort), o.title);
  }
  for (let i = 1; i < OPPORTUNITIES.length; i++) {
    assert.ok(OPPORTUNITIES[i - 1].rice >= OPPORTUNITIES[i].rice);
  }
});

test('the refresh script asks CFPB for the same entities data.js names', () => {
  const byId = Object.fromEntries(load().BANKS.map(b => [b.id, b.cfpbEntity]));
  assert.deepEqual(Object.keys(byId).sort(), FETCH_BANKS.map(b => b.id).sort());
  for (const b of FETCH_BANKS) assert.equal(b.entity, byId[b.id], b.id);
});

test('patchSource updates every count and the as-of date, and nothing else', () => {
  const counts = FETCH_BANKS.map((b, i) => ({ id: b.id, count: 1000 + i }));
  const { source, missing } = patchSource(SOURCE, counts, '2030-01-15');
  assert.deepEqual(missing, []);
  const after = load(source);
  const before = load();
  for (const [i, b] of after.BANKS.entries()) {
    assert.equal(b.complaints, 1000 + i);
    assert.equal(b.deposits_billions, before.BANKS[i].deposits_billions);
  }
  assert.equal(after.CFPB_AS_OF, '2030-01-15');
});

test('patchSource reports a bank it cannot find instead of skipping it', () => {
  const { missing } = patchSource(SOURCE, [{ id: 'no-such-bank', count: 1 }], '2030-01-15');
  assert.deepEqual(missing, ['no-such-bank']);
});
