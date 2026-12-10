import { box } from '../art/draw';
import { chip, cross, fx, stepper, tag, tick, tok, wire, type Pt } from './kit';

export const sqlIndex = stepper('Finding one row: full scan vs a B-tree index', 560, 214, (s) => {
  const rows = ['1    amit@x.com', '2    ravi@x.com', '3    sita@x.com', '…', '4821 neha@x.com', '…', '999999 zoya@x.com'];
  let b = box(16, 24, 176, 176, { r: 8 }) + tag(28, 42, 'users · 1,000,000 rows', { tone: 'muted', size: 9 });
  rows.forEach((r, i) => {
    const y = 66 + i * 19;
    if ((s === 0 || s === 4) && i !== 3 && i !== 5) b += `<rect class="${i === 4 ? 'acb' : 'ghost'}" x="22" y="${y - 12}" width="164" height="16" rx="2"/>`;
    if (s === 3 && i === 4) b += `<rect class="acb" x="22" y="${y - 12}" width="164" height="16" rx="2"/>`;
    b += tag(30, y, r, { size: 8.5 });
  });
  if (s === 0 || s === 4) b += tok([[200, 54], [200, 190]], 1.4) + tag(104, 214, 'reads every row', { tone: 'bad', size: 9, anchor: 'middle' });
  const treeOn = s >= 1 && s <= 3;
  const tone = (on: boolean) => (on ? 'accent' as const : treeOn ? 'plain' as const : 'ghost' as const);
  const t = (x: number, y: number, w: number, text: string, on = false) => chip(x, y, w, 26, text, { tone: s === 4 ? 'ghost' : tone(on), size: 9.5 });
  let tree = t(338, 26, 100, 'm', s === 2 || s === 3);
  tree += t(250, 90, 100, 'd · h') + t(422, 90, 100, 'p · t', s === 2 || s === 3);
  tree += t(222, 154, 70, 'a … c') + t(300, 154, 70, 'e … g') + t(384, 154, 76, 'm … o', s === 3) + t(470, 154, 74, 'u … z');
  const e = (pts: Pt[], on = false) => wire(pts, { tone: on ? 'flow' : s === 4 ? 'ghost' : 'thin', head: false });
  tree += e([[388, 52], [388, 70], [300, 70], [300, 90]]) + e([[388, 52], [388, 70], [472, 70], [472, 90]], s === 2 || s === 3);
  tree += e([[300, 116], [300, 134], [257, 134], [257, 154]]) + e([[300, 116], [300, 134], [335, 134], [335, 154]]);
  tree += e([[472, 116], [472, 134], [422, 134], [422, 154]], s === 3) + e([[472, 116], [472, 134], [507, 134], [507, 154]]);
  b += fx(s === 1, tree);
  if (s === 2) b += tok([[388, 52], [388, 70], [472, 70], [472, 90]], 1.2) + tag(446, 20, '"neha" > "m" → right', { tone: 'accent', size: 9 });
  if (s === 3) b += tok([[472, 116], [472, 134], [422, 134], [422, 154]], 1.2) + wire([[392, 154], [392, 145], [196, 145]], { tone: 'flow' }) + tag(470, 204, '3 page reads, not 1,000,000', { tone: 'good', size: 9, anchor: 'middle' });
  if (s === 4) b += tag(388, 206, 'WHERE LOWER(email) = … skips the index', { tone: 'bad', size: 9, anchor: 'middle' });
  return b;
}, [
  { title: 'No index: a full table scan', text: 'For WHERE email = \'neha@x.com\' with no index, the database reads every row and checks each one. With a million rows, that is a million checks for one answer.', rows: [['rows read', '1,000,000'], ['plan (EXPLAIN)', 'full scan']] },
  { title: 'CREATE INDEX builds a B-tree', text: 'CREATE INDEX idx_email ON users(email) builds a B-tree: a sorted, balanced tree of the email values, where each leaf points to its row. MySQL and PostgreSQL use B-trees by default.', rows: [['structure', 'sorted and balanced'], ['search cost', 'O(log n)']] },
  { title: 'Walk down from the root', text: 'The search starts at the root. "neha" comes after "m", so it goes right. Every level halves the remaining data, like looking up a word in a dictionary.', rows: [['at root', 'go right'], ['levels', '3']] },
  { title: 'The leaf points to the row', text: 'At the next level "neha" comes before "p", so it goes to the leaf for m to o. That leaf holds neha@x.com and the address of row 4821. About 3 page reads instead of a million. The cost: every INSERT, UPDATE and DELETE must update the index too.', rows: [['found', 'row 4821'], ['page reads', 'about 3']] },
  { title: 'When the index is not used', text: 'If you wrap the column in a function, like WHERE LOWER(email) = …, or search with LIKE \'%x.com\', the sorted order cannot help, and the database scans the whole table again. Use a range or a function-based index instead.', rows: [['LOWER(email) = …', 'full scan'], ['LIKE \'%x.com\'', 'full scan'], ['LIKE \'neha%\'', 'uses the index']] },
]);

export const sqlJoin = stepper('INNER, LEFT, RIGHT and FULL JOIN on the same two tables', 560, 216, (s) => {
  let b = box(16, 24, 150, 106, { r: 8 }) + tag(28, 42, 'employees', { tone: 'muted', size: 9 });
  [['Amit', 'IT'], ['Neha', 'HR'], ['Ravi', 'NULL']].forEach(([n, d], i) => { b += tag(28, 68 + i * 22, n, { size: 10 }) + tag(110, 68 + i * 22, d, { size: 10, tone: d === 'NULL' ? 'muted' : undefined }); });
  b += box(190, 24, 120, 106, { r: 8 }) + tag(202, 42, 'departments', { tone: 'muted', size: 9 });
  ['IT', 'HR', 'Sales'].forEach((d, i) => { b += tag(202, 68 + i * 22, d, { size: 10 }); });
  b += wire([[150, 64], [196, 64]], { tone: s >= 1 ? 'flow' : 'thin', head: false }) + wire([[150, 86], [196, 86]], { tone: s >= 1 ? 'flow' : 'thin', head: false });
  if (s === 0) b += tag(16, 156, 'Ravi has no department.', { tone: 'muted', size: 9.5 }) + tag(16, 172, 'Sales has no employee.', { tone: 'muted', size: 9.5 });
  const name = ['', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN'][s];
  const res = [[], [['Amit', 'IT'], ['Neha', 'HR']], [['Amit', 'IT'], ['Neha', 'HR'], ['Ravi', 'NULL']], [['Amit', 'IT'], ['Neha', 'HR'], ['NULL', 'Sales']], [['Amit', 'IT'], ['Neha', 'HR'], ['Ravi', 'NULL'], ['NULL', 'Sales']]][s];
  b += box(334, 24, 210, 154, { r: 8, cls: s ? 'o' : 'oi', shade: s > 0 }) + tag(346, 42, s ? `result · ${name}` : 'result', { tone: s ? 'accent' : 'muted', size: 9 });
  res.forEach(([n, d], i) => {
    const fresh = (s === 2 && i === 2) || (s === 3 && i === 2) || (s === 4 && i >= 2);
    b += fx(fresh, tag(346, 68 + i * 24, n, { size: 10.5, tone: n === 'NULL' ? 'muted' : undefined }) + tag(446, 68 + i * 24, d, { size: 10.5, tone: d === 'NULL' ? 'muted' : undefined }));
  });
  if (s === 4) b += tag(334, 200, 'MySQL has no FULL JOIN: LEFT UNION RIGHT', { tone: 'muted', size: 9 });
  return b;
}, [
  { title: 'Two tables, two loose ends', text: 'Amit works in IT and Neha in HR. Ravi has no department, and the Sales department has no employee. These two loose ends decide what each join returns.', rows: [['employees', '3'], ['departments', '3']] },
  { title: 'INNER JOIN: only the matches', text: 'An INNER JOIN on e.dept_id = d.id returns only the rows that match on both sides: Amit with IT and Neha with HR. Ravi and Sales are dropped.', rows: [['rows', '2']] },
  { title: 'LEFT JOIN: every employee', text: 'A LEFT JOIN keeps every row of the left table. Ravi has no match, so his department columns are NULL. A WHERE condition on the right table, like d.name = \'IT\', would drop Ravi again and turn this into an INNER JOIN.', rows: [['rows', '3'], ['Ravi', 'department NULL']] },
  { title: 'RIGHT JOIN: every department', text: 'A RIGHT JOIN keeps every row of the right table. Sales has no employee, so its employee columns are NULL.', rows: [['rows', '3'], ['Sales', 'employee NULL']] },
  { title: 'FULL OUTER JOIN: everything', text: 'A FULL OUTER JOIN keeps all rows from both sides, with NULL where there is no match. MySQL does not support it, so you write a LEFT JOIN UNION a RIGHT JOIN.', rows: [['rows', '4'], ['MySQL', 'LEFT UNION RIGHT']] },
]);

export const idempotencyKey = stepper('A retried payment that is charged only once', 560, 216, (s) => {
  let b = chip(16, 82, 106, 46, 'Mobile app', { sub: s === 2 ? 'timed out' : 'client', tone: s === 2 ? 'bad' : 'plain', size: 10.5 });
  b += chip(214, 82, 132, 46, 'Payment API', { size: 10.5, tone: s === 3 ? 'good' : 'plain' });
  b += chip(434, 82, 110, 46, 'card network', { sub: s >= 1 ? '₹500 charged once' : '', size: 10, tone: s === 1 ? 'accent' : 'plain' });
  b += box(200, 160, 160, 44, { r: 8, cls: 'oi', shade: false }) + tag(212, 176, 'idempotency_keys (unique)', { tone: 'muted', size: 8.5 });
  if (s >= 0) b += fx(s === 0, tag(212, 194, s === 0 ? '9b1f → processing' : '9b1f → saved response', { size: 9.5, tone: s === 0 || s === 1 ? 'accent' : undefined }));
  const req: Pt[] = [[122, 98], [214, 98]];
  const resp: Pt[] = [[214, 114], [122, 114]];
  const charge: Pt[] = [[346, 105], [434, 105]];
  const store: Pt[] = [[280, 128], [280, 160]];
  b += wire(req, { tone: s === 0 || s === 3 || s === 4 ? 'flow' : 'thin' }) + wire(store, { tone: s === 0 || s === 1 || s === 3 ? 'flow' : 'thin' });
  b += wire(charge, { tone: s === 1 ? 'flow' : s === 3 ? 'ghost' : 'thin' }) + wire(resp, { tone: s === 2 ? 'bad' : s === 3 ? 'good' : 'thin' });
  if (s === 0) b += tok(req, 1) + tag(168, 76, 'Idempotency-Key: 9b1f', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 1) b += tok(charge, 1.1);
  if (s === 2) b += cross(168, 114, 5) + tag(168, 150, 'response lost', { tone: 'bad', size: 9, anchor: 'middle' });
  if (s === 3) b += tok([...req, [280, 128], [280, 160]], 1.4) + tag(168, 76, 'retry: same key 9b1f', { tone: 'accent', size: 9, anchor: 'middle' }) + tag(390, 140, 'no second charge', { tone: 'good', size: 9, anchor: 'middle' }) + tick(450, 140);
  if (s === 4) b += tag(168, 76, 'two requests, same key, same moment', { tone: 'accent', size: 9, anchor: 'middle' }) + tag(390, 140, 'unique constraint: one wins', { tone: 'accent', size: 9, anchor: 'middle' });
  return b;
}, [
  { title: 'Send the request with a key', text: 'The app makes a unique key, 9b1f, for this one payment and sends it in the Idempotency-Key header. The key is new, so the API saves it in a table with a unique constraint and starts the work.', rows: [['header', 'Idempotency-Key: 9b1f'], ['key', 'new']] },
  { title: 'Charge, then save the response', text: 'The API charges ₹500 and saves the response next to the key.', rows: [['charged', '₹500'], ['saved', 'key + response']] },
  { title: 'The response is lost', text: 'The network times out on the way back. The app does not know if the payment happened. A blind retry without a key could charge the card twice.', rows: [['app knows', 'nothing'], ['risk', 'double charge']] },
  { title: 'The retry gets the saved answer', text: 'The app retries with the same key. The API finds 9b1f already saved and returns the stored response. It does not charge again. Stripe and other payment APIs work this way.', rows: [['key', 'already saved'], ['charge', 'not repeated']] },
  { title: 'Two at the same time', text: 'If two requests with the same key arrive at the same moment, the unique constraint lets only one insert win. The other one gets the stored result or a conflict, never a second charge. In Redis, SET with NX and an expiry does the same job.', rows: [['DB', 'unique constraint'], ['Redis', 'SET key NX EX']] },
]);

export const rollingUpdate = stepper('A rolling update from v1 to v2', 560, 208, (s) => {
  type Pod = [string, 'ready' | 'starting' | 'terminating'] | null;
  const pods: Pod[][] = [
    [['v1', 'ready'], ['v1', 'ready'], ['v1', 'ready'], null],
    [['v1', 'ready'], ['v1', 'ready'], ['v1', 'ready'], ['v2', 'starting']],
    [['v1', 'terminating'], ['v1', 'ready'], ['v1', 'ready'], ['v2', 'ready']],
    [['v2', 'ready'], ['v1', 'terminating'], ['v1', 'ready'], ['v2', 'ready']],
    [['v2', 'ready'], ['v2', 'ready'], null, ['v2', 'ready']],
  ];
  let b = chip(16, 80, 100, 46, 'Service', { sub: 'order-service', size: 10.5 });
  pods[s].forEach((p, i) => {
    const x = 150 + i * 100;
    if (!p) { b += chip(x, 72, 88, 62, 'empty', { tone: 'ghost', size: 9 }); return; }
    const [v, st] = p;
    const tone = st === 'terminating' ? 'ghost' : st === 'starting' ? 'inset' : v === 'v2' ? 'accent' : 'plain';
    b += fx((s === 1 && i === 3) || (s === 3 && i === 0), chip(x, 72, 88, 62, `pod ${v}`, { sub: st, tone, size: 11 }));
    if (st === 'ready') b += wire([[116, 103], [134, 103], [134, 50], [x + 44, 50], [x + 44, 72]], { tone: 'flow' });
  });
  b += tag(150, 168, 'replicas 3 · maxSurge 1 · maxUnavailable 0', { tone: 'muted', size: 9 });
  if (s === 1) b += tag(150 + 300 + 44, 152, 'readiness: not yet', { tone: 'muted', size: 9, anchor: 'middle' });
  if (s === 4) b += tag(150, 190, 'bad release? kubectl rollout undo deployment/order-service', { tone: 'accent', size: 9 });
  return b;
}, [
  { title: 'Three pods of v1 serve traffic', text: 'The Deployment runs 3 replicas of v1. The Service sends traffic only to pods that are ready.', rows: [['ready pods', '3 × v1']] },
  { title: 'One extra v2 pod starts', text: 'You deploy v2. With 3 replicas, the defaults of 25% give maxSurge 1 and maxUnavailable 0, so Kubernetes adds one v2 pod first. It gets no traffic until its readiness probe passes.', rows: [['new pod', 'v2, starting'], ['traffic to it', 'none yet']] },
  { title: 'v2 is ready, so one v1 goes', text: 'The v2 pod passes its readiness probe and starts getting traffic. Only now does Kubernetes terminate one v1 pod. Capacity never drops below 3 ready pods.', rows: [['ready', '2 × v1, 1 × v2'], ['terminating', '1 × v1']] },
  { title: 'Repeat, one pod at a time', text: 'The same cycle repeats: add a v2 pod, wait for it to be ready, remove a v1 pod. Users see no downtime.', rows: [['ready', '1 × v1, 2 × v2']] },
  { title: 'All v2, and the way back', text: 'Now all 3 pods run v2. If v2 misbehaves, kubectl rollout undo brings back the old ReplicaSet with v1. The Recreate strategy would stop all old pods first and cause downtime.', rows: [['ready', '3 × v2'], ['rollback', 'kubectl rollout undo']] },
]);

export const useEffectLife = stepper('When useEffect runs and when it cleans up', 560, 208, (s) => {
  const room = [1, 1, 2, 2, 1][s];
  let b = chip(16, 24, 200, 46, '<ChatRoom roomId={' + room + '} />', { sub: s === 3 ? 'unmounted' : s === 1 ? 'count changed' : 'mounted', size: 10, tone: s === 3 ? 'ghost' : 'plain' });
  b += tag(16, 96, 'what React does', { tone: 'muted', size: 9 }) + box(16, 102, 260, 96, { r: 8, cls: 'oi', shade: false });
  const log: { t: string; tone?: 'accent' | 'bad' | 'good' | 'muted' }[][] = [
    [{ t: '1. render' }, { t: '2. effect: connect(room 1)', tone: 'accent' }],
    [{ t: '1. render' }, { t: '2. [roomId] unchanged: effect skipped', tone: 'muted' }],
    [{ t: '1. render' }, { t: '2. cleanup: disconnect(room 1)', tone: 'bad' }, { t: '3. effect: connect(room 2)', tone: 'accent' }],
    [{ t: '1. cleanup: disconnect(room 2)', tone: 'bad' }],
    [{ t: '1. effect: connect(room 1)', tone: 'accent' }, { t: '2. cleanup: disconnect(room 1)', tone: 'bad' }, { t: '3. effect: connect(room 1)', tone: 'accent' }],
  ][s];
  log.forEach((l, i) => { b += fx(true, tag(28, 124 + i * 22, l.t, { size: 9.5, tone: l.tone })); });
  b += tag(300, 18, 'open connections', { tone: 'muted', size: 9 }) + box(300, 24, 244, 174, { r: 10, cls: 'oi', shade: false });
  const conns = [['room 1'], ['room 1'], ['room 2'], [], ['room 1']][s];
  if (!conns.length) b += tag(422, 112, 'none · no leak', { tone: 'good', size: 10, anchor: 'middle' });
  conns.forEach((c, i) => { b += fx(s !== 1, chip(352, 50 + i * 44, 140, 34, c, { tone: 'accent', size: 10.5 })); });
  if (s === 2) b += chip(352, 100, 140, 34, 'room 1', { tone: 'ghost', size: 10.5 }) + cross(500, 117, 5);
  if (s === 4) b += tag(422, 180, 'StrictMode, dev only', { tone: 'muted', size: 9, anchor: 'middle' });
  return b;
}, [
  { title: 'Mount: render, then the effect', text: 'On the first render, React paints the screen and then runs the effect. useEffect(() => { connect(roomId); return () => disconnect(roomId); }, [roomId]) opens a connection to room 1.', rows: [['runs', 'after render'], ['connections', 'room 1']] },
  { title: 'Unrelated state: the effect is skipped', text: 'Some other state, like a counter, changes and the component renders again. React compares the dependency array [roomId] with the last render. roomId is still 1, so the effect does not run again.', rows: [['re-render', 'yes'], ['effect', 'skipped']] },
  { title: 'A dependency changes: cleanup, then the effect', text: 'roomId changes to 2. After the render, React first runs the cleanup from the last effect, which disconnects room 1, and then runs the effect again for room 2. Without the cleanup, room 1 would stay open and leak.', rows: [['cleanup', 'disconnect(room 1)'], ['effect', 'connect(room 2)']] },
  { title: 'Unmount: the last cleanup', text: 'When the component leaves the screen, React runs the cleanup one last time. No connection is left open.', rows: [['cleanup', 'disconnect(room 2)'], ['connections', 'none']] },
  { title: 'StrictMode runs it twice in development', text: 'In development, StrictMode mounts the component, runs the cleanup, and mounts it again. This is on purpose: if the cleanup is missing, you would see two connections. In production it runs once.', rows: [['dev only', 'effect, cleanup, effect'], ['production', 'once']] },
]);

export const bfs = stepper('Level-order traversal (BFS) with a queue', 560, 214, (s) => {
  const N: Record<number, [number, number]> = { 1: [120, 38], 2: [64, 104], 3: [176, 104], 4: [34, 172], 5: [94, 172], 6: [176, 172] };
  const edges: [number, number][] = [[1, 2], [1, 3], [2, 4], [2, 5], [3, 6]];
  const visited = [[], [1], [1, 2], [1, 2, 3], [1, 2, 3, 4, 5, 6]][s];
  const current = [0, 1, 2, 3, 0][s];
  const queue = [[1], [2, 3], [3, 4, 5], [4, 5, 6], []][s];
  let b = edges.map(([a, c]) => wire([N[a], N[c]], { tone: 'thin', head: false })).join('');
  for (const [k, [x, y]] of Object.entries(N)) {
    const n = Number(k);
    const cls = n === current ? 'acb' : visited.includes(n) ? 'gb' : 'o';
    b += (cls === 'acb' ? `<circle class="o" cx="${x}" cy="${y}" r="17"/>` : '') + `<circle class="${cls}" cx="${x}" cy="${y}" r="17"/>` + tag(x, y + 4, k, { size: 11, anchor: 'middle' });
  }
  b += tag(260, 34, 'queue (front → back)', { tone: 'muted', size: 9 }) + box(260, 40, 284, 48, { r: 8, cls: 'oi', shade: false });
  const added = [[1], [2, 3], [4, 5], [6], []][s];
  queue.forEach((q, i) => { b += fx(added.includes(q), chip(270 + i * 50, 50, 40, 28, String(q), { tone: i === 0 ? 'accent' : 'plain', size: 11 })); });
  if (!queue.length) b += tag(402, 70, 'empty · done', { tone: 'good', size: 10, anchor: 'middle' });
  b += tag(260, 124, 'visited, in order', { tone: 'muted', size: 9 }) + box(260, 130, 284, 48, { r: 8, cls: 'oi', shade: false });
  visited.forEach((v, i) => { b += chip(270 + i * 44, 140, 36, 28, String(v), { tone: 'good', size: 11 }); });
  if (s === 4) b += tag(260, 204, 'levels: [1] [2, 3] [4, 5, 6]', { tone: 'accent', size: 10 });
  return b;
}, [
  { title: 'Start with the root in the queue', text: 'BFS uses a queue, first in, first out. Put the root, 1, in the queue.', rows: [['queue', '[1]'], ['visited', '[]']] },
  { title: 'Take 1, add its children', text: 'Poll 1 from the front and visit it. Add its children, 2 and 3, to the back.', rows: [['queue', '[2, 3]'], ['visited', '[1]']] },
  { title: 'Take 2, add its children', text: 'Poll 2 and visit it. Add 4 and 5 to the back. They wait behind 3, so the tree is visited level by level.', rows: [['queue', '[3, 4, 5]'], ['visited', '[1, 2]']] },
  { title: 'Take 3, add its child', text: 'Poll 3 and add 6. Level 1 is finished. To group by level, read queue.size() at the start of each round and poll exactly that many.', rows: [['queue', '[4, 5, 6]'], ['visited', '[1, 2, 3]']] },
  { title: 'Leaves empty the queue', text: '4, 5 and 6 have no children, so the queue empties and BFS stops. Every node is visited once, so the time is O(n), and the queue holds at most one level, so the space is O(width).', rows: [['time', 'O(n)'], ['space', 'O(width of the tree)']] },
]);

export const twoPointers = stepper('Two pointers: find a pair that adds up to 10', 560, 180, (s) => {
  const arr = [1, 3, 4, 6, 8, 11];
  const L = [0, 0, 1, 1, 2][s];
  const R = [5, 4, 4, 3, 3][s];
  const sum = arr[L] + arr[R];
  let b = tag(70, 30, `sorted array · target 10`, { tone: 'muted', size: 9.5 });
  arr.forEach((v, i) => {
    const x = 70 + i * 70;
    const tone = s === 4 && (i === L || i === R) ? 'good' : i === L || i === R ? 'accent' : (i < L || i > R ? 'ghost' : 'plain');
    b += chip(x, 46, 60, 44, String(v), { tone, size: 14 }) + tag(x + 30, 106, String(i), { tone: 'muted', size: 9, anchor: 'middle' });
  });
  b += fx(true, tag(70 + L * 70 + 30, 128, 'L', { tone: 'accent', size: 13, anchor: 'middle', bold: true }) + tag(70 + R * 70 + 30, 128, 'R', { tone: 'accent', size: 13, anchor: 'middle', bold: true }));
  const verdict = sum > 10 ? 'too big → move R left' : sum < 10 ? 'too small → move L right' : 'found it';
  b += tag(280, 160, `${arr[L]} + ${arr[R]} = ${sum} · ${verdict}`, { tone: sum === 10 ? 'good' : 'accent', size: 11, anchor: 'middle' });
  return b;
}, [
  { title: 'Start at both ends', text: 'Because the array is sorted, put L at the smallest value and R at the largest. 1 + 11 = 12 is too big, so the only way to make it smaller is to move R left.', rows: [['L, R', '0, 5'], ['sum', '12 > 10']] },
  { title: 'Too small: move L right', text: '1 + 8 = 9 is too small. Moving R left would make it even smaller, so move L right to a bigger value.', rows: [['L, R', '0, 4'], ['sum', '9 < 10']] },
  { title: 'Too big again', text: '3 + 8 = 11 is too big, so move R left.', rows: [['L, R', '1, 4'], ['sum', '11 > 10']] },
  { title: 'Too small again', text: '3 + 6 = 9 is too small, so move L right.', rows: [['L, R', '1, 3'], ['sum', '9 < 10']] },
  { title: 'Found the pair', text: '4 + 6 = 10. Each step throws away one value for good, so the whole search is one pass: O(n) time and O(1) extra space, compared with O(n²) for checking every pair.', rows: [['pair', 'indexes 2 and 3'], ['time', 'O(n)'], ['space', 'O(1)']] },
]);
