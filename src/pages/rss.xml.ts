import type { APIRoute } from 'astro';
import { renderRss } from '../../scripts/feed.mjs';
import { feedDescription, storyFeedItems } from '../lib/feed-items';
import { absolute } from '../lib/urls';

export const GET: APIRoute = () => {
  const body = renderRss({
    title: '朝夕',
    link: absolute('/'),
    selfUrl: absolute('rss.xml'),
    description: feedDescription(),
    items: storyFeedItems(),
  });

  return new Response(body, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
