import assert from 'node:assert/strict';
import test from 'node:test';
import { renderAtom, renderRss, renderStoryHtml, storyPubDate, storyPubISO, xmlEscape } from './feed.mjs';

test('publish times are 08:00 and 16:00 in Asia/Shanghai', () => {
  assert.equal(storyPubDate('2026-10-27', 'am'), 'Tue, 27 Oct 2026 00:00:00 GMT');
  assert.equal(storyPubDate('2026-10-27', 'pm'), 'Tue, 27 Oct 2026 08:00:00 GMT');
});

test('rss escapes titles and keeps html in CDATA', () => {
  const html = renderStoryHtml({
    title: { zh: '标题 <script>' },
    summary: { zh: '摘要含 ]]> 结尾。' },
    sources: [{ name: '来源', url: 'https://example.com/a?x=1&y=2' }],
  });
  assert.match(html, /标题 &lt;script&gt;/);
  assert.match(html, /摘要含 \]\]&gt; 结尾。/);
  assert.doesNotMatch(html, /<script>/);
  const rss = renderRss({
    title: '朝夕 & 日览',
    link: 'https://naijoug.github.io/news/',
    selfUrl: 'https://naijoug.github.io/news/rss.xml',
    description: 'digest',
    items: [
      {
        title: '示例标题',
        link: 'https://naijoug.github.io/news/stories/2026-10-27/sample/',
        pubDate: storyPubDate('2026-10-27', 'pm'),
        text: 'plain & text',
        html: `${html}<p>]]></p>`,
      },
    ],
  });
  assert.match(rss, /<title>朝夕 &amp; 日览<\/title>/);
  assert.match(rss, /plain &amp; text/);
  assert.match(rss, /<!\[CDATA\[/);
  assert.match(rss, /\]\]\]\]><!\[CDATA\[>/);
  assert.equal(xmlEscape(`a&b<c>"'`), 'a&amp;b&lt;c&gt;&quot;&apos;');
});

test('atom escapes html and uses the nominal UTC time', () => {
  assert.equal(storyPubISO('2026-10-27', 'am'), '2026-10-27T00:00:00Z');
  assert.equal(storyPubISO('2026-10-27', 'pm'), '2026-10-27T08:00:00Z');
  const atom = renderAtom({
    title: '朝夕 & 日览',
    link: 'https://naijoug.github.io/news/',
    selfUrl: 'https://naijoug.github.io/news/atom.xml',
    description: 'digest',
    items: [
      {
        title: '示例 <标题>',
        link: 'https://naijoug.github.io/news/stories/2026-10-27/sample/',
        updated: storyPubISO('2026-10-27', 'am'),
        text: 'plain & text',
        html: '<p>标题 &amp; 摘要</p>',
        category: '科技',
      },
    ],
  });
  assert.match(atom, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">/);
  assert.match(atom, /<title>朝夕 &amp; 日览<\/title>/);
  assert.match(atom, /<title>示例 &lt;标题&gt;<\/title>/);
  assert.match(atom, /rel="self" type="application\/atom\+xml"/);
  assert.match(atom, /<updated>2026-10-27T00:00:00Z<\/updated>/);
  assert.match(atom, /<content type="html">&lt;p&gt;标题 &amp;amp; 摘要&lt;\/p&gt;<\/content>/);
  assert.match(atom, /<category term="科技"\/>/);
});

test('English RSS prefers English with a fallback for single-language stories', () => {
  const story = { title: { zh: '中文', en: 'English' }, summary: { zh: '仅有中文' }, sources: [] };
  assert.equal(renderStoryHtml(story, 'en'), '<h3>English</h3><p>仅有中文</p><p>Sources: </p>');
});
