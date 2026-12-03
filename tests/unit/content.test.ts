// The three language versions have the same shape, and no text uses long dashes.
import { describe, expect, it } from 'vitest';
import { content, langs } from '../../src/i18n';
import { site } from '../../src/data/site';
import { works } from '../../src/data/works';
import { dictionaries } from '../../src/plotter/words';

const strings = (value: unknown, path = ''): [string, string][] => {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  return [];
};

const shape = (value: unknown): unknown => {
  if (typeof value === 'string') return 'text';
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    // link label maps are optional translations, English falls back to the link itself
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k]) => k !== 'linkLabels')
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, shape(v)]),
    );
  }
  return typeof value;
};

describe('content', () => {
  it('has the same structure in every language', () => {
    const { lang: _en, langName: _n1, ...en } = content.en;
    for (const lang of langs) {
      const { lang: _l, langName: _n, ...other } = content[lang];
      expect(shape(other), lang).toEqual(shape(en));
    }
  });

  it('has a text for every work, client and company', () => {
    for (const lang of langs) {
      const c = content[lang];
      expect(Object.keys(c.works).sort(), lang).toEqual(works.map((w) => w.slug).sort());
      for (const s of site.commercial) expect(c.commercial[s.key], `${lang} ${s.key}`).toBeDefined();
      for (const s of site.research) expect(c.research[s.key], `${lang} ${s.key}`).toBeDefined();
      for (const s of site.industry) expect(c.industry[s.key], `${lang} ${s.key}`).toBeDefined();
      // and nothing written that the page never shows
      expect(Object.keys(c.research).sort(), lang).toEqual(site.research.map((s) => s.key).sort());
      expect(Object.keys(c.industry).sort(), lang).toEqual(site.industry.map((s) => s.key).sort());
    }
  });

  it('never uses long dashes', () => {
    const all = [
      ...langs.flatMap((l) => strings(content[l], l)),
      ...strings(site, 'site'),
      ...strings(works, 'works'),
      ...strings(dictionaries, 'words'),
    ];
    const longDash = new RegExp('[\\u2013\\u2014]');
    const bad = all.filter(([, t]) => longDash.test(t)).map(([p]) => p);
    expect(bad).toEqual([]);
  });

  it('has no empty texts', () => {
    const empty = langs.flatMap((l) => strings(content[l], l)).filter(([, t]) => t.trim() === '').map(([p]) => p);
    expect(empty).toEqual([]);
  });

  it('links only to https addresses', () => {
    const urls = [...strings(site, 'site'), ...strings(works, 'works')].filter(([, t]) => /^[a-z]+:\/\//.test(t));
    expect(urls.length).toBeGreaterThan(5);
    for (const [p, u] of urls) expect(u.startsWith('https://'), p).toBe(true);
  });
});
