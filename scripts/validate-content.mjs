import Ajv2020 from 'ajv/dist/2020.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { dateInIsoWeek, isIsoWeek } from './weeks.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaPath = path.join(repoRoot, 'schemas', 'edition.schema.json');
const threadsSchemaPath = path.join(repoRoot, 'schemas', 'threads.schema.json');
const weeklySchemaPath = path.join(repoRoot, 'schemas', 'weekly.schema.json');
const examplePath = path.join(repoRoot, 'schemas', 'edition.example.json');
const sectionsPath = path.join(repoRoot, 'schemas', 'sections.json');

const FILE_RE = /^(\d{4})\/(\d{2})\/(\d{4}-\d{2}-\d{2})\.json$/;
const OLD_FILE_RE = /^(\d{4})\/(\d{2})\/(\d{4}-\d{2}-\d{2})-(morning|evening)\.json$/;
const WEEK_RE = /^weekly\/(\d{4}-W\d{2})\.json$/;
const THREADS_FILE = 'threads.json';
const LANGS = ['zh', 'en'];

const FIELD_HINTS = {
  科技与AI: ' — use the key "tech"',
  科技: ' — use the key "tech"',
  国际与政治: ' — use the key "world"',
  国际: ' — use the key "world"',
  商业与市场: ' — use the key "business"',
  商业: ' — use the key "business"',
  中国: ' — use the key "china"',
  edition: ' — remove it; morning stories go in "am", afternoon stories in "pm"',
  sections: ' — use "am" and optional "pm" instead of "sections"',
  morning: ' — use "am"',
  evening: ' — use "pm"',
  早报: ' — use "am"',
  晚报: ' — use "pm"',
};

export function loadSchema() {
  return JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
}

export function loadThreadsSchema() {
  return JSON.parse(fs.readFileSync(threadsSchemaPath, 'utf8'));
}

export function loadWeeklySchema() {
  return JSON.parse(fs.readFileSync(weeklySchemaPath, 'utf8'));
}

export function sectionIds() {
  return loadSchema().$defs.part.required;
}

function hintFor(name) {
  return FIELD_HINTS[name] ?? '';
}

function formatAjvError(error) {
  const loc = error.instancePath || '(root)';
  switch (error.keyword) {
    case 'additionalProperties':
      return `${loc} has unknown field "${error.params.additionalProperty}"${hintFor(error.params.additionalProperty)}`;
    case 'required':
      return `${loc} is missing "${error.params.missingProperty}"`;
    case 'enum':
      if (error.instancePath.endsWith('/originalLang')) {
        return `${loc} must be "zh" or "en" (the language the story was written in)`;
      }
      if (error.instancePath.endsWith('/lang')) {
        return `${loc} must be "zh" or "en"`;
      }
      return `${loc} must be one of: ${error.params.allowedValues.join(', ')}`;
    case 'type':
      if (error.instancePath === '/lead') {
        return `${loc} must be an object with "zh" and/or "en"`;
      }
      return `${loc} must be ${error.params.type}`;
    case 'minLength':
      return `${loc} must be at least ${error.params.limit} characters`;
    case 'maxLength':
      return `${loc} must be at most ${error.params.limit} characters`;
    case 'minItems':
      return `${loc} must contain at least ${error.params.limit} item(s)`;
    case 'maxItems':
      return `${loc} must contain at most ${error.params.limit} items`;
    case 'minProperties':
      return `${loc} must include at least one language`;
    case 'pattern':
      if (String(error.schema).includes('https://') || String(error.message).includes('https://')) {
        return `${loc} must be an https URL`;
      }
      if (error.instancePath.endsWith('/id') || error.instancePath.endsWith('/storyId')) {
        return `${loc} must be a lowercase id of letters, digits, and hyphens (used in the story URL)`;
      }
      if (error.instancePath.endsWith('/thread') || error.instancePath.endsWith('/slug')) {
        return `${loc} must be a lowercase slug of letters, digits, and hyphens`;
      }
      return `${loc} ${error.message}`;
    default:
      return `${loc} ${error.message}`;
  }
}

export function isRealDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
}

function filenameErrors(relPath, data) {
  const errors = [];
  const old = OLD_FILE_RE.exec(relPath);
  if (old) {
    errors.push(
      `path content/${relPath} is the old morning/evening split. Use content/${old[1]}/${old[2]}/${old[3]}.json and put afternoon stories in "pm" of that same file`,
    );
    return errors;
  }
  const match = FILE_RE.exec(relPath);
  if (!match) {
    errors.push(
      `path must be content/YYYY/MM/YYYY-MM-DD.json (one file per calendar day; got content/${relPath})`,
    );
    return errors;
  }
  const [, year, month, date] = match;
  if (year !== date.slice(0, 4) || month !== date.slice(5, 7)) {
    errors.push(`directory ${year}/${month}/ does not match the filename date ${date}`);
  }
  if (data && typeof data.date === 'string' && data.date !== date) {
    errors.push(`filename date is ${date} but "date" is ${JSON.stringify(data.date)}`);
  }
  return errors;
}

function storyErrors(story, loc, idsSeen, where) {
  const errors = [];
  if (!story || typeof story !== 'object') return errors;
  if (typeof story.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(story.id)) {
    if (idsSeen.has(story.id)) {
      errors.push(`${loc}/id duplicates ${idsSeen.get(story.id)}`);
    } else {
      idsSeen.set(story.id, where);
    }
  }
  const original = story.originalLang;
  if (original !== 'zh' && original !== 'en') return errors;
  const title = story.title;
  const summary = story.summary;
  if (!title || typeof title !== 'object' || !summary || typeof summary !== 'object') return errors;

  if (typeof title[original] !== 'string') {
    errors.push(`${loc}/title is missing "${original}" (originalLang)`);
  }
  if (typeof summary[original] !== 'string') {
    errors.push(`${loc}/summary is missing "${original}" (originalLang)`);
  }
  for (const lang of LANGS) {
    const hasTitle = typeof title[lang] === 'string';
    const hasSummary = typeof summary[lang] === 'string';
    if (hasTitle !== hasSummary) {
      const present = hasTitle ? 'title' : 'summary';
      const missing = hasTitle ? 'summary' : 'title';
      errors.push(`${loc} has ${present}.${lang} without ${missing}.${lang}`);
    }
    if (hasTitle && title[lang].trim().length < 2) errors.push(`${loc}/title/${lang} must not be blank`);
    if (hasSummary && summary[lang].trim().length < 8) errors.push(`${loc}/summary/${lang} must not be blank`);
  }
  const body = story.body;
  if (body && typeof body === 'object') {
    for (const lang of LANGS) {
      if (typeof body[lang] !== 'string') continue;
      if (body[lang].trim().length < 1) errors.push(`${loc}/body/${lang} must not be blank`);
      if (typeof title[lang] !== 'string' || typeof summary[lang] !== 'string') {
        errors.push(`${loc}/body/${lang} needs title.${lang} and summary.${lang}`);
      }
    }
  }
  if (!Array.isArray(story.sources)) return errors;
  story.sources.forEach((source, sourceIndex) => {
    if (!source || typeof source !== 'object' || typeof source.url !== 'string') return;
    if (!/^https:\/\/\S+$/.test(source.url)) return;
    const sourceLoc = `${loc}/sources/${sourceIndex}/url`;
    try {
      const url = new URL(source.url);
      if (url.protocol !== 'https:' || !url.hostname.includes('.')) {
        errors.push(`${sourceLoc} must be an https URL with a host name`);
      }
    } catch {
      errors.push(`${sourceLoc} must be an https URL with a host name`);
    }
  });
  return errors;
}

function contentErrors(data, ids) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) return errors;
  if (typeof data.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.date) && !isRealDate(data.date)) {
    errors.push(`date ${data.date} is not a real calendar date`);
  }
  const idsSeen = new Map();
  let stories = 0;
  let sawAm = false;
  for (const partId of ['am', 'pm']) {
    if (!Object.prototype.hasOwnProperty.call(data, partId)) continue;
    const part = data[partId];
    if (!part || typeof part !== 'object' || Array.isArray(part)) continue;
    if (partId === 'am') sawAm = true;
    let partStories = 0;
    let sawLists = true;
    for (const id of ids) {
      const list = part[id];
      if (!Array.isArray(list)) {
        sawLists = false;
        continue;
      }
      partStories += list.length;
      list.forEach((story, index) => {
        errors.push(...storyErrors(story, `/${partId}/${id}/${index}`, idsSeen, `${partId}/${id}`));
      });
    }
    stories += partStories;
    if (partId === 'pm' && sawLists && ids.length > 0 && partStories === 0) {
      errors.push(
        'pm is present but has no stories; omit "pm" until afternoon stories are ready, then add them to this same file',
      );
    }
  }
  if (sawAm && stories === 0 && errors.length === 0) {
    errors.push('day has no stories; add at least one across am or pm');
  }
  if (sawAm && stories === 0 && !errors.some((message) => message.startsWith('day has no stories'))) {
    const blocking = errors.some((message) => message.includes('missing') || message.includes('unknown'));
    if (!blocking) errors.push('day has no stories; add at least one across am or pm');
  }
  errors.push(...relationErrors(data, ids));
  return errors;
}

function relationErrors(data, ids) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) return errors;
  for (const partId of ['am', 'pm']) {
    if (!Object.prototype.hasOwnProperty.call(data, partId)) continue;
    const part = data[partId];
    if (!part || typeof part !== 'object' || Array.isArray(part)) continue;
    const storyIds = new Set();
    for (const id of ids) {
      const list = part[id];
      if (!Array.isArray(list)) continue;
      for (const story of list) {
        if (story && typeof story === 'object' && typeof story.id === 'string') storyIds.add(story.id);
      }
    }
    if (!Object.prototype.hasOwnProperty.call(part, 'picks') || !Array.isArray(part.picks)) continue;
    const seen = new Set();
    part.picks.forEach((pick, index) => {
      if (!pick || typeof pick !== 'object' || typeof pick.storyId !== 'string') return;
      const loc = `/${partId}/picks/${index}/storyId`;
      if (!storyIds.has(pick.storyId)) {
        errors.push(`${loc} ${JSON.stringify(pick.storyId)} is not a story in ${partId}`);
      }
      if (seen.has(pick.storyId)) errors.push(`${loc} duplicates an earlier pick in ${partId}`);
      seen.add(pick.storyId);
    });
  }
  return errors;
}

function storyRefs(data) {
  const threads = [];
  const stories = new Map();
  if (!data || typeof data !== 'object') return { threads, stories };
  for (const partId of ['am', 'pm']) {
    const part = data[partId];
    if (!part || typeof part !== 'object') continue;
    for (const sectionId of ['tech', 'world', 'business', 'china']) {
      const list = part[sectionId];
      if (!Array.isArray(list)) continue;
      for (const story of list) {
        if (!story || typeof story !== 'object' || typeof story.id !== 'string') continue;
        stories.set(story.id, true);
        if (typeof story.thread === 'string') threads.push(story.thread);
      }
    }
  }
  return { threads, stories };
}

function compile(schema) {
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  return ajv.compile(schema);
}

export function validateDocument(raw, { relPath, validate, ids }) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return [`invalid JSON: ${message}`];
  }
  const errors = [];
  if (!validate(data) && validate.errors) {
    errors.push(...validate.errors.map(formatAjvError));
  }
  if (relPath) errors.push(...filenameErrors(relPath, data));
  errors.push(...contentErrors(data, ids));
  return errors;
}

function readUtf8(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return { error: 'file starts with a UTF-8 BOM; save it as UTF-8 without a BOM' };
  }
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch {
    return { error: 'file is not valid UTF-8' };
  }
}

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function parseJson(text) {
  try {
    return { data: JSON.parse(text) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { error: `invalid JSON: ${message}` };
  }
}

function registrySlugs(data) {
  const slugs = new Map();
  const errors = [];
  const list = data && typeof data === 'object' ? data.threads : undefined;
  if (!Array.isArray(list)) return { slugs, errors };
  list.forEach((thread, index) => {
    if (!thread || typeof thread !== 'object' || typeof thread.slug !== 'string') return;
    if (slugs.has(thread.slug)) {
      errors.push(`/threads/${index}/slug duplicates ${slugs.get(thread.slug)}`);
    } else {
      slugs.set(thread.slug, `/threads/${index}`);
    }
  });
  return { slugs, errors };
}

function weeklyRelationErrors(data, weekFromName, storiesByDate) {
  const errors = [];
  if (!data || typeof data !== 'object') return errors;
  if (typeof data.week === 'string' && data.week !== weekFromName) {
    errors.push(`filename week is ${weekFromName} but "week" is ${JSON.stringify(data.week)}`);
  }
  const week = typeof data.week === 'string' ? data.week : weekFromName;
  if (!isIsoWeek(week)) errors.push(`week ${week} is not a real ISO week`);
  if (!Array.isArray(data.picks)) return errors;
  const seen = new Set();
  data.picks.forEach((pick, index) => {
    if (!pick || typeof pick !== 'object') return;
    const loc = `/picks/${index}`;
    if (typeof pick.date !== 'string' || typeof pick.id !== 'string') return;
    const key = `${pick.date}/${pick.id}`;
    if (seen.has(key)) errors.push(`${loc} duplicates ${key}`);
    seen.add(key);
    if (isIsoWeek(week) && !dateInIsoWeek(pick.date, week)) {
      errors.push(`${loc}/date ${pick.date} is not in ${week} (Monday–Sunday)`);
    }
    const dayStories = storiesByDate.get(pick.date);
    if (!dayStories) {
      errors.push(`${loc}/date ${pick.date} has no day file`);
    } else if (!dayStories.has(pick.id)) {
      errors.push(`${loc}/id ${JSON.stringify(pick.id)} is not a story on ${pick.date}`);
    }
  });
  return errors;
}

export function validateContentTree(
  contentDir,
  { schema = loadSchema(), threadsSchema = loadThreadsSchema(), weeklySchema = loadWeeklySchema() } = {},
) {
  const validate = compile(schema);
  const validateThreads = compile(threadsSchema);
  const validateWeekly = compile(weeklySchema);
  const ids = schema.$defs.part.required;
  const errors = [];
  const files = listFiles(contentDir);
  const seen = new Map();
  const storiesByDate = new Map();
  const usedThreads = [];
  let dayCount = 0;
  let threadsFile = null;
  const weeklyFiles = [];

  if (files.length === 0) {
    errors.push({
      file: path.relative(repoRoot, contentDir) || 'content',
      messages: ['no day files found; add content/YYYY/MM/YYYY-MM-DD.json'],
    });
  }

  for (const file of files) {
    const relPath = path.relative(contentDir, file).split(path.sep).join('/');
    const display = `content/${relPath}`;
    const raw = readUtf8(file);
    if (raw.error) {
      errors.push({ file: display, messages: [raw.error] });
      continue;
    }
    if (relPath === THREADS_FILE) {
      threadsFile = { display, text: raw.text };
      continue;
    }
    if (WEEK_RE.test(relPath)) {
      weeklyFiles.push({ display, text: raw.text, week: WEEK_RE.exec(relPath)[1] });
      continue;
    }
    if (!FILE_RE.test(relPath) && !OLD_FILE_RE.test(relPath)) {
      errors.push({
        file: display,
        messages: [
          'path must be content/YYYY/MM/YYYY-MM-DD.json, content/threads.json, or content/weekly/YYYY-Www.json',
        ],
      });
      continue;
    }
    dayCount += 1;
    const messages = validateDocument(raw.text, { relPath, validate, ids });
    const match = FILE_RE.exec(relPath);
    const parsed = parseJson(raw.text);
    if (match && parsed.data && typeof parsed.data.date === 'string') {
      const refs = storyRefs(parsed.data);
      storiesByDate.set(parsed.data.date, refs.stories);
      for (const slug of refs.threads) usedThreads.push({ display, slug });
    }
    if (match && messages.length === 0) {
      const key = match[3];
      if (seen.has(key)) messages.push(`duplicates ${seen.get(key)}`);
      seen.set(key, display);
    }
    if (messages.length > 0) errors.push({ file: display, messages });
  }

  if (dayCount === 0 && !errors.some((item) => item.messages.some((message) => message.includes('no day files')))) {
    errors.push({
      file: 'content',
      messages: ['no day files found; add content/YYYY/MM/YYYY-MM-DD.json'],
    });
  }

  let knownSlugs = null;
  if (threadsFile) {
    const messages = [];
    const parsed = parseJson(threadsFile.text);
    if (parsed.error) messages.push(parsed.error);
    else if (!validateThreads(parsed.data) && validateThreads.errors) {
      messages.push(...validateThreads.errors.map(formatAjvError));
    }
    if (parsed.data) {
      const registry = registrySlugs(parsed.data);
      messages.push(...registry.errors);
      knownSlugs = registry.slugs;
    }
    if (messages.length > 0) errors.push({ file: threadsFile.display, messages });
  } else if (usedThreads.length > 0) {
    errors.push({
      file: 'content/threads.json',
      messages: ['missing registry; stories set "thread" but content/threads.json does not exist'],
    });
  }

  if (knownSlugs) {
    for (const used of usedThreads) {
      if (!knownSlugs.has(used.slug)) {
        errors.push({
          file: used.display,
          messages: [`thread ${JSON.stringify(used.slug)} is not listed in content/threads.json`],
        });
      }
    }
  }

  const seenWeeks = new Map();
  for (const weekly of weeklyFiles) {
    const messages = [];
    const parsed = parseJson(weekly.text);
    if (parsed.error) messages.push(parsed.error);
    else if (!validateWeekly(parsed.data) && validateWeekly.errors) {
      messages.push(...validateWeekly.errors.map(formatAjvError));
    }
    if (parsed.data) messages.push(...weeklyRelationErrors(parsed.data, weekly.week, storiesByDate));
    if (seenWeeks.has(weekly.week)) messages.push(`duplicates ${seenWeeks.get(weekly.week)}`);
    seenWeeks.set(weekly.week, weekly.display);
    if (messages.length > 0) errors.push({ file: weekly.display, messages });
  }

  return { ok: errors.length === 0, files: dayCount, errors };
}

export function validateExampleFile(file = examplePath, { schema = loadSchema() } = {}) {
  const validate = compile(schema);
  const ids = schema.$defs.part.required;
  const raw = readUtf8(file);
  const display = path.relative(repoRoot, file).split(path.sep).join('/');
  if (raw.error) return { ok: false, errors: [{ file: display, messages: [raw.error] }] };
  const messages = validateDocument(raw.text, { validate, ids });
  return { ok: messages.length === 0, errors: messages.length ? [{ file: display, messages }] : [] };
}

export function sectionsMatchSchema() {
  const sections = JSON.parse(fs.readFileSync(sectionsPath, 'utf8'));
  const ids = sections.map((section) => section.id);
  const required = loadSchema().$defs.part.required;
  const namesOk = sections.every(
    (section) =>
      section.name &&
      typeof section.name.zh === 'string' &&
      typeof section.name.en === 'string' &&
      section.description &&
      typeof section.description.zh === 'string' &&
      typeof section.description.en === 'string',
  );
  return {
    ids,
    required,
    ok: JSON.stringify(ids) === JSON.stringify(required) && namesOk,
    detail: namesOk
      ? `section ids [${ids.join(', ')}] do not match schema required [${required.join(', ')}]`
      : 'schemas/sections.json names and descriptions must be { "zh", "en" } objects',
  };
}

export function report(result) {
  if (result.ok) {
    const count = result.files ?? 0;
    console.log(count ? `Validated ${count} day file(s).` : 'Validated.');
    return;
  }
  console.error('Edition content is invalid.\n');
  for (const item of result.errors) {
    console.error(item.file);
    for (const message of item.messages) console.error(`  - ${message}`);
    console.error('');
  }
  console.error('See README.md (“Authoring spec”) and schemas/edition.schema.json.');
}

function isMain() {
  const invoked = process.argv[1];
  if (!invoked) return false;
  return path.resolve(invoked) === fileURLToPath(import.meta.url);
}

if (isMain()) {
  const content = validateContentTree(path.join(repoRoot, 'content'));
  const example = validateExampleFile();
  const sections = sectionsMatchSchema();
  const errors = [...content.errors, ...example.errors];
  if (!sections.ok) {
    errors.push({
      file: 'schemas/sections.json',
      messages: [sections.detail],
    });
  }
  const ok = errors.length === 0;
  report({ ok, files: content.files, errors });
  if (!example.ok || !sections.ok) process.exitCode = 1;
  if (!content.ok) process.exitCode = 1;
}
