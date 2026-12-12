import assert from 'node:assert/strict';
import test from 'node:test';
import { dateInIsoWeek, isIsoWeek, isoWeekId, isoWeekRange, weekThreads } from './weeks.mjs';

test('ISO weeks run Monday through Sunday', () => {
  assert.equal(isoWeekId('2026-11-30'), '2026-W49');
  assert.equal(isoWeekId('2026-12-06'), '2026-W49');
  assert.equal(isoWeekId('2026-12-07'), '2026-W50');
  assert.equal(isoWeekId('2026-01-01'), '2026-W01');
  assert.equal(isoWeekId('2025-12-29'), '2026-W01');
  assert.deepEqual(isoWeekRange('2026-W49'), { start: '2026-11-30', end: '2026-12-06' });
  assert.equal(dateInIsoWeek('2026-12-02', '2026-W49'), true);
  assert.equal(dateInIsoWeek('2026-11-29', '2026-W49'), false);
  assert.equal(isIsoWeek('2026-W53'), true);
  assert.equal(isIsoWeek('2026-W54'), false);
  assert.equal(isIsoWeek('2026-W00'), false);
});

test('weekly threads require multiple dates and sort by newest update, keeping original intrapart order', () => {
  const entries = [
    ['2026-12-11', 'pm', 'a'],
    ['2026-12-11', 'am', 'b'],
    ['2026-12-11', 'am', 'c'],
    ['2026-12-11', 'pm', 'c'],
    ['2026-12-11', 'am', 'a'],
    ['2026-12-11', 'pm', 'a'],
    ['2026-12-09', 'pm', 'a'],
    ['2026-12-08', 'am', 'b'],
    ['2026-12-07', 'am'],
  ].map(([date, part, thread], id) => ({ date, part, thread, id }));
  const threads = weekThreads(entries);
  assert.deepEqual(threads.map((item) => item.slug), ['a', 'b']);
  assert.equal(threads[0].dates, 2);
  assert.deepEqual(threads[0].stories.map((story) => story.id), [6, 4, 0, 5]);
  assert.equal(entries[0].id, 0);
  assert.deepEqual(weekThreads([]), []);
});
