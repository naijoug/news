import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareDraft } from './grok-draft.mjs';

const date = '2026-12-12';
function candidate(id = 'item') {
  return {
    section: 'tech', verified: true, sensitive: false, evidence: ['Publisher'],
    delta: 'New release', scores: [2, 3, 1, 2],
    story: {
      id, originalLang: 'zh',
      title: { zh: '公告 ' + id, en: 'Notice ' + id },
      summary: { zh: '测试公告已经正式发布。', en: 'An announcement has been released.' },
      sources: [{ name: 'Publisher', url: 'https://example.org/notice?id=' + id }],
    },
  };
}
function draft(candidates, history = [], part = 'am') {
  return prepareDraft({ date, part, candidates }, history, []);
}

test('only public story and pick fields make it into the draft, reruns leave published data alone', () => {
  const am = draft([candidate()]).draft;
  const copy = structuredClone(am);
  const second = { ...candidate('second'), angle: { zh: '与上次有何不同？' } };
  const pm = draft([second], [am], 'pm').draft;
  assert.deepEqual(am, copy);
  assert.deepEqual(pm.am, am.am);
  assert.deepEqual(pm.pm.tech, [second.story]);
  assert.equal(pm.pm.picks[0].storyId, 'second');
  assert.equal(draft([second], [pm], 'pm').draft, null);
  assert.deepEqual(draft([second], [], 'pm').draft.am.tech, []);
  assert.equal(draft([]).draft, null);
});

test('hold unverified, syndicated, low novelty and unknown thread candidates', () => {
  const news = candidate();
  news.sensitive = true;
  news.evidence.push('publisher');
  news.story.sources.push({ name: 'Reprint', url: 'https://example.net/wire' });
  const rows = [
    [news, 'needs-independent-source'],
    [{ ...candidate(), verified: false }, 'needs-verification'],
    [{ ...candidate(), scores: [3, 1, 2, 2] }, 'below-threshold'],
    [{ ...candidate(), scores: [1, 2, 0, 0] }, 'below-threshold'],
  ];
  const unknown = candidate();
  unknown.story.thread = 'unknown';
  rows.push([unknown, 'unknown-thread']);
  const trending = candidate();
  trending.story.sources[0].url = 'https://x.com/i/trending/1234';
  rows.push([trending, 'trending-link']);
  for (const [item, status] of rows) {
    const result = draft([item]);
    assert.equal(result.draft, null);
    assert.equal(result.report[0].status, status);
  }
});

test('check across seven calendar days, different sections and titles, flag shared URLs and numbers', () => {
  const prior = { ...draft([candidate()]).draft, date: '2026-12-06' };
  const same = candidate('same');
  same.section = 'china';
  same.story.title.zh = '公告 ITEM！';
  const update = candidate('next');
  update.story.sources[0].url = 'https://example.org/notice?utm_campaign=x&id=item#more';
  update.story.summary.en += ' 35%';
  const result = draft([same, update], [prior]);
  assert.equal(result.report[0].status, 'review-title');
  assert.deepEqual(result.report[1].warnings, ['shared-url:2026-12-06/item', 'check-bilingual-numbers']);
  assert.equal(draft([same], [{ ...prior, date: '2026-12-05' }]).report[0].status, 'included');
});

test('respect section limits and reject invalid input before output', () => {
  const rows = Array.from({ length: 9 }, (_, i) => candidate('entry-' + i));
  rows[8].scores = [3, 3, 2, 2];
  const { draft: day, report } = draft(rows);
  assert.equal(day.am.tech[0].id, 'entry-8');
  assert.equal(day.am.tech.length, 8);
  assert.equal(report[8].status, 'section-full');
  assert.throws(() => draft([{ ...candidate(), scores: [4, 2, 0, 0] }]));
  assert.throws(() => draft([{ ...candidate(), section: '__proto__' }]));
  assert.throws(() => draft([{ ...candidate(), story: { id: 'bad' } }]));
});

test('shared origin and possible headline status drift remain visible to editors', () => {
  const item = candidate();
  item.story.title.zh = '拟发布公告';
  item.story.sources.push({ name: 'Reprint', url: 'https://example.net/wire' });
  item.evidence.push('Publisher');
  assert.deepEqual(draft([item]).report[0].warnings, ['shared-origin', 'check-bilingual-status']);
});
