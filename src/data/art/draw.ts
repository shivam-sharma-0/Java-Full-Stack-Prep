const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const n = (v: number) => Math.round(v * 10) / 10;

export const rectPath = (x: number, y: number, w: number, h: number, r = 3) =>
  `M${n(x + r)} ${n(y)}H${n(x + w - r)}A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}A${r} ${r} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}A${r} ${r} 0 0 1 ${n(x)} ${n(y + h - r)}V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${n(y)}Z`;

export const shade = (d: string) => `<path class="sh" transform="translate(3 3)" d="${d}"/>`;

export function box(x: number, y: number, w: number, h: number, o: { r?: number; cls?: string; shade?: boolean; extra?: string } = {}) {
  const d = rectPath(x, y, w, h, o.r ?? 3);
  return `${o.shade === false ? '' : shade(d)}<path class="${o.cls ?? 'o'}" d="${d}"${o.extra ?? ''}/>`;
}

export function cyl(x: number, y: number, w: number, h: number) {
  const rx = w / 2;
  const ry = Math.max(5, Math.round(w * 0.16));
  const d = `M${x} ${y} A${rx} ${ry} 0 0 1 ${x + w} ${y} V${y + h} A${rx} ${ry} 0 0 1 ${x} ${y + h} Z`;
  return `${shade(d)}<path class="o" d="${d}"/><path class="ln th" d="M${x} ${n(y + h * 0.42)} A${rx} ${ry} 0 0 0 ${x + w} ${n(y + h * 0.42)}"/><path class="ln th" d="M${x} ${n(y + h * 0.78)} A${rx} ${ry} 0 0 0 ${x + w} ${n(y + h * 0.78)}"/><ellipse class="oi" cx="${x + rx}" cy="${y}" rx="${rx}" ry="${ry}"/><circle class="fil" cx="${x + 9}" cy="${n(y + h * 0.62)}" r="1.6"/>`;
}

export const ln = (d: string, cls = 'ln') => `<path class="${cls}" d="${d}"/>`;
export const flow = (d: string) => `<path class="ac flow" d="${d}"/>`;

export function arrow(x: number, y: number, deg = 0, cls = 'ln') {
  return `<path class="${cls}" d="M-4.5 -3.15 L0 0 L-4.5 3.15" transform="translate(${n(x)} ${n(y)}) rotate(${deg})"/>`;
}

export function label(x: number, y: number, text: string, o: { anchor?: 'start' | 'middle' | 'end'; cls?: string; size?: number } = {}) {
  const size = o.size ? ` style="font-size:${o.size}px"` : '';
  return `<text class="lb${o.cls ? ` ${o.cls}` : ''}" x="${n(x)}" y="${n(y)}" text-anchor="${o.anchor ?? 'start'}"${size}>${esc(text)}</text>`;
}

export const dot = (x: number, y: number, r = 1.8, cls = 'fil') => `<circle class="${cls}" cx="${n(x)}" cy="${n(y)}" r="${r}"/>`;

export function textLines(x: number, y: number, w: number, rows: number, gap = 6) {
  let s = '';
  for (let i = 0; i < rows; i++) s += ln(`M${x} ${y + i * gap}H${n(x + w * (i % 2 ? 0.62 : 1))}`, 'ln th');
  return s;
}

export function serverRow(x: number, y: number, w: number, h: number, text?: string) {
  return box(x, y, w, h, { r: 2, shade: false }) + dot(x + 6, y + h / 2, 1.6) + (text ? label(x + 12, y + h / 2 + 3, text, { size: 7.5 }) : ln(`M${x + 12} ${y + h / 2}H${x + w - 6}`, 'ln th'));
}

export function cells(x: number, y: number, count: number, size: number, o: { filled?: number[]; accent?: number[]; labels?: boolean; gap?: number } = {}) {
  const gap = o.gap ?? 0;
  let s = '';
  for (let i = 0; i < count; i++) {
    const cx = x + i * (size + gap);
    const cls = o.accent?.includes(i) ? 'acb' : 'o';
    s += `<rect class="${cls}" x="${n(cx)}" y="${n(y)}" width="${size}" height="${size}" rx="1.5"/>`;
    if (o.filled?.includes(i)) s += `<rect class="fil" x="${n(cx + size * 0.3)}" y="${n(y + size * 0.3)}" width="${n(size * 0.4)}" height="${n(size * 0.4)}" rx="1"/>`;
    if (o.labels) s += label(cx + size / 2, y + size + 10, String(i), { anchor: 'middle', size: 7, cls: 'lb-m' });
  }
  return s;
}

export const svg = (w: number, h: number, body: string, aria: string) =>
  `<svg class="art" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(aria)}">${body}</svg>`;
