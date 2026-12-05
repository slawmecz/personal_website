import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../src/plotter/random';
import { sketches } from '../../src/plotter/sketches';
import { sketchMarkup } from '../../src/plotter/render';
import { wordsFor } from '../../src/plotter/words';
import { Pad, pathData, type Pt } from '../../src/plotter/pad';

const langs = ['en', 'pl', 'nl'];

describe('random numbers', () => {
  it('repeat for the same seed', () => {
    const a = mulberry32(48213);
    const b = mulberry32(48213);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it('stay between 0 and 1', () => {
    const r = mulberry32(1);
    for (let i = 0; i < 10000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('differ between seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });
});

describe('drawings', () => {
  for (const [name, fn] of Object.entries(sketches)) {
    const variants = name === 'hero' ? ['wide', 'tall'] : [''];
    for (const variant of variants) {
      for (const lang of langs) {
        it(`${name}${variant ? ` (${variant})` : ''} in ${lang} is the same for the same seed and well formed`, () => {
          const a = fn(mulberry32(7), variant, wordsFor(lang));
          const b = fn(mulberry32(7), variant, wordsFor(lang));
          expect(sketchMarkup(a)).toBe(sketchMarkup(b));
          expect(a.strokes.length).toBeGreaterThan(0);
          for (const s of a.strokes) {
            expect(s.d).toMatch(/^M-?\d/);
            expect(s.d).not.toMatch(/NaN|Infinity|undefined/);
          }
          for (const l of a.labels) {
            expect(Number.isFinite(l.x) && Number.isFinite(l.y)).toBe(true);
            expect(l.text.trim().length).toBeGreaterThan(0);
            expect(l.after).toBeLessThan(a.strokes.length);
          }
        });
      }
    }
  }

  it('change with the seed', () => {
    const a = sketchMarkup(sketches.thesis(mulberry32(1), '', wordsFor('en')));
    const b = sketchMarkup(sketches.thesis(mulberry32(2), '', wordsFor('en')));
    expect(a).not.toBe(b);
  });
});

// Every point of a path, in whole tenths, whether written absolute (M L Q) or as steps (l q).
function points(d: string): [number, number][] {
  const out: [number, number][] = [];
  let x = 0;
  let y = 0;
  for (const [, cmd, args] of d.matchAll(/([MLQlq])([^MLQlq]*)/g)) {
    const v = (args.match(/-?\d*\.?\d+/g) ?? []).map((n) => Math.round(parseFloat(n) * 10));
    expect(v.length, `${cmd}${args}`).toBe(cmd === 'Q' || cmd === 'q' ? 4 : 2);
    const rel = cmd === 'l' || cmd === 'q';
    for (let i = 0; i < v.length; i += 2) out.push([rel ? x + v[i] : v[i], rel ? y + v[i + 1] : v[i + 1]]);
    [x, y] = out[out.length - 1];
  }
  return out;
}

// how paths were written before 2026-12-05: every number absolute, at one decimal
function absolute(pts: Pt[]): string {
  const f = (n: number) => (Math.round(n * 10) / 10).toString();
  const m = (p: Pt, q: Pt) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  if (pts.length === 2) return `M${f(pts[0].x)} ${f(pts[0].y)}L${f(pts[1].x)} ${f(pts[1].y)}`;
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  const mid = m(pts[0], pts[1]);
  d += `L${f(mid.x)} ${f(mid.y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const n = m(pts[i], pts[i + 1]);
    d += `Q${f(pts[i].x)} ${f(pts[i].y)} ${f(n.x)} ${f(n.y)}`;
  }
  return d + `L${f(pts[pts.length - 1].x)} ${f(pts[pts.length - 1].y)}`;
}

describe('paths', () => {
  it('written as steps hold exactly the points of the absolute form', () => {
    const r = mulberry32(5);
    for (let k = 0; k < 2000; k++) {
      // a line of 2 to 30 points anywhere on (and a little off) an 840 by 600 sheet
      const pts = Array.from({ length: 2 + Math.floor(r() * 29) }, () => ({ x: r() * 860 - 10, y: r() * 620 - 10 }));
      const d = pathData(pts);
      // only M at the start, then steps; a minus sign needs no space before it
      expect(d).toMatch(/^M-?\d[-\d. lq]*$/);
      expect(points(d)).toEqual(points(absolute(pts)));
    }
  });
});

describe('markup', () => {
  it('escapes text', () => {
    const pad = new Pad(mulberry32(1), 100, 100);
    pad.line(0, 0, 50, 50);
    pad.text(10, 10, 'R&D <lead> "x"');
    const html = sketchMarkup(pad.sketch());
    expect(html).toContain('R&amp;D &lt;lead&gt; &quot;x&quot;');
    expect(html).not.toContain('<lead>');
  });

  it('splits a label with a line break into lines', () => {
    const pad = new Pad(mulberry32(1), 100, 100);
    pad.line(0, 0, 50, 50);
    pad.text(10, 10, 'first\nsecond');
    const html = sketchMarkup(pad.sketch());
    expect(html.match(/<tspan/g)?.length).toBe(2);
    expect(html).toContain('>first</tspan>');
    expect(html).toContain('>second</tspan>');
  });

  it('keeps a single line label as plain text', () => {
    const pad = new Pad(mulberry32(1), 100, 100);
    pad.line(0, 0, 50, 50);
    pad.text(10, 10, 'one line');
    expect(sketchMarkup(pad.sketch())).not.toContain('<tspan');
  });
});
