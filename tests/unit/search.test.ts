// What a search engine is told about each version of the page: the title and the description
// in its result, and the structured data in the head (src/data/structured.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { content, langPath, langs } from '../../src/i18n';
import type { Lang } from '../../src/i18n/types';
import { site } from '../../src/data/site';
import { works } from '../../src/data/works';
import { jsonLd, structuredData } from '../../src/data/structured';

const home = 'https://slawek.page/';
const facts = (lang: Lang) => ({
  url: new URL(langPath(lang), home).href,
  home,
  portrait: `${home}_astro/portrait.jpg`,
  built: '2026-12-29',
});

type Node = Record<string, any>;
const blocks = (lang: Lang) => structuredData(lang, facts(lang)) as Node[];

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
};

describe('the title and description of a search result', () => {
  it('begins with the name, and the title fits on its one line', () => {
    for (const lang of langs) {
      const { title, description } = content[lang];
      expect(title.startsWith(`${site.name}, `), lang).toBe(true);
      expect(description.startsWith(`${site.name} `), lang).toBe(true);
      // a result shows about 60 characters of a title before it cuts it short
      expect([...title].length, `${lang} title`).toBeLessThanOrEqual(60);
      expect([...title].length, `${lang} title`).toBeGreaterThanOrEqual(30);
    }
  });

  it('has a description of at most 160 characters, about what a result shows', () => {
    // a result cuts a description by its width, not its count: wide letters are cut sooner
    for (const lang of langs) {
      const length = [...content[lang].description].length;
      expect(length, lang).toBeLessThanOrEqual(160);
      expect(length, lang).toBeGreaterThanOrEqual(110);
    }
  });

  it('is written in each language, not copied from another', () => {
    expect(new Set(langs.map((l) => content[l].title)).size).toBe(langs.length);
    expect(new Set(langs.map((l) => content[l].description)).size).toBe(langs.length);
  });

  it('describes the picture shown with a link, beginning with the name', () => {
    for (const lang of langs) expect(content[lang].cardAlt.startsWith(site.name), lang).toBe(true);
  });
});

describe('the structured data', () => {
  it('is a profile page about one person, and the site it belongs to', () => {
    for (const lang of langs) {
      const [profile, website, ...rest] = blocks(lang);
      expect(rest, lang).toEqual([]);
      expect(profile['@context'], lang).toBe('https://schema.org');
      expect(profile['@type'], lang).toBe('ProfilePage');
      expect(profile.url, lang).toBe(facts(lang).url);
      expect(profile.inLanguage, lang).toBe(lang);
      expect(profile.name, lang).toBe(content[lang].title);
      expect(profile.description, lang).toBe(content[lang].description);
      expect(profile.mainEntity['@type'], lang).toBe('Person');
      expect(profile.mainEntity.name, lang).toBe(site.name);
      expect(profile.mainEntity.description, lang).toBe(content[lang].description);
      expect(website['@context'], lang).toBe('https://schema.org');
      expect(website['@type'], lang).toBe('WebSite');
      expect(profile.isPartOf['@id'], lang).toBe(website['@id']);
    }
  });

  it('names the same person and the same site in every language', () => {
    for (const lang of langs) {
      const [profile, website] = blocks(lang);
      expect(profile.mainEntity['@id'], lang).toBe(`${home}#person`);
      expect(profile.mainEntity.url, lang).toBe(home);
      expect(profile.mainEntity.sameAs, lang).toEqual([site.github, site.linkedin]);
      expect(website, lang).toEqual(blocks('en')[1]);
      // the name above a search result: the site is named after its owner, at the address of the
      // English page, with the domain as its other name
      expect(website.name, lang).toBe(site.name);
      expect(website.url, lang).toBe(home);
      expect(website.alternateName, lang).toBe('slawek.page');
      expect(website.author['@id'], lang).toBe(profile.mainEntity['@id']);
    }
  });

  it('lists every work on the page, under its original title and at its place on the page', () => {
    for (const lang of langs) {
      const [profile] = blocks(lang);
      expect(profile.hasPart.map((part: Node) => part.name), lang).toEqual(works.map((w) => w.abstract.title));
      for (const [i, part] of profile.hasPart.entries()) {
        const work = works[i];
        expect(part['@type'], work.slug).toBe('CreativeWork');
        expect(part['@id'], work.slug).toBe(`${home}#${work.slug}`);
        expect(part.url, work.slug).toBe(`${facts(lang).url}#${work.slug}`);
        // several works were written with others, whom the page does not name: no author is given
        expect(part.author, work.slug).toBeUndefined();
        expect(part.sameAs, work.slug).toEqual(work.links?.map((l) => l.href));
      }
    }
  });

  it('dates the page by days, the first version before the last build', () => {
    const [profile] = blocks('en');
    expect(profile.dateCreated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(profile.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(profile.dateCreated <= profile.dateModified).toBe(true);
  });

  it('names only fields that the page shows, each once', () => {
    const fields: string[] = blocks('en')[0].mainEntity.knowsAbout;
    expect(new Set(fields.map((f) => f.toLowerCase())).size).toBe(fields.length);
    // the page may word a field differently ("long-term memory for agents" for "agent memory"),
    // but every word of a field is a word of the English page
    const page = [...strings(content.en), ...strings(works)].join(' ').toLowerCase();
    const missing = fields.filter((field) =>
      field
        .toLowerCase()
        .split(/[ -]/)
        .some((word) => !page.includes(word.replace(/s$/, ''))),
    );
    expect(missing).toEqual([]);
  });

  it('never uses long dashes, and links only to https addresses', () => {
    const longDash = new RegExp('[\\u2013\\u2014]');
    for (const lang of langs) {
      const all = strings(blocks(lang));
      expect(all.filter((t) => longDash.test(t)), lang).toEqual([]);
      const urls = all.filter((t) => /^[a-z]+:/.test(t) && !t.startsWith('mailto:'));
      expect(urls.length, lang).toBeGreaterThan(10);
      for (const u of urls) expect(u.startsWith('https://'), u).toBe(true);
    }
  });

  it('is written into the page as JSON that reads back the same and cannot end its script', () => {
    for (const lang of langs) {
      for (const block of blocks(lang)) {
        const written = jsonLd(block);
        expect(written).not.toContain('<');
        expect(JSON.parse(written)).toEqual(block);
      }
    }
    const risky = { name: 'a </script><script>alert(1)</script> b' };
    expect(jsonLd(risky)).not.toContain('<');
    expect(JSON.parse(jsonLd(risky))).toEqual(risky);
  });
});

describe('the page without its style sheet', () => {
  // A search engine may read the text of the page without the style sheet, where two elements
  // with nothing between them are one word. The layout writes a space between such neighbours.
  const layout = readFileSync('src/layouts/Site.astro', 'utf8');

  it('keeps a space between the first and the last name in the heading', () => {
    const heading = layout.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    expect(heading.replace(/\s+/g, '')).toBe("<span>{site.first}</span>{''}<span><em>{site.last}</em></span>");
  });

  it('keeps a space between the name and the city in the top line', () => {
    expect(layout).toMatch(/<span>\{site\.name\}<\/span>\{' '\}\s*<span>\{site\.city\}<\/span>/);
  });
});
