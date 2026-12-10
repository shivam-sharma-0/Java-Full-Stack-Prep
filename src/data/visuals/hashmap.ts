import { arrow, box, flow, label, ln, svg } from '../art/draw';
import type { StepperData } from './types';

const W = 560;
const CELL = 30;
const X0 = 40;
const Y0 = 86;

type Node = { bucket: number; text: string; accent?: boolean; fresh?: boolean; note?: string };

function chips(a: string, b: string, c: string, fresh: number[], placeholder = false) {
  const chip = (x: number, w: number, t: string, i: number) => {
    const g = box(x, 14, w, 30, { r: 8, cls: i === 0 ? 'acb' : 'o', shade: i !== 0 }) + label(x + w / 2, 33, t, { anchor: 'middle', size: 10.5 });
    return fresh.includes(i) ? `<g class="fx">${g}</g>` : g;
  };
  const third = placeholder
    ? `<rect class="ln th" style="stroke-dasharray:3 3" x="404" y="14" width="140" height="30" rx="8"/>${label(474, 33, c, { anchor: 'middle', size: 10.5, cls: 'lb-m' })}`
    : chip(404, 140, c, 2);
  return chip(16, 152, a, 0) + ln('M168 29H186', 'ln th') + arrow(187, 29) + chip(190, 192, b, 1) + ln('M382 29H400', 'ln th') + arrow(401, 29) + third;
}

function buckets(count: number, accent: number | null, marks: number[] = []) {
  const size = (CELL * 16) / count;
  let s = '';
  for (let i = 0; i < count; i++) {
    const x = X0 + i * size;
    s += `<rect class="${i === accent ? 'acb' : 'o'}" x="${x}" y="${Y0}" width="${size}" height="${CELL}" rx="2"/>`;
    if (marks.includes(i)) s += `<rect class="fil" x="${x + size / 2 - 3}" y="${Y0 + CELL / 2 - 3}" width="6" height="6" rx="1.2"/>`;
    if (count === 16 || i % 4 === 0) s += label(x + size / 2, Y0 + CELL + 12, String(i), { anchor: 'middle', size: 8, cls: 'lb-m' });
  }
  return label(X0, Y0 - 8, `table · ${count} buckets`, { size: 9, cls: 'lb-m' }) + s;
}

function chain(count: number, nodes: Node[]) {
  const size = (CELL * 16) / count;
  const depth: Record<number, number> = {};
  return nodes.map((n) => {
    const d = (depth[n.bucket] = (depth[n.bucket] ?? -1) + 1);
    const cx = X0 + n.bucket * size + size / 2;
    const y = Y0 + CELL + 24 + d * 32;
    const half = count === 16 ? 30 : 27;
    const g = ln(`M${cx} ${y - 10}V${y - 2}`, 'ln th') + arrow(cx, y - 1, 90)
      + box(cx - half, y, half * 2, 20, { r: 3, cls: n.accent ? 'acb' : 'o', shade: !n.accent })
      + label(cx, y + 13.5, n.text, { anchor: 'middle', size: 8.5 })
      + (n.note ? label(cx + half + 6, y + 13.5, n.note, { size: 8, cls: 'lb-a' }) : '');
    return n.fresh ? `<g class="fx">${g}</g>` : g;
  }).join('');
}

const pick = (bucket: number) => flow(`M474 44V60H${X0 + bucket * CELL + CELL / 2}V${Y0 - 2}`);

const fig = (body: string, aria: string) => svg(W, 205, body, aria);

export const hashMapPut: StepperData = {
  title: 'What happens inside map.put()',
  steps: [
    {
      title: 'Call hashCode() on the key',
      text: 'The map already has Komal in bucket 0 and Pooja in bucket 12. For put("Ravi", 25), Java first calls "Ravi".hashCode() and gets one number for the key.',
      rows: [['key', '"Ravi"'], ['hashCode()', '2539842']],
      svg: fig(chips('put("Ravi", 25)', '"Ravi".hashCode() = 2539842', 'bucket ?', [1], true) + buckets(16, null) + chain(16, [{ bucket: 0, text: 'Komal=27' }, { bucket: 12, text: 'Pooja=31' }]), 'The key Ravi gives the hash code 2539842'),
    },
    {
      title: 'Mix the bits, then pick a bucket',
      text: 'HashMap mixes the high bits into the low bits with h ^ (h >>> 16), which gives 2539876. With 16 buckets, the index is 2539876 & 15. For a positive number, that is the same as dividing by 16 and keeping the remainder, but much faster, which is why the size is always a power of 2.',
      rows: [['h ^ (h >>> 16)', '2539876'], ['2539876 & (16 - 1)', 'bucket 4']],
      svg: fig(chips('put("Ravi", 25)', '"Ravi".hashCode() = 2539842', '2539876 & 15 = 4', [2]) + pick(4) + buckets(16, 4) + chain(16, [{ bucket: 0, text: 'Komal=27' }, { bucket: 12, text: 'Pooja=31' }]), 'The hash picks bucket 4'),
    },
    {
      title: 'Store the entry in the bucket',
      text: 'Bucket 4 is empty, so a new node with the key, the value, the hash and a next pointer goes there. The map now has 3 entries.',
      rows: [['bucket 4', 'Ravi=25'], ['size', '3']],
      svg: fig(chips('put("Ravi", 25)', '"Ravi".hashCode() = 2539842', '2539876 & 15 = 4', []) + buckets(16, 4) + chain(16, [{ bucket: 0, text: 'Komal=27' }, { bucket: 4, text: 'Ravi=25', fresh: true }, { bucket: 12, text: 'Pooja=31' }]), 'Ravi is stored in bucket 4'),
    },
    {
      title: 'A collision: Neha lands in bucket 4 too',
      text: '"Neha" has a different hash code, but it also ends up in bucket 4. Java walks the chain and calls equals("Neha") on Ravi. It is false, so Neha is added after Ravi. Both keys live in the same bucket, and nothing is lost.',
      rows: [['"Neha".hashCode()', '2424080'], ['bucket', '4, a collision'], ['"Ravi".equals("Neha")', 'false, add to the chain']],
      svg: fig(chips('put("Neha", 29)', '"Neha".hashCode() = 2424080', '… & 15 = 4', [0, 1, 2]) + pick(4) + buckets(16, 4) + chain(16, [{ bucket: 0, text: 'Komal=27' }, { bucket: 4, text: 'Ravi=25' }, { bucket: 4, text: 'Neha=29', accent: true, fresh: true }, { bucket: 12, text: 'Pooja=31' }]), 'Neha collides with Ravi in bucket 4 and is chained after it'),
    },
    {
      title: 'The same key again: the value is replaced',
      text: 'put("Ravi", 26) goes to bucket 4 again. This time equals() finds the same key, so Java replaces the old value 25 with 26 and returns the old value. No new node is added, and the size stays 4.',
      rows: [['"Ravi".equals("Ravi")', 'true'], ['old value returned', '25'], ['size', '4, unchanged']],
      svg: fig(chips('put("Ravi", 26)', '"Ravi".hashCode() = 2539842', '2539876 & 15 = 4', [0]) + pick(4) + buckets(16, 4) + chain(16, [{ bucket: 0, text: 'Komal=27' }, { bucket: 4, text: 'Ravi=26', accent: true, fresh: true, note: 'was 25' }, { bucket: 4, text: 'Neha=29' }, { bucket: 12, text: 'Pooja=31' }]), 'The value for Ravi changes from 25 to 26 in place'),
    },
    {
      title: '75 percent full: the table doubles',
      text: 'The load factor is 0.75, so with 16 buckets the limit is 12 entries. When the 13th entry comes in, HashMap doubles the table to 32 buckets and places every entry again. With 32 buckets, the index uses one more bit of the hash. So each entry either stays in the same bucket or moves exactly 16 places. Ravi and Komal stay, but Pooja moves from 12 to 28 and Neha from 4 to 20, so the collision is gone. If one bucket ever gets more than 8 entries in a table of at least 64 buckets, its chain turns into a tree.',
      rows: [['limit', '16 × 0.75 = 12'], ['new table', '32 buckets, limit 24'], ['Pooja, Neha', '12 → 28, 4 → 20']],
      svg: fig(chips('13th entry', 'size 13 > 12', 'resize to 32', [1, 2]) + buckets(32, null, [2, 7, 9, 13, 15, 17, 23, 25, 31]) + chain(32, [{ bucket: 0, text: 'Komal=27' }, { bucket: 4, text: 'Ravi=26' }, { bucket: 20, text: 'Neha=29', accent: true, fresh: true }, { bucket: 28, text: 'Pooja=31', fresh: true }]), 'After resizing to 32 buckets, Pooja moves to bucket 28 and Neha to bucket 20, while Ravi and Komal stay'),
    },
  ],
};
