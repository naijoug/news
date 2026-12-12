import type { APIRoute } from 'astro';
import { renderRss } from '../../scripts/feed.mjs';
import { storyFeedItems } from '../lib/feed-items';
import { absolute } from '../lib/urls';

export const GET: APIRoute = () => new Response(renderRss({
  title: 'Zhaoxi · Daily News',
  language: 'en',
  link: absolute('/'),
  selfUrl: absolute('rss-en.xml'),
  description: 'Morning and afternoon news in technology, world affairs, business and China.',
  items: storyFeedItems('en'),
}), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
