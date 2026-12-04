import { readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The web fonts are trimmed to the characters of the site (scripts/subset-fonts.py). A text
// that brings a new letter must not fall back to another font: every character in the sources
// that the original font had must still be in the trimmed one.
const coverage = JSON.parse(readFileSync('src/fonts/coverage.json', 'utf8')) as Record<string, { kept: number[]; available: number[] }>;

const folders = ['src/i18n', 'src/plotter', 'src/data', 'src/layouts', 'src/pages', 'src/components'];
const extensions = new Set(['.ts', '.astro', '.mjs', '.css', '.json']);

function files(dir: string): string[] {
  let out: string[] = [];
  let names: string[] = [];
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out = out.concat(files(path));
    else if (extensions.has(extname(path))) out.push(path);
  }
  return out;
}

const used = new Set<number>();
for (const file of folders.flatMap(files)) {
  for (const ch of readFileSync(file, 'utf8')) {
    // the upper and lower case too: text-transform: uppercase is used
    for (const variant of [ch, ch.toUpperCase(), ch.toLowerCase()]) {
      const cp = variant.codePointAt(0)!;
      if ([...variant].length === 1 && cp >= 0x20) used.add(cp);
    }
  }
}

describe('the trimmed fonts', () => {
  it('cover the fonts the site uses', () => {
    expect(Object.keys(coverage).sort()).toEqual(['IBM Plex Mono normal 400', 'IBM Plex Mono normal 500', 'Newsreader Variable italic 200 400', 'Newsreader Variable normal 400']);
  });

  for (const [face, { kept, available }] of Object.entries(coverage)) {
    it(`${face} has every character of the site that the original font has`, () => {
      const keep = new Set(kept);
      const had = new Set(available);
      const missing = [...used].filter((cp) => had.has(cp) && !keep.has(cp)).map((cp) => String.fromCodePoint(cp));
      expect(missing, 'run: python scripts/subset-fonts.py').toEqual([]);
    });
  }
});
