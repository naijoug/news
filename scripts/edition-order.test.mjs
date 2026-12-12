import assert from 'node:assert/strict';
import test from 'node:test';
import { compareDaysDesc, previewStories } from './edition-order.mjs';

test('newer dates sort first', () => {
  const rows = [{ date: '2026-10-26' }, { date: '2026-10-28' }, { date: '2026-10-27' }];
  rows.sort(compareDaysDesc);
  assert.deepEqual(
    rows.map((row) => row.date),
    ['2026-10-28', '2026-10-27', '2026-10-26'],
  );
});


test('preview balances both parts, retaining order, without changing the day', () => {
  const make = (part, ids) => ids.split('').map((sectionId) => ({ part, sectionId }));
  const am = make('am', 'tttwwwwbbbcccc');
  const pm = make('pm', 'tttwwwwwbbcc');
  const both = [...am, ...pm];
  assert.deepEqual(previewStories(both), [...am.slice(0, 6), pm[8], pm[10]]);
  assert.deepEqual(both, [...am, ...pm]);
  assert.deepEqual(previewStories(pm), pm.slice(0, 8));
  assert.deepEqual(previewStories(am), am.slice(0, 8));
  assert.deepEqual(previewStories([...am, pm[0]]), [...am.slice(0, 7), pm[0]]);
  assert.deepEqual(previewStories([am[0], pm[0]]), [am[0], pm[0]]);
});
