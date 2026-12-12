import { getDays, sectionById, storyPath, type Lang } from './editions';
import { absolute } from './urls';
import { renderStoryHtml, renderStoryText, storyPubDate, storyPubISO } from '../../scripts/feed.mjs';

const DESCRIPTION = '每日一刊。上午与下午在同一天里。栏目为科技、国际、商业、中国。';

export function feedDescription(): string {
  return DESCRIPTION;
}

export function storyFeedItems(lang: Lang = 'zh', thread?: string) {
  return getDays()
    .filter((day) => !day.sample)
    .flatMap((day) => {
      const stories = thread ? day.stories.filter((story) => story.thread === thread) : day.stories;
      const pm = stories.filter((story) => story.part === 'pm');
      const am = stories.filter((story) => story.part === 'am');
      return [...pm, ...am].map((story) => ({
        title: story.title[lang] || story.title[story.originalLang] || story.id,
        link: absolute(storyPath(story)),
        pubDate: storyPubDate(day.date, story.part),
        updated: storyPubISO(day.date, story.part),
        text: renderStoryText(story, lang),
        html: renderStoryHtml(story, lang),
        category: sectionById(story.sectionId)?.name[lang],
      }));
    });
}