import fs from 'node:fs';
import path from 'node:path';
import { Marked, type Tokens } from 'marked';
import { createHighlighter, type Highlighter } from 'shiki';
import { MODULES, LESSON_META } from '../data/curriculum';

export interface Page {
  slug: string;
  title: string;
  html: string;
  words: number;
  minutes: number;
  index: number;
}

export interface Question {
  id: string;
  label: string;
  group: string;
  star: boolean;
  qHtml: string;
  qText: string;
  answerHtml: string;
  codeHtml?: string;
  revealHtml?: string;
}

export interface QGroup {
  title: string;
  questions: Question[];
}

export interface Lesson {
  num: string;
  slug: string;
  title: string;
  desc: string;
  level: string;
  moduleSlug: string;
  moduleTitle: string;
  moduleNum: string;
  pages: Page[];
  minutes: number;
  revision: string[];
  groups: QGroup[];
  questionCount: number;
  starCount: number;
}

export interface Module {
  slug: string;
  num: string;
  title: string;
  desc: string;
  lessons: Lesson[];
  minutes: number;
  pageCount: number;
  questionCount: number;
}

export interface Curriculum {
  modules: Module[];
  lessons: Lesson[];
  totals: { lessons: number; pages: number; questions: number; stars: number; minutes: number };
}

const ROOT = process.cwd();
const TOPICS = path.join(ROOT, 'Topics');
const LANGS = ['java', 'sql', 'tsx', 'typescript', 'javascript', 'dockerfile', 'yaml', 'bash', 'properties', 'lua', 'json'];
const ALIAS: Record<string, string> = { js: 'javascript', ts: 'typescript', sh: 'bash', shell: 'bash', yml: 'yaml' };
const MERGE_BELOW_WORDS = 50;
const SPLIT_ABOVE_WORDS = 110;

let highlighter: Highlighter;
let marked: Marked;

async function setup() {
  if (marked) return;
  highlighter = await createHighlighter({ themes: ['github-light', 'github-dark'], langs: LANGS });
  marked = new Marked({ gfm: true });
  marked.use({
    walkTokens(token) {
      if (token.type !== 'code') return;
      const code = token as Tokens.Code & { html?: string };
      const raw = (code.lang ?? '').trim().toLowerCase();
      const lang = ALIAS[raw] ?? raw;
      code.html = highlighter.codeToHtml(code.text, {
        lang: LANGS.includes(lang) ? lang : 'text',
        themes: { light: 'github-light', dark: 'github-dark' },
        defaultColor: false,
      });
    },
    renderer: {
      code(token) {
        return (token as Tokens.Code & { html?: string }).html ?? '';
      },
    },
  });
}

const BLANK = '<span class="blank" title="Fill in your own detail">your detail</span>';
const blanks = (html: string) => html.replace(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)|_{3,}/g, (m, code: string | undefined) => code ?? BLANK);

export const md = (src: string) => blanks(marked.parse(src) as string);
export const mdInline = (src: string) => blanks(marked.parseInline(src) as string);

export const slugify = (s: string) =>
  s.toLowerCase()
    .replace(/[`'’"]/g, '')
    .replace(/@/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');

const plain = (s: string) =>
  s.replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*|__|[*_>#]/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

const countWords = (s: string) => {
  const t = plain(s);
  return t ? t.split(' ').length : 0;
};

function splitSentences(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  let inCode = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '`') inCode = !inCode;
    if (inCode || !'.!?'.includes(ch)) continue;
    const rest = text.slice(i + 1);
    const m = rest.match(/^(["')\]]*)(\s+)(?=[A-Z"'(`\d])/);
    if (!m) continue;
    const prev = text.slice(Math.max(0, i - 4), i + 1).toLowerCase();
    if (/(e\.g\.|i\.e\.|vs\.|etc\.)$/.test(prev)) continue;
    const end = i + 1 + m[1].length;
    out.push(text.slice(start, end).trim());
    start = end + m[2].length;
    i = start - 1;
  }
  const tail = text.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

function chunkParagraph(text: string): string[] {
  const sentences = splitSentences(text);
  const chunks: string[] = [];
  let cur: string[] = [];
  let curWords = 0;
  const total = countWords(text);
  let used = 0;
  for (const s of sentences) {
    const w = countWords(s);
    cur.push(s);
    curWords += w;
    used += w;
    if (curWords >= 55 && total - used >= 30) {
      chunks.push(cur.join(' '));
      cur = [];
      curWords = 0;
    }
  }
  if (cur.length) chunks.push(cur.join(' '));
  return chunks;
}

function splitLongParagraphs(src: string): string {
  const lines = src.split('\n');
  const out: string[] = [];
  let para: string[] = [];
  let fence = false;
  const flush = () => {
    if (!para.length) return;
    const text = para.join(' ');
    const special = /^\s*([-*+>|#]|\d+\.\s|<)/.test(para[0]);
    if (!special && countWords(text) > SPLIT_ABOVE_WORDS) out.push(chunkParagraph(text).join('\n\n'));
    else out.push(para.join('\n'));
    para = [];
  };
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      flush();
      fence = !fence;
      out.push(line);
      continue;
    }
    if (fence) { out.push(line); continue; }
    if (!line.trim()) { flush(); out.push(''); continue; }
    if (/^\s*([-*+>|#]|\d+\.\s)/.test(line)) { flush(); out.push(line); continue; }
    para.push(line);
  }
  flush();
  return out.join('\n');
}

const cleanBody = (s: string) => s.replace(/(^|\n)---\s*(?=\n|$)/g, '\n').trim();

function between(src: string, startRe: RegExp, endRe: RegExp): string {
  const a = src.search(startRe);
  if (a < 0) return '';
  const after = src.slice(a).replace(startRe, '');
  const b = after.search(endRe);
  return b < 0 ? after : after.slice(0, b);
}

function parsePages(src: string): { pages: Page[]; revision: string[] } {
  const part1 = between(src, /^## Part 1[^\n]*\n/m, /^## /m);
  const sections = part1.split(/^### /m).slice(1).map((s) => {
    const nl = s.indexOf('\n');
    return { title: s.slice(0, nl).trim().replace(/^\d+\.\s*/, ''), body: cleanBody(s.slice(nl + 1)) };
  });
  const revision: string[] = [];
  const merged: { title: string; body: string; words: number }[] = [];
  for (const sec of sections) {
    if (/^quick revision/i.test(sec.title)) {
      sec.body.split('\n').filter((l) => /^\s*[-*]\s+/.test(l)).forEach((l) => revision.push(mdInline(l.replace(/^\s*[-*]\s+/, ''))));
      continue;
    }
    const words = countWords(sec.body);
    const last = merged[merged.length - 1];
    if (last && words < MERGE_BELOW_WORDS && !sec.body.includes('```')) {
      last.body += `\n\n## ${sec.title}\n\n${sec.body}`;
      last.words += words;
    } else {
      merged.push({ title: sec.title, body: sec.body, words });
    }
  }
  const used = new Set<string>();
  const pages = merged.map((p, index) => {
    let slug = slugify(p.title) || `topic-${index + 1}`;
    while (used.has(slug)) slug += '-2';
    used.add(slug);
    return {
      slug,
      title: p.title,
      html: md(splitLongParagraphs(p.body)),
      words: p.words,
      minutes: Math.max(1, Math.round(p.words / 200)),
      index,
    };
  });
  return { pages, revision };
}

const Q_RE = /^\*\*(⭐\s*)?((?:Q|P)\d+\.|Interviewer:)\s*(.+?)\*\*\s*$/;

function parseQuestions(src: string): QGroup[] {
  const start = src.search(/^## Part 2/m);
  if (start < 0) return [];
  const lines = src.slice(start).split('\n');
  const groups: QGroup[] = [];
  let group: QGroup | null = null;
  let current: { label: string; star: boolean; q: string; body: string[] } | null = null;
  let interviewerCount = 0;
  const used = new Set<string>();

  const ensureGroup = (title: string) => {
    group = { title, questions: [] };
    groups.push(group);
  };
  const finish = () => {
    if (!current) return;
    if (!group) ensureGroup('');
    const body = cleanBody(current.body.join('\n'));
    const q: Question = {
      id: '',
      label: current.label,
      group: group!.title,
      star: current.star,
      qHtml: mdInline(current.q),
      qText: plain(current.q),
      answerHtml: '',
    };
    let id = current.label.toLowerCase();
    while (used.has(id)) id += 'b';
    used.add(id);
    q.id = id;
    const marker = body.search(/^\*\*(Answer|Output):\*\*/m);
    if (body.startsWith('```') && marker > 0) {
      q.codeHtml = md(body.slice(0, marker));
      q.revealHtml = md(body.slice(marker));
    }
    q.answerHtml = md(body);
    group!.questions.push(q);
    current = null;
  };

  for (const line of lines) {
    const part = line.match(/^## (.+)/);
    if (part) {
      finish();
      const title = part[1].replace(/^Part \d+:\s*/i, '').trim();
      const generic = /^(questions?|problems?)\b.*(answers?|solutions?)$/i.test(title) || /^questions? (&|and) answers$/i.test(title);
      ensureGroup(generic ? '' : title);
      continue;
    }
    const sub = line.match(/^### (.+)/);
    if (sub) {
      finish();
      ensureGroup(sub[1].trim());
      continue;
    }
    const qm = line.match(Q_RE);
    if (qm) {
      finish();
      const isInterviewer = qm[2] === 'Interviewer:';
      const label = isInterviewer ? `Q${++interviewerCount}` : qm[2].replace('.', '');
      current = { label, star: Boolean(qm[1]), q: isInterviewer ? qm[3] : qm[3], body: [] };
      continue;
    }
    if (current) current.body.push(line);
  }
  finish();
  return groups.filter((g) => g.questions.length);
}

let cache: Promise<Curriculum> | null = null;

export function getCurriculum(): Promise<Curriculum> {
  cache ??= build();
  return cache;
}

async function build(): Promise<Curriculum> {
  await setup();
  const files = fs.readdirSync(TOPICS).filter((f) => /^\d\d-.+\.md$/.test(f) && !f.startsWith('00-'));
  const byNum = new Map<string, string>();
  files.forEach((f) => byNum.set(f.slice(0, 2), f));

  const lessons: Lesson[] = [];
  const modules: Module[] = MODULES.map((def, mi) => {
    const num = String(mi + 1).padStart(2, '0');
    const mod: Module = { slug: def.slug, num, title: def.title, desc: def.desc, lessons: [], minutes: 0, pageCount: 0, questionCount: 0 };
    for (const n of def.lessons) {
      const file = byNum.get(n);
      if (!file) throw new Error(`Missing topic file for lesson ${n}`);
      const src = fs.readFileSync(path.join(TOPICS, file), 'utf8').replace(/\r\n/g, '\n');
      const meta = LESSON_META[n];
      const { pages, revision } = parsePages(src);
      const groups = parseQuestions(src);
      const all = groups.flatMap((g) => g.questions);
      const lesson: Lesson = {
        num: n,
        slug: slugify(file.slice(3, -3)),
        title: meta.title,
        desc: meta.desc,
        level: meta.level,
        moduleSlug: def.slug,
        moduleTitle: def.title,
        moduleNum: num,
        pages,
        minutes: pages.reduce((a, p) => a + p.minutes, 0),
        revision,
        groups,
        questionCount: all.length,
        starCount: all.filter((q) => q.star).length,
      };
      mod.lessons.push(lesson);
      mod.minutes += lesson.minutes;
      mod.pageCount += pages.length;
      mod.questionCount += lesson.questionCount;
      lessons.push(lesson);
    }
    return mod;
  });

  return {
    modules,
    lessons,
    totals: {
      lessons: lessons.length,
      pages: lessons.reduce((a, l) => a + l.pages.length, 0),
      questions: lessons.reduce((a, l) => a + l.questionCount, 0),
      stars: lessons.reduce((a, l) => a + l.starCount, 0),
      minutes: lessons.reduce((a, l) => a + l.minutes, 0),
    },
  };
}

export async function getScripts(): Promise<{ html: string; toc: { id: string; title: string }[] }> {
  await setup();
  const src = fs.readFileSync(path.join(ROOT, 'Interview-Scripts.md'), 'utf8').replace(/\r\n/g, '\n');
  const body = src.replace(/^# .+\n/, '');
  const toc: { id: string; title: string }[] = [];
  const withIds = body.replace(/^## (.+)$/gm, (_m, t: string) => {
    const id = slugify(t);
    toc.push({ id, title: t.replace(/^\d+\.\s*/, '') });
    return `## ${t} {#${id}}`;
  });
  const html = md(withIds).replace(/<h2>(.*?) \{#([a-z0-9-]+)\}<\/h2>/g, '<h2 id="$2">$1</h2>');
  return { html, toc };
}

export const fmtMinutes = (m: number) => (m >= 90 ? `${Math.round(m / 6) / 10} hr` : `${m} min`);
