import fs from 'node:fs';
import path from 'node:path';
import { compareDaysDesc } from '../../scripts/edition-order.mjs';
import { isoWeekId, isoWeekRange, weekThreads } from '../../scripts/weeks.mjs';
import {
  SECTIONS,
  formatDate,
  getDays,
  type Day,
  type Localized,
  type PartId,
  type Story,
} from './editions';

export interface ThreadInfo {
  slug: string;
  title: Localized;
}

export interface ThreadPage {
  publishedKeys: string[];
  slug: string;
  title: Localized;
  stories: Story[];
  indexable: boolean;
}

export interface WeekPick {
  date: string;
  id: string;
}

export interface WeekCurated {
  lead?: Localized;
  picks: Story[];
}

export interface WeekReview {
  id: string;
  start: string;
  end: string;
  label: string;
  labelEn: string;
  rangeLabel: string;
  rangeLabelEn: string;
  days: Day[];
  storyCount: number;
  curated?: WeekCurated;
  threads: (ThreadInfo & { dates: number; stories: Story[] })[];
  indexable: boolean;
}

export interface SearchEntry {
  date: string;
  id: string;
  section: string;
  part: PartId;
  title: Localized;
  summary: Localized;
  dateLabel: string;
  dateLabelEn: string;
  sample: boolean;
}

const THREADS_PATH = path.join(process.cwd(), 'content', 'threads.json');
const WEEKLY_DIR = path.join(process.cwd(), 'content', 'weekly');

function fail(message: string): never {
  throw new Error(message);
}

function asLocalized(value: unknown): Localized | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const row = value as Record<string, unknown>;
  const out: Localized = {};
  if (typeof row.zh === 'string') out.zh = row.zh;
  if (typeof row.en === 'string') out.en = row.en;
  return out.zh || out.en ? out : undefined;
}

export function threadPath(slug: string): string {
  return `threads/${slug}/`;
}

export function weekPath(week: Pick<WeekReview, 'id'> | string): string {
  const id = typeof week === 'string' ? week : week.id;
  return `weeks/${id}/`;
}

export function getThreads(): ThreadInfo[] {
  if (!fs.existsSync(THREADS_PATH)) return [];
  const parsed = JSON.parse(fs.readFileSync(THREADS_PATH, 'utf8')) as { threads?: unknown };
  if (!Array.isArray(parsed.threads)) fail('content/threads.json is missing threads');
  return parsed.threads.map((item, index) => {
    if (!item || typeof item !== 'object') fail(`content/threads.json threads[${index}] is not an object`);
    const row = item as Record<string, unknown>;
    const title = asLocalized(row.title);
    if (typeof row.slug !== 'string' || !title?.zh || !title.en) {
      fail(`content/threads.json threads[${index}] needs slug and title.zh and title.en`);
    }
    return { slug: row.slug, title };
  });
}

export function threadBySlug(slug: string): ThreadInfo | undefined {
  return getThreads().find((thread) => thread.slug === slug);
}

export function getThreadPages(days: Day[] = getDays()): ThreadPage[] {
  const sampleByDate = new Map(days.map((day) => [day.date, day.sample]));
  return getThreads().map((thread) => {
    const stories = days
      .flatMap((day) => day.stories)
      .filter((story) => story.thread === thread.slug)
      .sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        if (a.part !== b.part) return a.part === 'am' ? -1 : 1;
        return 0;
      });
    const publishedKeys = stories
      .filter((story) => sampleByDate.get(story.date) === false)
      .map((story) => story.date + '/' + story.id);
    return {
      publishedKeys,
      slug: thread.slug,
      title: thread.title,
      stories,
      indexable: publishedKeys.length > 0,
    };
  });
}

function weekLabels(id: string) {
  const { start, end } = isoWeekRange(id);
  const startDate = formatDate(start);
  const endDate = formatDate(end);
  const week = Number(id.slice(6));
  const year = id.slice(0, 4);
  return {
    id,
    start,
    end,
    label: `${year}年第${week}周`,
    labelEn: `Week ${week}, ${year}`,
    rangeLabel: `${startDate.shortDate}至${endDate.shortDate}`,
    rangeLabelEn: `${startDate.shortDateEn} – ${endDate.shortDateEn}`,
  };
}

function loadCurated(days: Day[]): Map<string, WeekCurated> {
  const out = new Map<string, WeekCurated>();
  if (!fs.existsSync(WEEKLY_DIR)) return out;
  const byKey = new Map<string, Story>();
  for (const day of days) {
    for (const story of day.stories) byKey.set(`${day.date}/${story.id}`, story);
  }
  for (const name of fs.readdirSync(WEEKLY_DIR)) {
    if (!name.endsWith('.json')) continue;
    const full = path.join(WEEKLY_DIR, name);
    const data = JSON.parse(fs.readFileSync(full, 'utf8')) as Record<string, unknown>;
    const id = typeof data.week === 'string' ? data.week : name.replace(/\.json$/, '');
    const picks = Array.isArray(data.picks) ? data.picks : [];
    const stories = picks.map((pick, index) => {
      if (!pick || typeof pick !== 'object') fail(`content/weekly/${name} picks[${index}] is not an object`);
      const row = pick as Record<string, unknown>;
      const key = `${row.date}/${row.id}`;
      const story = byKey.get(key);
      if (!story) fail(`content/weekly/${name} picks[${index}] ${key} does not match a story`);
      return story;
    });
    out.set(id, { lead: asLocalized(data.lead), picks: stories });
  }
  return out;
}

export function getWeeks(days: Day[] = getDays()): WeekReview[] {
  const curated = loadCurated(days);
  const titles = new Map(getThreads().map((thread) => [thread.slug, thread.title]));
  const groups = new Map<string, Day[]>();
  for (const day of days) {
    const id = isoWeekId(day.date);
    const list = groups.get(id) ?? [];
    list.push(day);
    groups.set(id, list);
  }
  return [...groups.entries()]
    .map(([id, weekDays]) => {
      const ordered = [...weekDays].sort(compareDaysDesc);
      const labels = weekLabels(id);
      return {
        ...labels,
        days: ordered,
        storyCount: ordered.reduce((count, day) => count + day.storyCount, 0),
        curated: curated.get(id),
        threads: weekThreads(ordered.flatMap((day) => day.sample ? [] : day.stories)).map((group) => ({
          ...group,
          title: titles.get(group.slug) ?? { zh: group.slug },
        })),
        indexable: ordered.some((day) => !day.sample),
      };
    })
    .sort((a, b) => (a.id < b.id ? 1 : -1));
}

export function storiesInSection(week: WeekReview, sectionId: string): Story[] {
  const stories: Story[] = [];
  for (const day of week.days) {
    for (const story of day.stories) {
      if (story.sectionId === sectionId) stories.push(story);
    }
  }
  return stories;
}

export function sectionList(): typeof SECTIONS {
  return SECTIONS;
}

export function buildSearchIndex(days: Day[] = getDays()): SearchEntry[] {
  return days.flatMap((day) =>
    day.stories.map((story) => ({
      date: story.date,
      id: story.id,
      section: story.sectionId,
      part: story.part,
      title: story.title,
      summary: story.summary,
      dateLabel: day.shortDate,
      dateLabelEn: day.shortDateEn,
      sample: day.sample,
    })),
  );
}
