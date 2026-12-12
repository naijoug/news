import assert from 'node:assert/strict';
import test from 'node:test';
import { newStories } from './follow.mjs';

const neverRead = () => false;
const keys = ['2026-12-10/update', '2026-12-11/update'];
const baseline = JSON.stringify(keys);

test('no subscriptions or corrupted storage never create a backlog', () => {
  for (const value of [null, '', '{', '{}', '["a",null]', 'true']) {
    assert.equal(newStories(value, keys, neverRead), null);
  }
  assert.deepEqual(newStories(baseline, [...keys].reverse(), neverRead), []);
});

test('same-day additions, reused slugs and backfilled stories stay distinct', () => {
  const added = ['2026-12-08/late', '2026-12-11/afternoon', '2026-12-12/update'];
  const published = [...added, ...keys];
  assert.deepEqual(newStories(baseline, published, neverRead), added);
  assert.deepEqual(newStories(baseline, published, (id) => id === added[1]), [added[0], added[2]]);
  assert.deepEqual(newStories(JSON.stringify(published), published, neverRead), []);
  assert.deepEqual(newStories(baseline, [], neverRead), []);
});
