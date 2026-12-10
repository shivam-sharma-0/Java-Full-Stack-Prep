type Entry = { k: string; t: string; s: string; u: string };

const dialog = document.querySelector<HTMLDialogElement>('#search');
const input = dialog?.querySelector<HTMLInputElement>('input');
const results = dialog?.querySelector<HTMLElement>('.search-results');
let index: Entry[] | null = null;
let selected = 0;

async function load() {
  if (index) return index;
  const src = document.documentElement.dataset.search!;
  index = await fetch(src).then((r) => r.json());
  return index!;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function score(e: Entry, words: string[]) {
  const t = e.t.toLowerCase();
  const s = e.s.toLowerCase();
  let total = 0;
  for (const w of words) {
    if (t.startsWith(w)) total += 6;
    else if (t.includes(w)) total += 4;
    else if (s.includes(w)) total += 1;
    else return 0;
  }
  return total + (e.k === 'Lesson' ? 3 : e.k === 'Topic' ? 2 : 0);
}

async function render() {
  if (!results || !input) return;
  const list = await load();
  const q = input.value.trim().toLowerCase();
  let shown: Entry[];
  if (!q) shown = list.filter((e) => e.k === 'Lesson');
  else {
    const words = q.split(/\s+/);
    shown = list
      .map((e) => ({ e, sc: score(e, words) }))
      .filter((x) => x.sc > 0)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 40)
      .map((x) => x.e);
  }
  selected = 0;
  results.innerHTML = shown.length
    ? shown.map((e, i) => `<a href="${e.u}" class="${i === 0 ? 'on' : ''}"><span class="kind">${e.k}</span><span class="t">${esc(e.t)}</span><span class="s">${esc(e.s)}</span></a>`).join('')
    : '<div class="search-empty">Nothing matches. Try a shorter word, like "hashmap" or "jwt".</div>';
}

function move(delta: number) {
  const items = results?.querySelectorAll('a');
  if (!items?.length) return;
  items[selected]?.classList.remove('on');
  selected = (selected + delta + items.length) % items.length;
  items[selected].classList.add('on');
  items[selected].scrollIntoView({ block: 'nearest' });
}

export function openSearch() {
  if (!dialog || !input) return;
  if (!dialog.open) dialog.showModal();
  input.value = '';
  render();
  input.focus();
}

input?.addEventListener('input', render);
input?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
  if (e.key === 'Enter') {
    const a = results?.querySelectorAll('a')[selected];
    if (a) { e.preventDefault(); a.click(); }
  }
});
dialog?.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', openSearch));
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); openSearch(); }
});
