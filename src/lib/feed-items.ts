import { getDays, sectionById, storyPath, type Story } from './editions';
import { absolute } from './urls';
import { renderStoryHtml, renderStoryText, storyPubDate, storyPubISO } from '../../scripts/feed.mjs';

const DESCRIPTION = '每日一刊。上午与下午在同一天里。栏目为科技、国际、商业、中国。';

function preferZh(story: Story): string {
  return story.title.zh || story.title.en || story.id;
}

function category(story: Story): string | undefined {
  return sectionById(story.sectionId)?.name.zh;
}

export function feedDescription(): string {
  return DESCRIPTION;
}

export function storyFeedItems() {
  return getDays()
    .filter((day) => !day.sample)
    .flatMap((day) => {
      const pm = day.stories.filter((story) => story.part === 'pm');
      const am = day.stories.filter((story) => story.part === 'am');
      return [...pm, ...am].map((story) => ({
        title: preferZh(story),
        link: absolute(storyPath(story)),
        pubDate: storyPubDate(day.date, story.part),
        updated: storyPubISO(day.date, story.part),
        text: renderStoryText(story),
        html: renderStoryHtml(story),
        category: category(story),
      }));
    });
}