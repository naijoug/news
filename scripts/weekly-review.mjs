import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isRealDate, validateContentTree } from './validate-content.mjs';
import { isIsoWeek, isoWeekRange } from './weeks.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const sections = JSON.parse(fs.readFileSync(path.join(root, 'schemas/sections.json'), 'utf8'));
const site = 'https://naijoug.github.io/news/';
const at = (date, offset) => new Date(Date.parse(date) + offset * 86400000).toISOString().slice(0, 10);

function entries(day, part) {
  return sections.flatMap(({ id }) => (day[part]?.[id] ?? []).map((story) => ({
    date: day.date, part, section: id, id: story.id, thread: story.thread,
    title: story.title.zh || story.title.en, sources: story.sources,
    url: site + 'stories/' + day.date + '/' + story.id + '/',
  })));
}

function summarize(byDate, end) {
  const counts = { days: 0, am: 0, pm: 0, lead: 0, single: 0, stories: 0 };
  const columns = Object.fromEntries(sections.map(({ id }) => [id, { am: 0, pm: 0, single: 0 }]));
  const dates = [];
  for (let i = -6; i <= 0; i++) {
    const date = at(end, i);
    const day = byDate.get(date);
    if (!day || day.sample) {
      dates.push({ date, state: day ? 'sample' : 'missing' });
      continue;
    }
    const am = entries(day, 'am');
    const pm = entries(day, 'pm');
    const stories = [...am, ...pm];
    const singles = stories.filter((s) => s.sources.length === 1);
    for (const story of stories) {
      columns[story.section][story.part]++;
      if (story.sources.length === 1) columns[story.section].single++;
    }
    counts.days++;
    counts.am += am.length;
    counts.pm += pm.length;
    counts.single += singles.length;
    counts.stories += stories.length;
    if (day.lead) counts.lead++;

    // Prefer a same-day comparison. Otherwise look back six calendar days.
    let pair;
    const tracked = pm.filter((s) => s.thread);
    for (let back = 0; tracked.length && !pair && back <= 6; back++) {
      const old = byDate.get(at(date, -back));
      if (!old || old.sample) continue;
      const prior = back === 0 ? am : [...entries(old, 'am'), ...entries(old, 'pm')];
      for (const story of tracked) {
        const previous = prior.findLast((s) => s.thread === story.thread);
        if (previous) {
          pair = { previous, story };
          break;
        }
      }
    }
    // A stable rotation avoids always selecting the first section in the file.
    const index = Math.abs(Date.parse(date) / 86400000);
    const single = singles.length ? singles[index % singles.length] : undefined;
    dates.push({
      date, state: 'published', am: am.length, pm: pm.length, singleCount: singles.length,
      lead: day.lead && { text: day.lead.zh || day.lead.en, url: site + 'days/' + date + '/' },
      pair, single,
    });
  }
  return { start: dates[0].date, end, counts, columns, dates };
}

export function weeklyReview(days, period) {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const latest = days.filter((day) => !day.sample).map((day) => day.date).sort().at(-1);
  const end = period === undefined ? latest : isIsoWeek(period) ? isoWeekRange(period).end : period;
  if (!end || !isRealDate(end)) throw new Error('需要有效的截止日期 YYYY-MM-DD 或 ISO 周 YYYY-Www');
  return { current: summarize(byDate, end), previous: summarize(byDate, at(end, -7)) };
}

function link(label, href) {
  const safe = label.replace(/[\r\n]+/g, ' ').replace(/[\\[\]<>|*`_]/g, '\\$&');
  return '[' + safe + '](<' + href.replaceAll('>', '%3E').replaceAll('<', '%3C') + '>)';
}

const storyLink = (story) => link(story.title, story.url);
const ratio = (n, total) => total ? n + '/' + total + '（' + (100 * n / total).toFixed(1) + '%）' : '无样本';

export function markdown({ current, previous }) {
  const lines = [
    '# 朝夕采编复盘 · ' + current.start + ' 至 ' + current.end,
    '', '| 窗口 | 正式刊期 | 上午 | 下午 | 合计 | 有导语 | 单链接稿 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ];
  for (const { start, end, counts: c } of [current, previous]) {
    lines.push(`| ${start} 至 ${end} | ${c.days}/7 | ${c.am} | ${c.pm} | ${c.stories} | ${ratio(c.lead, c.days)} | ${ratio(c.single, c.stories)} |`);
  }
  lines.push('', '只计正式刊稿。链接数不能证明信息来源相互独立。缺少某时段的稿件也不能推断采集失败。',
    '', '## 本期栏目', '', '| 栏目 | 上午 | 下午 | 单链接稿 |', '| --- | ---: | ---: | ---: |');
  for (const { id, name } of sections) {
    const c = current.columns[id];
    lines.push(`| ${name.zh} | ${c.am} | ${c.pm} | ${ratio(c.single, c.am + c.pm)} |`);
  }
  lines.push('', '## 每日抽查', '', '同一事件线只是比对线索。请核对是否新增事实、出处是否支持原稿、中英文的数字和状态是否一致。');
  for (const row of current.dates) {
    lines.push('', '### ' + row.date, '');
    if (row.state !== 'published') {
      lines.push(row.state === 'sample' ? '示例，已排除。' : '未找到日刊。');
      continue;
    }
    lines.push(`上午 ${row.am} 则，下午 ${row.pm} 则，单链接 ${row.singleCount} 则。`, '');
    if (row.lead) lines.push('- [ ] 核对导语 · ' + link(row.lead.text, row.lead.url));
    else lines.push('- 无导语。');
    if (row.pair) {
      const { previous: prior, story } = row.pair;
      lines.push('- [ ] 下午新增事实 · ' + storyLink(story), '  - 对照 ' + prior.date + ' ' + (prior.part === 'am' ? '上午' : '下午') + ' · ' + storyLink(prior));
    } else lines.push(row.pm ? '- 未匹配到近期同一事件线的前稿。' : '- 无下午稿。');
    if (row.single) {
      const source = row.single.sources[0];
      lines.push('- [ ] 单链接核查 · ' + storyLink(row.single) + ' · ' + link(source.name, source.url));
    } else lines.push('- 无单链接稿。');
  }
  lines.push('', '## 人工复核记录', '', '逐项填通过数 / 已核查数，没有抽查对象时填“无样本”。',
    '', '- 下午有效增量、出处可核验、双语一致各记一项。', '- 另查更正记录、重要漏报及执行日志，将无新增、部分失败和整轮失败分开记录。', '');
  return lines.join('\n');
}

function run(args) {
  const usage = 'Usage: npm run --silent review:week -- [YYYY-MM-DD|YYYY-Www] [--json]';
  if (args.includes('--help')) return console.log(usage);
  const params = args.filter((arg) => arg !== '--json');
  if (params.length > 1 || params[0]?.startsWith('-')) throw new Error(usage);
  const dir = path.join(root, 'content');
  const validation = validateContentTree(dir);
  if (!validation.ok) throw new Error('请先修复日刊校验错误，运行 npm run validate 查看详情');
  const days = fs.readdirSync(dir, { recursive: true })
    .filter((file) => /^\d{4}\/\d{2}\/\d{4}-\d{2}-\d{2}\.json$/.test(file.split(path.sep).join('/')))
    .map((file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')));
  const result = weeklyReview(days, params[0]);
  process.stdout.write(args.includes('--json') ? JSON.stringify(result, null, 2) + '\n' : markdown(result));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    run(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
