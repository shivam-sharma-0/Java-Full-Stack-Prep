const list = document.querySelector<HTMLElement>('[data-qlist]');

if (list) {
  const items = Array.from(list.querySelectorAll<HTMLElement>('[data-q]'));
  const groups = Array.from(list.querySelectorAll<HTMLElement>('[data-group]'));
  const search = document.querySelector<HTMLInputElement>('[data-qsearch]');
  const pills = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
  const showing = document.querySelectorAll<HTMLElement>('[data-showing]');
  const empty = document.querySelector<HTMLElement>('[data-empty]');
  const toggleAll = document.querySelector<HTMLButtonElement>('[data-toggle-all]');
  let filter = 'all';

  const setOpen = (q: HTMLElement, open: boolean) => {
    q.classList.toggle('open', open);
    q.querySelector('.q-head')?.setAttribute('aria-expanded', String(open));
  };

  items.forEach((q) => q.querySelector('.q-head')?.addEventListener('click', () => setOpen(q, !q.classList.contains('open'))));

  const apply = () => {
    const words = (search?.value ?? '').toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    let stars = 0;
    items.forEach((q) => {
      const okFilter = filter === 'all' || q.dataset.star === '1';
      const hay = q.dataset.text ?? '';
      const okSearch = words.every((w) => hay.includes(w));
      const show = okFilter && okSearch;
      q.hidden = !show;
      if (show) { count++; if (q.dataset.star === '1') stars++; }
    });
    groups.forEach((g) => {
      const any = items.some((q) => !q.hidden && q.dataset.groupId === g.dataset.group);
      g.hidden = !any;
    });
    showing.forEach((el) => {
      const kind = el.dataset.showing;
      const total = Number(el.dataset.total ?? count);
      const value = kind === 'star' ? stars : kind === 'rest' ? count - stars : count;
      if (el.matches('.bar')) (el.firstElementChild as HTMLElement).style.width = total ? `${(value / total) * 100}%` : '0';
      else el.textContent = String(value);
    });
    if (empty) empty.hidden = count > 0;
  };

  pills.forEach((p) => p.addEventListener('click', () => {
    filter = p.dataset.filter!;
    pills.forEach((x) => x.classList.toggle('on', x === p));
    apply();
  }));
  search?.addEventListener('input', apply);

  toggleAll?.addEventListener('click', () => {
    const visible = items.filter((q) => !q.hidden);
    const open = !visible.every((q) => q.classList.contains('open'));
    visible.forEach((q) => setOpen(q, open));
    toggleAll.textContent = open ? 'Close all' : 'Open all';
  });

  const focus = (q: HTMLElement) => {
    setOpen(q, true);
    q.scrollIntoView({ behavior: 'smooth', block: 'start' });
    q.classList.remove('flash');
    void q.offsetWidth;
    q.classList.add('flash');
    setTimeout(() => q.classList.remove('flash'), 1600);
  };

  document.querySelectorAll<HTMLButtonElement>('[data-random]').forEach((b) => b.addEventListener('click', () => {
    const visible = items.filter((q) => !q.hidden);
    if (!visible.length) return;
    const q = visible[Math.floor(Math.random() * visible.length)];
    items.forEach((x) => x !== q && setOpen(x, false));
    history.replaceState(null, '', `#${q.id}`);
    focus(q);
  }));

  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const q = id ? document.getElementById(id) : null;
    if (q && q.matches('[data-q]')) focus(q);
  };
  window.addEventListener('hashchange', fromHash);
  apply();
  fromHash();
}

document.querySelectorAll<HTMLButtonElement>('[data-random-any]').forEach((b) => b.addEventListener('click', async () => {
  const src = document.documentElement.dataset.search!;
  const all: { k: string; u: string }[] = await fetch(src).then((r) => r.json());
  const qs = all.filter((e) => e.k === 'Question');
  if (qs.length) location.href = qs[Math.floor(Math.random() * qs.length)].u;
}));
