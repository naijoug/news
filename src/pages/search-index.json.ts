import type { APIRoute } from 'astro';
import { buildSearchIndex } from '../lib/catalog';

export const GET: APIRoute = () => {
  return new Response(JSON.stringify(buildSearchIndex()), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
