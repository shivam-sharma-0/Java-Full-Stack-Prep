const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const url = (p = '') => {
  const clean = p.replace(/^\/+/, '');
  return `${BASE}/${clean}`.replace(/\/{2,}/g, '/');
};

export const lessonUrl = (moduleSlug: string, lessonSlug: string) => url(`learn/${moduleSlug}/${lessonSlug}/`);
export const pageUrl = (moduleSlug: string, lessonSlug: string, pageSlug: string) => url(`learn/${moduleSlug}/${lessonSlug}/${pageSlug}/`);
export const moduleUrl = (moduleSlug: string) => url(`learn/${moduleSlug}/`);
export const interviewUrl = (lessonSlug?: string) => url(lessonSlug ? `interview/${lessonSlug}/` : 'interview/');
