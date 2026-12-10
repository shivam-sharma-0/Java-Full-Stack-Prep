import { label } from '../art/draw';
import { chip, fx, lock, stepper, tag, tok, wire, cross, type Pt } from './kit';

const X0 = 40;
const CELL = 30;
const Y0 = 112;
const cx = (i: number) => X0 + i * CELL + 15;

function table(accent: number[] = [], whole = false) {
  let s = tag(X0, Y0 - 8, 'table · 16 buckets', { tone: 'muted', size: 9 });
  for (let i = 0; i < 16; i++) {
    s += `<rect class="${accent.includes(i) ? 'acb' : 'o'}" x="${X0 + i * CELL}" y="${Y0}" width="${CELL}" height="${CELL}" rx="2"/>`;
    s += label(cx(i), Y0 + CELL + 12, String(i), { anchor: 'middle', size: 8, cls: 'lb-m' });
  }
  if (whole) s += `<rect class="ac" x="${X0 - 6}" y="${Y0 - 6}" width="${16 * CELL + 12}" height="${CELL + 12}" rx="8"/>`;
  return s;
}

const node = (bucket: number, depth: number, text: string, tone: 'plain' | 'accent' = 'plain') =>
  wire([[cx(bucket), Y0 + CELL + 16], [cx(bucket), Y0 + CELL + 22 + depth * 32]]) + chip(cx(bucket) - 26, Y0 + CELL + 24 + depth * 32, 52, 20, text, { tone, size: 8.5, r: 3 });

export const concurrentHashMap = stepper('Two threads writing to a ConcurrentHashMap', 560, 250, (s) => {
  const t1: Pt[] = [[83, 44], [83, 76], [cx(2), 76], [cx(2), Y0 - 2]];
  const t1b: Pt[] = [[83, 44], [83, 76], [cx(5), 76], [cx(5), Y0 - 2]];
  const t1c: Pt[] = [[83, 44], [83, 90], [cx(11) - 6, 90], [cx(11) - 6, Y0 - 2]];
  const t2: Pt[] = [[476, 44], [476, 76], [cx(11), 76], [cx(11), Y0 - 2]];
  const rd: Pt[] = [[280, 44], [280, 60], [cx(11) + 7, 60], [cx(11) + 7, Y0 - 2]];
  let b = '';
  if (s < 4) b += table(s === 0 ? [2] : s === 1 ? [5, 11] : [11]);
  else b += table([], true) + lock(512, Y0 - 24, { accent: true }) + tag(280, 244, 'Hashtable: one lock for the whole map', { tone: 'accent', size: 9.5, anchor: 'middle' });

  b += chip(24, 14, 118, 30, 'Thread 1 · put', { tone: s === 0 || s === 1 ? 'accent' : 'plain', size: 9.5 });
  b += chip(418, 14, 118, 30, 'Thread 2 · put', { tone: s >= 1 && s !== 3 ? 'accent' : 'plain', size: 9.5 });
  if (s >= 3) b += fx(s === 3, chip(221, 14, 118, 30, 'Reader · get', { tone: s === 3 ? 'accent' : 'plain', size: 9.5 }));

  b += node(2, 0, 'k1', s === 0 ? 'accent' : 'plain');
  b += node(11, 0, 'k9');
  if (s >= 1) b += fx(s === 1, node(5, 0, 'k3', s === 1 ? 'accent' : 'plain'));
  if (s >= 1) b += fx(s === 1, node(11, 1, 'k2', s === 1 ? 'accent' : 'plain'));
  if (s >= 1 && s <= 3) b += lock(cx(11) + 31, Y0 + CELL + 29, { accent: true }) + tag(cx(11) + 50, Y0 + CELL + 38, 'locked by Thread 2', { tone: 'accent', size: 8.5 });

  if (s === 0) b += wire(t1, { tone: 'flow' }) + tok(t1) + tag(cx(2) + 10, 90, 'CAS · no lock', { tone: 'accent', size: 9 });
  if (s === 1) b += wire(t1b, { tone: 'flow' }) + tok(t1b) + tag(cx(5) + 18, 100, 'CAS', { tone: 'accent', size: 9 }) + wire(t2, { tone: 'flow' }) + tok(t2, 1.8, 0.4);
  if (s === 2) b += wire(t2, { tone: 'thin' }) + wire(t1c, { tone: 'ghost' }) + tag(170, 83, 'waits for bucket 11', { tone: 'muted', size: 9 });
  if (s === 3) b += wire(t2, { tone: 'thin' }) + wire(rd, { tone: 'flow' }) + tok(rd) + tag(cx(11) + 14, 56, 'no lock', { tone: 'good', size: 9 });
  if (s === 4) b += wire(t2, { tone: 'flow' }) + tok(t2) + wire(t1c, { tone: 'ghost' }) + wire(rd, { tone: 'ghost' }) + tag(170, 83, 'waits', { tone: 'muted', size: 9 }) + tag(298, 54, 'waits too', { tone: 'muted', size: 9 });
  return b;
}, [
  {
    title: 'An empty bucket: CAS, no lock',
    text: 'Thread 1 calls put(k1), and k1 goes to bucket 2. The bucket is empty, so ConcurrentHashMap places the new node with CAS, compare-and-swap. It is one atomic CPU step that says "put this here only if the slot is still empty". No lock is taken.',
    rows: [['bucket 2', 'was empty'], ['how', 'CAS (compare-and-swap)'], ['lock taken', 'none']],
  },
  {
    title: 'Two buckets at the same time',
    text: 'At the same moment, Thread 2 calls put(k2), and it goes to bucket 11. That bucket already has k9, so Thread 2 locks only k9, the first node of that bucket, with synchronized, and adds k2 to the chain. Meanwhile, Thread 1 writes k3 into the empty bucket 5 with CAS. Writes to different buckets never block each other.',
    rows: [['bucket 5', 'empty, so CAS'], ['bucket 11', 'has k9, so lock k9 only'], ['threads blocked', 'none']],
  },
  {
    title: 'The same bucket: one thread waits',
    text: 'Now Thread 1 also wants bucket 11. Thread 2 still holds the lock on k9, so Thread 1 waits. Only this one bucket is locked. Any thread writing to the other 15 buckets goes ahead without waiting.',
    rows: [['Thread 1', 'waits for bucket 11'], ['other 15 buckets', 'still free'], ['lock', 'first node of bucket 11 only']],
  },
  {
    title: 'Reads never lock',
    text: 'A reader calls get(k2) while bucket 11 is locked. Reads take no lock at all. The node fields are volatile, so the reader always sees a complete value. This is why ConcurrentHashMap stays fast when most calls are reads.',
    rows: [['get()', 'no lock'], ['why it is safe', 'volatile fields'], ['readers blocked', 'never']],
  },
  {
    title: 'Compare: Hashtable locks the whole map',
    text: 'Hashtable and Collections.synchronizedMap use one lock for the whole map. While Thread 2 writes, every other thread waits, even a reader and even a thread that wants a different bucket. Java 7\'s ConcurrentHashMap split the map into 16 segments. Java 8 went further and locks just one bucket.',
    rows: [['Hashtable', 'one lock for all buckets'], ['Thread 1 and the reader', 'both wait'], ['ConcurrentHashMap', 'one bucket at a time']],
  },
]);

const SLOT = [64, 184, 304, 424];
const lruNode = (slot: number, name: string, tone: 'plain' | 'accent' | 'ghost' = 'plain') => chip(SLOT[slot], 94, 70, 34, name, { tone, size: 12 });
const links = (n: number, from = 0) => {
  let s = '';
  for (let i = from; i < n - 1; i++) s += wire([[SLOT[i] + 72, 106], [SLOT[i + 1] - 2, 106]]) + wire([[SLOT[i + 1] - 2, 117], [SLOT[i] + 72, 117]]);
  return s;
};

export const lruCache = stepper('An LRU cache with room for 3 entries', 560, 200, (s) => {
  const ops = ['put A, put B, put C', 'get(A)', 'put(D)', 'get(C)'][s];
  let b = chip(24, 16, 110, 28, 'capacity 3', { size: 9.5 }) + chip(150, 16, 190, 28, ops, { tone: 'accent', size: 10 });
  b += tag(64, 86, 'eldest', { tone: 'muted', size: 9 }) + tag(494, 86, 'newest', { tone: 'muted', size: 9, anchor: 'end' });
  if (s === 0) b += links(3) + fx(true, lruNode(0, 'A') + lruNode(1, 'B') + lruNode(2, 'C', 'accent'));
  if (s === 1) b += links(3) + lruNode(0, 'B') + lruNode(1, 'C') + fx(true, lruNode(2, 'A', 'accent')) + wire([[99, 150], [99, 166], [339, 166], [339, 130]], { tone: 'flow' }) + tag(219, 184, 'A moves to the end', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 2) b += lruNode(0, 'B', 'ghost') + cross(99, 111, 9) + tag(99, 150, 'removed', { tone: 'bad', size: 9, anchor: 'middle' }) + links(4, 1) + lruNode(1, 'C') + lruNode(2, 'A') + fx(true, lruNode(3, 'D', 'accent'));
  if (s === 3) b += links(3) + lruNode(0, 'A') + lruNode(1, 'D') + fx(true, lruNode(2, 'C', 'accent')) + wire([[99, 150], [99, 166], [339, 166], [339, 130]], { tone: 'flow' }) + tag(219, 184, 'C moves to the end', { tone: 'accent', size: 9, anchor: 'middle' });
  return b;
}, [
  {
    title: 'Fill the cache',
    text: 'The cache is a LinkedHashMap made with accessOrder = true, the third value in the constructor. Every entry is also linked in a list. A, B and C go in, so A is the eldest and C is the newest.',
    rows: [['order', 'A → B → C'], ['size', '3 of 3']],
  },
  {
    title: 'A read moves the entry to the end',
    text: 'get(A) does not just return the value. With access order on, it also moves A to the end of the list, because A was just used. Now B is the entry used longest ago.',
    rows: [['order', 'B → C → A'], ['eldest now', 'B']],
  },
  {
    title: 'The 4th entry pushes out the eldest',
    text: 'put(D) adds D at the end, and the size becomes 4. After every put, Java calls removeEldestEntry. Our version returns true when size() > 3, so the eldest entry, B, is removed. B was the least recently used, so it goes first.',
    rows: [['removeEldestEntry', 'size 4 > 3, so true'], ['removed', 'B'], ['order', 'C → A → D']],
  },
  {
    title: 'Every use keeps an entry alive',
    text: 'get(C) moves C to the end again. If one more new key comes now, A is removed, because A is the eldest. Keys that keep being used are never thrown out.',
    rows: [['order', 'A → D → C'], ['next to go', 'A']],
  },
]);
