// What each page tells search engines about itself in the form they read directly: structured
// data in the vocabulary of schema.org. It says who the page is about, where else he is found
// and which works the page shows. Its facts are the ones on the page: a field, a school or a work
// that the page does not show does not belong here. Besides them it carries only the other
// forms of the name and the addresses of the organisations.

import { content, langs } from '../i18n';
import type { Lang } from '../i18n/types';
import { site } from './site';
import { works } from './works';

export interface PageFacts {
  // the address of this language version
  url: string;
  // the address of the English page, which is the address of the site
  home: string;
  // the address of the portrait
  portrait: string;
  // the day this version was built, as 2026-12-29
  built: string;
}

type Data = Record<string, unknown>;

const university = (name: string, url: string): Data => ({ '@type': 'CollegeOrUniversity', name, url });
const uva = university('University of Amsterdam', 'https://www.uva.nl');
const vu = university('Vrije Universiteit Amsterdam', 'https://vu.nl');
const snu = university('Seoul National University', 'https://en.snu.ac.kr');

// the fields of the research and the works on the page, the current research first, each under
// its usual name (the page says "long-term memory for agents", the list "agent memory")
const fields = [
  'artificial intelligence',
  'machine learning',
  'deep learning',
  'embodied AI',
  'language-model agents',
  'continual learning',
  '3D reconstruction',
  '3D Gaussian splatting',
  'diffusion models',
  'computer vision',
  'knowledge distillation',
  'equivariant neural networks',
  'prompt optimisation',
  'generative recommendation',
  'large language models',
  'agent memory',
  'knowledge graphs',
  'link prediction',
  'natural language processing',
  'doxastic logic',
  'AI ethics',
];

// The first block describes the page and the person: Google's profile page data. The second
// names the site, which is where the name above a search result comes from.
export function structuredData(lang: Lang, page: PageFacts): Data[] {
  const c = content[lang];
  const personId = `${page.home}#person`;
  const siteId = `${page.home}#website`;

  const person: Data = {
    '@type': 'Person',
    '@id': personId,
    name: site.name,
    alternateName: ['Slawomir Andrzej Meczynski', 'Slawek Meczynski'],
    givenName: site.first,
    familyName: site.last,
    url: page.home,
    image: page.portrait,
    email: `mailto:${site.email}`,
    jobTitle: c.jobTitle,
    description: c.description,
    address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: 'NL' },
    sameAs: [site.github, site.linkedin],
    worksFor: { '@type': 'Organization', name: 'Genosen', url: 'https://genosen.ai' },
    affiliation: [uva, vu],
    alumniOf: [vu, snu],
    knowsLanguage: ['pl', 'en', 'nl'],
    knowsAbout: fields,
    award: [
      'Scholarship of the Prime Minister of Poland, 2019 and 2021',
      'FLEX scholarship of the US Department of State, 2019',
      'Finalist of the Polish Innovations Olympiad, 2022',
    ],
  };

  const profile: Data = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: page.url,
    name: c.title,
    description: c.description,
    inLanguage: lang,
    isPartOf: { '@id': siteId },
    dateCreated: site.created,
    dateModified: page.built,
    mainEntity: person,
    // the works on the page, each under its original title and at its place on the page; a work
    // is the same one in every language, so its name does not change with the page. No author
    // is given: several were written with others, and the page does not name them either.
    hasPart: works.map((work) => ({
      '@type': 'CreativeWork',
      '@id': `${page.home}#${work.slug}`,
      url: `${page.url}#${work.slug}`,
      name: work.abstract.title,
      ...(work.links && { sameAs: work.links.map((link) => link.href) }),
    })),
  };

  const website: Data = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': siteId,
    url: page.home,
    name: site.name,
    alternateName: new URL(page.home).hostname,
    inLanguage: langs,
    author: { '@id': personId },
  };

  return [profile, website];
}

// Written into a script element, so a `<` inside a text can never end that element early.
export const jsonLd = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');
