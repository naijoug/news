export function xmlEscape(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function storyInstant(date, part) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error(`Bad story date: ${date}`);
  if (part !== 'am' && part !== 'pm') throw new Error(`Bad story part: ${part}`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = part === 'pm' ? 8 : 0;
  return new Date(Date.UTC(year, month - 1, day, hour, 0, 0));
}

/** Nominal publish time: 08:00 Asia/Shanghai for am, 16:00 for pm. */
export function storyPubDate(date, part) {
  return storyInstant(date, part).toUTCString();
}

/** Same nominal time as an ISO-8601 UTC timestamp, for Atom. */
export function storyPubISO(date, part) {
  return storyInstant(date, part).toISOString().replace('.000Z', 'Z');
}

function cdata(html) {
  return html.replaceAll(']]>', ']]]]><![CDATA[>');
}

function localized(text, lang) {
  if (!text || typeof text !== 'object') return '';
  return text[lang] || text.zh || text.en || '';
}

export function renderStoryText(story, lang = 'zh') {
  return `${localized(story.title, lang)}\n${localized(story.summary, lang)}`;
}

export function renderStoryHtml(story, lang = 'zh') {
  const sources = (story.sources || [])
    .map((source) => `<a href="${xmlEscape(source.url)}">${xmlEscape(source.name)}</a>`)
    .join(' · ');
  return `<h3>${xmlEscape(localized(story.title, lang))}</h3><p>${xmlEscape(localized(story.summary, lang))}</p><p>${lang === 'en' ? 'Sources: ' : '来源：'}${sources}</p>`;
}

export function renderRss({ title, link, selfUrl, description, language = 'zh-Hans', items }) {
  const lastBuild = items[0] ? `<lastBuildDate>${xmlEscape(items[0].pubDate)}</lastBuildDate>\n` : '';
  const body = items
    .map(
      (item) => `<item>
<title>${xmlEscape(item.title)}</title>
<link>${xmlEscape(item.link)}</link>
<guid isPermaLink="true">${xmlEscape(item.link)}</guid>
<pubDate>${xmlEscape(item.pubDate)}</pubDate>
${item.category ? `<category>${xmlEscape(item.category)}</category>\n` : ''}<description>${xmlEscape(item.text)}</description>
<content:encoded><![CDATA[${cdata(item.html)}]]></content:encoded>
</item>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
<title>${xmlEscape(title)}</title>
<link>${xmlEscape(link)}</link>
<description>${xmlEscape(description)}</description>
<language>${xmlEscape(language)}</language>
${lastBuild}<atom:link href="${xmlEscape(selfUrl)}" rel="self" type="application/rss+xml"/>
${body}
</channel>
</rss>
`;
}

export function renderAtom({ title, link, selfUrl, description, updated, items }) {
  const stamp = updated || (items[0] && items[0].updated) || new Date(0).toISOString().replace('.000Z', 'Z');
  const body = items
    .map(
      (item) => `<entry>
<title>${xmlEscape(item.title)}</title>
<link href="${xmlEscape(item.link)}" rel="alternate"/>
<id>${xmlEscape(item.link)}</id>
<updated>${xmlEscape(item.updated)}</updated>
<published>${xmlEscape(item.updated)}</published>
${item.category ? `<category term="${xmlEscape(item.category)}"/>\n` : ''}<summary type="text">${xmlEscape(item.text)}</summary>
<content type="html">${xmlEscape(item.html)}</content>
</entry>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
<title>${xmlEscape(title)}</title>
<subtitle>${xmlEscape(description)}</subtitle>
<link href="${xmlEscape(link)}" rel="alternate"/>
<link href="${xmlEscape(selfUrl)}" rel="self" type="application/atom+xml"/>
<id>${xmlEscape(link)}</id>
<updated>${xmlEscape(stamp)}</updated>
${body}
</feed>
`;
}
