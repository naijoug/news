/** ISO week helpers. Weeks run Monday through Sunday. */

function parseIsoDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return date;
}

function formatIsoDate(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** @param {string} iso YYYY-MM-DD */
export function isoWeekId(iso) {
  const date = parseIsoDate(iso);
  if (!date) throw new Error(`Bad date: ${iso}`);
  const cursor = new Date(date);
  const weekday = cursor.getUTCDay() || 7;
  cursor.setUTCDate(cursor.getUTCDate() + 4 - weekday);
  const isoYear = cursor.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const week = Math.ceil((cursor.getTime() - yearStart.getTime()) / 86400000 / 7 + 1 / 7);
  return `${isoYear}-W${String(week).padStart(2, '0')}`;
}

/** Monday and Sunday of an ISO week, as YYYY-MM-DD. */
export function isoWeekRange(id) {
  const match = /^(\d{4})-W(\d{2})$/.exec(id);
  if (!match) throw new Error(`Bad week: ${id}`);
  const isoYear = Number(match[1]);
  const week = Number(match[2]);
  const jan4 = new Date(Date.UTC(isoYear, 0, 4));
  const jan4Weekday = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - (jan4Weekday - 1) + (week - 1) * 7);
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  return { start: formatIsoDate(monday), end: formatIsoDate(sunday) };
}

export function isIsoWeek(id) {
  if (!/^\d{4}-W\d{2}$/.test(id)) return false;
  const week = Number(id.slice(6));
  if (week < 1 || week > 53) return false;
  try {
    return isoWeekId(isoWeekRange(id).start) === id;
  } catch {
    return false;
  }
}

export function dateInIsoWeek(iso, id) {
  if (!isIsoWeek(id) || !parseIsoDate(iso)) return false;
  try {
    return isoWeekId(iso) === id;
  } catch {
    return false;
  }
}

/**
 * Group a week's published stories in reading order, keeping all updates on
 * a date together. Single-day threads are already in the regular headlines.
 * @template {{date: string, part: string, thread?: string}} T
 * @param {T[]} stories
 * @returns {{slug: string, dates: number, stories: T[]}[]}
 */
export function weekThreads(stories) {
  const groups = new Map();
  for (const story of stories) {
    if (!story.thread) continue;
    if (!groups.has(story.thread)) groups.set(story.thread, []);
    groups.get(story.thread).push(story);
  }
  const byTime = (a, b) => a.date.localeCompare(b.date) || a.part.localeCompare(b.part);
  return Array.from(groups, ([slug, items]) => ({
    slug,
    dates: new Set(items.map((story) => story.date)).size,
    stories: items.sort(byTime),
  }))
    .filter((group) => group.dates > 1)
    .sort((a, b) => byTime(b.stories.at(-1), a.stories.at(-1)) || a.slug.localeCompare(b.slug));
}
