import type { APIRoute } from 'astro';
import { getCurriculum } from '../lib/content';
import { pageExtras } from '../data/visuals';

export const GET: APIRoute = async () => {
  const { lessons } = await getCurriculum();
  const ids = new Set(lessons.flatMap((l) => l.pages.map((p) => `${l.slug}/${p.slug}`)));
  const missing = Object.keys(pageExtras).filter((k) => !ids.has(k));
  if (missing.length) throw new Error(`Visuals point to pages that do not exist: ${missing.join(', ')}`);
  return new Response(JSON.stringify({ ok: true, visuals: Object.keys(pageExtras).length }), { headers: { 'Content-Type': 'application/json' } });
};
