import { box, dot } from '../art/draw';
import { chip, cross, fx, lock, stepper, tag, tick, tok, wire, type Pt } from './kit';

function logBox(x: number, y: number, w: number, h: number, title: string, lines: { t: string; tone?: 'bad' | 'good' | 'accent' }[]) {
  let s = box(x, y, w, h, { r: 8, cls: 'oi', shade: false }) + tag(x + 12, y + 18, title, { tone: 'muted', size: 9 });
  lines.forEach((l, i) => { s += fx(i === lines.length - 1, tag(x + 12, y + 40 + i * 20, l.t, { size: 9, tone: l.tone })); });
  return s;
}

export const stringPool = stepper('String literals, new String() and immutability', 560, 214, (s) => {
  let b = box(16, 24, 116, 168, { r: 8 }) + tag(28, 42, 'main() frame', { tone: 'muted', size: 9 });
  b += tag(30, 68, 'a', { size: 12 }) + tag(30, 108, 'b', { size: 12 }) + tag(30, 148, 'c', { size: 12 });
  b += box(156, 14, 390, 188, { r: 14, cls: 'oi', shade: false }) + tag(534, 194, 'heap', { tone: 'muted', size: 9, anchor: 'end' });
  b += `<rect class="ghost" x="176" y="44" width="186" height="132" rx="10"/>` + tag(186, 168, 'string pool', { tone: 'muted', size: 9 });
  const pa: Pt[] = [[122, 64], [232, 70]];
  const pb: Pt[] = [[122, 104], [232, 82]];
  const pa2: Pt[] = [[122, 64], [146, 64], [146, 28], [478, 28], [478, 48]];
  const pc: Pt[] = [[122, 144], [430, 144]];
  b += dot(116, 64, 3, s === 0 || s === 3 ? 'acf' : 'fil');
  if (s >= 1) b += dot(116, 104, 3, s === 1 ? 'acf' : 'fil');
  if (s >= 2) b += dot(116, 144, 3, s === 2 || s === 4 ? 'acf' : 'fil');
  b += fx(s === 0, chip(232, 58, 86, 30, '"java"', { tone: s === 0 || s === 4 ? 'accent' : 'plain', size: 11 }));
  if (s < 3) b += wire(pa, { tone: s === 0 ? 'flow' : 'thin' });
  if (s >= 1) b += wire(pb, { tone: s === 1 ? 'flow' : 'thin' });
  if (s >= 2) b += fx(s === 2, chip(430, 129, 104, 30, '"java"', { tone: s === 2 ? 'accent' : 'plain', size: 11 })) + wire(pc, { tone: s === 2 ? 'flow' : 'thin' }) + tag(482, 174, 'new object', { tone: 'muted', size: 8.5, anchor: 'middle' });
  if (s >= 3) b += fx(s === 3, chip(430, 48, 104, 30, '"java!"', { tone: s === 3 ? 'accent' : 'plain', size: 11 })) + wire(pa2, { tone: s === 3 ? 'flow' : 'thin' });
  if (s === 0) b += tag(232, 110, 'String a = "java";', { tone: 'accent', size: 9.5 });
  if (s === 1) b += tag(232, 110, 'a == b → true', { tone: 'good', size: 10 }) + tag(232, 126, 'same object', { tone: 'muted', size: 9 });
  if (s === 2) b += tag(232, 110, 'a == c → false', { tone: 'bad', size: 10 }) + tag(232, 126, 'a.equals(c) → true', { tone: 'good', size: 10 });
  if (s === 3) b += tag(232, 110, '"java" did not change', { tone: 'accent', size: 10 }) + tag(232, 126, 'b still points to it', { tone: 'muted', size: 9 });
  if (s === 4) b += wire([[430, 138], [340, 104], [320, 86]], { tone: 'flow' }) + tag(380, 128, 'intern()', { tone: 'accent', size: 9.5 }) + tag(190, 150, 'c.intern() == b → true', { tone: 'good', size: 10 });
  return b;
}, [
  { title: 'A literal goes to the string pool', text: 'String a = "java" puts one "java" object in the string pool, a special area inside the heap, and a points to it.', rows: [['a', '→ pool "java"']] },
  { title: 'The same literal shares the object', text: 'String b = "java" does not make a new object. Java finds "java" already in the pool and gives b the same reference, so a == b is true.', rows: [['b', '→ the same object'], ['a == b', 'true']] },
  { title: 'new String() always makes a new object', text: 'new String("java") creates a separate object on the heap, outside the pool. The text is the same, but the object is different, so a == c is false and a.equals(c) is true. That is why Strings are compared with equals().', rows: [['a == c', 'false'], ['a.equals(c)', 'true']] },
  { title: 'Changing a String makes a new one', text: 'a = a + "!" cannot change "java", because a String is immutable. Java builds a new object "java!" and moves a to it. The old "java" is untouched, and b still sees "java".', rows: [['a', '→ "java!" (new object)'], ['b', 'still "java"']] },
  { title: 'intern() returns the pooled copy', text: 'c.intern() looks up "java" in the pool and returns that object. So c.intern() == b is true.', rows: [['c.intern() == b', 'true']] },
]);

export const jvmMemory = stepper('Stack, heap and references', 560, 222, (s) => {
  let b = tag(16, 18, 'stack (one per thread)', { tone: 'muted', size: 9 }) + box(16, 24, 152, 186, { r: 10, cls: 'oi', shade: false });
  b += tag(196, 18, 'heap (shared by all threads)', { tone: 'muted', size: 9 }) + box(196, 24, 348, 186, { r: 14, cls: 'oi', shade: false });
  b += chip(430, 160, 104, 38, 'metaspace', { sub: 'class info', tone: 'ghost', size: 9.5 });
  const main = chip(26, 154, 132, 46, 'main()', { sub: s >= 4 ? 'o = null' : 'Order o', size: 10.5, tone: s === 0 || s === 4 ? 'accent' : 'plain' });
  b += fx(s === 0, main);
  if (s >= 1 && s <= 2) b += fx(s === 1, chip(26, 100, 132, 46, 'process(o)', { sub: s === 2 ? 'o, String s' : 'o (a copy)', size: 10.5, tone: 'accent' }));
  if (s === 3) b += chip(26, 100, 132, 46, 'process(o)', { sub: 'returned', tone: 'ghost', size: 10.5 });
  const order = chip(244, 66, 110, 46, 'Order #42', { sub: s >= 4 ? 'unreachable' : 'object', tone: s >= 4 ? 'ghost' : s === 0 ? 'accent' : 'plain', size: 11 });
  b += fx(s === 0, order);
  if (s < 4) b += wire([[150, 170], [210, 170], [210, 96], [244, 96]], { tone: s === 0 ? 'flow' : 'thin' });
  if (s >= 1 && s <= 2) b += wire([[150, 116], [196, 116], [196, 84], [244, 84]], { tone: s === 1 ? 'flow' : 'thin' });
  if (s >= 2) b += fx(s === 2, chip(400, 66, 96, 34, '"PLMS"', { tone: s === 2 ? 'accent' : 'plain', size: 10.5 })) + tag(448, 114, 'string pool', { tone: 'muted', size: 8.5, anchor: 'middle' });
  if (s === 2) b += wire([[150, 130], [380, 130], [380, 90], [400, 90]], { tone: 'flow' });
  if (s >= 4) b += cross(354, 70, 5) + tag(244, 132, 'no reference left', { tone: 'bad', size: 9 }) + tag(244, 146, 'GC can remove it', { tone: 'bad', size: 9 });
  if (s === 3) b += tag(36, 92, 'frame popped', { tone: 'muted', size: 9 });
  return b;
}, [
  { title: 'new puts the object on the heap', text: 'main() runs in a frame on the stack. Order o = new Order() creates the object on the heap. The variable o lives in the frame and holds only a reference, like an address.', rows: [['o', 'on the stack'], ['Order object', 'on the heap']] },
  { title: 'A method call pushes a new frame', text: 'Calling process(o) pushes a new frame on top. Its parameter gets a copy of the reference, so both frames point to the same Order. Java passes the reference by value.', rows: [['frames', 'main, process'], ['objects', 'still one Order']] },
  { title: 'Locals of the new frame', text: 'Inside process(), String s = "PLMS" points to a String in the string pool, which is also part of the heap.', rows: [['s', '→ "PLMS" in the pool']] },
  { title: 'Return pops the frame', text: 'When process() returns, its frame is removed with all its local variables. Objects are not removed with the frame. The Order is still reachable from main().', rows: [['frames', 'main only'], ['Order', 'still reachable']] },
  { title: 'No reference means garbage', text: 'main() sets o = null. Now no live reference reaches the Order, so it is garbage, and the garbage collector can remove it. Too many frames give StackOverflowError, and a full heap gives OutOfMemoryError.', rows: [['Order', 'unreachable'], ['stack full', 'StackOverflowError'], ['heap full', 'OutOfMemoryError']] },
]);

export const gcGenerations = stepper('How generational garbage collection works', 560, 196, (s) => {
  let b = tag(16, 36, 'young generation', { tone: 'muted', size: 9 }) + tag(408, 36, 'old generation', { tone: 'muted', size: 9 });
  b += wire([[16, 44], [384, 44]], { tone: 'ghost', head: false }) + wire([[408, 44], [544, 44]], { tone: 'ghost', head: false });
  const area = (x: number, w: number, name: string, hl: boolean) => box(x, 56, w, 76, { r: 8, cls: hl ? 'acb' : 'o', shade: !hl }) + tag(x + w / 2, 150, name, { anchor: 'middle', size: 9.5 });
  b += area(16, 200, 'Eden', s === 0) + area(226, 74, 'Survivor 0', s === 1) + area(310, 74, 'Survivor 1', s === 2) + area(408, 136, 'Old', s === 3 || s === 4);
  const obj = (x: number, y: number, live: boolean) => live ? `<rect class="fil" x="${x}" y="${y}" width="12" height="12" rx="2"/>` : `<rect class="ghost" x="${x}" y="${y}" width="12" height="12" rx="2"/>`;
  const grid = (x0: number, n: number, live: boolean[] | boolean, cols = 9) => {
    let g = '';
    for (let i = 0; i < n; i++) g += obj(x0 + (i % cols) * 20, 68 + Math.floor(i / cols) * 20, Array.isArray(live) ? live[i] : live);
    return g;
  };
  const edenLive = [true, false, false, true, false, false, false, true, false, false, false, false, true, false, false, false, false, false, false, false, false, false, false, false, false, false, false];
  if (s === 0) b += fx(true, grid(30, 27, edenLive)) + tag(116, 178, 'new objects', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 1) b += fx(true, grid(240, 4, true, 2)) + tag(116, 100, 'cleared', { tone: 'muted', size: 9.5, anchor: 'middle' }) + wire([[216, 94], [226, 94]], { tone: 'flow' }) + tag(263, 178, 'age 1', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 2) b += grid(30, 18, [true, false, false, false, true, false, false, false, false, false, false, false, false, false, false, false, false, false]) + fx(true, grid(324, 5, true, 2)) + wire([[300, 94], [310, 94]], { tone: 'flow' }) + tag(347, 178, 'age 2', { tone: 'accent', size: 9, anchor: 'middle' }) + tag(263, 100, 'cleared', { tone: 'muted', size: 9, anchor: 'middle' });
  if (s === 3) b += grid(240, 3, true, 2) + fx(true, grid(422, 6, true, 6)) + wire([[384, 94], [408, 94]], { tone: 'flow' }) + tag(476, 178, 'promoted', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 4) b += grid(422, 12, [true, true, false, true, false, true, true, false, true, true, false, true], 6) + tag(476, 178, 'cleaned less often', { tone: 'accent', size: 9, anchor: 'middle' });
  return b;
}, [
  { title: 'New objects start in Eden', text: 'Every new object is created in Eden, a part of the young generation. Most objects die young: a request object or a temporary list is garbage a moment later.', rows: [['live', '4 of 27'], ['garbage', '23 of 27']] },
  { title: 'Minor GC copies the survivors', text: 'When Eden fills up, a minor GC runs. It copies only the few live objects to a survivor space and clears Eden in one go. That is why it is fast: the work depends on the live objects, not on the garbage.', rows: [['copied', 'live objects only'], ['Eden', 'empty again']] },
  { title: 'Survivors move back and forth', text: 'At the next minor GC, live objects from Eden and the full survivor space are copied to the other survivor space, and their age goes up by one.', rows: [['age', '+1 per minor GC']] },
  { title: 'Long-lived objects get promoted', text: 'An object that survives enough minor GCs is moved to the old generation. Caches, Spring beans and connection pools usually end up there.', rows: [['moved to', 'old generation']] },
  { title: 'The old generation is cleaned less often', text: 'The old generation fills slowly and is collected less often. In modern Java the default collector, G1, cleans it in small regions to keep pauses short. System.gc() is only a request, and a memory leak is still possible if you keep references you do not need.', rows: [['default collector', 'G1'], ['System.gc()', 'only a request']] },
]);

export const streamLazy = stepper('A stream moves one element at a time', 560, 206, (s) => {
  let b = tag(16, 22, 'Stream.of(5, 12, 8, 21).filter(x -> x > 10).map(x -> x * 2).' + (s === 4 ? 'toList()' : 'findFirst()'), { size: 9.5, tone: 'muted' });
  const st = (x: number, w: number, name: string, sub: string, hl: boolean) => chip(x, 70, w, 52, name, { sub, tone: hl ? 'accent' : 'plain', size: 11 });
  b += st(16, 92, 'source', '5 · 12 · 8 · 21', s === 1 || s === 2) + st(144, 104, 'filter', 'x > 10', s === 1 || s === 2) + st(284, 96, 'map', 'x * 2', s === 2) + st(416, 128, s === 4 ? 'toList()' : 'findFirst()', 'terminal', s >= 1);
  b += wire([[108, 96], [144, 96]]) + wire([[248, 96], [284, 96]]) + wire([[380, 96], [416, 96]]);
  const el = (x: number, t: string, tone: 'accent' | 'ghost' | 'plain' = 'accent') => chip(x, 140, 40, 24, t, { tone, size: 10 });
  if (s === 0) b += tag(280, 176, 'nothing has run yet: no terminal operation', { tone: 'accent', size: 9.5, anchor: 'middle' });
  if (s === 1) b += fx(true, el(176, '5')) + cross(196, 182, 5) + tag(236, 156, '5 > 10 is false', { tone: 'bad', size: 9 }) + tok([[60, 96], [196, 96]], 1.2);
  if (s === 2) b += fx(true, el(176, '12') + el(312, '24') + el(462, '24')) + tag(462, 186, 'done', { tone: 'good', size: 9.5 }) + tok([[60, 96], [480, 96]], 2);
  if (s === 3) b += el(36, '8', 'ghost') + el(80, '21', 'ghost') + tag(36, 186, 'never read', { tone: 'muted', size: 9 }) + chip(462, 140, 40, 24, '24', { tone: 'good', size: 10 });
  if (s === 4) b += fx(true, el(176, '12') + el(220, '21') + el(312, '24') + el(356, '42')) + chip(432, 140, 96, 24, '[24, 42]', { tone: 'good', size: 10 }) + tok([[60, 96], [480, 96]], 2) + tag(236, 186, '5 and 8 dropped', { tone: 'bad', size: 9 });
  return b;
}, [
  { title: 'Building the pipeline runs nothing', text: 'filter() and map() are intermediate operations. They are lazy: writing them only builds a plan. Until a terminal operation is called, no element moves.', rows: [['elements processed', '0']] },
  { title: 'findFirst() pulls the first element', text: 'findFirst() is the terminal operation, so the work starts now. The stream does not filter the whole list first. It takes 5 and sends it down the pipe alone. 5 is not greater than 10, so filter drops it.', rows: [['element', '5'], ['filter', 'dropped']] },
  { title: 'One element goes all the way through', text: 'Next comes 12. It passes the filter, map turns it into 24, and findFirst() gets 24. Each element goes through every step before the next element starts.', rows: [['element', '12 → 24'], ['result', 'Optional[24]']] },
  { title: 'Short-circuit: the rest is never read', text: 'findFirst() already has its answer, so the stream stops. 8 and 21 are never even read. This is called short-circuiting, and anyMatch(), limit() and findAny() work the same way.', rows: [['elements read', '2 of 4']] },
  { title: 'A terminal like toList() reads everything', text: 'With toList() instead, every element flows through. 5 and 8 are dropped, 12 and 21 become 24 and 42, and the result is [24, 42]. The source list itself never changes.', rows: [['result', '[24, 42]'], ['source list', 'unchanged']] },
]);

export const raceCondition = stepper('Why count++ loses updates', 560, 230, (s) => {
  const sync = s >= 4;
  const value = ['5', '5', '6', '6', '6', '7'][s];
  let b = tag(16, 50, 'Thread 1', { size: 10, bold: true }) + tag(16, 184, 'Thread 2', { size: 10, bold: true });
  const t1v = ['5', '5', '6', '6', '6', '6'][s];
  const t2v = ['–', '5', '5', '6', s >= 5 ? '6' : '–', '7'][s];
  b += chip(84, 32, 104, 30, `local = ${t1v}`, { tone: s === 0 || s === 2 || s === 4 ? 'accent' : 'plain', size: 10 });
  b += chip(84, 166, 104, 30, s === 4 ? 'waiting' : `local = ${t2v}`, { tone: s === 4 ? 'ghost' : s === 1 || s === 3 || s === 5 ? 'accent' : 'plain', size: 10 });
  b += chip(220, 92, 120, 48, `count = ${value}`, { tone: s === 3 ? 'bad' : s === 5 ? 'good' : 'plain', size: 13 });
  if (sync) b += lock(322, 78, { accent: true }) + tag(280, 160, s === 4 ? 'lock held by T1' : 'lock held by T2', { tone: 'accent', size: 9, anchor: 'middle' });
  const r1: Pt[] = [[244, 92], [244, 44], [188, 44]];
  const w1: Pt[] = [[188, 54], [312, 54], [312, 90]];
  const r2: Pt[] = [[244, 140], [244, 178], [188, 178]];
  const w2: Pt[] = [[188, 188], [312, 188], [312, 142]];
  b += wire(r1, { tone: s === 0 || s === 4 ? 'flow' : 'ghost' }) + wire(w1, { tone: s === 2 || s === 4 ? 'flow' : 'ghost' });
  b += wire(r2, { tone: s === 1 || s === 5 ? 'flow' : 'ghost' }) + wire(w2, { tone: s === 3 || s === 5 ? 'flow' : 'ghost' });
  if (s === 0) b += tok(r1, 1.1);
  if (s === 1) b += tok(r2, 1.1);
  if (s === 2) b += tok(w1, 1.1);
  if (s === 3) b += tok(w2, 1.1);
  if (s === 4) b += tok([...r1, [188, 54], [312, 54], [312, 90]], 2);
  if (s === 5) b += tok([...r2, [188, 188], [312, 188], [312, 142]], 2);
  const plain = [{ t: '1. T1 reads 5' }, { t: '2. T2 reads 5' }, { t: '3. T1 writes 6' }, { t: '4. T2 writes 6', tone: 'bad' as const }, { t: 'expected 7, got 6', tone: 'bad' as const }];
  const locked = [{ t: '1. T1 locks, reads 5' }, { t: '   writes 6, unlocks' }, { t: '2. T2 locks, reads 6' }, { t: '   writes 7, unlocks', tone: 'good' as const }];
  b += logBox(372, 18, 172, 194, sync ? 'with synchronized' : 'what happened', sync ? locked.slice(0, s === 4 ? 2 : 4) : plain.slice(0, s === 3 ? 5 : s + 1));
  return b;
}, [
  { title: 'Thread 1 reads 5', text: 'count++ looks like one step, but it is three: read the value, add one, write it back. Thread 1 reads 5 into its own working copy.', rows: [['count', '5'], ['steps in count++', 'read, add, write']] },
  { title: 'Thread 2 reads 5 too', text: 'Before Thread 1 writes, Thread 2 also reads count. It still sees 5.', rows: [['Thread 1 has', '5'], ['Thread 2 has', '5']] },
  { title: 'Thread 1 writes 6', text: 'Thread 1 adds one and writes 6 back.', rows: [['count', '6']] },
  { title: 'Thread 2 also writes 6', text: 'Thread 2 adds one to the 5 it read earlier and writes 6. Two increments happened, but count went up by one. This is a race condition, and it shows up only sometimes, which makes it hard to find.', rows: [['expected', '7'], ['actual', '6']] },
  { title: 'synchronized lets one thread in at a time', text: 'With synchronized, a thread must hold the lock to run count++. Thread 1 takes it and does all three steps. Thread 2 waits outside.', rows: [['lock', 'held by Thread 1'], ['Thread 2', 'waits']] },
  { title: 'Thread 2 now sees the new value', text: 'When Thread 1 releases the lock, Thread 2 takes it, reads 6 and writes 7. synchronized also makes the change visible to the next thread. AtomicInteger.incrementAndGet() gives the same result with CAS and no lock.', rows: [['count', '7'], ['lock-free option', 'AtomicInteger']] },
]);

export const threadPool = stepper('Where a new task goes: core 2, queue 3, max 4', 560, 232, (s) => {
  let b = tag(110, 18, 'ThreadPoolExecutor', { tone: 'muted', size: 9 }) + box(110, 24, 196, 158, { r: 12, cls: 'oi', shade: false });
  const th = (x: number, y: number, name: string, task: string | null, made: boolean, hl: boolean) => made
    ? chip(x, y, 80, 40, name, { sub: task ?? 'idle', tone: hl ? 'accent' : 'plain', size: 10 })
    : chip(x, y, 80, 40, name, { sub: s === 4 ? 'removed (idle)' : 'not created', tone: 'ghost', size: 10 });
  const coreTask = s === 4 ? [null, null] : ['task 1', 'task 2'];
  b += th(122, 44, 'core 1', coreTask[0], true, s === 0) + th(214, 44, 'core 2', coreTask[1], true, s === 0);
  const extra = s >= 2 && s <= 3;
  b += th(122, 120, 'extra 1', 'task 6', extra, s === 2) + th(214, 120, 'extra 2', 'task 7', extra, s === 2);
  b += tag(330, 34, 'queue (capacity 3)', { tone: 'muted', size: 9 }) + box(330, 40, 214, 50, { r: 10, cls: 'oi', shade: false });
  const queued = s === 1 || s === 2 || s === 3 ? ['task 3', 'task 4', 'task 5'] : [];
  for (let i = 0; i < 3; i++) b += queued[i] ? fx(s === 1, chip(340 + i * 68, 50, 60, 30, queued[i], { tone: s === 1 ? 'accent' : 'plain', size: 9.5 })) : chip(340 + i * 68, 50, 60, 30, 'free', { tone: 'ghost', size: 9 });
  b += tag(330, 124, 'rejected', { tone: 'muted', size: 9 }) + box(330, 130, 214, 50, { r: 10, cls: 'oi', shade: false });
  if (s === 3) b += fx(true, chip(340, 140, 194, 30, 'task 8 → RejectedExecution', { tone: 'bad', size: 9.5 }));
  const inc = [['task 1', 'task 2'], ['task 3', 'task 4', 'task 5'], ['task 6', 'task 7'], ['task 8'], []][s];
  inc.forEach((t, i) => { b += fx(true, chip(16, 40 + i * 36, 74, 28, t, { tone: 'accent', size: 9.5 })); });
  if (inc.length) b += wire([[90, 54], [110, 54]], { tone: 'flow' });
  b += tag(110, 206, 'core 2 · max 4 · queue 3 · keepAlive 60 s', { tone: 'muted', size: 9 });
  return b;
}, [
  { title: 'First, the core threads', text: 'Tasks 1 and 2 arrive. Fewer than 2 core threads exist, so the pool creates a core thread for each task.', rows: [['running', 'task 1, task 2'], ['queue', 'empty']] },
  { title: 'Core threads busy, so the queue', text: 'Tasks 3, 4 and 5 arrive while both core threads are busy. The pool does not create more threads yet. It puts the tasks in the queue.', rows: [['queue', '3 of 3']] },
  { title: 'Queue full, so extra threads', text: 'Tasks 6 and 7 arrive and the queue is full. Only now does the pool create extra threads, up to the maximum of 4.', rows: [['threads', '4 of 4'], ['queue', 'full']] },
  { title: 'Everything full, so reject', text: 'Task 8 arrives with 4 threads busy and a full queue. The default AbortPolicy rejects it with RejectedExecutionException. CallerRunsPolicy would run it on the caller\'s thread instead, which slows the caller down.', rows: [['task 8', 'rejected'], ['default policy', 'AbortPolicy']] },
  { title: 'Idle extra threads go away', text: 'When the work is done, the extra threads wait for keepAliveTime and then stop. The pool shrinks back to its 2 core threads. This is why a fixed pool with an unbounded queue never creates extra threads: the queue is never full.', rows: [['threads', '2 core'], ['unbounded queue', 'never grows past core']] },
]);

export const virtualThreads = stepper('Virtual threads on two carrier threads', 560, 222, (s) => {
  let b = tag(16, 22, 'ready', { tone: 'muted', size: 9 }) + box(16, 28, 104, 180, { r: 10, cls: 'oi', shade: false });
  b += tag(410, 22, 'parked · waiting for I/O', { tone: 'muted', size: 9 }) + box(410, 28, 134, 180, { r: 10, cls: 'oi', shade: false });
  const lane = (y: number, name: string, vt: string, tone: 'accent' | 'plain' | 'bad') =>
    tag(148, y - 8, name, { tone: 'muted', size: 9 }) + box(148, y, 236, 46, { r: 10, cls: tone === 'bad' ? 'rb' : 'o' }) + chip(170, y + 9, 90, 28, vt, { tone: tone === 'bad' ? 'bad' : tone, size: 10.5 });
  const runs = [['VT1', 'VT2'], ['VT3', 'VT2'], ['VT3', 'VT4'], ['VT1', 'VT4'], ['VT1', 'VT5']][s];
  b += lane(58, 'carrier 1 (platform thread)', runs[0], s === 1 || s === 3 ? 'accent' : 'plain');
  b += lane(140, 'carrier 2 (platform thread)', runs[1], s === 4 ? 'bad' : s === 2 ? 'accent' : 'plain');
  const ready = [['VT3', 'VT4', 'VT5', 'VT6'], ['VT4', 'VT5', 'VT6'], ['VT5', 'VT6'], ['VT5', 'VT6'], ['VT6', 'VT2']][s];
  ready.forEach((v, i) => { b += chip(28, 40 + i * 34, 80, 26, v, { size: 10 }); });
  const parked = [[], ['VT1 · DB'], ['VT1 · DB', 'VT2 · HTTP'], ['VT2 · HTTP', 'VT3 · DB'], ['VT3 · DB', 'VT4 · sleep']][s];
  parked.forEach((v, i) => { b += fx(i === parked.length - 1 && s !== 4, chip(422, 40 + i * 34, 110, 26, v, { tone: 'ghost', size: 9.5 })); });
  if (s === 1) b += wire([[260, 81], [410, 54]], { tone: 'flow' }) + tag(270, 118, 'unmount', { tone: 'accent', size: 9 });
  if (s === 2) b += wire([[260, 163], [410, 88]], { tone: 'flow' });
  if (s === 3) b += wire([[422, 54], [300, 70], [260, 76]], { tone: 'flow' }) + tag(477, 186, 'DB replied:', { tone: 'good', size: 9, anchor: 'middle' }) + tag(477, 200, 'VT1 mounts again', { tone: 'good', size: 9, anchor: 'middle' });
  if (s === 4) b += tag(266, 200, 'pinned inside synchronized (Java 21)', { tone: 'bad', size: 9, anchor: 'middle' }) + lock(268, 150, { accent: false });
  return b;
}, [
  { title: 'Many virtual threads, few carriers', text: 'Two platform threads, called carrier threads, run the virtual threads. VT1 and VT2 are running, and VT3 to VT6 wait in the ready queue. You can have millions of virtual threads because each one is just a small object in the heap.', rows: [['carriers', '2'], ['virtual threads', '6']] },
  { title: 'Blocking on I/O unmounts the thread', text: 'VT1 calls the database and must wait. The JVM unmounts VT1 from carrier 1 and parks it. Carrier 1 is free at once and starts VT3. No platform thread sits idle while waiting.', rows: [['VT1', 'parked on DB call'], ['carrier 1 runs', 'VT3']] },
  { title: 'The same for every blocking call', text: 'VT2 makes an HTTP call and is parked too. Carrier 2 picks up VT4. Simple blocking code keeps both carriers busy.', rows: [['parked', 'VT1, VT2'], ['running', 'VT3, VT4']] },
  { title: 'The reply arrives, so it mounts again', text: 'The database replies, so VT1 is ready again. When VT3 blocks on its own DB call, carrier 1 mounts VT1 and it continues from where it stopped.', rows: [['VT1', 'running again'], ['VT3', 'parked']] },
  { title: 'The trap: pinning', text: 'In Java 21, a virtual thread that blocks inside a synchronized block cannot unmount. It stays pinned, and its carrier is blocked too. Use ReentrantLock for long blocking code. Java 24 removed this limit for synchronized. Virtual threads help I/O-heavy work, not CPU-heavy work.', rows: [['carrier 2', 'blocked by VT5'], ['fix', 'ReentrantLock, or Java 24+']] },
]);

export const singletonDcl = stepper('Double-checked locking with two threads', 560, 228, (s) => {
  const lines = ['if (instance == null) {', '  synchronized (Config.class) {', '    if (instance == null)', '      instance = new Config();', '  }', '}', 'return instance;'];
  let b = box(150, 20, 230, 190, { r: 8 }) + tag(162, 38, 'getInstance()', { tone: 'muted', size: 9 });
  const hl1 = [0, 1, 3, 6, 0][s];
  const hl2 = [0, 1, 1, 2, -1][s];
  lines.forEach((l, i) => {
    const y = 60 + i * 21;
    if (i === hl1 || i === hl2) b += `<rect class="acb" x="156" y="${y - 13}" width="218" height="18" rx="3"/>`;
    b += tag(164, y, l, { size: 9 });
  });
  const pin = (lineIdx: number, name: string, side: 'l' | 'r', tone: 'accent' | 'ghost' | 'plain') => {
    const y = 60 + lineIdx * 21 - 4;
    return side === 'l' ? chip(92, y - 12, 50, 24, name, { tone, size: 10 }) + wire([[142, y], [152, y]]) : chip(388, y - 12, 50, 24, name, { tone, size: 10 }) + wire([[388, y], [378, y]]);
  };
  if (s <= 3) b += pin(hl1, 'T1', 'l', 'accent');
  if (s <= 3) b += pin(hl2, 'T2', 'r', s === 1 || s === 2 ? 'ghost' : 'accent');
  if (s === 4) b += pin(0, 'T3', 'l', 'accent');
  const inst = s >= 2 ? 'Config@1a2b' : 'null';
  b += chip(452, 40, 96, 44, 'instance', { sub: inst, tone: s === 2 ? 'accent' : 'plain', size: 10 });
  const lockText = s === 1 || s === 2 ? 'held by T1' : s === 3 ? 'held by T2' : 'free';
  b += chip(452, 104, 96, 44, 'lock', { sub: lockText, tone: s >= 1 && s <= 3 ? 'accent' : 'plain', size: 10 });
  if (s === 1 || s === 2) b += lock(530, 92, { accent: true });
  if (s === 0) b += tag(16, 200, 'both see null', { tone: 'accent', size: 9 });
  if (s === 1) b += tag(392, 182, 'T2 waits', { tone: 'muted', size: 9 });
  if (s === 2) b += tag(548, 172, 'volatile: fully built', { tone: 'accent', size: 9, anchor: 'end' }) + tag(548, 186, 'before others see it', { tone: 'accent', size: 9, anchor: 'end' });
  if (s === 3) b += tag(392, 182, 'not null: skip', { tone: 'good', size: 9 });
  if (s === 4) b += tag(16, 200, 'no lock at all', { tone: 'good', size: 9 });
  return b;
}, [
  { title: 'Both threads pass the first check', text: 'Thread 1 and Thread 2 call getInstance() at the same time. instance is null, so both pass the first check. A plain lazy singleton would now create two objects.', rows: [['instance', 'null'], ['first check', 'both pass']] },
  { title: 'Only one gets the lock', text: 'Thread 1 takes the class lock. Thread 2 reaches synchronized and has to wait.', rows: [['lock', 'Thread 1'], ['Thread 2', 'waiting']] },
  { title: 'The second check, then create', text: 'Inside the lock, Thread 1 checks again. It is still null, so it creates the Config. The field is volatile, so other threads never see a half-built object: without volatile, the reference could be set before the constructor finishes.', rows: [['instance', 'Config@1a2b'], ['field', 'volatile']] },
  { title: 'The second check saves the day', text: 'Thread 1 releases the lock. Thread 2 enters and checks again. instance is no longer null, so it skips creation and returns the same object. That is why the check is done twice.', rows: [['objects created', '1'], ['Thread 2 returns', 'the same instance']] },
  { title: 'Later calls skip the lock', text: 'Every later call sees a non-null instance at the first check and returns at once, without taking the lock. The enum singleton or a static holder class gives the same safety with less code.', rows: [['later calls', 'no lock'], ['simpler options', 'enum, holder class']] },
]);
