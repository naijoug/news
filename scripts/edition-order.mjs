/** Newest calendar day first. */
export function compareDaysDesc(a, b) {
  if (a.date === b.date) return 0;
  return a.date < b.date ? 1 : -1;
}

/**
 * Keep the published order in each edition. Reserve up to two positions for
 * afternoon news, taking from the least represented section first.
 * @template {{part:string, sectionId:string}} T
 * @param {T[]} stories
 * @returns {T[]}
 */
export function previewStories(stories) {
  if (stories.length <= 8) return stories;
  const pm = stories.filter((s) => s.part === 'pm');
  const am = stories.filter((s) => s.part === 'am');
  if (!am.length || !pm.length) return stories.slice(0, 8);
  const shown = am.slice(0, 8 - Math.min(2, pm.length));
  const count = (id) => shown.filter((s) => s.sectionId === id).length;
  while (shown.length < 8 && pm.length) {
    const next = pm.reduce((a, b) => count(a.sectionId) <= count(b.sectionId) ? a : b);
    shown.push(next);
    pm.splice(pm.indexOf(next), 1);
  }
  return stories.filter((story) => shown.includes(story));
}
