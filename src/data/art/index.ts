import { arrow, box, cells, cyl, dot, flow, label, ln, serverRow, svg, textLines } from './draw';
import type { StepperData } from '../visuals/types';
import { transactionalProxy, nPlusOne, jwtFlow } from '../visuals/spring';
import { circuitBreaker, kafkaGroup, cacheAside, tokenBucket, ragPipeline } from '../visuals/distributed';
import { sqlIndex, idempotencyKey, rollingUpdate, useEffectLife, bfs, twoPointers } from '../visuals/misc';

export const heroArt = svg(400, 232, [
  label(8, 92, 'request'),
  box(14, 100, 14, 14, { r: 2 }),
  flow('M28 107H74'), arrow(75, 107, 0, 'acs'),
  box(76, 60, 106, 98, { r: 5 }),
  serverRow(86, 70, 86, 18, 'controller'),
  serverRow(86, 96, 86, 18, 'service'),
  serverRow(86, 122, 86, 18, 'repository'),
  label(129, 174, 'spring boot', { anchor: 'middle' }),
  ln('M182 79H206V32H236', 'ln th'), arrow(236, 32),
  box(238, 16, 74, 32, { r: 3 }), textLines(248, 27, 52, 2, 9),
  label(318, 29, 'redis'), label(318, 41, 'hit 94%', { cls: 'lb-a' }),
  flow('M182 131H238'), arrow(239, 131, 0, 'acs'),
  cyl(241, 104, 58, 50),
  label(270, 178, 'mysql', { anchor: 'middle' }),
  ln('M88 158V205H214', 'ln th'), arrow(214, 205),
  label(216, 194, 'orders topic'),
  cells(216, 198, 8, 13, { filled: [0, 1, 2, 3, 4], accent: [5] }),
  flow('M320 205H342'), arrow(343, 205, 0, 'acs'),
  box(345, 192, 46, 26, { r: 3 }), textLines(353, 202, 30, 2, 7),
  label(368, 228, 'consumer', { anchor: 'middle' }),
].join(''), 'A request goes through a Spring Boot service to Redis, MySQL and a Kafka topic that a consumer reads');

const moduleArt: Record<string, string> = {
  'get-the-call': svg(360, 200, [
    label(20, 24, 'hr'),
    box(20, 30, 156, 38, { r: 12 }), label(34, 53, 'what is your notice period?', { size: 8.5 }),
    ln('M40 68L34 80L56 68', 'o'),
    label(48, 98, 'you', { anchor: 'end' }),
    box(54, 84, 158, 38, { r: 12, cls: 'acb', shade: false }), label(66, 107, 'within 15 days of the offer', { size: 8.5 }),
    flow('M212 103H226'), arrow(227, 103, 0, 'acs'),
    box(229, 26, 108, 100, { r: 7 }),
    ln('M229 46H337', 'ln th'), label(283, 40, 'joining', { anchor: 'middle', size: 8.5 }),
    ...Array.from({ length: 20 }, (_, i) => dot(245 + (i % 5) * 19, 60 + Math.floor(i / 5) * 17, 1.7)),
    '<circle class="acs" cx="302" cy="94" r="7"/>',
    label(302, 146, 'day 15', { anchor: 'middle', cls: 'lb-a' }),
    box(250, 154, 66, 38, { r: 3 }), textLines(258, 166, 40, 3, 7),
    ln('M300 182l4 4 8-9', 'acs'),
    label(240, 174, 'offer', { anchor: 'end' }),
  ].join(''), 'An HR chat asks about the notice period and the answer points to a joining day on a calendar'),

  'core-java': svg(360, 200, [
    label(24, 26, 'stack'),
    box(24, 34, 84, 28), label(32, 52, 'main()', { size: 8.5 }), label(84, 52, 's', { size: 8.5 }), dot(96, 49, 2.2, 'acf'),
    box(24, 68, 84, 28), label(32, 86, 'change()', { size: 8.5 }),
    box(24, 102, 84, 28), label(32, 120, 'run()', { size: 8.5 }),
    label(150, 18, 'heap'),
    box(150, 24, 190, 156, { r: 14, cls: 'oi' }),
    '<rect class="ln th" style="stroke-dasharray:3 3" x="164" y="38" width="104" height="96" rx="8"/>',
    label(170, 150, 'string pool', { cls: 'lb-m' }),
    box(178, 50, 76, 24), label(216, 66, '"shivam"', { anchor: 'middle', size: 9 }),
    '<rect class="ln th" style="stroke-dasharray:2 2.5" x="178" y="96" width="76" height="24" rx="3"/>',
    label(216, 112, '"supriya"', { anchor: 'middle', size: 9, cls: 'lb-m' }),
    flow('M98 49C128 49 146 62 178 62'), arrow(178, 62, 0, 'acs'),
    box(280, 54, 46, 44), textLines(288, 66, 30, 3, 8),
    label(303, 112, 'Order', { anchor: 'middle', size: 8.5 }),
    '<path class="acs" d="M276 118a10 10 0 1 1 7 -9"/>', arrow(283, 109, -75, 'acs'),
    label(294, 126, 'gc', { cls: 'lb-a' }),
  ].join(''), 'JVM memory: a stack frame variable points to a String object in the pool inside the heap, and the old object waits for garbage collection'),

  databases: svg(360, 200, [
    box(20, 34, 112, 96, { r: 5 }), ln('M20 54H132', 'ln th'), label(30, 48, 'users'),
    label(30, 72, '1  amit', { size: 8.5 }), label(30, 92, '2  neha', { size: 8.5 }), label(30, 112, '3  ravi', { size: 8.5 }),
    box(214, 34, 126, 96, { r: 5 }), ln('M214 54H340', 'ln th'), label(224, 48, 'orders'),
    label(224, 72, '101  1  ₹500', { size: 8.5 }), label(224, 92, '102  3  ₹250', { size: 8.5 }), label(224, 112, '103  1  ₹120', { size: 8.5 }),
    flow('M132 69C170 69 176 69 214 69'), flow('M132 69C176 69 172 109 214 109'),
    ln('M132 109C172 109 176 89 214 89', 'ln th'),
    label(173, 150, 'join on o.user_id = u.id', { anchor: 'middle' }),
    box(150, 162, 46, 14, { r: 2 }),
    ln('M173 176L128 186M173 176L173 186M173 176L218 186', 'ln th'),
    box(108, 186, 40, 10, { r: 2, shade: false }), box(153, 186, 40, 10, { r: 2, shade: false }), box(198, 186, 40, 10, { r: 2, shade: false }),
    label(246, 174, 'index', { cls: 'lb-a' }),
  ].join(''), 'Two tables joined on user id, with a small index tree under them'),

  spring: svg(360, 200, [
    label(10, 88, 'http'), box(14, 94, 12, 12, { r: 2 }),
    flow('M26 100H48'),
    ln('M52 80V120M60 80V120M68 80V120', 'ln'), label(60, 72, 'filters', { anchor: 'middle' }),
    ln('M70 100H90', 'ln th'), arrow(91, 100),
    box(93, 86, 62, 28), label(124, 103, 'controller', { anchor: 'middle', size: 8 }),
    '<rect class="ac" x="166" y="70" width="156" height="58" rx="10"/>',
    label(166, 63, '@Transactional proxy', { cls: 'lb-a' }),
    ln('M155 100H172', 'ln th'), arrow(173, 100),
    box(175, 86, 60, 28), label(205, 103, 'service', { anchor: 'middle', size: 8 }),
    ln('M235 100H250', 'ln th'), arrow(251, 100),
    box(253, 86, 62, 28), label(284, 103, 'repository', { anchor: 'middle', size: 8 }),
    ln('M315 100H326', 'ln th'), arrow(327, 100),
    cyl(328, 82, 26, 38),
    flow('M341 148H20'), arrow(19, 148, 180, 'acs'),
    label(180, 166, 'json response', { anchor: 'middle' }),
  ].join(''), 'A request passes the security filters, the controller, a transactional proxy around the service and repository, and reaches the database'),

  distributed: svg(360, 200, [
    label(14, 30, 'producers'),
    box(14, 38, 42, 22), textLines(22, 46, 26, 2, 6),
    box(14, 108, 42, 22), textLines(22, 116, 26, 2, 6),
    label(96, 31, 'p0', { size: 8.5 }), cells(96, 36, 8, 13, { filled: [0, 1, 2, 3, 4, 5, 6], accent: [6] }),
    label(96, 71, 'p1', { size: 8.5 }), cells(96, 76, 8, 13, { filled: [0, 1, 2, 3] }),
    label(96, 111, 'p2', { size: 8.5 }), cells(96, 116, 8, 13, { filled: [0, 1, 2, 3, 4, 5] }),
    label(178, 28, 'offset 6', { cls: 'lb-a', anchor: 'middle' }),
    flow('M56 49C76 49 76 42 96 42'), ln('M56 119C76 119 76 122 96 122', 'ln th'),
    '<rect class="ln th" style="stroke-dasharray:3 3" x="236" y="28" width="70" height="120" rx="10"/>',
    label(236, 22, 'consumer group'),
    box(246, 38, 50, 22), textLines(254, 46, 30, 2, 6),
    box(246, 78, 50, 22), textLines(254, 86, 30, 2, 6),
    box(246, 118, 50, 22), textLines(254, 126, 30, 2, 6),
    flow('M200 42H246'), ln('M200 82H246', 'ln th'), ln('M200 122H246', 'ln th'),
    box(96, 160, 110, 26), label(106, 177, 'user:42 → {…}', { size: 8 }),
    label(214, 177, 'ttl 60s', { cls: 'lb-a' }), label(96, 154, 'redis'),
  ].join(''), 'Producers write to three Kafka partitions, a consumer group reads one partition each, and Redis holds a cached key with a TTL'),

  'devops-frontend': svg(360, 200, [
    label(16, 22, 'docker host'),
    box(16, 28, 176, 150, { r: 10, cls: 'oi' }),
    box(30, 44, 68, 48), label(38, 60, 'app', { size: 8.5 }), textLines(38, 70, 48, 2, 7),
    box(112, 44, 68, 48), label(120, 60, 'mysql', { size: 8.5 }), textLines(120, 70, 48, 2, 7),
    flow('M98 68H112'),
    '<rect class="ln th" style="stroke-dasharray:3 3" x="30" y="108" width="150" height="54" rx="4"/>',
    label(40, 132, 'volume', { size: 8.5 }), label(40, 146, '/var/lib/mysql', { cls: 'lb-m', size: 8 }),
    ln('M146 92V108', 'ln th'),
    box(256, 30, 66, 24), label(289, 46, '<App/>', { anchor: 'middle', size: 8.5 }),
    ln('M289 54V70H242V86M289 70H318V86', 'ln th'),
    box(212, 88, 60, 24), label(242, 104, '<Nav/>', { anchor: 'middle', size: 8.5 }),
    box(288, 88, 60, 24, { cls: 'acb', shade: false }), label(318, 104, '<List/>', { anchor: 'middle', size: 8.5 }),
    ln('M318 112V140', 'ln th'),
    box(288, 140, 60, 22), label(318, 155, '<Item/>', { anchor: 'middle', size: 8.5 }),
    label(318, 182, 'useState', { anchor: 'middle', cls: 'lb-a' }),
  ].join(''), 'Two containers with a volume on a Docker host, and a React component tree with state in one component'),

  practice: svg(360, 200, [
    box(18, 24, 206, 122, { r: 8 }),
    dot(30, 36, 2.4), dot(39, 36, 2.4), dot(48, 36, 2.4),
    ln('M18 46H224', 'ln th'),
    '<rect class="acb" x="24" y="70" width="194" height="18" rx="3"/>',
    label(30, 63, 'String s = "supriya";', { size: 8.5 }),
    label(30, 82, 's = "shivam";', { size: 8.5 }),
    label(30, 101, 'System.out.println(s);', { size: 8.5 }),
    label(30, 128, '// immutable or final?', { size: 8, cls: 'lb-m' }),
    box(242, 24, 104, 56, { r: 12 }), label(254, 42, 'predict first', { cls: 'lb-a', size: 8.5 }),
    ...['A', 'B', 'C', 'D'].map((l, i) => `<circle class="${i === 1 ? 'acb' : 'o'}" cx="${262 + i * 22}" cy="62" r="7"/>` + label(262 + i * 22, 65, l, { anchor: 'middle', size: 7.5 })),
    flow('M224 112H242'), arrow(243, 112, 0, 'acs'),
    box(245, 94, 100, 46, { r: 6 }), label(255, 110, 'output', { cls: 'lb-m', size: 8 }), label(255, 130, 'shivam', { size: 12 }),
    cells(18, 166, 10, 14, { filled: [1, 2, 3, 4, 5, 6, 7, 8] }),
    label(25, 194, 'l', { anchor: 'middle', cls: 'lb-a' }), label(151, 194, 'r', { anchor: 'middle', cls: 'lb-a' }),
    label(170, 177, 'two pointers · O(n)'),
  ].join(''), 'A code card asks you to predict the output of a String reassignment, next to an array with two pointers'),

  'interview-day': svg(360, 200, [
    box(26, 22, 226, 136, { r: 8 }),
    ln('M66 158L56 190M212 158L222 190', 'ln'),
    label(40, 40, 'my project · plms', { cls: 'lb-a' }),
    box(40, 56, 46, 24), label(63, 72, 'ui', { anchor: 'middle', size: 8.5 }),
    flow('M86 68H112'), arrow(113, 68, 0, 'acs'),
    box(115, 56, 58, 24), label(144, 72, 'central', { anchor: 'middle', size: 8.5 }),
    ln('M173 68H190', 'ln th'), arrow(191, 68),
    cells(193, 61, 3, 14, { filled: [0, 1] }),
    label(214, 96, 'kafka', { anchor: 'middle', cls: 'lb-m', size: 8 }),
    ln('M144 80V104', 'ln th'), arrow(144, 105, 90),
    box(115, 107, 58, 22), label(144, 122, 'plant', { anchor: 'middle', size: 8.5 }),
    label(40, 146, 'how do you get the reply back?', { size: 8 }),
    box(268, 28, 80, 32, { r: 12 }), label(278, 48, 'why kafka?', { size: 8.5 }),
    box(262, 72, 86, 32, { r: 12, cls: 'acb', shade: false }), label(272, 92, 'because…', { size: 8.5 }),
    '<circle class="o" cx="305" cy="150" r="20"/>', ln('M305 150V138M305 150l8 5', 'ln'),
    label(305, 188, '45 min', { anchor: 'middle' }),
  ].join(''), 'A whiteboard with the project architecture, interview questions in speech bubbles and a 45 minute clock'),
};

const caption = (t: string) => label(14, 20, t, { cls: 'lb-m', size: 10.5 });

const lessonArt: Record<string, string> = {
  '02': svg(300, 140, [
    caption('s = "shivam" · the old object stays'),
    box(34, 62, 40, 26), label(54, 79, 's', { anchor: 'middle', size: 10 }),
    flow('M74 70C110 70 116 56 150 56'), arrow(151, 56, 0, 'acs'),
    box(153, 44, 86, 26), label(196, 61, '"shivam"', { anchor: 'middle', size: 9.5 }),
    '<path class="ln th" style="stroke-dasharray:2 3" d="M74 82C110 82 118 100 152 100"/>',
    '<rect class="ln th" style="stroke-dasharray:2 2.5" x="153" y="88" width="86" height="26" rx="3"/>',
    label(196, 105, '"supriya"', { anchor: 'middle', size: 9.5, cls: 'lb-m' }),
    label(196, 132, 'string pool', { anchor: 'middle', cls: 'lb-m', size: 8 }),
  ].join(''), 'A String variable now points to a new object, and the old object is unchanged'),

  '03': svg(300, 140, [
    caption('stream · nothing runs until collect'),
    cells(16, 62, 4, 14, { filled: [0, 1, 2, 3] }),
    ln('M72 69H84', 'ln th'), arrow(85, 69),
    box(87, 57, 50, 24), label(112, 73, 'filter', { anchor: 'middle', size: 8.5 }),
    ln('M137 69H149', 'ln th'), arrow(150, 69),
    box(152, 57, 42, 24), label(173, 73, 'map', { anchor: 'middle', size: 8.5 }),
    flow('M194 69H210'), arrow(211, 69, 0, 'acs'),
    box(213, 57, 66, 24, { cls: 'acb', shade: false }), label(246, 73, 'collect', { anchor: 'middle', size: 8.5 }),
    label(246, 104, 'terminal op', { anchor: 'middle', cls: 'lb-a' }),
  ].join(''), 'A stream pipeline with filter and map that only runs when collect is called'),

  '04': svg(300, 140, [
    caption('lts versions · 8 to 25'),
    ln('M18 78H282', 'ln'),
    ...[[30, '8', 'lambdas'], [86, '11', 'var · http'], [142, '17', 'records'], [198, '21', 'v-threads'], [254, '25', '']].map(([x, v, t]) =>
      `<circle class="${v === '25' ? 'acb' : 'o'}" cx="${x}" cy="78" r="7"/>` + label(x as number, 102, v as string, { anchor: 'middle', size: 10 }) + (t ? label(x as number, 64, t as string, { anchor: 'middle', size: 7.5, cls: 'lb-m' }) : '')),
    label(254, 64, 'latest', { anchor: 'middle', size: 7.5, cls: 'lb-a' }),
  ].join(''), 'A timeline of the long-term support Java versions from 8 to 25'),

  '05': svg(300, 140, [
    caption('16 buckets · a chain in bucket 4'),
    cells(30, 32, 16, 15, { accent: [4], labels: true }),
    ln('M97.5 62V69', 'ln th'), arrow(97.5, 70, 90),
    box(71, 72, 54, 18), label(98, 84, 'Ravi=25', { anchor: 'middle', size: 8 }),
    ln('M98 90V103', 'ln th'), arrow(98, 104, 90),
    box(71, 106, 54, 18, { cls: 'acb', shade: false }), label(98, 118, 'Neha=29', { anchor: 'middle', size: 8 }),
    ln('M157.5 62V69', 'ln th'), arrow(157.5, 70, 90),
    box(132, 72, 52, 18), label(158, 84, 'Amit=31', { anchor: 'middle', size: 8 }),
  ].join(''), 'A HashMap bucket array where two keys collide in bucket 4 and form a chain'),

  '06': svg(300, 140, [
    caption('two threads · one lock'),
    label(16, 62, 't1', { size: 9 }), ln('M34 58H284', 'ln th'),
    label(16, 106, 't2', { size: 9 }), ln('M34 102H284', 'ln th'),
    box(46, 50, 72, 16, { cls: 'acb', shade: false }), label(82, 61, 'locked', { anchor: 'middle', size: 7.5 }),
    '<rect class="ln th" style="stroke-dasharray:2 2.5" x="46" y="94" width="78" height="16" rx="2"/>',
    label(85, 105, 'waiting', { anchor: 'middle', size: 7.5, cls: 'lb-m' }),
    box(124, 94, 70, 16), label(159, 105, 'runs', { anchor: 'middle', size: 7.5 }),
    box(150, 70, 22, 16, { r: 2 }), '<path class="ln" d="M154 70v-4a7 7 0 0 1 14 0v4"/>',
    flow('M118 58C130 58 140 76 150 78'),
    label(196, 82, 'synchronized', { cls: 'lb-a' }),
  ].join(''), 'Thread one holds a lock while thread two waits, then runs'),

  '07': svg(300, 140, [
    caption('a proxy wraps your bean'),
    box(16, 60, 50, 26), label(41, 77, 'caller', { anchor: 'middle', size: 8.5 }),
    flow('M66 73H96'), arrow(97, 73, 0, 'acs'),
    '<rect class="ac" x="98" y="36" width="156" height="74" rx="10"/>',
    label(98, 30, 'proxy', { cls: 'lb-a' }),
    box(146, 60, 60, 26), label(176, 77, 'bean', { anchor: 'middle', size: 8.5 }),
    label(122, 70, 'begin', { anchor: 'middle', size: 7.5, cls: 'lb-m' }), label(122, 82, 'tx', { anchor: 'middle', size: 7.5, cls: 'lb-m' }),
    label(230, 70, 'commit', { anchor: 'middle', size: 7.5, cls: 'lb-m' }), label(230, 82, 'or rollback', { anchor: 'middle', size: 7.5, cls: 'lb-m' }),
  ].join(''), 'A caller reaches the bean through a proxy that begins and commits a transaction'),
};

const keywords: Record<string, string> = {
  '01': 'notice: 15 days', '08': 'SELECT … JOIN', '09': '@Transactional', '10': 'N + 1 queries', '11': 'GET /orders/42',
  '12': 'Bearer eyJhbGci…', '13': 'circuit: OPEN', '14': 'offset 42', '15': 'TTL 60s', '16': 'p99 48 ms',
  '17': 'top-k: 4 chunks', '18': 'docker run -p 8080', '19': 'useEffect(…, [])', '20': 's = "shivam"', '21': 'O(n) · two pointers',
  '22': 'BFS · DP · tree', '23': 'client → api → db', '24': 'Q1 of 30',
};

function keywordArt(num: string, title: string) {
  const k = keywords[num] ?? title;
  const w = Math.min(250, 40 + k.length * 7.6);
  const x = (300 - w) / 2;
  return svg(300, 140, [
    caption(title.toLowerCase()),
    box(x, 56, w, 32, { r: 8 }),
    label(150, 77, k, { anchor: 'middle', size: 12 }),
  ].join(''), title);
}

lessonArt['01'] = moduleArt['get-the-call'];
lessonArt['20'] = moduleArt['practice'];
lessonArt['23'] = moduleArt['interview-day'];

const frameThumb: Record<string, [StepperData, number]> = {
  '08': [sqlIndex, 3], '09': [transactionalProxy, 3], '10': [nPlusOne, 2], '11': [idempotencyKey, 3], '12': [jwtFlow, 2],
  '13': [circuitBreaker, 2], '14': [kafkaGroup, 0], '15': [cacheAside, 1], '16': [tokenBucket, 1], '17': [ragPipeline, 4],
  '18': [rollingUpdate, 2], '19': [useEffectLife, 2], '21': [twoPointers, 4], '22': [bfs, 4],
};
for (const [num, [data, i]] of Object.entries(frameThumb)) lessonArt[num] ??= data.steps[i].svg;

const glyphs: Record<string, string> = {
  '01': 'HR', '02': '{ }', '03': '->', '04': '25', '05': 'K,V', '06': '||', '07': 'S.O', '08': 'SQL',
  '09': '@', '10': 'N+1', '11': 'GET', '12': 'JWT', '13': '⇄', '14': 'P0', '15': 'TTL', '16': 'p99',
  '17': 'AI', '18': '$_', '19': '</>', '20': '?!', '21': 'O(n)', '22': 'BFS', '23': '→db', '24': 'Q&A',
};

export const getMiniArt = (num: string) => {
  const g = glyphs[num] ?? num;
  const size = g.length > 3 ? 15 : g.length > 2 ? 18 : 21;
  return svg(64, 64, [
    box(10, 12, 44, 40, { r: 9 }),
    label(32, 32 + size * 0.36, g, { anchor: 'middle', size, cls: ['20', '09', '05', '14'].includes(num) ? 'lb-a' : '' }),
  ].join(''), '');
};

export const getModuleArt = (slug: string) => moduleArt[slug] ?? '';
const enlarge = (s: string) => s.replace(/font-size:([\d.]+)px/g, (_m, v: string) => `font-size:${Math.round(Number(v) * 11.5) / 10}px`);

const keepSize = new Set(['01', '20', '23', ...Object.keys(frameThumb)]);

export const getLessonArt = (num: string, title: string) => (keepSize.has(num) ? lessonArt[num] : enlarge(lessonArt[num] ?? keywordArt(num, title)));

export const whiteboardArt = svg(180, 130, [
  box(16, 10, 148, 92, { r: 6 }),
  ln('M40 102L32 124M140 102L148 124', 'ln'),
  label(28, 28, '10k req/s', { size: 8 }),
  box(28, 40, 30, 18, { r: 2 }), flow('M58 49H76'), box(78, 40, 34, 18, { r: 2 }),
  '<circle class="acs" cx="95" cy="49" r="15" style="stroke-dasharray:3 3"/>',
  ln('M112 49H124', 'ln th'), cyl(126, 38, 24, 26),
  label(90, 90, 'what if it dies?', { anchor: 'middle', size: 8 }),
].join(''), 'A whiteboard sketch with a question about failure');
