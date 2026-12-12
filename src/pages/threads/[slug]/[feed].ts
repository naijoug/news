import type { APIRoute } from 'astro';
import { getThreadPages, threadPath } from '../../../lib/catalog';
import { storyFeedItems } from '../../../lib/feed-items';
import { absolute } from '../../../lib/urls';
import { renderRss } from '../../../../scripts/feed.mjs';

export function getStaticPaths() {
  return getThreadPages().filter((thread) => thread.indexable).flatMap(({ slug, title }) =>
    (['zh', 'en'] as const).map((lang) => ({
      params: { slug, feed: lang === 'zh' ? 'rss.xml' : 'rss-en.xml' },
      props: { lang, name: title[lang] || slug },
    })),
  );
}

export const GET: APIRoute = ({ params, props }) => {
  const { lang, name } = props;
  const slug = params.slug!;
  const path = threadPath(slug);
  const body = renderRss({
    title: (lang === 'zh' ? '朝夕' : 'Zhaoxi') + ' · ' + name,
    description: lang === 'zh' ? name + '的最新报道' : 'Latest coverage of ' + name,
    language: lang === 'zh' ? 'zh-Hans' : 'en',
    link: absolute(path),
    selfUrl: absolute(path + params.feed),
    items: storyFeedItems(lang, slug),
  });
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
