import { box } from '../art/draw';
import { chip, cross, db, fx, stepper, tag, tick, tok, wire, type Pt } from './kit';

export const circuitBreaker = stepper('A circuit breaker between two services', 560, 214, (s) => {
  const state = ['CLOSED', 'OPEN', 'OPEN', 'HALF_OPEN', 'CLOSED'][s];
  let b = chip(16, 82, 98, 46, 'Order service', { size: 10 }) + chip(446, 82, 98, 46, 'Payment', { sub: s === 1 || s === 2 ? 'failing' : 'service', tone: s === 1 || s === 2 ? 'bad' : 'plain', size: 10 });
  b += box(150, 48, 260, 120, { r: 12 }) + tag(162, 66, 'circuit breaker', { tone: 'muted', size: 9 });
  ['CLOSED', 'OPEN', 'HALF_OPEN'].forEach((st, i) => {
    const x = [162, 236, 300][i];
    const w = [66, 56, 98][i];
    const on = st === state;
    b += chip(x, 76, w, 24, st, { tone: on ? (st === 'OPEN' ? 'bad' : st === 'CLOSED' ? 'good' : 'accent') : 'ghost', size: 9 });
  });
  const win = [
    [1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
    [1, 0, 0, 1, 0, 0, 1, 0, 1, 0],
    [1, 0, 0, 1, 0, 0, 1, 0, 1, 0],
    [1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ][s];
  b += tag(162, 122, s === 3 ? 'trial calls' : 'last 10 calls', { tone: 'muted', size: 8.5 });
  win.forEach((ok, i) => { b += `<rect class="${ok ? 'g' : 'r'}" x="${162 + i * 22}" y="130" width="16" height="16" rx="3"/>`; });
  const rate = ['20% failed', '60% failed > 50%', 'calls blocked', '3 of 3 passed', '0% failed'][s];
  b += tag(398, 160, rate, { tone: s === 1 ? 'bad' : s === 3 || s === 4 ? 'good' : 'muted', size: 9, anchor: 'end' });
  const go: Pt[] = [[114, 100], [150, 100]];
  const through: Pt[] = [[410, 100], [446, 100]];
  b += wire(go, { tone: s === 2 ? 'thin' : 'flow' }) + wire(through, { tone: s === 2 ? 'ghost' : s === 1 ? 'bad' : 'flow' });
  if (s !== 2) b += tok([...go, [410, 100], [446, 100]], 1.8);
  if (s === 2) b += fx(true, chip(150, 180, 260, 28, 'fallback: "try again later"', { tone: 'accent', size: 9.5 })) + wire([[150, 194], [64, 194], [64, 130]], { tone: 'flow' }) + tag(430, 200, 'waits 60 s', { tone: 'muted', size: 9 });
  if (s === 1) b += cross(470, 100, 7);
  return b;
}, [
  { title: 'CLOSED: calls go through', text: 'Normally the breaker is CLOSED. Every call goes to the payment service, and the breaker records the result in a sliding window, here the last 10 calls. 2 of 10 failed, so it stays closed.', rows: [['state', 'CLOSED'], ['failure rate', '20%']] },
  { title: 'Too many failures: it opens', text: 'The payment service starts failing. 6 of the last 10 calls failed, which crosses the threshold of 50%, the Resilience4j default. The breaker trips to OPEN.', rows: [['failure rate', '60%'], ['threshold', '50%'], ['state', 'OPEN']] },
  { title: 'OPEN: fail fast with a fallback', text: 'While OPEN, the breaker does not call the payment service at all. Calls fail at once and get the fallback, like a cached value or "try again later". Our threads stop piling up, and the sick service gets time to recover. It stays open for waitDurationInOpenState, 60 seconds by default.', rows: [['calls to payment', 'none'], ['wait', '60 s']] },
  { title: 'HALF_OPEN: a few trial calls', text: 'After the wait, the breaker lets a limited number of trial calls through (10 by default in Resilience4j). Here all of them succeed.', rows: [['state', 'HALF_OPEN'], ['trial calls', 'all passed']] },
  { title: 'Back to CLOSED, or OPEN again', text: 'The trials passed, so the breaker closes and normal traffic flows. If the trials had failed, it would go back to OPEN for another wait. Retries with backoff, timeouts and a bulkhead work together with it.', rows: [['state', 'CLOSED'], ['if trials fail', 'OPEN again']] },
]);

export const saga = stepper('A Saga that fails at the inventory step', 560, 212, (s) => {
  const svc = (x: number, name: string, status: string, tone: 'plain' | 'accent' | 'bad' | 'good') =>
    chip(x, 26, 164, 40, name, { tone: tone === 'plain' ? 'plain' : tone, size: 10.5 }) + chip(x + 14, 78, 136, 26, status, { tone: status === '–' ? 'ghost' : 'inset', size: 9.5 });
  const order = ['PENDING', 'PENDING', 'PENDING', 'PENDING', 'CANCELLED'][s];
  const pay = ['–', 'charged ₹500', 'charged ₹500', 'refunded ₹500', 'refunded ₹500'][s];
  const inv = ['–', '–', 'out of stock', 'out of stock', 'out of stock'][s];
  let b = svc(16, 'Order service', `order #81 ${order}`, s === 0 || s === 4 ? 'accent' : 'plain');
  b += svc(198, 'Payment service', pay, s === 1 ? 'accent' : s === 3 ? 'accent' : 'plain');
  b += svc(380, 'Inventory service', inv, s === 2 ? 'bad' : 'plain');
  b += wire([[16, 152], [544, 152]], { tone: 'ghost', head: false }) + tag(16, 172, 'events on Kafka', { tone: 'muted', size: 9 });
  const ev = [
    { name: 'OrderCreated', from: 98, to: 280, tone: 'accent' as const },
    { name: 'PaymentDone', from: 280, to: 462, tone: 'accent' as const },
    { name: 'InventoryFailed', from: 462, to: 280, tone: 'bad' as const },
    { name: 'PaymentRefunded', from: 280, to: 98, tone: 'accent' as const },
    null,
  ][s];
  if (ev) {
    const mid = (ev.from + ev.to) / 2;
    b += wire([[ev.from, 104], [ev.from, 152], [ev.to, 152], [ev.to, 106]], { tone: ev.tone === 'bad' ? 'bad' : 'flow' });
    b += tok([[ev.from, 104], [ev.from, 152], [ev.to, 152], [ev.to, 106]], 2);
    b += fx(true, chip(mid - 62, 140, 124, 24, ev.name, { tone: ev.tone, size: 9.5 }));
  }
  if (s === 4) b += tag(280, 196, 'every step is undone by a new action, not a rollback', { tone: 'accent', size: 9.5, anchor: 'middle' }) + tick(110, 91);
  return b;
}, [
  { title: 'Step 1: the order is created as PENDING', text: 'The Order service saves order #81 with status PENDING in its own database, in its own local transaction, and publishes OrderCreated.', rows: [['order', 'PENDING'], ['committed', 'in the order DB']] },
  { title: 'Step 2: the payment is taken', text: 'The Payment service consumes OrderCreated, charges ₹500 and commits in its own database. Then it publishes PaymentDone.', rows: [['payment', 'charged'], ['committed', 'in the payment DB']] },
  { title: 'Step 3: inventory fails', text: 'The Inventory service consumes PaymentDone, but the item is out of stock. It cannot do its part, so it publishes InventoryFailed. The payment is already committed, so there is nothing to roll back in the usual sense.', rows: [['inventory', 'failed'], ['payment', 'still charged']] },
  { title: 'Step 4: the compensating action', text: 'The Payment service consumes InventoryFailed and runs its compensating action: a refund. A compensation is a new business action, not a database rollback, because the charge was already committed. Then it publishes PaymentRefunded.', rows: [['payment', 'refunded'], ['compensation', 'a new action']] },
  { title: 'Step 5: the order is cancelled', text: 'The Order service consumes PaymentRefunded and sets the order to CANCELLED. For a short time the data was inconsistent, which is why status fields like PENDING exist. This is choreography: no central boss, each service reacts to events.', rows: [['order', 'CANCELLED'], ['style', 'choreography']] },
]);

export const kafkaGroup = stepper('Four partitions shared by one consumer group', 560, 232, (s) => {
  let b = tag(16, 22, 'orders topic', { tone: 'muted', size: 9 });
  const py = (p: number) => 36 + p * 42;
  for (let p = 0; p < 4; p++) {
    b += tag(16, py(p) + 11, `P${p}`, { size: 10 });
    for (let i = 0; i < 8; i++) b += `<rect class="${i < 5 + (p % 2) ? 'o' : 'ghost'}" x="${40 + i * 16}" y="${py(p)}" width="14" height="14" rx="2"/>`;
  }
  const cons = ['A', 'B', 'C', 'D', 'E'];
  const visible = [2, 3, 5, 5, 5][s];
  const cy = (i: number) => 30 + i * 38;
  b += `<rect class="ghost" x="300" y="18" width="110" height="${visible * 38 + 14}" rx="10"/>` + tag(300, 12, 'group "billing"', { tone: 'muted', size: 9 });
  const assign: number[][] = [
    [0, 0, 1, 1],
    [0, 0, 1, 2],
    [0, 1, 2, 3],
    [0, 4, 2, 3],
    [0, 4, 2, 3],
  ][s];
  for (let i = 0; i < visible; i++) {
    const dead = s >= 3 && i === 1;
    const idle = !dead && !assign.includes(i);
    b += fx((s === 1 && i === 2) || (s === 2 && i >= 3), chip(318, cy(i), 76, 28, idle ? `${cons[i]} · idle` : `consumer ${cons[i]}`, { tone: dead || idle ? 'ghost' : 'plain', size: 9.5 }));
    if (dead) b += cross(406, cy(i) + 14, 5);
  }
  assign.forEach((c, p) => {
    const changed = (s === 1 && p === 3) || (s === 2 && p >= 1) || (s === 3 && p === 1);
    b += wire([[170, py(p) + 7], [240, py(p) + 7], [240, cy(c) + 14], [318, cy(c) + 14]], { tone: changed ? 'flow' : 'thin' });
  });
  if (s === 4) {
    b += `<rect class="ghost" x="436" y="70" width="112" height="70" rx="10"/>` + tag(436, 64, 'group "analytics"', { tone: 'muted', size: 9 });
    b += fx(true, chip(452, 92, 80, 28, 'consumer X', { tone: 'accent', size: 9.5 }));
    for (let p = 0; p < 4; p++) b += wire([[170, py(p) + 4], [228, py(p) + 4], [228, 206], [492, 206], [492, 122]], { tone: 'ghost', head: p === 3 });
    b += tag(492, 226, 'gets every message again', { tone: 'accent', size: 9, anchor: 'middle' });
  }
  if (s === 1 || s === 3) b += tag(16, 214, 'rebalance: partitions handed out again', { tone: 'accent', size: 9 });
  return b;
}, [
  { title: 'Two consumers share four partitions', text: 'Consumers with the same groupId form a group and share the partitions. Each partition goes to exactly one consumer of the group, so A reads P0 and P1, and B reads P2 and P3. Order inside each partition is kept.', rows: [['consumer A', 'P0, P1'], ['consumer B', 'P2, P3']] },
  { title: 'A third consumer joins: rebalance', text: 'Consumer C joins, so Kafka runs a rebalance and hands out the partitions again. Consumption pauses for a moment while this happens. Now C takes over one partition.', rows: [['consumer C', 'P3'], ['during rebalance', 'short pause']] },
  { title: 'More consumers than partitions', text: 'With 5 consumers and 4 partitions, one consumer gets nothing and sits idle. The number of partitions is the limit for parallel work in one group.', rows: [['active', '4 of 5'], ['idle', 'consumer E']] },
  { title: 'A consumer crashes', text: 'Consumer B crashes. After its session times out, Kafka rebalances, and the idle consumer E takes P1. It continues from the last committed offset of P1, so messages after that offset may be processed again.', rows: [['P1', 'moved to E'], ['restarts from', 'last committed offset']] },
  { title: 'Another group gets everything again', text: 'A different group, "analytics", reads the same topic on its own. It keeps its own offsets and gets every message, like one newspaper delivered to two houses.', rows: [['groups', 'independent'], ['analytics gets', 'all 4 partitions']] },
]);

export const requestReply = stepper('Getting the hardware\'s reply back over Kafka', 560, 238, (s) => {
  let b = `<rect class="ghost" x="12" y="18" width="190" height="210" rx="12"/>` + tag(12, 12, 'central server (Azure)', { tone: 'muted', size: 9 });
  b += `<rect class="ghost" x="364" y="18" width="184" height="210" rx="12"/>` + tag(364, 12, 'local server (plant 101)', { tone: 'muted', size: 9 });
  b += chip(24, 32, 166, 34, 'API · POST /command', { size: 9.5, tone: s === 0 || s === 4 || s === 5 ? 'accent' : 'plain' });
  b += box(24, 82, 166, 74, { r: 8, cls: 'oi', shade: false }) + tag(34, 98, 'pending map', { tone: 'muted', size: 9 });
  if (s >= 0 && s <= 3) b += fx(s === 0, chip(34, 108, 146, 30, '7f3a → future', { tone: s === 0 ? 'accent' : 'plain', size: 10 }));
  if (s >= 4) b += chip(34, 108, 146, 30, 'removed', { tone: 'ghost', size: 9.5 });
  b += chip(24, 176, 166, 34, 'reply consumer', { size: 9.5, tone: s === 4 ? 'accent' : 'plain' });
  b += chip(222, 58, 122, 32, 'plant-101 topic', { size: 9, tone: s === 1 ? 'accent' : 'inset' });
  b += chip(222, 176, 122, 32, 'reply topic', { size: 9, tone: s === 3 ? 'accent' : 'inset' });
  b += chip(378, 56, 156, 36, 'consumer · producer', { size: 9.5, tone: s === 2 || s === 3 ? 'accent' : 'plain' });
  b += chip(378, 126, 156, 40, 'bag counter', { sub: s >= 2 ? 'result: OK' : 'hardware', size: 10, tone: s === 2 ? 'accent' : 'plain' });
  const p1: Pt[] = [[190, 49], [206, 49], [206, 74], [222, 74]];
  const p2: Pt[] = [[344, 74], [378, 74]];
  const p3: Pt[] = [[456, 92], [456, 126]];
  const p4: Pt[] = [[534, 74], [540, 74], [540, 192], [344, 192]];
  const p5: Pt[] = [[222, 192], [190, 192]];
  const p6: Pt[] = [[107, 176], [107, 138]];
  b += wire(p1, { tone: s === 1 ? 'flow' : 'thin' }) + wire(p2, { tone: s === 2 ? 'flow' : 'thin' }) + wire(p3, { tone: s === 2 ? 'flow' : 'thin' });
  b += wire(p4, { tone: s === 3 ? 'flow' : 'thin' }) + wire(p5, { tone: s === 4 ? 'flow' : 'thin' });
  if (s === 0) b += tag(107, 76, 'get(10, SECONDS) waits', { tone: 'accent', size: 8.5, anchor: 'middle' });
  if (s === 1) b += tok(p1, 1.2) + tag(283, 110, '{ id: 7f3a, cmd }', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 2) b += tok([...p2, [456, 74], [456, 92], [456, 126]], 1.6);
  if (s === 3) b += tok(p4, 1.6) + tag(456, 214, '{ id: 7f3a, OK }', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 4) b += tok(p5, 0.9) + wire(p6, { tone: 'flow' }) + tick(178, 49) + tag(107, 76, 'complete(result) → 200', { tone: 'good', size: 8.5, anchor: 'middle' });
  if (s === 5) b += cross(178, 49, 5) + tag(107, 76, '10 s, no reply → timeout', { tone: 'bad', size: 8.5, anchor: 'middle' });
  return b;
}, [
  { title: 'Create an ID and a future', text: 'The operator sends a command from the central UI. The API creates a unique correlation ID, 7f3a, and a CompletableFuture, and puts them in a ConcurrentHashMap with the ID as the key. The request thread then waits on the future with a 10 second timeout.', rows: [['correlation ID', '7f3a'], ['map', '7f3a → future'], ['timeout', '10 s']] },
  { title: 'Send the command to the plant\'s topic', text: 'The command is produced to the topic of that plant, with the correlation ID inside the message. From central to the plant, Kafka is the only path.', rows: [['topic', 'plant-101'], ['message', '{ id: 7f3a, cmd }']] },
  { title: 'The local server talks to the hardware', text: 'The plant\'s local server consumes the command and sends it to the bag counter, which returns its result.', rows: [['hardware result', 'OK']] },
  { title: 'The reply goes back with the same ID', text: 'The local server produces the result to the reply topic with the same correlation ID. A reply usually takes 5 to 7 seconds, mostly the network trip between Azure and the plant.', rows: [['topic', 'reply'], ['message', '{ id: 7f3a, OK }']] },
  { title: 'Match the reply and complete the future', text: 'The central reply consumer reads the message, removes 7f3a from the map and completes its future with the result. The waiting API thread wakes up and returns the real hardware result to the UI.', rows: [['map', '7f3a removed'], ['API', '200 with the real result']] },
  { title: 'No reply in 10 seconds', text: 'If no reply arrives in time, the future times out, the entry is removed from the map so it does not leak, and the API returns a timeout error. If central runs more than one instance, the reply must reach the instance that holds the future, which is a known limit of this design.', rows: [['after 10 s', 'TimeoutException'], ['map entry', 'removed']] },
]);

export const cacheAside = stepper('Cache-aside: read through Redis, write to the database', 560, 204, (s) => {
  let b = chip(16, 80, 116, 46, 'UserService', { size: 10.5, tone: 'plain' });
  b += chip(232, 26, 150, 46, 'Redis', { sub: s === 0 || s === 4 ? 'user:42 missing' : s === 3 ? 'user:42 deleted' : 'user:42 · TTL 10 min', size: 10.5, tone: s === 2 ? 'good' : s === 0 || s === 4 ? 'bad' : 'plain' });
  b += db(470, 96, 64, 66, 'MySQL');
  const toR: Pt[] = [[132, 92], [180, 92], [180, 50], [232, 50]];
  const toDb: Pt[] = [[132, 112], [470, 112]];
  const fill: Pt[] = [[470, 124], [400, 124], [400, 60], [382, 60]];
  b += wire(toR, { tone: s === 0 || s === 2 || s === 4 ? 'flow' : s === 3 ? 'bad' : 'thin' });
  b += wire(toDb, { tone: s === 1 || s === 3 ? 'flow' : 'ghost' });
  if (s === 0) b += tok(toR, 1.1) + cross(306, 84, 5) + tag(306, 100, 'miss', { tone: 'bad', size: 9, anchor: 'middle' });
  if (s === 1) b += tok(toDb, 1.4) + wire(fill, { tone: 'flow' }) + tok(fill, 1.2, 0.7) + tag(300, 134, 'SELECT … WHERE id = 42', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 2) b += tok(toR, 1.1) + tick(306, 90) + tag(300, 134, 'hit · no database call', { tone: 'good', size: 9, anchor: 'middle' });
  if (s === 3) b += tok(toDb, 1.4) + tag(300, 134, '1. UPDATE users …', { tone: 'accent', size: 9, anchor: 'middle' }) + tag(170, 42, '2. DEL', { tone: 'bad', size: 9, anchor: 'middle' });
  if (s === 4) b += tok(toR, 1.1) + tag(300, 134, 'miss → load the fresh row again', { tone: 'accent', size: 9, anchor: 'middle' });
  return b;
}, [
  { title: 'Read: check Redis first', text: 'For getUser(42), the app checks Redis for the key user:42. It is not there, so this is a cache miss.', rows: [['key', 'user:42'], ['result', 'miss']] },
  { title: 'Miss: load from the database, then fill the cache', text: 'The app reads the row from MySQL, stores it in Redis with a TTL, here 10 minutes, and returns it. This first read is slow, which is why cache-aside is also called lazy loading.', rows: [['DB call', 'yes'], ['cache filled', 'TTL 10 min']] },
  { title: 'Next read: a hit', text: 'The next getUser(42) finds the key in Redis and returns at once. The database is not touched.', rows: [['result', 'hit'], ['DB call', 'none']] },
  { title: 'Write: update the database, then delete the key', text: 'On an update, the app writes to MySQL first and then deletes user:42 from Redis. It does not write the new value into the cache, because two parallel writes could leave old data there.', rows: [['order', 'DB first, then DEL'], ['cache value', 'removed']] },
  { title: 'The next read loads fresh data', text: 'The next read misses again and reloads the new row. The TTL is the safety net for any rare case where a stale value slips in.', rows: [['result', 'miss, then fresh value'], ['safety net', 'TTL']] },
]);

export const tokenBucket = stepper('Token bucket: 5 tokens, 1 new token per second', 560, 210, (s) => {
  const tokens = [5, 0, 0, 2, 3][s];
  let b = `<path class="sh" transform="translate(3 3)" d="M200 70L216 182H344L360 70Z"/>` + `<path class="o" d="M200 70L216 182H344L360 70Z"/>`;
  b += tag(280, 58, 'bucket · max 5', { tone: 'muted', size: 9, anchor: 'middle' });
  b += wire([[280, 20], [280, 52]], { tone: 'flow' }) + tag(290, 30, '+1 token / second', { tone: 'accent', size: 9 });
  for (let i = 0; i < 5; i++) {
    const x = 236 + (i % 3) * 30 + (i >= 3 ? 15 : 0);
    const y = 160 - Math.floor(i / 3) * 30;
    b += i < tokens ? `<circle class="y" cx="${x}" cy="${y}" r="10"/>` : `<circle class="ghost" cx="${x}" cy="${y}" r="10"/>`;
  }
  const reqs = [0, 5, 1, 2, 0][s];
  for (let i = 0; i < reqs; i++) b += fx(true, chip(16, 30 + i * 30, 70, 24, `req ${s === 2 ? 6 : s === 3 ? 7 + i : i + 1}`, { tone: s === 2 ? 'bad' : 'accent', size: 9.5 }));
  if (reqs) b += wire([[86, 100], [196, 100]], { tone: s === 2 ? 'bad' : 'flow' }) + tok([[86, 100], [196, 100]], 1);
  if (s === 1 || s === 3) b += wire([[364, 100], [420, 100]], { tone: 'good' }) + chip(424, 82, 120, 36, 'API', { sub: s === 1 ? '5 allowed' : '2 allowed', tone: 'good', size: 10 });
  if (s === 2) b += wire([[364, 100], [420, 100]], { tone: 'bad' }) + chip(424, 82, 120, 36, '429', { sub: 'Retry-After: 1', tone: 'bad', size: 11 });
  if (s === 0) b += tag(452, 104, 'quiet', { tone: 'muted', size: 9.5, anchor: 'middle' });
  if (s === 4) b += tag(452, 96, 'average: 1 per second', { tone: 'accent', size: 9.5, anchor: 'middle' }) + tag(452, 112, 'bursts: up to 5', { tone: 'accent', size: 9.5, anchor: 'middle' });
  return b;
}, [
  { title: 'The bucket starts full', text: 'The bucket holds at most 5 tokens, and 1 new token drops in every second. Every request must take one token to pass.', rows: [['tokens', '5 of 5'], ['refill', '1 per second']] },
  { title: 'A burst of 5 passes at once', text: 'Five requests arrive together. Each takes a token, so all five pass, and the bucket is empty. This is why a token bucket allows small bursts.', rows: [['allowed', '5'], ['tokens left', '0']] },
  { title: 'The 6th request is rejected', text: 'Request 6 arrives in the same second. There is no token, so it gets 429 Too Many Requests with a Retry-After header.', rows: [['request 6', '429'], ['header', 'Retry-After: 1']] },
  { title: 'Tokens come back over time', text: 'Two seconds later, 2 tokens have dropped in, so the next 2 requests pass.', rows: [['after 2 s', '2 tokens'], ['allowed', '2']] },
  { title: 'Bursts allowed, average controlled', text: 'Over time, the client cannot do more than 1 request per second on average, but it can burst up to 5. Unlike a fixed window, there is no double burst at the edge of a minute. In Java, Bucket4j implements it, and Redis can hold the bucket for many servers.', rows: [['average', '1 per second'], ['max burst', '5']] },
]);

export const ragPipeline = stepper('RAG: from documents to a grounded answer', 560, 228, (s) => {
  let b = tag(16, 16, 'ingestion (once)', { tone: 'muted', size: 9 }) + tag(16, 106, 'every question', { tone: 'muted', size: 9 });
  b += chip(16, 24, 102, 36, 'refund-policy.pdf', { size: 8.5, tone: s === 0 ? 'accent' : 'plain' });
  b += chip(134, 24, 104, 36, 'chunks', { sub: '~500 tokens each', size: 9.5, tone: s === 0 ? 'accent' : 'plain' });
  b += chip(254, 24, 116, 36, 'embedding model', { size: 9.5, tone: s === 1 || s === 2 ? 'accent' : 'plain' });
  b += db(470, 54, 64, 66, 'vector store');
  b += chip(16, 114, 150, 36, '"How long is the refund?"', { size: 8.5, tone: s === 2 ? 'accent' : 'plain' });
  b += wire([[118, 42], [134, 42]], { tone: s === 0 ? 'flow' : 'thin' }) + wire([[238, 42], [254, 42]], { tone: s === 1 ? 'flow' : 'thin' });
  b += wire([[370, 42], [502, 42], [502, 46]], { tone: s === 1 ? 'flow' : 'thin' });
  b += wire([[166, 132], [312, 132], [312, 60]], { tone: s === 2 ? 'flow' : 'ghost' });
  b += wire([[370, 52], [384, 52], [384, 96], [470, 96]], { tone: s === 2 || s === 3 ? 'flow' : 'ghost' });
  b += chip(16, 178, 120, 36, 'top 4 chunks', { size: 9.5, tone: s === 3 ? 'accent' : s > 3 ? 'plain' : 'ghost' });
  b += chip(152, 178, 170, 36, 'prompt', { sub: 'rules + chunks + question', size: 9.5, tone: s === 4 ? 'accent' : 'ghost' });
  b += chip(338, 178, 64, 36, 'LLM', { size: 10, tone: s === 4 ? 'accent' : 'ghost' });
  b += chip(418, 178, 126, 36, '"30 days" + source', { size: 9, tone: s === 4 ? 'good' : 'ghost' });
  b += wire([[502, 136], [502, 160], [76, 160], [76, 178]], { tone: s === 3 ? 'flow' : 'ghost' });
  b += wire([[136, 196], [152, 196]], { tone: s === 4 ? 'flow' : 'ghost' }) + wire([[322, 196], [338, 196]], { tone: s === 4 ? 'flow' : 'ghost' }) + wire([[402, 196], [418, 196]], { tone: s === 4 ? 'flow' : 'ghost' });
  if (s === 0) b += tok([[118, 42], [134, 42]], 0.8);
  if (s === 1) b += tok([[238, 42], [254, 42], [370, 42], [502, 42]], 1.6) + tag(436, 32, '[0.12, -0.4, …]', { tone: 'accent', size: 8.5, anchor: 'middle' });
  if (s === 2) b += tok([[166, 132], [312, 132], [312, 60]], 1.4);
  if (s === 3) b += tok([[502, 136], [502, 160], [76, 160], [76, 178]], 1.6) + tag(300, 152, 'closest by meaning, not by keyword', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 4) b += tok([[136, 196], [152, 196], [322, 196], [338, 196], [402, 196], [418, 196]], 1.8);
  return b;
}, [
  { title: 'Split the documents into chunks', text: 'Ingestion happens before any question. Each document is split into small chunks, with a little overlap between them, so that each chunk is about one idea and fits in the prompt.', rows: [['chunk size', 'about 500 tokens'], ['overlap', 'small, to keep context']] },
  { title: 'Embed the chunks and store them', text: 'Each chunk goes through an embedding model, which turns the text into a vector of numbers that captures its meaning. The vectors and the chunk text are stored in a vector store like pgvector.', rows: [['each chunk', 'becomes a vector'], ['stored in', 'vector store']] },
  { title: 'Embed the question with the same model', text: 'When a user asks a question, it is embedded with the same embedding model. A different model would produce vectors that cannot be compared.', rows: [['question', 'becomes a vector'], ['model', 'must be the same']] },
  { title: 'Find the closest chunks', text: 'The vector store runs a similarity search and returns the top K chunks, here 4, whose meaning is closest to the question.', rows: [['top K', '4'], ['match by', 'meaning']] },
  { title: 'Build the prompt and generate', text: 'The prompt has the rules, the 4 chunks and the question. The rules tell the LLM to answer only from the given context and to say "I don\'t know" otherwise. The answer is grounded in your data and can cite the source.', rows: [['prompt', 'rules + chunks + question'], ['answer', 'from your data, with source']] },
]);
