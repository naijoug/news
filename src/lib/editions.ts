import fs from 'node:fs';
import path from 'node:path';
import sectionFile from '../../schemas/sections.json';
import { compareDaysDesc } from '../../scripts/edition-order.mjs';
import { renderMarkdown } from '../../scripts/markdown.mjs';

export type Lang = 'zh' | 'en';
export type PartId = 'am' | 'pm';

export interface Localized {
  zh?: string;
  en?: string;
}

export interface Source {
  name: string;
  url: string;
  lang?: Lang;
}

export interface Story {
  id: string;
  originalLang: Lang;
  title: Localized;
  summary: Localized;
  body?: Localized;
  bodyHtml?: Localized;
  sources: Source[];
  thread?: string;
  part: PartId;
  sectionId: string;
  date: string;
}

export interface StoryPick {
  storyId: string;
  angle: Localized;
  story: Story;
}

export interface SectionInfo {
  id: string;
  name: Localized;
  description: Localized;
}

export interface Part {
  id: PartId;
  storiesBySection: Record<string, Story[]>;
  picks: StoryPick[];
}

export interface Day {
  date: string;
  sample: boolean;
  lead?: Localized;
  parts: Part[];
  stories: Story[];
  weekday: string;
  weekdayEn: string;
  dateLabel: string;
  dateLabelEn: string;
  literaryDate: string;
  verticalMonth: string;
  verticalDay: string;
  shortDate: string;
  shortDateEn: string;
  monthLabel: string;
  monthLabelEn: string;
  dayLabel: string;
  dayLabelEn: string;
  storyCount: number;
}

export const SECTIONS = sectionFile as SectionInfo[];

export const PARTS: { id: PartId; zh: string; en: string }[] = [
  { id: 'am', zh: '上午', en: 'Morning' },
  { id: 'pm', zh: '下午', en: 'Afternoon' },
];

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CN_DIGIT = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

function cnMonth(month: number): string {
  if (month === 10) return '十';
  if (month < 10) return CN_DIGIT[month] ?? '';
  return `十${CN_DIGIT[month - 10] ?? ''}`;
}

function cnDay(day: number): string {
  if (day < 10) return CN_DIGIT[day] ?? '';
  if (day === 10) return '十';
  if (day < 20) return `十${CN_DIGIT[day - 10] ?? ''}`;
  const tens = Math.floor(day / 10);
  const ones = day % 10;
  return `${CN_DIGIT[tens] ?? ''}十${ones ? (CN_DIGIT[ones] ?? '') : ''}`;
}

function cnDayCompact(day: number): string {
  if (day === 20) return '二十';
  if (day > 20 && day < 30) return `廿${CN_DIGIT[day - 20] ?? ''}`;
  if (day === 30) return '三十';
  if (day === 31) return '三十一';
  return cnDay(day);
}
const FILE_RE = /^(\d{4})\/(\d{2})\/(\d{4}-\d{2}-\d{2})\.json$/;

export function partMeta(id: PartId) {
  return PARTS.find((part) => part.id === id) ?? PARTS[0];
}

export function sectionById(id: string): SectionInfo | undefined {
  return SECTIONS.find((section) => section.id === id);
}

export function formatDate(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const monthEn = MONTHS_EN[month - 1] ?? '';
  return {
    weekday: WEEKDAYS[utc.getUTCDay()] ?? '',
    weekdayEn: WEEKDAYS_EN[utc.getUTCDay()] ?? '',
    dateLabel: `${year}年${month}月${day}日`,
    dateLabelEn: `${monthEn} ${day}, ${year}`,
    literaryDate: `${cnMonth(month)}月${cnDay(day)}日`,
    verticalMonth: `${cnMonth(month)}月`,
    verticalDay: cnDayCompact(day),
    shortDate: `${month}月${day}日`,
    shortDateEn: `${MONTHS_SHORT[month - 1] ?? ''} ${day}`,
    monthLabel: `${year}年${month}月`,
    monthLabelEn: `${monthEn} ${year}`,
    dayLabel: `${day}日`,
    dayLabelEn: `${monthEn} ${day}`,
  };
}

export function dayPath(day: Pick<Day, 'date'>): string {
  return `days/${day.date}/`;
}

export function storyPath(story: Pick<Story, 'date' | 'id'>): string {
  return `stories/${story.date}/${story.id}/`;
}

export function sectionPath(id: string): string {
  return `sections/${id}/`;
}

export function hasLang(text: Localized | undefined, lang: Lang): boolean {
  return Boolean(text && text[lang]);
}

function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function fail(message: string): never {
  throw new Error(message);
}

function asLocalized(value: unknown): Localized | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const row = value as Record<string, unknown>;
  const out: Localized = {};
  if (typeof row.zh === 'string') out.zh = row.zh;
  if (typeof row.en === 'string') out.en = row.en;
  return out;
}

function asStory(value: unknown, label: string, date: string, part: PartId, sectionId: string): Story {
  if (!value || typeof value !== 'object') fail(`${label} is not an object`);
  const story = value as Record<string, unknown>;
  const id = story.id;
  const originalLang = story.originalLang;
  if (typeof id !== 'string' || (originalLang !== 'zh' && originalLang !== 'en')) {
    fail(`${label} is missing id or originalLang`);
  }
  const title = asLocalized(story.title);
  const summary = asLocalized(story.summary);
  if (!title || !summary) fail(`${label} is missing title or summary`);
  if (!Array.isArray(story.sources)) fail(`${label} is missing sources`);
  const sources = story.sources.map((source, index) => {
    if (!source || typeof source !== 'object') fail(`${label} source ${index} is not an object`);
    const row = source as Record<string, unknown>;
    if (typeof row.name !== 'string' || typeof row.url !== 'string') {
      fail(`${label} source ${index} is missing name or url`);
    }
    const rawLang = row.lang;
    const lang: Lang | undefined = rawLang === 'zh' || rawLang === 'en' ? rawLang : undefined;
    return { name: row.name, url: row.url, lang };
  });
  const body = asLocalized(story.body);
  const bodyHtml = body
    ? {
        zh: body.zh ? renderMarkdown(body.zh) : undefined,
        en: body.en ? renderMarkdown(body.en) : undefined,
      }
    : undefined;
  const thread = typeof story.thread === 'string' ? story.thread : undefined;
  return {
    id,
    originalLang,
    title,
    summary,
    body,
    bodyHtml,
    sources,
    thread,
    part,
    sectionId,
    date,
  };
}

function asPicks(block: Record<string, unknown>, stories: Story[], label: string): StoryPick[] {
  if (!Object.prototype.hasOwnProperty.call(block, 'picks')) return [];
  const raw = block.picks;
  if (!Array.isArray(raw)) fail(`${label} picks is not an array`);
  const byId = new Map(stories.map((story) => [story.id, story]));
  return raw.map((pick, index) => {
    if (!pick || typeof pick !== 'object') fail(`${label} picks[${index}] is not an object`);
    const row = pick as Record<string, unknown>;
    if (typeof row.storyId !== 'string') fail(`${label} picks[${index}] is missing storyId`);
    const story = byId.get(row.storyId);
    if (!story) fail(`${label} picks[${index}] storyId ${row.storyId} is not in this block`);
    const angle = asLocalized(row.angle);
    if (!angle || (!angle.zh && !angle.en)) fail(`${label} picks[${index}] is missing angle`);
    return { storyId: row.storyId, angle, story };
  });
}

function loadDay(contentRoot: string, file: string): Day {
  const rel = path.relative(contentRoot, file).split(path.sep).join('/');
  const match = FILE_RE.exec(rel);
  if (!match) {
    fail(`Unexpected file content/${rel}. Expected content/YYYY/MM/YYYY-MM-DD.json`);
  }
  let parsed: unknown;
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file));
    parsed = JSON.parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    fail(`Cannot parse content/${rel}: ${message}`);
  }
  if (!parsed || typeof parsed !== 'object') fail(`content/${rel} is not a JSON object`);
  const data = parsed as Record<string, unknown>;
  const date = data.date;
  if (typeof date !== 'string' || date !== match[3]) {
    fail(`content/${rel} does not match its date field`);
  }
  const parts: Part[] = [];
  const stories: Story[] = [];
  const seen = new Set<string>();
  for (const partId of ['am', 'pm'] as const) {
    if (partId === 'pm' && !Object.prototype.hasOwnProperty.call(data, 'pm')) continue;
    const block = data[partId];
    if (!block || typeof block !== 'object') fail(`content/${rel} is missing ${partId}`);
    const storiesBySection: Record<string, Story[]> = {};
    for (const section of SECTIONS) {
      const list = (block as Record<string, unknown>)[section.id];
      if (!Array.isArray(list)) fail(`content/${rel} is missing ${partId}.${section.id}`);
      storiesBySection[section.id] = list.map((story, index) => {
        const parsedStory = asStory(
          story,
          `content/${rel} ${partId}.${section.id}[${index}]`,
          date,
          partId,
          section.id,
        );
        if (seen.has(parsedStory.id)) fail(`content/${rel} repeats story id ${parsedStory.id}`);
        seen.add(parsedStory.id);
        return parsedStory;
      });
      stories.push(...storiesBySection[section.id]);
    }
    const partStories = SECTIONS.flatMap((section) => storiesBySection[section.id] ?? []);
    parts.push({
      id: partId,
      storiesBySection,
      picks: asPicks(block as Record<string, unknown>, partStories, `content/${rel} ${partId}`),
    });
  }
  const formatted = formatDate(date);
  return {
    date,
    sample: data.sample === true,
    lead: asLocalized(data.lead),
    parts,
    stories,
    ...formatted,
    storyCount: stories.length,
  };
}

const DAY_REL_RE = /^\d{4}\/\d{2}\/\d{4}-\d{2}-\d{2}\.json$/;

// Static builds render every story in one process. Reuse the parsed editions
// across pages, keeping fresh reads for the dev server.
let buildDays: Day[] | undefined;

export function getDays(): Day[] {
  if (buildDays) return buildDays;
  const contentRoot = path.join(process.cwd(), 'content');
  const days = walk(contentRoot)
    .filter((file) => DAY_REL_RE.test(path.relative(contentRoot, file).split(path.sep).join('/')))
    .map((file) => loadDay(contentRoot, file));
  if (days.length === 0) {
    fail('No days found. Add content/YYYY/MM/YYYY-MM-DD.json');
  }
  days.sort(compareDaysDesc);
  if (import.meta.env.PROD) buildDays = days;
  return days;
}

export function hasRealDay(days: Day[] = getDays()): boolean {
  return days.some((day) => !day.sample);
}

export function partStoryCount(day: Day, id: PartId): number {
  const part = day.parts.find((item) => item.id === id);
  if (!part) return 0;
  return SECTIONS.reduce((count, section) => count + (part.storiesBySection[section.id]?.length ?? 0), 0);
}

export interface MonthGroup {
  key: string;
  label: string;
  labelEn: string;
  days: Day[];
}

export function groupByMonth(days: Day[]): MonthGroup[] {
  const months: MonthGroup[] = [];
  for (const day of days) {
    const key = day.date.slice(0, 7);
    let month = months.find((item) => item.key === key);
    if (!month) {
      month = { key, label: day.monthLabel, labelEn: day.monthLabelEn, days: [] };
      months.push(month);
    }
    month.days.push(day);
  }
  return months;
}

export function dayDescription(day: Day): string {
  if (day.lead?.zh) return day.lead.zh;
  if (day.lead?.en) return day.lead.en;
  const story = day.stories[0];
  return story?.summary.zh || story?.summary.en || '朝夕每日新闻。';
}
