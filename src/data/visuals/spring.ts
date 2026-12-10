import { box } from '../art/draw';
import { chip, cross, db, fx, stepper, tag, tick, tok, wire, type Pt } from './kit';

export const transactionalProxy = stepper('What the proxy does around a @Transactional method', 560, 240, (s) => {
  const inP: Pt[] = [[98, 112], [146, 112]];
  const toT: Pt[] = [[246, 112], [282, 112]];
  const back1: Pt[] = [[282, 128], [246, 128]];
  const back2: Pt[] = [[146, 128], [98, 128]];
  const sql: Pt[] = [[402, 104], [466, 104]];
  const ctl: Pt[] = [[196, 142], [196, 214], [496, 214], [496, 166]];
  let b = '';
  b += chip(14, 96, 84, 46, 'Controller', { sub: 'calls place()', size: 10 });
  b += `<rect class="${s === 0 ? 'acs' : 'ac'}" x="128" y="44" width="292" height="154" rx="14"/>`;
  b += tag(128, 36, 'proxy · made by Spring AOP', { tone: 'accent', size: 9.5 });
  b += chip(146, 92, 100, 50, 'interceptor', { sub: 'begin · commit', size: 9.5, tone: s >= 1 && s <= 4 ? 'accent' : 'plain' });
  b += chip(282, 82, 120, 62, 'OrderService', { sub: 'your real code', size: 10.5, tone: s === 2 ? 'accent' : s === 4 ? 'bad' : 'plain' });
  b += db(466, 84, 60, 58, 'MySQL');

  const state = ['no transaction yet', 'tx active · bound to this thread', 'tx active · INSERT sent', 'committed', 'rolled back', 'no new transaction'][s];
  b += tag(146, 70, state, { tone: s === 3 ? 'good' : s === 4 ? 'bad' : 'muted', size: 9 });

  if (s === 0) b += wire(inP, { tone: 'thin' }) + tag(14, 168, 'injected bean', { tone: 'accent', size: 9 }) + tag(14, 181, '= the proxy', { tone: 'accent', size: 9 });
  if (s === 1) b += wire(inP, { tone: 'flow' }) + tok(inP, 1.2) + wire(ctl, { tone: 'flow' }) + tok(ctl, 2.2, 0.3) + tag(320, 208, 'BEGIN · autocommit off', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 2) b += wire(inP) + wire(toT, { tone: 'flow' }) + tok(toT, 1) + wire(sql, { tone: 'flow' }) + tok(sql, 1.2, 0.4) + tag(444, 122, 'INSERT', { tone: 'accent', size: 9, anchor: 'middle' }) + tag(320, 228, 'not committed yet', { tone: 'muted', size: 9, anchor: 'middle' });
  if (s === 3) b += wire(back1, { tone: 'flow' }) + tok(back1, 1) + wire(back2, { tone: 'flow' }) + tok(back2, 1, 0.5) + wire(ctl, { tone: 'good' }) + tag(320, 208, 'COMMIT', { tone: 'good', size: 9.5, anchor: 'middle' }) + tick(470, 186);
  if (s === 4) b += cross(390, 90, 6) + wire(back1, { tone: 'bad' }) + wire(back2, { tone: 'bad' }) + wire(ctl, { tone: 'bad' }) + tag(320, 208, 'ROLLBACK', { tone: 'bad', size: 9.5, anchor: 'middle' }) + tag(14, 168, 'exception goes', { tone: 'bad', size: 9 }) + tag(14, 181, 'back to caller', { tone: 'bad', size: 9 });
  if (s === 5) {
    b += wire(inP) + wire(toT);
    b += fx(true, `<path class="acs" d="M300 82C300 54 384 54 384 80"/>`) + wire([[384, 72], [384, 81]], { tone: 'accent' });
    b += tag(342, 77, 'this.saveAudit()', { tone: 'accent', size: 9, anchor: 'middle' });
    b += tag(146, 186, 'REQUIRES_NEW on saveAudit() is ignored', { tone: 'bad', size: 9 });
  }
  return b;
}, [
  {
    title: 'Spring injects a proxy, not your class',
    text: 'When a bean has @Transactional methods, Spring does not inject your OrderService directly. It creates a proxy, a subclass made by CGLIB, and injects that. This is a Spring AOP proxy inside your own application. It is not a reverse proxy like Nginx, which sits in front of servers.',
    rows: [['injected object', 'OrderService$$SpringCGLIB'], ['your class', 'sits behind the proxy']],
  },
  {
    title: 'The proxy begins a transaction',
    text: 'The controller calls place(). The call lands on the proxy first. Its TransactionInterceptor takes a connection from the pool, turns autocommit off, and ties the transaction to the current thread.',
    rows: [['connection', 'taken from the pool'], ['autocommit', 'off'], ['tied to', 'the current thread']],
  },
  {
    title: 'Your method runs inside it',
    text: 'Now the proxy calls your real place() method. Your repository calls use the same connection, so the INSERT goes to the database inside the open transaction. Nothing is committed yet.',
    rows: [['SQL sent', 'INSERT INTO orders …'], ['committed', 'not yet']],
  },
  {
    title: 'A normal return means commit',
    text: 'Your method returns without an exception. The proxy commits the transaction, gives the connection back to the pool, and returns your result to the controller.',
    rows: [['outcome', 'COMMIT'], ['connection', 'back to the pool']],
  },
  {
    title: 'A RuntimeException means rollback',
    text: 'If a RuntimeException or an Error comes out of your method, the proxy rolls back and throws the exception again to the caller. A checked exception, like IOException, commits by default, unless you add rollbackFor. And if you catch the exception inside your method, the proxy never sees it, so it commits.',
    rows: [['RuntimeException, Error', 'rollback'], ['checked exception', 'commit by default'], ['caught inside', 'commit']],
  },
  {
    title: 'this.method() skips the proxy',
    text: 'If place() calls this.saveAudit(), that call goes straight to your own object. It never passes through the proxy, so the @Transactional settings on saveAudit, like REQUIRES_NEW, are ignored. The same is true for @Async and @Cacheable. Move saveAudit() to another bean so that the call goes through its proxy.',
    rows: [['call path', 'inside the object, no proxy'], ['fix', 'move it to another bean']],
  },
]);

export const requestFlow = stepper('One request through Spring Boot', 560, 252, (s) => {
  const c2f: Pt[] = [[90, 48], [112, 48]];
  const f2d: Pt[] = [[208, 48], [232, 48]];
  const d2h: Pt[] = [[364, 42], [398, 42]];
  const h2d: Pt[] = [[398, 56], [364, 56]];
  const d2c: Pt[] = [[298, 66], [298, 104], [176, 104], [176, 150]];
  const c2s: Pt[] = [[226, 168], [252, 168]];
  const s2r: Pt[] = [[374, 168], [400, 168]];
  const r2db: Pt[] = [[500, 168], [516, 168]];
  const out1: Pt[] = [[126, 176], [96, 176]];
  const out2: Pt[] = [[52, 150], [52, 66]];
  let b = '';
  b += chip(16, 30, 74, 36, 'Client', { tone: s === 0 || s === 4 ? 'accent' : 'plain', size: 10 });
  b += chip(112, 30, 96, 36, 'Filters', { sub: 'security · CORS', size: 10, tone: s === 0 ? 'accent' : 'plain' });
  b += chip(232, 30, 132, 36, 'DispatcherServlet', { size: 10, tone: s === 1 ? 'accent' : 'plain' });
  b += chip(398, 30, 146, 36, 'HandlerMapping', { sub: 'URL → method', size: 10, tone: s === 1 ? 'accent' : 'plain' });
  b += chip(16, 150, 80, 36, 'Jackson', { sub: 'JSON ⇄ Java', size: 10, tone: s === 2 || s === 4 ? 'accent' : 'plain' });
  b += chip(126, 150, 100, 36, 'Controller', { size: 10, tone: s === 2 ? 'accent' : 'plain' });
  b += chip(252, 150, 122, 36, 'Service', { sub: '@Transactional proxy', size: 10, tone: s === 3 ? 'accent' : 'plain' });
  b += chip(400, 150, 100, 36, 'Repository', { size: 10, tone: s === 3 ? 'accent' : 'plain' });
  b += db(518, 146, 30, 44);

  b += wire(c2f, { tone: s === 0 ? 'flow' : 'thin' }) + wire(f2d, { tone: s === 1 ? 'flow' : 'thin' });
  b += wire(d2h, { tone: s === 1 ? 'flow' : 'thin' }) + wire(h2d, { tone: 'thin' });
  b += wire(d2c, { tone: s === 2 ? 'flow' : 'thin' });
  b += wire(c2s, { tone: s === 3 ? 'flow' : 'thin' }) + wire(s2r, { tone: s === 3 ? 'flow' : 'thin' }) + wire(r2db, { tone: s === 3 ? 'flow' : 'thin', head: false });
  b += wire(out1, { tone: s === 4 ? 'flow' : 'ghost' }) + wire(out2, { tone: s === 4 ? 'flow' : 'ghost' });

  if (s === 0) b += tok(c2f, 0.9) + tag(112, 86, 'JWT checked here', { tone: 'accent', size: 9 });
  if (s === 1) b += tok([...f2d, [364, 42], [398, 42]], 1.6) + tag(398, 86, 'GET /orders/42 → get(42)', { tone: 'accent', size: 9 });
  if (s === 2) b += tok(d2c, 1.6) + tag(186, 128, 'body → OrderRequest, @Valid', { tone: 'accent', size: 9 });
  if (s === 3) b += tok([...c2s, [374, 168], [400, 168], [500, 168], [516, 168]], 2.2) + tag(252, 214, 'SELECT … WHERE id = 42', { tone: 'accent', size: 9 });
  if (s === 4) b += tok([...out1, [52, 176], [52, 150], [52, 66]], 1.6) + tag(104, 214, 'Order → JSON · 200 OK', { tone: 'accent', size: 9 });
  if (s === 5) b += fx(true, chip(252, 206, 192, 32, '@RestControllerAdvice', { tone: 'bad', size: 10 })) + wire([[300, 186], [300, 206]], { tone: 'bad' }) + wire([[252, 222], [96, 222], [96, 190]], { tone: 'bad' }) + tag(104, 244, 'error → JSON · 404', { tone: 'bad', size: 9 });
  return b;
}, [
  {
    title: 'The filters run first',
    text: 'A request first passes through the servlet filters. This is where the Spring Security filter chain checks the JWT and where CORS is handled. A filter belongs to the servlet container, so it runs before Spring MVC even sees the request.',
    rows: [['request', 'GET /orders/42'], ['checked by', 'security filter chain']],
  },
  {
    title: 'DispatcherServlet finds the method',
    text: 'Every request then reaches the DispatcherServlet, the front controller. It asks HandlerMapping which method handles GET /orders/42, and gets back OrderController.get(). Interceptors run their preHandle here.',
    rows: [['front controller', 'DispatcherServlet'], ['matched', 'OrderController.get(42)']],
  },
  {
    title: 'JSON becomes a Java object',
    text: 'For a request with a body, Jackson\'s HttpMessageConverter turns the JSON into your Java object, and @Valid checks it. Then the HandlerAdapter calls your controller method.',
    rows: [['converter', 'Jackson'], ['validation', '@Valid']],
  },
  {
    title: 'Controller, service, repository, database',
    text: 'The controller calls the service. The service is a @Transactional proxy, so a transaction starts here. The service calls the repository, and the repository talks to the database.',
    rows: [['transaction starts', 'at the service proxy'], ['SQL', 'SELECT … WHERE id = 42']],
  },
  {
    title: 'The object goes back as JSON',
    text: 'The returned Order goes back up the chain. Jackson turns it into JSON, and it leaves as the HTTP response with status 200.',
    rows: [['response', '200 OK, JSON body']],
  },
  {
    title: 'If something throws',
    text: 'If an exception comes out anywhere on the way, the @RestControllerAdvice class catches it and turns it into a clean JSON error, for example 404 when the order does not exist.',
    rows: [['handled by', '@RestControllerAdvice'], ['response', '404 with a JSON error']],
  },
]);

function code(lines: string[], hi: number, x = 16, y = 24, w = 188, h = 180, title = 'OrderService') {
  let s = box(x, y, w, h, { r: 8 }) + tag(x + 12, y + 18, title, { tone: 'muted', size: 9 });
  lines.forEach((l, i) => {
    const ly = y + 42 + i * 22;
    if (i === hi) s += `<rect class="acb" x="${x + 6}" y="${ly - 13}" width="${w - 12}" height="19" rx="3"/>`;
    s += tag(x + 12, ly, l, { size: 9 });
  });
  return s;
}

function sqlLog(entries: string[], count: string, tone: 'accent' | 'good' | 'bad' = 'accent') {
  let s = box(220, 24, 236, 180, { r: 8, cls: 'oi', shade: false }) + tag(232, 42, 'SQL log', { tone: 'muted', size: 9 });
  entries.forEach((e, i) => { s += fx(i === entries.length - 1, tag(232, 66 + i * 20, e, { size: 8.5 })); });
  s += tag(444, 190, count, { tone, size: 18, anchor: 'end', bold: true }) + tag(444, 168, 'queries', { tone: 'muted', size: 9, anchor: 'end' });
  return s;
}

export const nPlusOne = stepper('Why 100 orders become 101 queries', 560, 222, (s) => {
  const loop = ['orders = repo.findAll()', 'for (Order o : orders)', '  o.getItems().size()'];
  const fixed = ['orders = repo.findWithItems()', 'for (Order o : orders)', '  o.getItems().size()'];
  let b = db(482, 70, 58, 70, 'MySQL');
  const toDb: Pt[] = [[456, 104], [482, 104]];
  if (s === 0) b += code(loop, 0) + sqlLog(['1  select * from orders'], '1') + wire(toDb, { tone: 'flow' }) + tok(toDb, 0.8);
  if (s === 1) b += code(loop, 2) + sqlLog(['1  select * from orders', '2  select … from items where order_id=1'], '2') + wire(toDb, { tone: 'flow' }) + tok(toDb, 0.8);
  if (s === 2) b += code(loop, 2) + sqlLog(['1  select * from orders', '2  … items where order_id=1', '3  … items where order_id=2', '…  98 more, one per order', '101 … items where order_id=100'], '101', 'bad') + wire(toDb, { tone: 'flow' }) + tok(toDb, 0.4) + tok(toDb, 0.4, 0.2);
  if (s === 3) b += code(fixed, 0) + sqlLog(['1  select o, i from orders o', '   join fetch o.items i'], '1', 'good') + wire(toDb, { tone: 'flow' }) + tok(toDb, 0.8);
  if (s === 4) b += code(loop, 2, 16, 24, 188, 180, 'batch_fetch_size = 50') + sqlLog(['1  select * from orders', '2  … where order_id in (1 … 50)', '3  … where order_id in (51 … 100)'], '3', 'good') + wire(toDb, { tone: 'flow' }) + tok(toDb, 0.8);
  return b;
}, [
  {
    title: 'One query loads the orders',
    text: 'findAll() runs one SELECT and returns 100 orders. items is a @OneToMany, so it is LAZY. Each order holds a proxy in place of its items, and nothing is loaded yet.',
    rows: [['queries so far', '1'], ['items', 'not loaded (lazy proxy)']],
  },
  {
    title: 'The loop touches the items',
    text: 'In the loop, o.getItems() touches the lazy collection of the first order, so Hibernate runs one more SELECT just for that order\'s items.',
    rows: [['queries so far', '2']],
  },
  {
    title: '1 + 100 = 101 queries',
    text: 'The same thing happens for every order. 100 orders give 1 + 100 = 101 trips to the database, even though the data is small. In the log you see the same SELECT again and again, which is how you spot N+1.',
    rows: [['queries', '101'], ['how to spot it', 'show-sql: same SELECT repeated']],
  },
  {
    title: 'Fix 1: JOIN FETCH',
    text: 'A JPQL query with JOIN FETCH, or @EntityGraph(attributePaths = "items"), loads the orders and their items together in one query.',
    rows: [['queries', '1'], ['query', 'join fetch o.items']],
  },
  {
    title: 'Fix 2: batch fetching',
    text: 'With hibernate.default_batch_fetch_size = 50, or @BatchSize, Hibernate loads the items of 50 orders at a time with an IN clause. 100 orders now need about 3 queries.',
    rows: [['queries', '3'], ['setting', 'default_batch_fetch_size = 50']],
  },
]);

export const dirtyChecking = stepper('How Hibernate saves a change without save()', 560, 218, (s) => {
  const lines = ['@Transactional void lower() {', '  bid = repo.findById(7)', '  bid.setAmount(450)', '  repo.findById(7)', '} // commit here'];
  const hi = [1, 2, 3, 4, 4][s];
  let b = code(lines, hi, 16, 22, 208, 172, 'BidService');
  b += `<rect class="${s === 4 ? 'ghost' : 'ac'}" x="242" y="26" width="196" height="166" rx="12"/>` + tag(242, 18, s === 4 ? 'persistence context (closed)' : 'persistence context', { tone: s === 4 ? 'muted' : 'accent', size: 9 });
  b += db(474, 70, 58, 66, 'MySQL');
  const amount = s === 0 ? '500' : '450';
  if (s < 4) b += fx(s === 0, chip(256, 60, 82, 56, 'Bid #7', { sub: `amount ${amount}`, tone: s === 1 ? 'accent' : 'plain', size: 10.5 }));
  else b += chip(256, 60, 82, 56, 'Bid #7', { sub: 'detached', tone: 'ghost', size: 10.5 });
  if (s < 4) b += fx(s === 0, chip(350, 60, 76, 56, 'snapshot', { sub: 'amount 500', tone: 'inset', size: 10 }));
  const load: Pt[] = [[474, 96], [430, 96]];
  const save: Pt[] = [[430, 150], [474, 150]];
  if (s === 0) b += wire(load, { tone: 'flow' }) + tok(load, 0.9) + tag(340, 140, 'SELECT … id = 7', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 1) b += tag(340, 140, 'changed in memory only', { tone: 'muted', size: 9, anchor: 'middle' });
  if (s === 2) b += tag(340, 140, 'cache hit · no SQL', { tone: 'good', size: 9, anchor: 'middle' }) + tick(258, 136);
  if (s === 3) b += tag(296, 132, '450 ≠ 500', { tone: 'accent', size: 9.5, anchor: 'middle', bold: true }) + wire(save, { tone: 'flow' }) + tok(save, 0.9) + tag(340, 176, 'UPDATE bid SET amount=450', { tone: 'accent', size: 9, anchor: 'middle' });
  if (s === 4) b += tag(340, 140, 'bid.setAmount(400) → not saved', { tone: 'bad', size: 9, anchor: 'middle' });
  return b;
}, [
  {
    title: 'findById makes the entity managed',
    text: 'Inside the transaction, findById(7) runs a SELECT. The Bid object now lives in the persistence context and is managed. Hibernate also keeps a snapshot, a copy of how the row looked when it was loaded.',
    rows: [['state', 'managed'], ['SQL', 'SELECT … WHERE id = 7']],
  },
  {
    title: 'A setter changes only memory',
    text: 'bid.setAmount(450) changes the Java object. No SQL runs yet, and the snapshot still says 500.',
    rows: [['entity', 'amount 450'], ['snapshot', 'amount 500'], ['SQL', 'none yet']],
  },
  {
    title: 'The same id again comes from memory',
    text: 'A second findById(7) in the same transaction finds the entity in the persistence context, the first-level cache. No query runs, and you get the very same object.',
    rows: [['SQL', 'none'], ['same object', 'yes']],
  },
  {
    title: 'At commit, Hibernate compares and updates',
    text: 'Before commit, Hibernate flushes. It compares every managed entity with its snapshot, sees 450 is not 500, and sends the UPDATE. You never called save(). This is dirty checking.',
    rows: [['flush', 'compare entity with snapshot'], ['SQL', 'UPDATE bid SET amount = 450']],
  },
  {
    title: 'After the transaction, changes are not tracked',
    text: 'When the transaction ends, the persistence context closes and the entity becomes detached. A setter now changes only the Java object. Nothing reaches the database unless you call merge() or save() in a new transaction.',
    rows: [['state', 'detached'], ['tracked', 'no']],
  },
]);

export const jwtFlow = stepper('Log in once, then send the token on every request', 560, 236, (s) => {
  const login: Pt[] = [[108, 104], [130, 104], [130, 53], [162, 53]];
  const sign: Pt[] = [[310, 53], [340, 53]];
  const back: Pt[] = [[340, 66], [130, 66], [130, 112], [108, 112]];
  const req: Pt[] = [[108, 126], [130, 126], [130, 121], [162, 121]];
  const ctx: Pt[] = [[310, 121], [340, 121]];
  const authz: Pt[] = [[236, 138], [236, 172]];
  const ok: Pt[] = [[310, 189], [340, 189]];
  let b = '';
  b += chip(14, 90, 94, 50, 'React app', { sub: s >= 1 ? 'has the token' : 'not logged in', size: 10.5, tone: s === 0 || s === 2 ? 'accent' : 'plain' });
  b += `<rect class="ghost" x="148" y="22" width="398" height="200" rx="14"/>` + tag(148, 16, 'Spring Boot', { tone: 'muted', size: 9 });
  b += chip(162, 36, 148, 34, 'AuthenticationManager', { size: 9.5, tone: s === 0 ? 'accent' : 'plain' });
  b += chip(340, 36, 120, 34, 'sign the JWT', { size: 9.5, tone: s === 1 ? 'accent' : 'plain' });
  b += chip(162, 104, 148, 34, 'JwtAuthFilter', { size: 10, tone: s === 2 ? 'accent' : s === 4 ? 'bad' : 'plain' });
  b += chip(340, 104, 132, 34, 'SecurityContext', { size: 10, tone: s === 2 ? 'accent' : 'plain' });
  b += chip(162, 172, 148, 34, 'AuthorizationFilter', { size: 9.5, tone: s === 3 ? 'accent' : 'plain' });
  b += chip(340, 172, 132, 34, 'OrderController', { size: 10, tone: s === 3 ? 'accent' : 'plain' });
  if (s >= 1) b += fx(s === 1, chip(14, 152, 116, 26, 'eyJhbGciOi…', { tone: 'accent', size: 9.5 }));
  b += wire(authz, { tone: s === 3 ? 'flow' : 'thin' }) + wire(ok, { tone: s === 3 ? 'flow' : 'thin' }) + wire(ctx, { tone: s === 2 ? 'flow' : 'thin' });
  if (s === 0) b += wire(login, { tone: 'flow' }) + tok(login, 1.3) + tag(166, 92, 'POST /api/auth/login', { tone: 'accent', size: 9 }) + tag(318, 92, 'BCrypt matches the password', { tone: 'muted', size: 9 });
  if (s === 1) b += wire(sign, { tone: 'flow' }) + wire(back, { tone: 'flow' }) + tok(back, 1.6) + tag(400, 89, 'header.payload.signature', { tone: 'accent', size: 8.5, anchor: 'middle' });
  if (s === 2) b += wire(req, { tone: 'flow' }) + tok([...req, [310, 121], [340, 121]], 1.6) + tag(166, 156, 'Authorization: Bearer eyJ…', { tone: 'accent', size: 9 }) + tag(480, 156, 'signature and expiry OK', { tone: 'good', size: 9, anchor: 'end' });
  if (s === 3) b += wire(req) + tok([[236, 138], [236, 172], [310, 189], [340, 189]], 1.6) + tag(480, 226, 'role OK → 200', { tone: 'good', size: 9, anchor: 'end' });
  if (s === 4) b += wire(req, { tone: 'bad' }) + cross(298, 112, 5) + wire([[162, 132], [120, 132]], { tone: 'bad' }) + tag(166, 156, 'expired or tampered → 401', { tone: 'bad', size: 9 }) + tag(480, 226, 'logged in, wrong role → 403', { tone: 'bad', size: 9, anchor: 'end' });
  return b;
}, [
  {
    title: 'Log in with a username and password',
    text: 'The app sends POST /api/auth/login. The AuthenticationManager loads the user through UserDetailsService and checks the password with BCrypt.',
    rows: [['request', 'POST /api/auth/login'], ['password check', 'BCrypt']],
  },
  {
    title: 'The server signs a JWT and returns it',
    text: 'If the password is right, the server creates a JWT with the user id, the roles and an expiry, signs it with its key, and returns it. The server does not store the token.',
    rows: [['token', 'header.payload.signature'], ['stored on server', 'no, it is stateless']],
  },
  {
    title: 'Every request carries the token',
    text: 'Each later request sends Authorization: Bearer <token>. JwtAuthFilter extends OncePerRequestFilter. It checks the signature and the expiry, loads the user, and puts it in the SecurityContextHolder.',
    rows: [['header', 'Authorization: Bearer …'], ['filter', 'OncePerRequestFilter'], ['result', 'user in SecurityContext']],
  },
  {
    title: 'Roles are checked, then the controller runs',
    text: 'The AuthorizationFilter checks the rules, like hasRole("ADMIN") for /admin/**. If the user is allowed, the request reaches the controller and gets 200.',
    rows: [['rule', 'hasRole(...)'], ['response', '200 OK']],
  },
  {
    title: '401 and 403',
    text: 'A missing, expired or tampered token gives 401 from the AuthenticationEntryPoint, because the user is not authenticated. A valid user without the right role gets 403 from the AccessDeniedHandler.',
    rows: [['not authenticated', '401'], ['authenticated, not allowed', '403']],
  },
]);
