import { arrow, box, cyl, label, svg } from '../art/draw';
import type { StepperData } from './types';

export type Pt = [number, number];
type Tone = 'plain' | 'accent' | 'ghost' | 'good' | 'bad' | 'inset';

const r1 = (v: number) => Math.round(v * 10) / 10;
export const P = (pts: Pt[]) => 'M' + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L');

export const fx = (on: boolean, s: string) => (on ? `<g class="fx">${s}</g>` : s);

export function tag(x: number, y: number, text: string, o: { tone?: 'accent' | 'muted' | 'bad' | 'good'; size?: number; anchor?: 'start' | 'middle' | 'end'; bold?: boolean } = {}) {
  const cls = [o.tone === 'accent' ? 'lb-a' : o.tone === 'muted' ? 'lb-m' : o.tone === 'bad' ? 'lb-r' : o.tone === 'good' ? 'lb-g' : '', o.bold ? 'lb-b' : ''].filter(Boolean).join(' ');
  return label(x, y, text, { anchor: o.anchor, size: o.size ?? 9.5, cls: cls || undefined });
}

export function chip(x: number, y: number, w: number, h: number, text: string, o: { tone?: Tone; size?: number; r?: number; sub?: string } = {}) {
  const tone = o.tone ?? 'plain';
  const r = o.r ?? 6;
  let shape: string;
  if (tone === 'ghost') shape = `<rect class="ghost" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  else if (tone === 'accent') shape = box(x, y, w, h, { r, cls: 'o', shade: false }) + box(x, y, w, h, { r, cls: 'acb', shade: false });
  else if (tone === 'good') shape = box(x, y, w, h, { r, cls: 'gb', shade: false });
  else if (tone === 'bad') shape = box(x, y, w, h, { r, cls: 'rb', shade: false });
  else if (tone === 'inset') shape = box(x, y, w, h, { r, cls: 'oi', shade: false });
  else shape = box(x, y, w, h, { r });
  const size = o.size ?? 9.5;
  const muted = tone === 'ghost';
  if (o.sub) {
    return shape
      + tag(x + w / 2, y + h / 2 - 2, text, { anchor: 'middle', size, tone: muted ? 'muted' : undefined })
      + tag(x + w / 2, y + h / 2 + size, o.sub, { anchor: 'middle', size: size - 1.5, tone: 'muted' });
  }
  return shape + tag(x + w / 2, y + h / 2 + size * 0.36, text, { anchor: 'middle', size, tone: muted ? 'muted' : undefined });
}

export function wire(pts: Pt[], o: { tone?: 'plain' | 'thin' | 'accent' | 'flow' | 'ghost' | 'bad' | 'good'; head?: boolean } = {}) {
  const tone = o.tone ?? 'thin';
  const cls = { plain: 'ln', thin: 'ln th', accent: 'acs', flow: 'ac flow', ghost: 'ghost', bad: 'rs', good: 'gs' }[tone];
  let s = `<path class="${cls}" d="${P(pts)}"/>`;
  if (o.head !== false) {
    const [a, b] = pts.slice(-2);
    const deg = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    s += arrow(b[0], b[1], r1(deg), tone === 'accent' || tone === 'flow' ? 'acs' : tone === 'bad' ? 'rs' : tone === 'good' ? 'gs' : 'ln');
  }
  return s;
}

export function tok(pts: Pt[], dur = 1.8, delay = 0) {
  const d = P(pts);
  const motion = `<animateMotion dur="${dur}s" begin="${delay}s" repeatCount="indefinite" path="${d}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/>`;
  return `<circle class="tok-ring" r="7.5">${motion}</circle><circle class="tok" r="4">${motion}</circle>`;
}

export function lock(x: number, y: number, o: { accent?: boolean; open?: boolean } = {}) {
  const c = o.accent ? 'acs' : 'ln';
  const shackle = o.open ? `M${x + 2.5} ${y}v-4a4 4 0 0 1 8 0` : `M${x + 2.5} ${y}v-3.5a4 4 0 0 1 8 0v3.5`;
  return `<path class="${c}" d="${shackle}"/>` + box(x, y, 13, 10, { r: 2, cls: o.accent ? 'acb' : 'o', shade: false });
}

export function db(x: number, y: number, w: number, h: number, name?: string) {
  return cyl(x, y, w, h) + (name ? tag(x + w / 2, y + h + 16, name, { anchor: 'middle' }) : '');
}

export function cross(x: number, y: number, s = 6) {
  return `<path class="rs" d="M${x - s} ${y - s}L${x + s} ${y + s}M${x + s} ${y - s}L${x - s} ${y + s}"/>`;
}

export function tick(x: number, y: number) {
  return `<path class="gs" d="M${x - 5} ${y}l3.5 3.5 7-8"/>`;
}

export interface StepDef {
  title: string;
  text: string;
  rows: [string, string][];
}

export function stepper(title: string, w: number, h: number, draw: (s: number) => string, steps: StepDef[]): StepperData {
  return { title, steps: steps.map((st, i) => ({ ...st, svg: svg(w, h, draw(i), st.title) })) };
}
