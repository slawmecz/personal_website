import { type Rng, spread } from './random';

export type Pen = 1 | 2;

export interface Stroke {
  d: string;
  pen: Pen;
  w?: number;
}

export interface Label {
  x: number;
  y: number;
  text: string;
  pen: Pen;
  anchor: 'start' | 'middle' | 'end';
  kind: 'name' | 'tag';
  rotate?: number;
  after: number;
}

export interface Sketch {
  width: number;
  height: number;
  strokes: Stroke[];
  labels: Label[];
}

export interface Pt {
  x: number;
  y: number;
}

interface LabelOpts {
  pen?: Pen;
  anchor?: 'start' | 'middle' | 'end';
  kind?: 'name' | 'tag';
  rotate?: number;
}

const f = (n: number) => (Math.round(n * 10) / 10).toString();

// A step from the current point, given in tenths: without a leading zero (".7", "-.4"), as the
// path syntax allows.
const step = (tenths: number) => (tenths / 10).toString().replace(/^(-?)0\./, '$1.');

// The smooth line through the points: straight to the first midpoint, curves through the points
// between, straight to the last. The first point is written as it is, every later one as a step
// from the point before, in whole tenths: the same points as absolute numbers in about 30 percent
// less text (the drawings are most of the page's weight, and on a slow line the page comes before
// the photo). Browsers add the steps up in single precision, so a line edge can differ by a shade
// in a pixel here and there; the tremor changes on every visit anyway.
export function pathData(pts: Pt[]): string {
  const tenths = (p: Pt) => ({ x: Math.round(p.x * 10), y: Math.round(p.y * 10) });
  let at = tenths(pts[0]);
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  const to = (cmd: 'l' | 'q', ...ps: Pt[]) => {
    const next = ps.map(tenths);
    d += cmd + next.map((p) => `${step(p.x - at.x)} ${step(p.y - at.y)}`).join(' ');
    at = next[next.length - 1];
  };
  if (pts.length === 2) {
    to('l', pts[1]);
  } else {
    const m = (p: Pt, q: Pt) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
    to('l', m(pts[0], pts[1]));
    for (let i = 1; i < pts.length - 1; i++) to('q', pts[i], m(pts[i], pts[i + 1]));
    to('l', pts[pts.length - 1]);
  }
  return d.replace(/ -/g, '-');
}

// A sheet with two pens. Every line gets a little tremor so it reads as drawn, not computed.
export class Pad {
  strokes: Stroke[] = [];
  labels: Label[] = [];

  constructor(
    public rng: Rng,
    public width: number,
    public height: number,
    public tremor = 0.5,
  ) {}

  get count(): number {
    return this.strokes.length;
  }

  // Smooth path through a list of points, with the pen wobble applied between them.
  path(points: Pt[], pen: Pen = 1, w?: number, close = false): void {
    if (points.length < 2) return;
    const pts: Pt[] = [];
    const src = close ? [...points, points[0]] : points;
    for (let i = 0; i < src.length - 1; i++) {
      const a = src[i];
      const b = src[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const n = Math.max(1, Math.round(len / 14));
      if (i === 0) pts.push(a);
      for (let k = 1; k < n; k++) {
        const t = k / n;
        const off = spread(this.rng, this.tremor);
        pts.push({ x: a.x + dx * t + nx * off, y: a.y + dy * t + ny * off });
      }
      pts.push(b);
    }
    const d = pathData(pts);
    this.strokes.push(w ? { d, pen, w } : { d, pen });
  }

  line(x1: number, y1: number, x2: number, y2: number, pen: Pen = 1, w?: number): void {
    this.path([{ x: x1, y: y1 }, { x: x2, y: y2 }], pen, w);
  }

  // Circles are drawn a little past full so the ends overlap, like a pen closing a loop.
  circle(cx: number, cy: number, r: number, pen: Pen = 1, w?: number): void {
    const n = Math.max(12, Math.round(r * 1.3));
    const start = this.rng() * Math.PI * 2;
    const sweep = Math.PI * 2 + 0.3;
    const pts: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const a = start + (sweep * i) / n;
      const rr = r * (1 + spread(this.rng, 0.015));
      pts.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
    }
    const keep = this.tremor;
    this.tremor = Math.min(keep, 0.25);
    this.path(pts, pen, w);
    this.tremor = keep;
  }

  dashed(x1: number, y1: number, x2: number, y2: number, pen: Pen = 1, dash = 6, gap = 5, w?: number): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len === 0) return;
    const ux = dx / len;
    const uy = dy / len;
    let pos = 0;
    while (pos < len) {
      const end = Math.min(len, pos + dash);
      this.path([{ x: x1 + ux * pos, y: y1 + uy * pos }, { x: x1 + ux * end, y: y1 + uy * end }], pen, w);
      pos = end + gap;
    }
  }

  arrow(x1: number, y1: number, x2: number, y2: number, pen: Pen = 1, w?: number, head = 7): void {
    this.line(x1, y1, x2, y2, pen, w);
    const a = Math.atan2(y2 - y1, x2 - x1);
    const spreadAngle = 0.45;
    for (const s of [1, -1]) {
      const b = a + Math.PI + s * spreadAngle;
      this.line(x2, y2, x2 + Math.cos(b) * head, y2 + Math.sin(b) * head, pen, w);
    }
  }

  rect(x: number, y: number, w: number, h: number, pen: Pen = 1, sw?: number): void {
    this.path([{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }], pen, sw, true);
  }

  // Four corner brackets around a box, the way a detector marks a face.
  brackets(x: number, y: number, w: number, h: number, pen: Pen = 2, len = 4, sw?: number): void {
    this.line(x, y + len, x, y, pen, sw);
    this.line(x, y, x + len, y, pen, sw);
    this.line(x + w - len, y, x + w, y, pen, sw);
    this.line(x + w, y, x + w, y + len, pen, sw);
    this.line(x + w, y + h - len, x + w, y + h, pen, sw);
    this.line(x + w, y + h, x + w - len, y + h, pen, sw);
    this.line(x + len, y + h, x, y + h, pen, sw);
    this.line(x, y + h, x, y + h - len, pen, sw);
  }

  text(x: number, y: number, text: string, opts: LabelOpts = {}): void {
    this.labels.push({
      x,
      y,
      text,
      pen: opts.pen ?? 1,
      anchor: opts.anchor ?? 'start',
      kind: opts.kind ?? 'name',
      rotate: opts.rotate,
      after: Math.max(0, this.count - 1),
    });
  }

  crops(inset = 8, len = 7): void {
    const W = this.width;
    const H = this.height;
    const keep = this.tremor;
    this.tremor = 0.2;
    for (const [x, y, sx, sy] of [
      [inset, inset, 1, 1],
      [W - inset, inset, -1, 1],
      [W - inset, H - inset, -1, -1],
      [inset, H - inset, 1, -1],
    ]) {
      this.line(x, y, x + sx * len, y, 1, 0.8);
      this.line(x, y, x, y + sy * len, 1, 0.8);
    }
    this.tremor = keep;
  }

  sketch(): Sketch {
    return { width: this.width, height: this.height, strokes: this.strokes, labels: this.labels };
  }
}
