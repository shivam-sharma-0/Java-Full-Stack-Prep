const KEY = 'jfp.progress.v1';

type Store = { done: Record<string, number> };

function read(): Store {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '');
    if (raw && typeof raw.done === 'object') return raw;
  } catch {}
  return { done: {} };
}

function write(store: Store) {
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {}
}

export const isDone = (id: string) => Boolean(read().done[id]);

export function setDone(id: string, value: boolean) {
  const store = read();
  if (value) store.done[id] = Date.now();
  else delete store.done[id];
  write(store);
  hydrate();
}

const countPrefix = (done: Record<string, number>, prefix: string) =>
  Object.keys(done).filter((k) => k.startsWith(prefix)).length;

export function hydrate() {
  const { done } = read();

  document.querySelectorAll<HTMLElement>('[data-done-id]').forEach((el) => {
    el.classList.toggle('is-done', Boolean(done[el.dataset.doneId!]));
  });

  document.querySelectorAll<HTMLElement>('[data-progress]').forEach((el) => {
    const prefix = el.dataset.progress!;
    const total = Number(el.dataset.total ?? 0);
    const n = prefix === '*' ? Object.keys(done).length : countPrefix(done, `${prefix}/`);
    const count = el.querySelector<HTMLElement>('[data-count]');
    if (count) count.textContent = `${Math.min(n, total)}/${total}`;
    const fill = el.querySelector<HTMLElement>('.bar > i');
    if (fill) fill.style.width = total ? `${Math.min(100, (n / total) * 100)}%` : '0';
    el.classList.toggle('is-complete', total > 0 && n >= total);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-mark]').forEach((btn) => {
    const on = Boolean(done[btn.dataset.mark!]);
    btn.classList.toggle('is-done', on);
    const label = btn.querySelector('span');
    if (label) label.textContent = on ? 'Completed' : 'Mark complete';
  });
}

type OrderItem = { id: string; url: string; title: string; lesson: string };
let order: Promise<OrderItem[]> | null = null;

async function nextItem(): Promise<OrderItem | null> {
  const src = document.documentElement.dataset.order;
  if (!src) return null;
  order ??= fetch(src).then((r) => r.json());
  const list = await order;
  const { done } = read();
  return list.find((i) => !done[i.id]) ?? list[0] ?? null;
}

async function wireContinue() {
  const links = document.querySelectorAll<HTMLAnchorElement>('[data-continue]');
  if (!links.length) return;
  const item = await nextItem().catch(() => null);
  if (!item) return;
  const started = Object.keys(read().done).length > 0;
  links.forEach((a) => {
    a.href = item.url;
    const t = a.querySelector<HTMLElement>('[data-continue-title]');
    if (t) t.textContent = item.title;
    const l = a.querySelector<HTMLElement>('[data-continue-label]');
    if (l && started) l.textContent = 'Continue';
  });
}

function wireMarks() {
  document.querySelectorAll<HTMLButtonElement>('[data-mark]').forEach((btn) => {
    btn.addEventListener('click', () => setDone(btn.dataset.mark!, !isDone(btn.dataset.mark!)));
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-mark-on-click]').forEach((a) => {
    a.addEventListener('click', () => {
      const id = a.dataset.markOnClick!;
      if (!isDone(id)) setDone(id, true);
    });
  });
}

hydrate();
wireMarks();
wireContinue();
