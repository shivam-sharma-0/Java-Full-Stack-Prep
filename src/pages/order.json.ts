import type { APIRoute } from 'astro';
import { getCurriculum } from '../lib/content';
import { pageUrl } from '../lib/paths';

export const GET: APIRoute = async () => {
  const { lessons } = await getCurriculum();
  const order = lessons.flatMap((l) =>
    l.pages.map((p) => ({ id: `${l.slug}/${p.slug}`, url: pageUrl(l.moduleSlug, l.slug, p.slug), title: p.title, lesson: l.title })),
  );
  return new Response(JSON.stringify(order), { headers: { 'Content-Type': 'application/json' } });
};
