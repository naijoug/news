import fs from 'node:fs';
import type { APIRoute } from 'astro';
import { getDays, SECTIONS, storyPath } from '../../../lib/editions';
import { getThreads, threadPath } from '../../../lib/catalog';
import { absolute } from '../../../lib/urls';

export function getStaticPaths() {
  const days = getDays().filter((day) => !day.sample);
  const latest = days[0]?.date;
  const url = (name: string) => absolute('grok/v1/' + name);
  const since = latest ? Date.parse(latest) - 6 * 86400000 : 0;
  const recent = days.filter((day) => Date.parse(day.date) >= since);
  const context = recent.map((day) => ({
    date: day.date,
    edition: url('days/' + day.date + '.json'),
    stories: day.stories.map(({ id, sectionId, part, title, summary, sources, thread }) => ({
      id, section: sectionId, part, title, summary, sources, thread,
      link: absolute(storyPath({ id, date: day.date })),
    })),
  }));
  const publishedThreads = new Set(days.flatMap((day) => day.stories.map((story) => story.thread)));
  const threads = getThreads();
  const manifest = {
    version: 1,
    timezone: 'Asia/Shanghai',
    mode: 'read-only',
    latestDate: latest || null,
    latest: latest ? url('days/' + latest + '.json') : null,
    instructions: url('instructions.txt'),
    schema: url('edition.schema.json'),
    recent: url('recent.json'),
    threads: url('threads.json'),
    threadFeeds: threads.filter(({ slug }) => publishedThreads.has(slug)).map(({ slug }) => ({
      slug,
      zh: absolute(threadPath(slug) + 'rss.xml'),
      en: absolute(threadPath(slug) + 'rss-en.xml'),
    })),
    archive: url('archive.json'),
    feeds: { zh: absolute('rss.xml'), en: absolute('rss-en.xml'), atom: absolute('atom.xml') },
    sections: SECTIONS,
  };
  const read = (name: string) => fs.readFileSync(name, 'utf8');
  const instructions = read('docs/research/group-daily.md').split('```text\n')[1]?.split('\n```')[0];
  if (!instructions?.trim()) throw new Error('Missing collector instructions');
  const files: Record<string, string> = {
    'manifest.json': JSON.stringify(manifest),
    'instructions.txt': instructions,
    'edition.schema.json': read('schemas/edition.schema.json'),
    'recent.json': JSON.stringify(context),
    'threads.json': JSON.stringify({ threads }),
    'archive.json': JSON.stringify(days.map(({ date }) => ({ date, edition: url('days/' + date + '.json') }))),
  };
  for (const { date } of days) {
    const [year, month] = date.split('-');
    const edition = JSON.parse(read('content/' + year + '/' + month + '/' + date + '.json'));
    if (edition.$schema) edition.$schema = manifest.schema;
    files['days/' + date + '.json'] = JSON.stringify(edition);
  }
  return Object.entries(files).map(([file, body]) => ({ params: { file }, props: { body } }));
}

export const GET: APIRoute = ({ params, props }) => new Response(props.body, {
  headers: { 'Content-Type': (params.file?.endsWith('.txt') ? 'text/plain' : 'application/json') + '; charset=utf-8' },
});
