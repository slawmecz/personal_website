// Layout rules for the portrait graph: no node sits on an edge that is not its own,
// nodes keep their distance, edges never cross, and everything stays on the sheet.
import { describe, expect, it } from 'vitest';
import { heroSheet, nodeRadius, tallEdges, tallNodes, wideEdges, wideNodes, type GEdge, type GNode } from '../../src/plotter/sketches';
import { dictionaries } from '../../src/plotter/words';
import { content } from '../../src/i18n';

type Pt = { x: number; y: number };

// a square node reaches further at its corners than its half side
const reach = (n: GNode) => (n.kind === 'subject' ? nodeRadius.subject * Math.SQRT2 : nodeRadius[n.kind]);
const MARGIN = 4;

const segDist = (p: Pt, a: Pt, b: Pt) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
};

const crosses = (a: Pt, b: Pt, c: Pt, d: Pt) => {
  const o = (p: Pt, q: Pt, r: Pt) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
};

// the visible part of an edge, trimmed at both node outlines as it is drawn
const trimmed = (e: GEdge, byId: Map<string, GNode>) => {
  const a = byId.get(e.a)!;
  const b = byId.get(e.b)!;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  return {
    e,
    p: { x: a.x + ux * (nodeRadius[a.kind] + 3), y: a.y + uy * (nodeRadius[a.kind] + 3) },
    q: { x: b.x - ux * (nodeRadius[b.kind] + 3), y: b.y - uy * (nodeRadius[b.kind] + 3) },
  };
};

// names that stay the same in every language
const properNames = new Set([
  'VU Amsterdam',
  'Seoul National University',
  'UvA',
  'SNU',
  'Fruitport, Michigan',
  'Michigan',
  'Boleslawiec',
  '3DGS',
  'karate',
  'freelance',
  'podcasts',
  'US',
  'hardware',
]);

// The graph names no company: not the employers, the startup or the clients listed on the page
// (the first word of each name is enough to recognise it).
const companies = [
  ...Object.values(content.en.industry).map((t) => t.name).filter((n) => n !== 'Freelance'),
  content.en.research.genosen.name,
  ...Object.values(content.en.commercial).map((t) => t.name),
].map((n) => n.split(' ')[0].toLowerCase());

const layouts: [string, GNode[], GEdge[], { width: number; height: number }][] = [
  ['desktop', wideNodes, wideEdges, heroSheet.wide],
  ['phone', tallNodes, tallEdges, heroSheet.tall],
];

for (const [name, nodes, edges, sheet] of layouts) {
  describe(`portrait graph, ${name}`, () => {
    const byId = new Map(nodes.map((n) => [n.id, n]));

    it('has unique node ids and edges between known nodes', () => {
      expect(byId.size).toBe(nodes.length);
      for (const e of edges) {
        expect(byId.has(e.a), `${e.a}`).toBe(true);
        expect(byId.has(e.b), `${e.b}`).toBe(true);
      }
    });

    it('is a tree that grows from me', () => {
      const parents = new Map<string, number>();
      for (const e of edges) parents.set(e.b, (parents.get(e.b) ?? 0) + 1);
      for (const n of nodes) {
        if (n.id === 'me') expect(parents.get('me')).toBeUndefined();
        else expect(parents.get(n.id), n.id).toBe(1);
      }
      expect(edges.length).toBe(nodes.length - 1);
    });

    it('keeps every node off the edges that are not its own', () => {
      const segs = edges.map((e) => trimmed(e, byId));
      const problems: string[] = [];
      for (const n of nodes) {
        for (const s of segs) {
          if (s.e.a === n.id || s.e.b === n.id) continue;
          const d = segDist(n, s.p, s.q);
          if (d < reach(n) + MARGIN) problems.push(`${n.id} on ${s.e.a}->${s.e.b} (${d.toFixed(1)})`);
        }
      }
      expect(problems).toEqual([]);
    });

    it('keeps nodes apart', () => {
      const problems: string[] = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < reach(nodes[i]) + reach(nodes[j]) + 6) problems.push(`${nodes[i].id} and ${nodes[j].id}`);
        }
      }
      expect(problems).toEqual([]);
    });

    it('has no crossing edges', () => {
      const segs = edges.map((e) => trimmed(e, byId));
      const problems: string[] = [];
      for (let i = 0; i < segs.length; i++) {
        for (let j = i + 1; j < segs.length; j++) {
          const s = segs[i];
          const t = segs[j];
          if ([s.e.a, s.e.b].some((x) => x === t.e.a || x === t.e.b)) continue;
          if (crosses(s.p, s.q, t.p, t.q)) problems.push(`${s.e.a}->${s.e.b} x ${t.e.a}->${t.e.b}`);
        }
      }
      expect(problems).toEqual([]);
    });

    it('stays on the sheet', () => {
      for (const n of nodes) {
        const r = reach(n);
        expect(n.x - r, n.id).toBeGreaterThanOrEqual(4);
        expect(n.y - r, n.id).toBeGreaterThanOrEqual(4);
        expect(n.x + r, n.id).toBeLessThanOrEqual(sheet.width - 4);
        expect(n.y + r, n.id).toBeLessThanOrEqual(sheet.height - 4);
      }
    });

    it('names no company, in any language', () => {
      const labels = [...nodes.map((n) => n.label), ...edges.map((e) => e.label)].filter((l): l is string => !!l);
      const shown = labels.flatMap((l) => [l, dictionaries.pl[l] ?? l, dictionaries.nl[l] ?? l]);
      expect(companies.length).toBeGreaterThan(8);
      expect(shown.filter((l) => companies.some((c) => l.toLowerCase().includes(c)))).toEqual([]);
    });

    it('has every label translated to Polish and Dutch, apart from names', () => {
      const labels = [...nodes.map((n) => n.label), ...edges.map((e) => e.label)].filter((l): l is string => !!l && l !== '?');
      const missing: string[] = [];
      for (const lang of ['pl', 'nl']) {
        for (const l of labels) {
          if (properNames.has(l)) continue;
          if (!(l in dictionaries[lang])) missing.push(`${lang}: ${l}`);
        }
      }
      // Dutch keeps a few English terms on purpose, as Dutch AI courses do
      const englishInDutch = new Set(['nl: reinforcement learning', 'nl: information retrieval', 'nl: symmetry', 'nl: safe data', 'nl: Seoul National University', 'nl: privacy', 'nl: BSc', 'nl: R&D lead', 'nl: AI BSc', 'nl: AI MSc', 'nl: hardware', 'nl: bands', 'nl: Boleslawiec']);
      expect(missing.filter((m) => !englishInDutch.has(m))).toEqual([]);
    });
  });
}
