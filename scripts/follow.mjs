/** A follow is a snapshot of edition-date/story-id keys, not a wall-clock time. */
export function newStories(snapshot, keys, isRead) {
  if (snapshot == null) return null;
  let baseline;
  try {
    baseline = JSON.parse(snapshot);
  } catch {
    return null;
  }
  if (!Array.isArray(baseline) || baseline.some((id) => typeof id !== 'string')) return null;
  const known = new Set(baseline);
  return keys.filter((id) => !known.has(id) && !isRead(id));
}
