/// <reference types="astro/client" />

declare module '../../scripts/edition-order.mjs' {
  export function previewStories<T extends { part: string; sectionId: string }>(stories: T[]): T[];
  export function compareDaysDesc<T extends { date: string }>(a: T, b: T): number;
}

declare module '../../scripts/markdown.mjs' {
  export function renderMarkdown(source: string): string;
}

interface FeedLocalized {
  zh?: string;
  en?: string;
}

interface FeedStory {
  title: FeedLocalized;
  summary: FeedLocalized;
  sources: { name: string; url: string }[];
}

interface FeedItem {
  title: string;
  link: string;
  pubDate: string;
  text: string;
  html: string;
  category?: string;
}

interface AtomItem {
  title: string;
  link: string;
  updated: string;
  text: string;
  html: string;
  category?: string;
}

declare module '../../scripts/feed.mjs' {
  export function xmlEscape(value: string): string;
  export function storyPubDate(date: string, part: string): string;
  export function storyPubISO(date: string, part: string): string;
  export function renderStoryText(story: FeedStory, lang?: 'zh' | 'en'): string;
  export function renderStoryHtml(story: FeedStory, lang?: 'zh' | 'en'): string;
  export function renderRss(input: {
    title: string;
    link: string;
    selfUrl: string;
    description: string;
    language?: string;
    items: FeedItem[];
  }): string;
  export function renderAtom(input: {
    title: string;
    link: string;
    selfUrl: string;
    description: string;
    updated?: string;
    items: AtomItem[];
  }): string;
}

declare module '../../scripts/weeks.mjs' {
  export function weekThreads<T extends { date: string; part: string; thread?: string }>(
    stories: T[],
  ): { slug: string; dates: number; stories: T[] }[];
  export function isoWeekId(iso: string): string;
  export function isoWeekRange(id: string): { start: string; end: string };
  export function isIsoWeek(id: string): boolean;
  export function dateInIsoWeek(iso: string, id: string): boolean;
}

declare module '../../scripts/follow.mjs' {
  export function newStories(snapshot: string | null, keys: string[], isRead: (id: string) => boolean): string[] | null;
}
