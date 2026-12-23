// The logos of the schools. Every line of the Study group in In brief has its logo beside it,
// in the same order in each language, and the style sheet sizes every logo with the proportions
// of its own file, so a logo is never squeezed.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { content, langs } from '../../src/i18n';
import { site } from '../../src/data/site';

// how each language names the school, so a line and its logo cannot drift apart
const names: Record<string, RegExp> = {
  eth: /ETH Z[uü]rich/,
  cvg: /Computer Vision and Geometry Group/,
  uva: /University of Amsterdam|Uniwersytet Amsterdamski|Universiteit van Amsterdam/,
  cvlab: /Computer Vision Lab/,
  snu: /Seoul National University|Uniwersytet Narodowy w Seulu/,
  vu: /Vrije Universiteit Amsterdam/,
  fruitport: /Fruitport High School/,
  zse: /Technical School no\. 4|Technikum nr 4|Technische school nr\. 4/,
  psm: /State Music School|Państwowa Szkoła Muzyczna|Staatsmuziekschool/,
};

// the files of each logo (the University of Amsterdam has an English and a Dutch one)
const files: Record<string, string[]> = {
  eth: ['eth.svg'],
  cvg: ['cvg.svg'],
  uva: ['uva-en.svg', 'uva-nl.svg'],
  cvlab: ['cvlab.png'],
  snu: ['snu.svg'],
  vu: ['vu.svg'],
  fruitport: ['fruitport.png'],
  zse: ['zse.png'],
  psm: ['psm.png'],
};

// the schools of the Study lines, and the labs whose logos stand under their school's logo
const keys = [...site.study, ...Object.values(site.labs)];

const ratio = (file: string): number => {
  const path = `src/assets/logos/${file}`;
  if (file.endsWith('.png')) {
    const png = readFileSync(path);
    return png.readUInt32BE(16) / png.readUInt32BE(20);
  }
  const box = readFileSync(path, 'utf8').match(/viewBox="([^"]+)"/);
  if (!box) throw new Error(`${file} has no viewBox`);
  const [, , w, h] = box[1].trim().split(/[\s,]+/).map(Number);
  return w / h;
};

const css = readFileSync('src/styles/global.css', 'utf8');
const ruleFor = (key: string) => {
  const rule = css.match(new RegExp(`(?:^|\\n)\\[data-logo='${key}'\\]\\s*\\{([^}]*)\\}`));
  const value = (name: string) => Number(rule?.[1].match(new RegExp(`--${name}:\\s*([\\d.]+)`))?.[1]);
  return { found: Boolean(rule), r: value('r'), k: value('k'), f: value('f'), grow: value('grow') };
};

describe('the logos', () => {
  it('stand beside the Study lines in the same order in every language', () => {
    for (const lang of langs) {
      const groups = content[lang].brief.filter((g) => g.logos === 'study');
      expect(groups.length, lang).toBe(1);
      const items = groups[0].items;
      expect(items.length, lang).toBe(site.study.length);
      items.forEach((line, i) => {
        const key = site.study[i];
        expect(names[key].test(line), `${lang} line ${i + 1} should be ${key}`).toBe(true);
        // and no other school is named on that line
        for (const other of site.study.filter((k) => k !== key)) expect(names[other].test(line), `${lang} line ${i + 1} names ${other}`).toBe(false);
      });
    }
  });

  it('show the universities newest first, the same ones as at the top of the Study group', () => {
    expect(site.universities).toEqual(['eth', 'uva', 'snu', 'vu']);
    expect(site.study.slice(0, site.universities.length)).toEqual(site.universities);
    for (const lang of langs) {
      for (const key of Object.keys(content[lang].universities.notes)) expect(site.universities, `${lang} note for ${key}`).toContain(key);
    }
  });

  it('carry the name of their school, the text a screen reader gives the logo', () => {
    for (const lang of langs) {
      const schools = content[lang].schools;
      expect(Object.keys(schools).sort(), lang).toEqual([...keys].sort());
      for (const key of keys) expect(names[key].test(schools[key]), `${lang} ${key}: ${schools[key]}`).toBe(true);
    }
  });

  it("open the school's own website, in Dutch on the Dutch page where there is one", () => {
    expect(Object.keys(site.schoolSites).sort()).toEqual([...keys].sort());
    for (const key of Object.keys(site.schoolSitesDutch)) expect(site.study, `Dutch site for ${key}`).toContain(key);
    for (const href of [...Object.values(site.schoolSites), ...Object.values(site.schoolSitesDutch)]) {
      expect(href.startsWith('https://'), href).toBe(true);
    }
  });

  it('have a file and a size rule for every school and lab', () => {
    for (const [school, lab] of Object.entries(site.labs)) expect(site.study, `${lab} stands under ${school}`).toContain(school);
    for (const key of keys) {
      expect(files[key], key).toBeDefined();
      for (const file of files[key]) expect(existsSync(`src/assets/logos/${file}`), file).toBe(true);
      const rule = ruleFor(key);
      expect(rule.found, key).toBe(true);
      expect(rule.k, key).toBeGreaterThan(0);
    }
  });

  it('take their share of the university row from their proportions and their size there', () => {
    for (const key of site.universities) {
      const { r, f, grow } = ruleFor(key);
      // a logo drawn larger or smaller in the row (--f) has its share written out (--grow), as r times f
      expect(Number.isNaN(f), `${key}: --f and --grow come together`).toBe(Number.isNaN(grow));
      if (!Number.isNaN(f)) {
        expect(f !== 1 && f >= 0.8 && f <= 1.5, `${key}: --f ${f}`).toBe(true);
        expect(Math.abs(grow / (r * f) - 1), `${key}: --grow ${grow}, r times f ${(r * f).toFixed(3)}`).toBeLessThan(0.001);
      }
    }
  });

  it('keep the proportions of their files', () => {
    for (const key of keys) {
      const { r } = ruleFor(key);
      for (const file of files[key]) expect(Math.abs(r / ratio(file) - 1), `${file}: --r ${r}, file ${ratio(file).toFixed(3)}`).toBeLessThan(0.002);
    }
  });
});
