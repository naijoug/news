import assert from 'node:assert/strict';
import test from 'node:test';
import { markdown, weeklyReview } from './weekly-review.mjs';

function story(id, thread) {
  return { id, thread, title: { en: id }, sources: [{ name: 'Example', url: 'https://example.org/a' }] };
}

function day(date, am = [], pm = []) {
  return { date, am: { tech: am }, pm: { world: pm } };
}

test('rolling reports use two adjacent calendar windows, retaining gaps and excluding samples', () => {
  const result = weeklyReview([
    day('2026-01-07', [story('last')]),
    day('2025-12-31', [story('before')]),
    { ...day('2026-01-08', [story('future')]), sample: true },
    { ...day('2026-01-03', [story('placeholder')]), sample: true },
    { ...day('2026-01-01', [], [story('first')]), lead: { en: 'New year' } },
  ]);
  const { current, previous } = result;
  assert.equal(current.start, '2026-01-01');
  assert.equal(previous.end, '2025-12-31');
  assert.equal(previous.counts.stories, 1);
  assert.equal(current.dates[2].state, 'sample');
  assert.equal(current.dates[3].state, 'missing');
  assert.deepEqual(current.counts, { days: 2, am: 1, pm: 1, lead: 1, single: 2, stories: 2 });
  assert.deepEqual(current.columns.world, { am: 0, pm: 1, single: 1 });
  assert.match(markdown(result), /New year/);
  assert.doesNotMatch(markdown(result), /placeholder|future/);
});

test('ISO weeks cover Monday through Sunday across years without shifting missing days', () => {
  const result = weeklyReview([], '2026-W01');
  assert.equal(result.current.start, '2025-12-29');
  assert.equal(result.current.end, '2026-01-04');
  assert.equal(result.current.dates.length, 7);
  assert.match(markdown(result), /无样本/);
  assert.doesNotMatch(markdown(result), /NaN|Infinity/);
  assert.throws(() => weeklyReview([], '2026-W54'));
  assert.throws(() => weeklyReview([], '2026-02-30'));
  assert.throws(() => weeklyReview([]));
});

test('choose a same-day comparison before an older thread, preserving cross-day IDs', () => {
  const days = [
    day('2026-12-01', [story('same-id', 'one')]),
    day('2026-12-07', [story('morning', 'two')], [story('same-id', 'one'), story('evening', 'two')]),
  ];
  const first = weeklyReview(days).current.dates.at(-1);
  assert.equal(first.pair.previous.id, 'morning');
  assert.equal(first.pair.story.id, 'evening');
  days[1].am.tech = [];
  const report = weeklyReview(days);
  assert.match(markdown(report), /2026-12-01\/same-id/);
  assert.match(markdown(report), /2026-12-07\/same-id/);
  days[0].date = '2026-11-30';
  assert.equal(weeklyReview(days).current.dates.at(-1).pair, undefined);
});

test('only single-link stories are sampled and titles render as text', () => {
  const multiple = story('multiple');
  multiple.sources.push(multiple.sources[0]);
  const single = story('one');
  single.title.en = 'Use [brackets] <here>\n# Heading';
  const result = weeklyReview([day('2026-12-10', [multiple, single])]);
  assert.equal(result.current.counts.single, 1);
  assert.equal(result.current.dates.at(-1).single.id, 'one');
  assert.doesNotMatch(markdown(result), /\n# Heading|<here>|\[brackets\]/);
});
