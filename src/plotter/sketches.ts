import { Pad, type Pen, type Pt, type Sketch } from './pad';
import { type Rng, int, pick, range, spread } from './random';

export type Words = (key: string) => string;
export type SketchFn = (rng: Rng, variant: string, w: Words) => Sketch;

// ---------------------------------------------------------------------------
// Hero: self portrait as an incomplete knowledge graph

export type NodeKind = 'me' | 'hub' | 'place' | 'subject' | 'open';

export interface GNode {
  id: string;
  kind: NodeKind;
  x: number;
  y: number;
  label?: string;
  lx?: number;
  ly?: number;
  anchor?: 'start' | 'middle' | 'end';
}

export interface GEdge {
  a: string;
  b: string;
  label?: string;
  pen?: Pen;
  dashed?: boolean;
  at?: number;
  below?: boolean;
}

export const nodeRadius: Record<NodeKind, number> = { me: 15, hub: 7, place: 6, subject: 6.5, open: 11 };

export const wideNodes: GNode[] = [
  { id: 'me', kind: 'me', x: 400, y: 300, label: 'me', lx: 380, ly: 305, anchor: 'end' },

  // study
  { id: 'study', kind: 'hub', x: 500, y: 225, label: 'study', lx: 516, ly: 229 },
  { id: 'uva', kind: 'place', x: 602, y: 148, label: 'University\nof Amsterdam', lx: 590, ly: 126, anchor: 'end' },
  { id: 'dist', kind: 'subject', x: 658, y: 60, label: 'distillation', lx: 670, ly: 64 },
  { id: 'rl', kind: 'subject', x: 658, y: 90, label: 'reinforcement learning', lx: 670, ly: 94 },
  { id: 'adl', kind: 'subject', x: 658, y: 25, label: 'advanced deep learning', lx: 670, ly: 29 },
  { id: 'cv', kind: 'subject', x: 658, y: 120, label: 'computer vision', lx: 670, ly: 124 },
  { id: 'sym', kind: 'subject', x: 658, y: 150, label: 'symmetry', lx: 670, ly: 154 },
  { id: 'ir', kind: 'subject', x: 658, y: 180, label: 'information retrieval', lx: 670, ly: 184 },
  { id: 'safe', kind: 'subject', x: 658, y: 210, label: 'safe data', lx: 670, ly: 214 },
  { id: 'rec', kind: 'subject', x: 658, y: 240, label: 'recommender systems', lx: 670, ly: 244 },
  { id: 'gs', kind: 'subject', x: 658, y: 276, label: '3DGS', lx: 670, ly: 280 },
  { id: 'snu', kind: 'place', x: 402, y: 68, label: 'Seoul National University', lx: 420, ly: 82 },
  { id: 'gest', kind: 'subject', x: 285, y: 24, label: 'gestures', lx: 271, ly: 28, anchor: 'end' },
  { id: 'priv', kind: 'subject', x: 530, y: 32, label: 'privacy', lx: 544, ly: 36 },
  { id: 'vu', kind: 'place', x: 330, y: 130, label: 'VU Amsterdam', lx: 316, ly: 146, anchor: 'end' },
  { id: 'kg', kind: 'subject', x: 205, y: 70, label: 'knowledge graphs', lx: 191, ly: 74, anchor: 'end' },
  { id: 'mi', kind: 'place', x: 600, y: 345, label: 'Fruitport, Michigan', lx: 614, ly: 349 },
  { id: 'bol', kind: 'place', x: 500, y: 362, label: 'Boleslawiec', lx: 514, ly: 366 },

  // science
  { id: 'sci', kind: 'hub', x: 300, y: 200, label: 'science', lx: 314, ly: 196 },
  { id: 'math', kind: 'subject', x: 150, y: 120, label: 'mathematics', lx: 136, ly: 124, anchor: 'end' },
  { id: 'stat', kind: 'subject', x: 120, y: 170, label: 'statistics', lx: 106, ly: 174, anchor: 'end' },
  { id: 'logic', kind: 'subject', x: 115, y: 225, label: 'logic', lx: 101, ly: 229, anchor: 'end' },
  { id: 'lang', kind: 'subject', x: 150, y: 280, label: 'language', lx: 136, ly: 284, anchor: 'end' },
  { id: 'sp', kind: 'subject', x: 200, y: 325, label: 'speech', lx: 186, ly: 329, anchor: 'end' },

  // hobby
  { id: 'hobby', kind: 'hub', x: 330, y: 420, label: 'hobbies', lx: 344, ly: 414 },
  { id: 'tr', kind: 'subject', x: 230, y: 380, label: 'trumpet', lx: 240, ly: 371 },
  { id: 'msch', kind: 'subject', x: 130, y: 330, label: 'music school', lx: 116, ly: 334, anchor: 'end' },
  { id: 'orch', kind: 'subject', x: 120, y: 385, label: 'orchestras', lx: 106, ly: 389, anchor: 'end' },
  { id: 'bands', kind: 'subject', x: 140, y: 440, label: 'bands', lx: 154, ly: 444 },
  { id: 'us', kind: 'subject', x: 60, y: 480, label: 'US', lx: 46, ly: 484, anchor: 'end' },
  { id: 'de', kind: 'subject', x: 100, y: 510, label: 'Germany', lx: 84, ly: 532, anchor: 'middle' },
  { id: 'plc', kind: 'subject', x: 175, y: 465, label: 'Poland', lx: 188, ly: 466 },
  { id: 'nld', kind: 'subject', x: 120, y: 560, label: 'Netherlands', lx: 120, ly: 582, anchor: 'middle' },
  { id: 'books', kind: 'subject', x: 190, y: 500, label: 'non-fiction books', lx: 186, ly: 522, anchor: 'middle' },
  { id: 'art', kind: 'subject', x: 295, y: 490, label: 'art', lx: 295, ly: 512, anchor: 'middle' },
  { id: 'chess', kind: 'subject', x: 250, y: 525, label: 'chess', lx: 250, ly: 547, anchor: 'middle' },
  { id: 'karate', kind: 'subject', x: 320, y: 550, label: 'karate', lx: 320, ly: 572, anchor: 'middle' },
  { id: 'travel', kind: 'subject', x: 390, y: 520, label: 'travel', lx: 390, ly: 542, anchor: 'middle' },
  { id: 'pod', kind: 'subject', x: 385, y: 445, label: 'podcasts', lx: 396, ly: 467, anchor: 'middle' },

  // work
  { id: 'work', kind: 'hub', x: 520, y: 420, label: 'work', lx: 508, ly: 438, anchor: 'end' },
  { id: 'start', kind: 'place', x: 630, y: 420, label: 'startups', lx: 622, ly: 404, anchor: 'end' },
  { id: 'unc', kind: 'subject', x: 720, y: 395, label: 'uncertainty', lx: 734, ly: 399 },
  { id: 'intern', kind: 'place', x: 600, y: 490, label: 'internships', lx: 586, ly: 494, anchor: 'end' },
  { id: 'asia', kind: 'place', x: 690, y: 450, label: 'Asia', lx: 690, ly: 433, anchor: 'middle' },
  { id: 'llm', kind: 'subject', x: 780, y: 430, label: 'LLMs', lx: 792, ly: 434 },
  { id: 'europe', kind: 'place', x: 700, y: 510, label: 'Europe', lx: 700, ly: 532, anchor: 'middle' },
  { id: 'hw', kind: 'subject', x: 790, y: 520, label: 'hardware', lx: 790, ly: 542, anchor: 'middle' },
  { id: 'na', kind: 'place', x: 660, y: 565, label: 'North America', lx: 674, ly: 569 },
  { id: 'mem', kind: 'subject', x: 780, y: 465, label: 'agent memory', lx: 780, ly: 487, anchor: 'middle' },
  { id: 'free', kind: 'subject', x: 504, y: 506, label: 'freelance', lx: 504, ly: 528, anchor: 'middle' },

  { id: 'q', kind: 'open', x: 470, y: 565, label: 'contact me', lx: 488, ly: 570 },
];

export const wideEdges: GEdge[] = [
  { a: 'me', b: 'study' },
  { a: 'study', b: 'vu', label: 'AI BSc' },
  { a: 'vu', b: 'kg', label: 'thesis' },
  { a: 'study', b: 'snu', label: 'exchange', at: 0.3 },
  { a: 'snu', b: 'gest', label: 'robot vision' },
  { a: 'snu', b: 'priv', label: 'field study' },
  { a: 'study', b: 'uva', label: 'AI MSc, now' },
  { a: 'uva', b: 'dist' },
  { a: 'uva', b: 'rl' },
  { a: 'uva', b: 'adl' },
  { a: 'uva', b: 'cv' },
  { a: 'uva', b: 'sym' },
  { a: 'uva', b: 'ir' },
  { a: 'uva', b: 'safe' },
  { a: 'uva', b: 'rec' },
  { a: 'uva', b: 'gs', label: 'thesis', below: true },
  { a: 'study', b: 'mi', label: 'exchange year', at: 0.56 },
  { a: 'study', b: 'bol', label: 'high school', at: 0.52, below: true },

  { a: 'me', b: 'sci' },
  { a: 'sci', b: 'math' },
  { a: 'sci', b: 'stat' },
  { a: 'sci', b: 'logic' },
  { a: 'sci', b: 'lang' },
  { a: 'sci', b: 'sp' },

  { a: 'me', b: 'hobby' },
  { a: 'hobby', b: 'tr' },
  { a: 'tr', b: 'msch' },
  { a: 'tr', b: 'orch' },
  { a: 'tr', b: 'bands' },
  { a: 'bands', b: 'us' },
  { a: 'bands', b: 'de' },
  { a: 'bands', b: 'plc' },
  { a: 'bands', b: 'nld' },
  { a: 'hobby', b: 'books' },
  { a: 'hobby', b: 'art' },
  { a: 'hobby', b: 'chess' },
  { a: 'hobby', b: 'karate' },
  { a: 'hobby', b: 'travel' },
  { a: 'hobby', b: 'pod' },

  { a: 'me', b: 'work' },
  { a: 'work', b: 'start', label: 'R&D lead', below: true },
  { a: 'start', b: 'unc', label: 'research' },
  { a: 'work', b: 'intern' },
  { a: 'intern', b: 'asia' },
  { a: 'asia', b: 'llm' },
  { a: 'asia', b: 'mem' },
  { a: 'intern', b: 'europe' },
  { a: 'europe', b: 'hw' },
  { a: 'intern', b: 'na' },
  { a: 'work', b: 'free' },

  { a: 'me', b: 'q', label: 'predicted', pen: 2, dashed: true },
];

export const tallNodes: GNode[] = [
  { id: 'me', kind: 'me', x: 190, y: 250, label: 'me', lx: 212, ly: 246 },

  { id: 'study', kind: 'hub', x: 250, y: 160, label: 'study', lx: 262, ly: 174 },
  { id: 'uva', kind: 'place', x: 334, y: 95, label: 'UvA', lx: 346, ly: 99 },
  { id: 'dist', kind: 'subject', x: 290, y: 40, label: 'distillation', lx: 290, ly: 20, anchor: 'middle' },
  { id: 'sym', kind: 'subject', x: 340, y: 58, label: 'symmetry', lx: 340, ly: 45, anchor: 'middle' },
  { id: 'gs', kind: 'subject', x: 345, y: 152, label: '3DGS', lx: 345, ly: 172, anchor: 'middle' },
  { id: 'snu', kind: 'place', x: 190, y: 95, label: 'SNU', lx: 176, ly: 99, anchor: 'end' },
  { id: 'gest', kind: 'subject', x: 150, y: 40, label: 'gestures', lx: 136, ly: 44, anchor: 'end' },
  { id: 'priv', kind: 'subject', x: 245, y: 35, label: 'privacy', lx: 231, ly: 27, anchor: 'end' },
  { id: 'vu', kind: 'place', x: 120, y: 150, label: 'VU Amsterdam', lx: 104, ly: 162, anchor: 'end' },
  { id: 'kg', kind: 'subject', x: 36, y: 70, label: 'knowledge graphs', lx: 48, ly: 74 },

  { id: 'sci', kind: 'hub', x: 95, y: 235, label: 'science', lx: 109, ly: 221 },
  { id: 'math', kind: 'subject', x: 30, y: 200, label: 'mathematics', lx: 30, ly: 186 },
  { id: 'stat', kind: 'subject', x: 25, y: 250, label: 'statistics', lx: 12, ly: 270 },
  { id: 'logic', kind: 'subject', x: 85, y: 300, label: 'logic', lx: 99, ly: 304 },

  { id: 'hobby', kind: 'hub', x: 150, y: 350, label: 'hobbies', lx: 164, ly: 346 },
  { id: 'tr', kind: 'subject', x: 150, y: 445, label: 'trumpet', lx: 136, ly: 441, anchor: 'end' },
  { id: 'msch', kind: 'subject', x: 70, y: 505, label: 'music school', lx: 70, ly: 527, anchor: 'middle' },
  { id: 'orch', kind: 'subject', x: 160, y: 540, label: 'orchestras', lx: 160, ly: 562, anchor: 'middle' },
  { id: 'bands', kind: 'subject', x: 250, y: 510, label: 'bands', lx: 250, ly: 532, anchor: 'middle' },
  { id: 'chess', kind: 'subject', x: 70, y: 372, label: 'chess', lx: 70, ly: 354, anchor: 'middle' },
  { id: 'karate', kind: 'subject', x: 235, y: 425, label: 'karate', lx: 249, ly: 429 },
  { id: 'travel', kind: 'subject', x: 60, y: 432, label: 'travel', lx: 60, ly: 454, anchor: 'middle' },
  { id: 'books', kind: 'subject', x: 330, y: 565, label: 'non-fiction books', lx: 316, ly: 569, anchor: 'end' },

  { id: 'work', kind: 'hub', x: 295, y: 290, label: 'work', lx: 285, ly: 308, anchor: 'end' },
  { id: 'start', kind: 'place', x: 330, y: 235, label: 'startups', lx: 318, ly: 239, anchor: 'end' },
  { id: 'free', kind: 'subject', x: 355, y: 320, label: 'freelance', lx: 374, ly: 342, anchor: 'end' },
  { id: 'eng', kind: 'subject', x: 316, y: 380, label: 'engineering', lx: 298, ly: 402 },

  { id: 'q', kind: 'open', x: 330, y: 470, label: 'contact me', lx: 330, ly: 494, anchor: 'middle' },
];

export const tallEdges: GEdge[] = [
  { a: 'me', b: 'study' },
  { a: 'study', b: 'vu', label: 'AI BSc' },
  { a: 'vu', b: 'kg' },
  { a: 'study', b: 'snu' },
  { a: 'snu', b: 'gest' },
  { a: 'snu', b: 'priv' },
  { a: 'study', b: 'uva', label: 'AI MSc' },
  { a: 'uva', b: 'dist' },
  { a: 'uva', b: 'sym' },
  { a: 'uva', b: 'gs' },
  { a: 'me', b: 'sci' },
  { a: 'sci', b: 'math' },
  { a: 'sci', b: 'stat' },
  { a: 'sci', b: 'logic' },
  { a: 'me', b: 'hobby' },
  { a: 'hobby', b: 'tr' },
  { a: 'tr', b: 'msch' },
  { a: 'tr', b: 'orch' },
  { a: 'tr', b: 'bands' },
  { a: 'hobby', b: 'chess' },
  { a: 'hobby', b: 'karate' },
  { a: 'hobby', b: 'travel' },
  { a: 'hobby', b: 'books' },
  { a: 'me', b: 'work' },
  { a: 'work', b: 'start' },
  { a: 'work', b: 'free' },
  { a: 'work', b: 'eng' },
  { a: 'me', b: 'q', label: 'predicted', pen: 2, dashed: true, below: true },
];

function drawNode(pad: Pad, n: GNode, w: Words): void {
  const r = nodeRadius[n.kind];
  const j = () => spread(pad.rng, 1);
  switch (n.kind) {
    case 'me':
      pad.circle(n.x, n.y, 9);
      pad.circle(n.x + j() * 0.5, n.y + j() * 0.5, r);
      break;
    case 'hub':
      pad.circle(n.x, n.y, r);
      pad.circle(n.x, n.y, 2.2, 1, 2.4);
      break;
    case 'place':
      pad.circle(n.x, n.y, r);
      break;
    case 'subject':
      pad.rect(n.x - r + j() * 0.3, n.y - r + j() * 0.3, r * 2, r * 2);
      break;
    case 'open': {
      // a dashed ring, drawn as short arcs
      const n0 = 10;
      for (let i = 0; i < n0; i++) {
        const a0 = (i / n0) * Math.PI * 2;
        const a1 = a0 + (Math.PI * 2) / n0 * 0.55;
        const pts: Pt[] = [];
        for (let k = 0; k <= 3; k++) {
          const a = a0 + ((a1 - a0) * k) / 3;
          pts.push({ x: n.x + Math.cos(a) * r, y: n.y + Math.sin(a) * r });
        }
        pad.path(pts, 2);
      }
      pad.circle(n.x - 3.6, n.y - 2.5, 0.9, 2);
      pad.circle(n.x + 3.6, n.y - 2.5, 0.9, 2);
      pad.path(
        [
          { x: n.x - 4.5, y: n.y + 2 },
          { x: n.x - 2.5, y: n.y + 4.5 },
          { x: n.x, y: n.y + 5.3 },
          { x: n.x + 2.5, y: n.y + 4.5 },
          { x: n.x + 4.5, y: n.y + 2 },
        ],
        2,
      );
      break;
    }
  }
  if (n.label) {
    pad.text(n.lx ?? n.x, n.ly ?? n.y, w(n.label), {
      anchor: n.anchor ?? 'start',
      pen: n.kind === 'open' ? 2 : 1,
    });
  }
}

function drawEdge(pad: Pad, nodes: Map<string, GNode>, e: GEdge, w: Words): void {
  const a = nodes.get(e.a)!;
  const b = nodes.get(e.b)!;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const pad1 = nodeRadius[a.kind] + 3;
  const pad2 = nodeRadius[b.kind] + 3;
  const x1 = a.x + ux * pad1;
  const y1 = a.y + uy * pad1;
  const x2 = b.x - ux * pad2;
  const y2 = b.y - uy * pad2;
  const pen = e.pen ?? 1;
  if (e.dashed) pad.dashed(x1, y1, x2, y2, pen, 7, 5);
  else pad.line(x1, y1, x2, y2, pen);
  if (e.label) {
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg > 90 || deg < -90) deg += 180;
    // move along the direction the letters grow, so they never stand on the line
    const rad = (deg * Math.PI) / 180;
    const nx = Math.sin(rad);
    const ny = -Math.cos(rad);
    const f = e.at ?? 0.5;
    // above the line by default; below needs room for the letters
    const off = e.below ? -14 : 9;
    const mx = x1 + (x2 - x1) * f + nx * off;
    const my = y1 + (y2 - y1) * f + ny * off;
    pad.text(mx, my, w(e.label), { kind: 'tag', anchor: 'middle', rotate: deg, pen });
  }
}

// sheet sizes of the portrait graph, wide for desktop and tall for phones
export const heroSheet = { wide: { width: 840, height: 600 }, tall: { width: 380, height: 590 } };

const hero: SketchFn = (rng, variant, w) => {
  const tall = variant === 'tall';
  const size = tall ? heroSheet.tall : heroSheet.wide;
  const pad = new Pad(rng, size.width, size.height, 0.6);
  const nodes = tall ? tallNodes : wideNodes;
  const edges = tall ? tallEdges : wideEdges;
  const map = new Map(nodes.map((n) => [n.id, n]));
  const drawn = new Set<string>();

  drawNode(pad, map.get('me')!, w);
  drawn.add('me');
  for (const e of edges) {
    if (!drawn.has(e.a)) {
      drawNode(pad, map.get(e.a)!, w);
      drawn.add(e.a);
    }
    drawEdge(pad, map, e, w);
    if (!drawn.has(e.b)) {
      drawNode(pad, map.get(e.b)!, w);
      drawn.add(e.b);
    }
  }
  pad.crops(10, 9);
  return pad.sketch();
};

// ---------------------------------------------------------------------------
// Works

const thesis: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260);
  const h = { x: 80, y: 130 };
  const context: Pt[] = [
    { x: 30 + spread(rng, 6), y: 60 + spread(rng, 8) },
    { x: 40 + spread(rng, 6), y: 205 + spread(rng, 8) },
    { x: 125 + spread(rng, 6), y: 45 + spread(rng, 8) },
  ];
  pad.circle(h.x, h.y, 7);
  pad.circle(h.x, h.y, 10.5);
  pad.text(h.x - 16, h.y + 4, w('h'), { anchor: 'end' });
  for (const c of context) {
    const dx = c.x - h.x;
    const dy = c.y - h.y;
    const l = Math.hypot(dx, dy);
    pad.line(h.x + (dx / l) * 13, h.y + (dy / l) * 13, c.x - (dx / l) * 8, c.y - (dy / l) * 8);
    pad.circle(c.x, c.y, 5);
  }
  const col = 290;
  const ys = [40, 76, 112, 148, 184, 220].map((y) => y + spread(rng, 3));
  pad.text(col, 20, w('t ?'), { anchor: 'middle' });
  const chosen = int(rng, 1, 4);
  ys.forEach((y, i) => {
    const dx = col - h.x;
    const dy = y - h.y;
    const l = Math.hypot(dx, dy);
    pad.dashed(h.x + (dx / l) * 13, h.y + (dy / l) * 13, col - (dx / l) * 9, y - (dy / l) * 9, 1, 5, 6, 0.9);
    pad.circle(col, y, 5.5);
    void i;
  });
  const ty = ys[chosen];
  const dx = col - h.x;
  const dy = ty - h.y;
  const l = Math.hypot(dx, dy);
  pad.arrow(h.x + (dx / l) * 13, h.y + (dy / l) * 13, col - (dx / l) * 14, ty - (dy / l) * 14, 2);
  // the relation is named near the tails, where the candidate lines are furthest apart,
  // and lifted off its arrow at a right angle
  const ang = Math.atan2(dy, dx);
  const along = 0.72;
  pad.text(h.x + dx * along + Math.sin(ang) * 6.5, h.y + dy * along - Math.cos(ang) * 6.5, w('r'), {
    kind: 'tag',
    anchor: 'middle',
    pen: 2,
    rotate: (ang * 180) / Math.PI,
  });
  pad.circle(col, ty, 11, 2);
  pad.crops();
  return pad.sketch();
};

const gesture: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.45);
  const base: Pt[] = [
    { x: 85, y: 235 },
    { x: 60, y: 215 }, { x: 42, y: 190 }, { x: 28, y: 168 }, { x: 16, y: 150 },
    { x: 65, y: 160 }, { x: 58, y: 120 }, { x: 54, y: 92 }, { x: 51, y: 68 },
    { x: 85, y: 152 }, { x: 84, y: 105 }, { x: 84, y: 72 }, { x: 84, y: 45 },
    { x: 105, y: 158 }, { x: 110, y: 115 }, { x: 113, y: 85 }, { x: 115, y: 60 },
    { x: 122, y: 172 }, { x: 134, y: 140 }, { x: 142, y: 118 }, { x: 148, y: 100 },
  ];
  const pts = base.map((p) => ({ x: p.x + spread(rng, 2.2), y: p.y + spread(rng, 2.2) }));
  const bones: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17],
  ];
  for (const [a, b] of bones) pad.line(pts[a].x, pts[a].y, pts[b].x, pts[b].y);
  for (const p of pts) pad.circle(p.x, p.y, 2.2);

  // a fingertip moving over time, the raw track and its weighted moving average
  const n = 60;
  const x0 = 195;
  const x1 = 335;
  const mid = 135;
  const raw: number[] = [];
  const phase = range(rng, 0, Math.PI * 2);
  const freq = range(rng, 1.4, 2.4);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const smooth = Math.sin(t * Math.PI * freq + phase) * 28 + Math.sin(t * 9 + phase) * 6;
    raw.push(smooth + spread(rng, 9));
  }
  const win = 7;
  const wma: number[] = raw.map((_, i) => {
    let num = 0;
    let den = 0;
    for (let k = 0; k < win; k++) {
      const j = i - k;
      if (j < 0) break;
      const wt = win - k;
      num += raw[j] * wt;
      den += wt;
    }
    return num / den;
  });
  const toPt = (v: number, i: number): Pt => ({ x: x0 + ((x1 - x0) * i) / (n - 1), y: mid + v });
  pad.tremor = 0.15;
  pad.dashed(pts[8].x + 4, pts[8].y - 3, x0 - 4, toPt(raw[0], 0).y, 1, 4, 5, 0.8);
  pad.path(raw.map(toPt), 1, 1.1);
  pad.text(x0, 52, w('raw'), { kind: 'tag' });
  pad.path(wma.map(toPt), 2, 1.8);
  pad.text(x0 + 50, 52, w('wma'), { kind: 'tag', pen: 2 });
  pad.text((x0 + x1) / 2, 232, w('index fingertip, x over time'), { kind: 'tag', anchor: 'middle' });
  pad.crops();
  return pad.sketch();
};

const voice: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.2);
  const bars = 76;
  const x0 = 40;
  const x1 = 332;
  const step = (x1 - x0) / (bars - 1);

  const human = new Array<number>(bars).fill(0);
  let pos = int(rng, 0, 3);
  while (pos < bars) {
    const len = int(rng, 4, 9);
    const amp = range(rng, 0.45, 1);
    for (let k = 0; k < len && pos + k < bars; k++) {
      human[pos + k] = amp * Math.sin((Math.PI * (k + 0.5)) / len);
    }
    pos += len + int(rng, 1, 5);
  }
  const synth = new Array<number>(bars).fill(0);
  pos = 2;
  while (pos < bars) {
    const len = 6;
    for (let k = 0; k < len && pos + k < bars; k++) {
      synth[pos + k] = 0.85 * Math.sin((Math.PI * (k + 0.5)) / len);
    }
    pos += len + 2;
  }

  const row = (env: number[], cy: number, pen: Pen, noise: number) => {
    for (let i = 0; i < bars; i++) {
      const h = env[i] * 50 * (1 - noise + noise * 2 * rng()) + 1.5 + rng() * noise * 10;
      const x = x0 + i * step;
      pad.line(x, cy - h / 2, x, cy + h / 2, pen, pen === 1 ? 1.4 : 1.6);
    }
  };
  pad.text(x0, 42, w('human'), { kind: 'tag' });
  row(human, 88, 1, 0.35);
  pad.text(x0, 150, w('synthetic'), { kind: 'tag', pen: 2 });
  row(synth, 196, 2, 0.05);
  pad.crops();
  return pad.sketch();
};

const sentence: SketchFn = (rng, _variant, _w) => {
  const pad = new Pad(rng, 360, 260, 0.3);
  const tags = ['PER', 'ORG', 'LOC', 'DATE'];
  const left = 36;
  const right = 318;
  for (let line = 0; line < 5; line++) {
    const y = 52 + line * 40 + spread(rng, 1.5);
    let x = left;
    const words: { x: number; w: number }[] = [];
    while (x < right - 14) {
      const width = Math.min(right - x, int(rng, 14, 40));
      const pts: Pt[] = [];
      const freq = range(rng, 0.9, 1.4);
      for (let k = 0; k <= width; k += 3) {
        pts.push({ x: x + k, y: y + Math.sin(k * freq + line) * 2.6 + spread(rng, 0.6) });
      }
      pad.path(pts, 1, 1.1);
      words.push({ x, w: width });
      x += width + int(rng, 7, 11);
    }
    // a tag sits above and after its word; two marked words are never neighbours, and no tag
    // runs into the plus and minus marks at the end of the line
    const fits = words.map((_, i) => i).filter((i) => words[i].x + words[i].w + 40 < 328);
    const n = fits.length > 3 && rng() < 0.4 ? 2 : 1;
    const marked: number[] = [];
    for (let tries = 0; fits.length && marked.length < n && tries < 40; tries++) {
      const i = fits[int(rng, 0, fits.length - 1)];
      if (marked.every((j) => Math.abs(i - j) >= 2)) marked.push(i);
    }
    for (const i of marked) {
      const wd = words[i];
      pad.rect(wd.x - 3, y - 8, wd.w + 6, 16, 2, 1.4);
      pad.text(wd.x + wd.w + 6, y - 12, pick(rng, tags), { kind: 'tag', pen: 2 });
    }
    const plus = rng() < 0.55;
    const mx = 338;
    pad.line(mx - 5, y, mx + 5, y, 2);
    if (plus) pad.line(mx, y - 5, mx, y + 5, 2);
  }
  pad.crops();
  return pad.sketch();
};

const logic: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.5);
  const r = 25;
  // each world says what is true and false in it
  const worlds: { x: number; y: number; t: string }[] = [
    { x: 95, y: 74, t: 'p, q' },
    { x: 265, y: 74, t: 'p, ¬q' },
    { x: 95, y: 180, t: '¬p, q' },
    { x: 265, y: 180, t: '¬p, ¬q' },
  ];
  const ws = worlds.map((o) => ({ ...o, x: o.x + spread(rng, 4), y: o.y + spread(rng, 4) }));
  for (const o of ws) {
    pad.circle(o.x, o.y, r);
    pad.text(o.x, o.y + 4.5, o.t, { anchor: 'middle' });
  }
  const link = (a: number, b: number, pen: Pen = 1) => {
    const dx = ws[b].x - ws[a].x;
    const dy = ws[b].y - ws[a].y;
    const l = Math.hypot(dx, dy);
    pad.arrow(ws[a].x + (dx / l) * (r + 3), ws[a].y + (dy / l) * (r + 3), ws[b].x - (dx / l) * (r + 4), ws[b].y - (dy / l) * (r + 4), pen);
  };
  link(0, 1);
  link(1, 3);
  link(0, 2);
  link(2, 3);
  // a loop back onto one world
  const lp = ws[1];
  pad.circle(lp.x + r * 0.78, lp.y - r * 0.78, 8.5);
  pad.text(lp.x + r * 0.78 + 12, lp.y - r * 0.78 - 8, w('R'), { kind: 'tag' });

  // the agent learns p, so both worlds where p is false are gone, with the arrows into them
  const k = r * 0.8;
  for (const g of [ws[2], ws[3]]) {
    pad.line(g.x - k, g.y - k, g.x + k, g.y + k, 2);
    pad.line(g.x + k, g.y - k, g.x - k, g.y + k, 2);
  }
  for (const [a, b] of [
    [0, 2],
    [1, 3],
  ]) {
    const sx = (ws[a].x + ws[b].x) / 2;
    const sy = (ws[a].y + ws[b].y) / 2;
    pad.line(sx - 8, sy - 5, sx + 8, sy + 5, 2);
  }
  pad.text((ws[2].x + ws[3].x) / 2, Math.max(ws[2].y, ws[3].y) + r + 22, w('learn p'), { kind: 'tag', pen: 2, anchor: 'middle' });
  pad.crops();
  return pad.sketch();
};

const tower: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.5);
  const ground = 228;
  const top = 28;
  const cx = 180 + spread(rng, 10);
  const baseHalf = 24;
  const topHalf = 7;
  const left = (y: number) => cx - baseHalf + (baseHalf - topHalf) * ((ground - y) / (ground - top));
  const right = (y: number) => cx + baseHalf - (baseHalf - topHalf) * ((ground - y) / (ground - top));

  pad.line(left(ground), ground, left(top), top);
  pad.line(right(ground), ground, right(top), top);
  pad.line(left(top), top, right(top), top);
  for (let y = ground - 12; y > top + 6; y -= 12) {
    pad.line(left(y) + 1, y + spread(rng, 0.8), right(y) - 1, y + spread(rng, 0.8), 1, 0.9);
  }
  pad.line(cx - 1, top, cx + spread(rng, 1), top - 14);
  pad.line(18, ground + spread(rng, 1), 342, ground + spread(rng, 1));

  const people: number[] = [52, 92, 128, 246, 288, 322].map((x) => x + spread(rng, 6));
  const heads: Pt[] = [];
  for (const px of people) {
    const hy = ground - 26 + spread(rng, 2);
    pad.circle(px, hy, 4);
    pad.line(px, hy + 4, px + spread(rng, 1), ground - 7);
    pad.line(px, ground - 7, px - 3.5 + spread(rng, 1), ground);
    pad.line(px, ground - 7, px + 3.5 + spread(rng, 1), ground);
    const ay = hy + 9;
    pad.line(px, ay, px - 4 + spread(rng, 1), ay + 6);
    pad.line(px, ay, px + 4 + spread(rng, 1), ay + 6);
    heads.push({ x: px, y: hy });
  }

  // the camera, and what it sees
  const camY = top + 48 + spread(rng, 10);
  const camX = right(camY) + 1;
  pad.rect(camX, camY - 3, 7, 5, 2);
  pad.line(camX + 7, camY - 3, camX + 11, camY - 5, 2);
  pad.line(camX + 7, camY + 2, camX + 11, camY + 4, 2);
  pad.text(camX + 14, camY + 2, w('cam'), { kind: 'tag', pen: 2 });
  const camX2 = left(camY) - 1;
  pad.rect(camX2 - 7, camY - 3, 7, 5, 2);
  for (const h of heads) {
    const from = h.x < cx ? { x: camX2 - 7, y: camY + 1 } : { x: camX + 7, y: camY + 1 };
    pad.dashed(from.x, from.y, h.x, h.y - 8, 2, 3, 4, 0.8);
  }
  for (const h of heads) pad.brackets(h.x - 7, h.y - 7, 14, 14, 2, 3.5, 1.5);
  pad.crops();
  return pad.sketch();
};

// Two singular value spectra: the distilled student keeps more of its tail.
const distill: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.4);
  const ox = 48;
  const oy = 215;
  const top = 60;
  const right = 300;
  pad.line(ox, oy, right, oy);
  pad.line(ox, oy, ox, top);
  pad.text((ox + right) / 2, oy + 16, w('singular values, in order'), { kind: 'tag', anchor: 'middle' });
  pad.text(ox - 10, (oy + top) / 2, w('size'), { kind: 'tag', anchor: 'middle', rotate: -90 });

  const n = 36;
  const curve = (tau: number, pen: Pen, w: number) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const x = ox + 10 + ((right - ox - 20) * i) / n;
      const y = oy - 6 - 140 * Math.exp(-i / tau) * (1 + spread(rng, 0.03));
      pts.push({ x, y });
    }
    pad.path(pts, pen, w);
    return pts;
  };
  const ceTau = range(rng, 4.5, 6);
  const kdTau = range(rng, 13, 17);
  const ce = curve(ceTau, 1, 1.3);
  pad.line(ox + 70, top + 8, ox + 84, top + 8, 1, 1.3);
  pad.text(ox + 90, top + 11, w('plain answers'), { kind: 'tag' });
  const kd = curve(kdTau, 2, 1.8);
  pad.line(ox + 70, top + 22, ox + 84, top + 22, 2, 1.8);
  pad.text(ox + 90, top + 25, w('distilled'), { kind: 'tag', pen: 2 });

  // the slack between the two: hatched where it is widest, and named along the gap after it,
  // the word laid on the line halfway between the curves
  for (let i = 5; i <= 11; i += 3) {
    pad.line(ce[i].x, ce[i].y - 2, kd[i].x, kd[i].y + 2, 2, 0.8);
  }
  const midAt = (i: number): Pt => ({ x: kd[i].x, y: (kd[i].y + ce[i].y) / 2 });
  const m0 = midAt(13);
  const m1 = midAt(23);
  const tilt = Math.atan2(m1.y - m0.y, m1.x - m0.x);
  const mc = midAt(18);
  pad.text(mc.x - Math.sin(tilt) * 3, mc.y + Math.cos(tilt) * 3, w('wiggle room'), {
    kind: 'tag',
    pen: 2,
    anchor: 'middle',
    rotate: (tilt * 180) / Math.PI,
  });

  // teacher and student, top right
  const tx = 262;
  const ty = 76;
  pad.circle(tx, ty, 12);
  pad.circle(tx, ty, 8.5);
  pad.arrow(tx + 16, ty, tx + 44, ty, 1, 1, 5);
  pad.circle(tx + 52, ty, 6.5);
  pad.text(tx, ty + 24, w('teacher'), { kind: 'tag', anchor: 'middle' });
  pad.text(tx + 52, ty + 24, w('student'), { kind: 'tag', anchor: 'middle' });
  pad.crops();
  return pad.sketch();
};

// Six reference frames tied by a symmetry, then the same frames let loose.
const platonic: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.4);
  const frames = (cx: number, cy: number, r: number, pen: Pen, drift: number, w: number) => {
    const base = range(rng, 0, Math.PI / 3);
    const pts: Pt[] = [];
    for (let i = 0; i < 6; i++) {
      const a = base + (i * Math.PI) / 3;
      const x = cx + Math.cos(a) * r + spread(rng, drift * 4);
      const y = cy + Math.sin(a) * r + spread(rng, drift * 4);
      pts.push({ x, y });
      const t = a + Math.PI / 2 + spread(rng, drift * 0.5);
      pad.arrow(x, y, x + Math.cos(t) * 16, y + Math.sin(t) * 16, pen, w, 5.5);
      const u = a + spread(rng, drift * 0.5);
      pad.arrow(x, y, x + Math.cos(u) * 12, y + Math.sin(u) * 12, pen, w, 4);
    }
    pad.tremor = 0.2;
    for (let i = 0; i < 6; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % 6];
      pad.dashed(p.x, p.y, q.x, q.y, pen, 4, 5, 0.7);
    }
    pad.tremor = 0.4;
    pad.circle(cx, cy, 2.5, pen);
  };
  frames(100, 128, 58, 1, 0, 1.3);
  pad.text(100, 220, w('exact'), { kind: 'tag', anchor: 'middle' });
  // the arrow alone says it: the two shapes are named exact and relaxed below
  pad.arrow(168, 128, 196, 128, 1, 1, 5);
  frames(262, 128, 58, 1, 0, 0.7);
  frames(262, 128, 58, 2, 1, 1.6);
  pad.text(262, 220, w('relaxed'), { kind: 'tag', anchor: 'middle', pen: 2 });
  pad.crops();
  return pad.sketch();
};

// A pile of web documents going through a filter. Red is what gets removed.
const filter: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.4);
  const doc = (x: number, y: number, pen: Pen = 1) => {
    pad.rect(x, y, 30, 22, pen, 1);
    for (let k = 0; k < 3; k++) {
      const yy = y + 6 + k * 5.5;
      pad.line(x + 5, yy, x + 25 - int(rng, 0, 9), yy, pen, 0.8);
    }
  };
  const n = 7;
  const leftX = 36;
  const rightX = 290;
  const ys: number[] = [];
  for (let i = 0; i < n; i++) ys.push(34 + i * 27 + spread(rng, 1.5));
  for (const y of ys) doc(leftX, y);
  pad.text(leftX, 24, w('the open web'), { kind: 'tag' });

  const fx = 172;
  pad.dashed(fx, 26, fx, 232, 1, 5, 4, 1);
  pad.text(fx, 246, w('filter'), { kind: 'tag', anchor: 'middle' });
  pad.text(rightX + 30, 24, w('training data'), { kind: 'tag', anchor: 'end' });

  // as in the paper: toxic text is removed, topical text (harm discussed, not done) is kept
  const removed = new Set<number>();
  while (removed.size < 3) removed.add(int(rng, 0, n - 1));
  let keptRow = 0;
  for (let i = 0; i < n; i++) {
    const y = ys[i];
    // each document's class is written above its own line, before the filter, where no line crosses
    if (removed.has(i)) {
      pad.line(leftX + 30, y + 11, fx - 6, y + 11, 1, 0.9);
      pad.line(fx - 14, y + 3, fx + 2, y + 19, 2);
      pad.line(fx + 2, y + 3, fx - 14, y + 19, 2);
      pad.text(leftX + 40, y + 5, w('toxic'), { kind: 'tag', pen: 2 });
    } else {
      const ty = 50 + keptRow * 34 + spread(rng, 1.5);
      if (keptRow === 0) pad.text(leftX + 40, y + 5, w('topical'), { kind: 'tag' });
      keptRow++;
      pad.line(leftX + 30, y + 11, fx - 4, y + 11, 1, 0.9);
      pad.line(fx + 4, y + 11, rightX - 6, ty + 11, 1, 0.9);
      doc(rightX, ty);
    }
  }
  pad.crops();
  return pad.sketch();
};

// A catalogue of items. The baseline reaches many of them, the generative model fewer.
const catalogue: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.35);
  // an item becomes a short code
  pad.circle(46, 44, 7);
  pad.arrow(60, 44, 86, 44, 1, 1, 5);
  for (let k = 0; k < 3; k++) pad.rect(94 + k * 16, 37, 12, 14, 1, 1);
  pad.text(154, 48, w('item as a code'), { kind: 'tag' });

  const cols = 14;
  const rows = 6;
  const x0 = 40;
  const y0 = 80;
  const step = 20;
  const cells: Pt[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + c * step;
      const y = y0 + r * step;
      cells.push({ x, y });
      pad.rect(x, y, 13, 13, 1, 0.8);
    }
  }
  const total = cells.length;
  // baseline: spread over 59 percent of the catalogue
  const order = cells.map((_, i) => i).sort(() => rng() - 0.5);
  const baseline = new Set(order.slice(0, Math.round(total * 0.59)));
  for (const i of baseline) {
    const c = cells[i];
    pad.line(c.x + 3, c.y + 7, c.x + 6, c.y + 10, 1, 1.2);
    pad.line(c.x + 6, c.y + 10, c.x + 10.5, c.y + 3.5, 1, 1.2);
  }
  // generative: 40 percent, concentrated on the popular corner
  const weight = (i: number) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    return Math.exp(-(c / 5.5) - r / 3) + rng() * 0.05;
  };
  const gen = cells
    .map((_, i) => i)
    .sort((a, b) => weight(b) - weight(a))
    .slice(0, Math.round(total * 0.4));
  for (const i of gen) {
    const c = cells[i];
    pad.circle(c.x + 6.5, c.y + 6.5, 4, 2, 1.6);
  }
  pad.text(x0, y0 + rows * step + 12, w('baseline, 59 percent of items'), { kind: 'tag' });
  pad.text(x0, y0 + rows * step + 26, w('generative, 40 percent'), { kind: 'tag', pen: 2 });
  pad.crops();
  return pad.sketch();
};

// Early stopping: the best validation score rises in steps and then goes flat; the rule ends the
// run once 30 percent of the budget has passed without a new best, and what follows is saved.
// Below, where the budget goes: scoring candidates on the validation set takes nine tenths of it.
const stopping: SketchFn = (rng, _variant, w) => {
  const pad = new Pad(rng, 360, 260, 0.4);
  const ox = 48;
  const oy = 148;
  const top = 40;
  const right = 318;
  const budgetX = right - 10;
  pad.line(ox, oy, right, oy);
  pad.line(ox, oy, ox, top);
  pad.text(ox + 2, oy + 13, w('rollouts'), { kind: 'tag' });
  pad.text(ox - 10, (oy + top) / 2, w('best score so far'), { kind: 'tag', anchor: 'middle', rotate: -90 });
  pad.dashed(budgetX, top + 4, budgetX, oy - 2, 1, 4, 4, 0.7);
  pad.text(budgetX, top - 4, w('budget'), { kind: 'tag', anchor: 'middle' });

  // accepted candidates: each a step up, the last one well before the budget runs out
  const x0 = ox + 6;
  const at = (f: number) => x0 + (budgetX - x0) * f;
  const steps = [0.07, 0.17, 0.3, 0.45].map((f) => f + spread(rng, 0.02));
  const rises = [22, 13, 16, 10];
  let x = x0;
  let y = oy - 16 - range(rng, 0, 6);
  pad.circle(x, y, 2.2, 1, 1);
  for (let i = 0; i < steps.length; i++) {
    const nx = at(steps[i]);
    const ny = y - rises[i] * range(rng, 0.85, 1.15);
    pad.line(x, y, nx, y, 1, 1.4);
    pad.line(nx, y, nx, ny, 1, 1.4);
    pad.circle(nx, ny, 2.2, 1, 1);
    x = nx;
    y = ny;
  }
  pad.line(x, y, budgetX, y, 1, 1.4);

  // the rule fires 30 percent of the budget after the last best; the rollouts after it are saved
  const stopX = at(steps[steps.length - 1] + 0.3);
  pad.dashed(stopX, top + 10, stopX, oy - 2, 2, 4, 4, 1);
  pad.text(stopX - 5, top + 14, w('stop here'), { kind: 'tag', pen: 2, anchor: 'end' });
  for (let hx = stopX + 5; hx < budgetX - 2; hx += 6) {
    const dx = Math.min(budgetX - 2 - hx, oy - 2 - (y + 4));
    pad.line(hx, oy - 2, hx + dx, oy - 2 - dx, 2, 0.8);
  }
  pad.text(budgetX, oy + 13, `${w('a quarter fewer rollouts')}\n${w('under half a point lost')}`, {
    kind: 'tag',
    pen: 2,
    anchor: 'end',
  });

  // the budget bar: validation hatched, the three-example check plain, writing prompts a red sliver
  const by = 190;
  const bh = 14;
  pad.rect(ox, by, budgetX - ox, bh, 1, 1);
  const vx = ox + (budgetX - ox) * 0.9;
  pad.line(vx, by, vx, by + bh, 1, 1);
  for (let hx = ox + 5; hx < vx - 1; hx += 7) {
    const dx = Math.min(vx - 1 - hx, bh - 2);
    pad.line(hx, by + bh - 1, hx + dx, by + bh - 1 - dx, 1, 0.7);
  }
  const wx = budgetX - (budgetX - ox) * 0.02;
  for (let hx = wx + 1; hx < budgetX - 0.5; hx += 1.6) pad.line(hx, by + 1, hx, by + bh - 1, 2, 1);
  pad.text(ox, by + bh + 14, w('validation, 90 percent of the budget'), { kind: 'tag' });
  pad.text(ox, by + bh + 29, w('writing new prompts, 1 to 4 percent'), { kind: 'tag', pen: 2 });
  pad.crops();
  return pad.sketch();
};

export const sketches: Record<string, SketchFn> = {
  hero,
  distill,
  platonic,
  stopping,
  filter,
  thesis,
  catalogue,
  gesture,
  voice,
  sentence,
  logic,
  tower,
};
