import assert from 'node:assert/strict';
import test from 'node:test';
import { dateInIsoWeek, isIsoWeek, isoWeekId, isoWeekRange } from './weeks.mjs';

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
