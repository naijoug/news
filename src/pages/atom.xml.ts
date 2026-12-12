import type { APIRoute } from 'astro';
import { renderAtom } from '../../scripts/feed.mjs';
import { feedDescription, storyFeedItems } from '../lib/feed-items';
import { absolute } from '../lib/urls';

export const GET: APIRoute = () => {
  const items = storyFeedItems();
  const body = renderAtom({
    title: '朝夕',
    link: absolute('/'),
    selfUrl: absolute('atom.xml'),
    description: feedDescription(),
    updated: items[0]?.updated,
    items,
  });

  return new Response(body, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
    },
  });
};
