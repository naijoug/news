import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { xmlEscape } from './feed.mjs';
import { isoWeekId } from './weeks.mjs';
import { compareDaysDesc } from './edition-order.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(repoRoot, 'dist');
const failures = [];
const SECTION_IDS = ['tech', 'world', 'business', 'china'];

function fail(message) {
  failures.push(message);
}

function read(rel) {
  const full = path.join(dist, rel);
  if (!fs.existsSync(full)) {
    fail(`missing dist/${rel}`);
    return '';
  }
  return fs.readFileSync(full, 'utf8');
}

function walkContent(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkContent(full, out);
    else if (entry.isFile() && entry.name.endsWith('.json')) out.push(full);
  }
  return out;
}

function escapeText(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function partHasStories(block) {
  if (!block) return false;
  return SECTION_IDS.some((id) => (block[id] || []).length > 0);
}

const required = [
  'index.html',
  'archive/index.html',
  'sections/tech/index.html',
  'sections/world/index.html',
  'sections/business/index.html',
  'sections/china/index.html',
  'rss.xml',
  'rss-en.xml',
  'grok/v1/manifest.json',
  'atom.xml',
  'search-index.json',
  'search/index.html',
  'weeks/index.html',
  'weeks/2026-W49/index.html',
  'threads/index.html',
  'threads/hormuz/index.html',
  'sitemap.xml',
  'robots.txt',
  '404.html',
  'favicon.svg',
];
for (const rel of required) read(rel);

const DAY_FILE_RE = /\/\d{4}\/\d{2}\/\d{4}-\d{2}-\d{2}\.json$/;
const days = walkContent(path.join(repoRoot, 'content'))
  .filter((file) => DAY_FILE_RE.test(file))
  .map((file) => JSON.parse(fs.readFileSync(file, 'utf8')))
  .sort(compareDaysDesc);

if (days.length === 0) fail('no content days to smoke-test');

const home = read('index.html');
const rss = read('rss.xml');
const sitemap = read('sitemap.xml');
const robots = read('robots.txt');
const notFound = read('404.html');
if (notFound && !notFound.includes('未找到')) fail('404 page missing 未找到');
const latest = days[0];

function orderedStories(day) {
  const out = [];
  for (const partId of ['am', 'pm']) {
    const block = day[partId];
    if (!block) continue;
    for (const sectionId of SECTION_IDS) {
      for (const story of block[sectionId] || []) out.push(story);
    }
  }
  return out;
}

const LETTER_ICON = 'M1 11.2 3.7 3.2h1.6l2.7 8';

if (home && latest) {
  for (const name of ['朝夕', '科技', '国际', '商业', '中国', 'Tech', 'World', 'Business', 'China']) {
    if (!home.includes(name)) fail(`homepage missing ${name}`);
  }
  for (const name of ['科技与AI', '国际与政治', '商业与市场', 'Tech and AI', 'World and politics', 'Business and markets']) {
    if (home.includes(name)) fail(`homepage still uses the long section name ${name}`);
  }
  if (!home.includes('lang="zh-Hans"')) fail('homepage missing lang="zh-Hans"');
  if (!home.includes('id="theme-toggle"')) fail('homepage missing theme toggle');
  if (!home.includes('id="ui-toggle"')) fail('homepage missing language toggle');
  if (!home.includes('application/rss+xml')) fail('homepage missing RSS autodiscovery');
  if (!home.includes('application/atom+xml')) fail('homepage missing Atom autodiscovery');
  if (!home.includes('周览') || !home.includes('检索')) fail('homepage nav is missing 周览 or 检索');
  if (!home.includes('day-index')) fail('homepage missing the date index');
  if (home.includes('card-grid')) fail('homepage still renders the story grid');
  if (home.includes(LETTER_ICON)) fail('homepage still uses the letter-shaped translation icon');
  const [year, month, day] = latest.date.split('-').map(Number);
  const dateLabel = `${year}年${month}月${day}日`;
  if (!home.includes(dateLabel)) fail(`homepage missing latest date ${dateLabel}`);
  if (!home.includes(`days/${latest.date}/`)) fail(`homepage missing link to days/${latest.date}/`);
  const preview = orderedStories(latest);
  const firstTitle = preview[0] && (preview[0].title?.zh || preview[0].title?.en);
  if (firstTitle && !home.includes(escapeText(firstTitle))) {
    fail('homepage missing a headline from the latest day');
  }
  const hidden = preview.length - Math.min(preview.length, 8);
  if (hidden > 0 && !home.includes(`还有 ${hidden} 则`)) {
    fail(`homepage missing +${hidden} more for the latest day`);
  }
  if (days.every((day) => day.sample === true) && !home.includes('noindex')) {
    fail('sample homepage should be noindex');
  }
  if (!home.includes('https://naijoug.github.io/news/')) {
    fail('homepage canonical is not https://naijoug.github.io/news/');
  }
  if (home.includes('/editions/')) fail('homepage still links to the old edition route');
  if (!home.includes('朝闻道，夕死可矣！')) fail('homepage missing the slogan');
  if (!home.includes('朝夕 · 每日新闻')) fail('homepage title is not 朝夕 · 每日新闻');
  if (!home.includes('data-title-en="朝夕 · Daily News"')) fail('homepage English title is not 朝夕 · Daily News');
  if (!home.includes('十月')) fail('homepage missing the literary month');
}

const latestDay = latest && read(`days/${latest.date}/index.html`);
if (latest && latestDay) {
  const [, monthNum, dayNum] = latest.date.split('-').map(Number);
  const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (!latestDay.includes(`朝夕 · ${monthNum}月${dayNum}日`)) {
    fail(`day ${latest.date} title is not 朝夕 · ${monthNum}月${dayNum}日`);
  }
  if (!latestDay.includes(`data-title-en="朝夕 · ${shortMonths[monthNum - 1]} ${dayNum}"`)) {
    fail(`day ${latest.date} English title is not 朝夕 · ${shortMonths[monthNum - 1]} ${dayNum}`);
  }
}

const techSection = read('sections/tech/index.html');
if (techSection && !techSection.includes('data-title-en="朝夕 · Tech"')) {
  fail('tech section page title is not 朝夕 · Tech');
}
if (techSection && !techSection.includes('朝夕 · 科技')) fail('tech section page title is not 朝夕 · 科技');
if (techSection && !techSection.includes('>科技</span>')) fail('tech section heading is not 科技');
if (techSection && techSection.includes('科技与AI')) fail('tech section page still says 科技与AI');

if (rss && !rss.includes('栏目为科技、国际、商业、中国')) {
  fail('RSS description still uses the long section names');
}

for (const day of days) {
  const html = read(`days/${day.date}/index.html`);
  if (html && day.sample && !html.includes('noindex')) fail(`sample day ${day.date} should be noindex`);
  if (html) {
    if (!html.includes('card-grid')) fail(`day ${day.date} missing the story grid`);
    if (!html.includes('version-fold')) fail(`day ${day.date} missing the translation fold`);
    if (!html.includes('aria-expanded')) fail(`day ${day.date} missing aria-expanded on the translation control`);
    if (!html.includes('展开译文') || !html.includes('展开原文')) {
      fail(`day ${day.date} missing the expand labels`);
    }
    if (!html.includes('>译文<') || !html.includes('>原文<')) {
      fail(`day ${day.date} missing the 译文 and 原文 marks`);
    }
    if (!html.includes('M2.7 4.5h7.2')) fail(`day ${day.date} missing the line translation icon`);
    if (html.includes('M4.2 2.4h5.1L12.4 5.4')) fail(`day ${day.date} still uses a separate original icon`);
    if (html.includes('text-toggle') || html.includes('mark-original') || html.includes('mark-translation')) {
      fail(`day ${day.date} still has the old original/translation toggle`);
    }
    if (html.includes(LETTER_ICON) || html.includes('M10.1 2.3 13.5 5.1')) {
      fail(`day ${day.date} still uses the old translation icon`);
    }
    if (partHasStories(day.am) && !html.includes('上午')) fail(`day ${day.date} missing 上午`);
    if (partHasStories(day.pm) && !html.includes('下午')) fail(`day ${day.date} missing 下午`);
    for (const name of ['科技与AI', '国际与政治', '商业与市场', 'Tech and AI', 'World and politics', 'Business and markets']) {
      if (html.includes(name)) fail(`day ${day.date} still uses the long section name ${name}`);
    }
    if (!html.includes('>科技</span>') || !html.includes('>Tech</span>')) {
      fail(`day ${day.date} is missing the short bilingual section labels`);
    }
  }
  for (const partId of ['am', 'pm']) {
    const block = day[partId];
    if (!block) continue;
    for (const sectionId of SECTION_IDS) {
      for (const story of block[sectionId] || []) {
        const page = read(`stories/${day.date}/${story.id}/index.html`);
        const title = story.title?.zh || story.title?.en;
        if (title && page && !page.includes(escapeText(title))) {
          fail(`story ${day.date}/${story.id} missing its title`);
        }
        if (story.title?.zh && story.title?.en && page) {
          if (!page.includes(escapeText(story.title.zh)) || !page.includes(escapeText(story.title.en))) {
            fail(`story ${day.date}/${story.id} missing a bilingual title`);
          }
        }
        if (day.sample && title) {
          if (rss.includes(escapeText(title))) fail(`RSS includes sample story ${story.id}`);
          if (sitemap.includes(`/stories/${day.date}/${story.id}/`)) {
            fail(`sitemap includes sample story ${story.id}`);
          }
        }
        if (page && story.body && !page.includes('prose')) {
          fail(`story ${day.date}/${story.id} with a body is missing prose`);
        }
      }
    }
  }
}

function collectCss(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectCss(full, out);
    else if (entry.name.endsWith('.css')) out.push(fs.readFileSync(full, 'utf8'));
  }
  return out;
}

const builtCss = collectCss(dist).join('\n');
if (!builtCss.includes('Fira Code')) fail('built CSS does not declare Fira Code');
if (!builtCss.includes('Noto Serif SC')) fail('built CSS does not declare Noto Serif SC');
if (!builtCss.includes('Liu Jian Mao Cao')) fail('built CSS does not declare Liu Jian Mao Cao');
if (builtCss.includes('Alimama DaoLiTi')) fail('clerical seal font is still declared');
if (home.includes('stamp-edge') || home.includes('stamp-zh')) fail('homepage still uses the seal frame');
if (!builtCss.includes('woff2')) fail('fonts are not self-hosted as woff2');
if (home.includes('class="seal"')) fail('homepage still shows the 日 seal');
if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(`${builtCss}\n${home}`)) {
  fail('page requests a third-party font host');
}
if (/#b23a2b|#c9897c/i.test(`${builtCss}\n${home}\n${read('favicon.svg')}`)) {
  fail('built site still uses a vermilion color');
}

if (!rss.includes('<rss') || !rss.includes('朝夕')) fail('RSS feed is missing its channel');
const atom = read('atom.xml');
if (!atom.includes('<feed') || !atom.includes('朝夕')) fail('Atom feed is missing its feed');
const searchIndex = read('search-index.json');
if (searchIndex && !searchIndex.trim().startsWith('[')) fail('search index is not a JSON array');
const searchPage = read('search/index.html');
if (searchPage && !searchPage.includes('朝夕 · 检索')) fail('search title is not 朝夕 · 检索');
if (searchPage && !searchPage.includes('data-title-en="朝夕 · Search"')) fail('search English title is not 朝夕 · Search');
if (searchPage && (!searchPage.includes('>科技</span>') || !searchPage.includes('>Tech</span>'))) {
  fail('search filters are missing bilingual section labels');
}
const weeksPage = read('weeks/index.html');
if (weeksPage && !weeksPage.includes('朝夕 · 周览')) fail('weekly index title is not 朝夕 · 周览');
const curatedWeek = read('weeks/2026-W49/index.html');
if (curatedWeek && !curatedWeek.includes('英伟达放出新的开放模型')) fail('curated week is missing its lead');
if (curatedWeek && !curatedWeek.includes('所辑')) fail('curated week is missing 所辑');
if (!weeksPage.includes('英伟达放出新的开放模型')) fail('weekly index is missing the curated lead');
const coverage = new Map();
for (const day of days) {
  const week = isoWeekId(day.date);
  if (!coverage.has(week)) coverage.set(week, new Map());
  if (day.sample) continue;
  const groups = coverage.get(week);
  for (const { thread } of orderedStories(day)) {
    if (!thread) continue;
    if (!groups.has(thread)) groups.set(thread, new Set());
    groups.get(thread).add(day.date);
  }
}
for (const [week, groups] of coverage) {
  const page = read('weeks/' + week + '/index.html');
  const recurring = [...groups].filter(([, dates]) => dates.size > 1);
  const linked = weeksPage.includes('weeks/' + week + '/#week-threads');
  if (linked !== (recurring.length > 0) || linked !== page.includes('id="week-threads"')) {
    fail('incorrect thread navigation on ' + week);
  }
  for (const [slug, dates] of recurring) {
    const latest = [...dates].sort().at(-1);
    if (!page.includes('threads/' + slug + '/#day-' + latest)) {
      fail('missing thread link for ' + week + '/' + slug);
    }
  }
}
const threadPage = read('threads/hormuz/index.html');
if (threadPage && !threadPage.includes('朝夕 · 美伊与霍尔木兹')) fail('Hormuz thread title is not 朝夕 · 美伊与霍尔木兹');
if (threadPage && !threadPage.includes('data-title-en="朝夕 · Iran and Hormuz"')) {
  fail('Hormuz thread English title is not 朝夕 · Iran and Hormuz');
}
const hormuzStory = read('stories/2026-12-02/hormuz-tankers-hit-mines/index.html');
if (hormuzStory && !hormuzStory.includes('threads/hormuz/')) fail('Hormuz story is missing its thread link');
const pickedDay = read('days/2026-12-02/index.html');
if (pickedDay && !pickedDay.includes('选题')) fail('Dec 2 is missing 选题');
if (pickedDay && !pickedDay.includes('靶场撑不过一下午')) fail('Dec 2 is missing a pick angle');
if (!sitemap.includes('<urlset')) fail('sitemap is missing urlset');

const real = days.filter((day) => day.sample !== true);
if (real.length === 0) {
  if (!/Disallow:\s*\//.test(robots)) fail('sample-only site should disallow crawlers');
} else if (!/Sitemap:/.test(robots)) {
  fail('robots.txt is missing a sitemap');
}

// Public collector files must match the same build as the reading pages.
const manifest = JSON.parse(read('grok/v1/manifest.json'));
const publicDays = days.filter((day) => !day.sample);
const archive = JSON.parse(read('grok/v1/archive.json'));
const recent = JSON.parse(read('grok/v1/recent.json'));
if (manifest.mode !== 'read-only' || manifest.version !== 1) fail('invalid collector version');
if (manifest.latestDate !== (publicDays[0]?.date ?? null)) fail('incorrect latest collector date');
if (archive.length !== publicDays.length) fail('collector archive length differs');
const expected = publicDays.filter((day) => Date.parse(manifest.latestDate) - Date.parse(day.date) < 7 * 86400000);
if (recent.map((day) => day.date).join() !== expected.map((day) => day.date).join()) fail('collector window differs');
if (!read('grok/v1/instructions.txt').includes('不得修改仓库')) fail('collector must be read-only');
for (const key of ['schema', 'threads', 'recent', 'archive', 'instructions']) {
  if (!manifest[key]?.includes('/news/grok/v1/')) fail('missing collector base path for ' + key);
}
for (const day of publicDays) {
  const copy = JSON.parse(read('grok/v1/days/' + day.date + '.json'));
  if (copy.sample || copy.date !== day.date || JSON.stringify(copy.am) !== JSON.stringify(day.am) ||
      JSON.stringify(copy.pm) !== JSON.stringify(day.pm)) fail('incorrect collector edition ' + day.date);
  for (const part of ['am', 'pm']) {
    const anchor = 'days/' + day.date + '/#' + part;
    if (partHasStories(day[part]) !== home.includes(anchor)) fail('wrong day navigation ' + anchor);
  }
}
const english = read('rss-en.xml');
if (!english.includes('<language>en</language>') ||
    english.split('<item>').length !== rss.split('<item>').length) fail('English RSS differs');

// Compare the full feed sequence, including editions with repeated story IDs.
const byThread = new Map();
for (const day of publicDays) {
  for (const part of ['pm', 'am']) {
    for (const section of SECTION_IDS) {
      for (const story of day[part]?.[section] ?? []) {
        if (!story.thread) continue;
        if (!byThread.has(story.thread)) byThread.set(story.thread, []);
        byThread.get(story.thread).push({ key: day.date + '/' + story.id, title: story.title });
      }
    }
  }
}
if (manifest.threadFeeds?.length !== byThread.size) fail('thread feed directory differs');
for (const [slug, expectedItems] of byThread) {
  const entry = manifest.threadFeeds?.find((row) => row.slug === slug);
  const page = read('threads/' + slug + '/index.html');
  if (!page.includes('data-follow="' + slug + '"') || !home.includes('data-follow="' + slug + '"')) {
    fail('missing follow controls for ' + slug);
  }
  for (const lang of ['zh', 'en']) {
    const file = 'threads/' + slug + (lang === 'zh' ? '/rss.xml' : '/rss-en.xml');
    const url = 'https://naijoug.github.io/news/' + file;
    if (entry?.[lang] !== url || !page.includes(url)) fail('missing RSS discovery for ' + file);
    const xml = read(file);
    const items = xml.split('<item>').slice(1);
    if (!xml.includes('<language>' + (lang === 'zh' ? 'zh-Hans' : 'en') + '</language>') ||
        items.length !== expectedItems.length) fail('unexpected RSS channel ' + file);
    expectedItems.forEach(({ key, title }, index) => {
      const text = xmlEscape(title[lang] || title.zh || title.en);
      if (!items[index]?.includes('/stories/' + key + '/</link>') ||
          !items[index]?.includes('<title>' + text + '</title>')) fail('incorrect ' + file + ' item ' + key);
    });
  }
}

if (failures.length > 0) {
  console.error('Smoke test failed:');
  for (const message of failures) console.error(`  - ${message}`);
  process.exit(1);
}

console.log(`Smoke-tested dist/ (${days.length} day file(s)).`);
