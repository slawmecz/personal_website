import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../src/plotter/random';
import { sketches } from '../../src/plotter/sketches';
import { sketchMarkup } from '../../src/plotter/render';
import { wordsFor } from '../../src/plotter/words';
import { Pad } from '../../src/plotter/pad';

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
