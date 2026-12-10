import type { APIRoute } from 'astro';
import { getCurriculum } from '../lib/content';
import { lessonUrl, pageUrl, interviewUrl } from '../lib/paths';

export const GET: APIRoute = async () => {
  const { lessons } = await getCurriculum();
  const entries: { k: string; t: string; s: string; u: string }[] = [];
  for (const l of lessons) {
    entries.push({ k: 'Lesson', t: l.title, s: `Module ${l.moduleNum} · ${l.moduleTitle} · ${l.pages.length} topics`, u: lessonUrl(l.moduleSlug, l.slug) });
    l.pages.forEach((p, i) => entries.push({ k: 'Topic', t: p.title, s: `${l.title} · topic ${i + 1}`, u: pageUrl(l.moduleSlug, l.slug, p.slug) }));
    for (const g of l.groups) {
      for (const q of g.questions) {
        entries.push({ k: 'Question', t: q.qText, s: `${l.title}${q.group ? ` · ${q.group}` : ''} · ${q.label}${q.star ? ' · most asked' : ''}`, u: `${interviewUrl(l.slug)}#${q.id}` });
      }
    }
  }
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json' } });
};
