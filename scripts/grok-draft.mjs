/** Read-only editorial preflight. Nothing in this command writes to content/. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import { isRealDate, loadSchema, validateDocument } from './validate-content.mjs';

const schema = loadSchema();
const sections = schema.$defs.part.required;
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);
const content = fileURLToPath(new URL('../content/', import.meta.url));
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const emptyPart = () => Object.fromEntries(sections.map((name) => [name, []]));
const plain = (value) => typeof value === 'string' && value.trim().length > 0;
const normalize = (text) => text.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu, '');

function canonical(link) {
  const url = new URL(link);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_.*|fbclid|gclid)$/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.href;
}

function checkDay(day) {
  const errors = validateDocument(JSON.stringify(day), { validate, ids: sections });
  if (errors.length) throw new Error(errors.join('\n'));
}

function score(item) {
  const limits = [3, 3, 2, 2];
  const values = item?.scores;
  if (!Array.isArray(values) || values.length !== 4 ||
      !values.every((n, i) => Number.isInteger(n) && n >= 0 && n <= limits[i])) {
    throw new Error('Expected four integer scores with maxima 3/3/2/2');
  }
  return values.reduce((sum, n) => sum + n, 0);
}

function evidenceIssue({ verified, sensitive, story, evidence, delta }) {
  if (verified !== true || typeof sensitive !== 'boolean' || !plain(delta)) return 'needs-verification';
  if (!Array.isArray(evidence) || evidence.length !== story.sources.length ||
      !evidence.every((chain) => plain(chain) && normalize(chain))) return 'missing-attribution';
  const urls = story.sources.map((source) => canonical(source.url));
  if (urls.some((url) => /^(?:https:\/\/)(?:www\.)?(?:x|twitter)\.com\/i\/trending/i.test(url))) return 'trending-link';
  if (sensitive && (new Set(evidence.map(normalize)).size < 2 || new Set(urls).size < 2)) return 'needs-independent-source';
  if (!story.title.zh || !story.title.en) return 'missing-translation';
  return null;
}

// Number formats and translated units differ. Flag for review, never auto-correct.
function numbers(story, lang) {
  const copy = (story.title[lang] + ' ' + story.summary[lang]).normalize('NFKC').replaceAll(',', '');
  return (copy.match(/\d+(?:\.\d+)?%?/g) || []).sort().join(' ');
}

export function prepareDraft(batch, history, threads) {
  const { date, part, candidates } = batch;
  if (!isRealDate(date) || !['am', 'pm'].includes(part) || !Array.isArray(candidates)) {
    throw new Error('Expected date, am/pm and candidates');
  }
  const existing = history.find((day) => day.date === date);
  if (existing?.sample) throw new Error('An editor must replace the sample day first');
  const draft = existing ? structuredClone(existing) : { date, am: emptyPart() };
  const ids = new Set();
  const links = new Map();
  const titles = new Map();
  function remember(day, story) {
    if (day === date) ids.add(story.id);
    const ref = day + '/' + story.id;
    for (const text of Object.values(story.title)) titles.set(normalize(text), ref);
    for (const source of story.sources) links.set(canonical(source.url), ref);
  }
  for (const day of history) {
    const age = (Date.parse(date) - Date.parse(day.date)) / 86400000;
    if (day.sample || age < 0 || age >= 7) continue;
    for (const block of [day.am, day.pm]) {
      if (block) for (const section of sections) for (const story of block[section]) remember(day.date, story);
    }
  }
  const report = [];
  const ranked = candidates.map((item) => ({ item, total: score(item) })).sort((a, b) => b.total - a.total);
  let added = 0;
  for (const { item, total } of ranked) {
    const { section, story, angle } = item;
    if (!sections.includes(section)) throw new Error('Unknown section');
    const one = { ...emptyPart(), [section]: [story] };
    if (angle !== undefined) one.picks = [{ storyId: story?.id, angle }];
    checkDay({ date, am: one });
    const entry = { id: story.id, total, status: 'included', warnings: [] };
    report.push(entry);
    const issue = evidenceIssue(item);
    const duplicate = Object.values(story.title).map((title) => titles.get(normalize(title))).find(Boolean);
    const shared = story.sources.map((source) => links.get(canonical(source.url))).find(Boolean);
    if (ids.has(story.id)) entry.status = 'existing-id';
    else if (duplicate) {
      entry.status = 'review-title';
      entry.match = duplicate;
    } else if (story.thread && !threads.includes(story.thread)) entry.status = 'unknown-thread';
    else if (issue) entry.status = issue;
    else if (total < 6 || item.scores[1] < 2) entry.status = 'below-threshold';
    else if ((draft[part]?.[section].length || 0) >= 8) entry.status = 'section-full';
    if (entry.status !== 'included') continue;
    if (shared) entry.warnings.push('shared-url:' + shared);
    if (new Set(item.evidence.map(normalize)).size < item.evidence.length) entry.warnings.push('shared-origin');
    const tentativeZh = /拟|预计|有望|计划|据称|尚未|可能/.test(story.title.zh);
    const tentativeEn = /\b(may|could|plans?|proposes?|expected|reportedly|draft|possible|set to)\b/i.test(story.title.en);
    if (tentativeZh !== tentativeEn) entry.warnings.push('check-bilingual-status');
    if (numbers(story, 'zh') !== numbers(story, 'en')) entry.warnings.push('check-bilingual-numbers');
    const block = (draft[part] ??= emptyPart());
    block[section].push(story);
    if (angle && (block.picks?.length || 0) < 2) (block.picks ??= []).push({ storyId: story.id, angle });
    remember(date, story);
    added++;
  }
  if (added) checkDay(draft);
  return { draft: added ? draft : null, report };
}

function run(file) {
  if (!file) throw new Error('Usage: node scripts/grok-draft.mjs batch.json');
  const batch = read(file);
  if (typeof batch.date !== 'string' || !isRealDate(batch.date)) throw new Error('Invalid date');
  const history = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(Date.parse(batch.date) - i * 86400000).toISOString().slice(0, 10);
    const source = path.join(content, date.slice(0, 4), date.slice(5, 7), date + '.json');
    try {
      const day = read(source);
      if (day.date !== date) throw new Error('Mismatched day ' + date);
      checkDay(day);
      history.push(day);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  const registry = path.join(content, 'threads.json');
  const threads = fs.existsSync(registry) ? read(registry).threads.map((thread) => thread.slug) : [];
  console.log(JSON.stringify(prepareDraft(batch, history, threads), null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    run(process.argv[2]);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
