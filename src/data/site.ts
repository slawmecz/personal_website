// Facts that are the same in every language.

export const site = {
  first: 'Slawomir',
  last: 'Meczynski',
  name: 'Slawomir Meczynski',
  city: 'Amsterdam',
  email: 'slaw.mecz@gmail.com',
  github: 'https://github.com/slawmecz',
  linkedin: 'https://www.linkedin.com/in/slawomir-meczynski/',
  research: [{ key: 'robots' }, { key: 'scenes' }, { key: 'genosen' }, { key: 'nebula' }],
  // logos beside the lines of the Study group in In brief, in the order of those lines
  study: ['eth', 'uva', 'snu', 'vu', 'fruitport', 'zse', 'psm'],
  // the universities under the portrait graph (on phones, beside the photo), newest first
  universities: ['eth', 'uva', 'snu', 'vu'],
  // newest first, by the month each one started, except that the short entries come before
  // freelance: in columns the long first entry spans two rows and four short ones fill them
  industry: [
    { key: 'infosys' },
    { key: 'beholst' },
    { key: 'ancora' },
    { key: 'gensy' },
    { key: 'combit' },
    { key: 'freelance' },
    { key: 'amma' },
    { key: 'vanbelkum' },
  ],
  commercial: [
    {
      key: 'magnes',
      links: [],
      sites: [
        { key: 'search', href: 'https://matrymonialne24.pl/' },
        { key: 'card', href: 'https://kojarzeniepar.pl/', code: 'https://github.com/slawmecz/perfect-match' },
        { key: 'landing', href: 'https://swatanie.pl/', code: 'https://github.com/slawmecz/interactive-matchmaking-website' },
        {
          key: 'vip',
          href: 'https://connecting-people-cyan.vercel.app',
          code: 'https://github.com/slawmecz/connecting-people',
        },
      ],
    },
    {
      key: 'arawashi',
      links: [{ label: 'preview', href: 'https://test.arawashi.eu' }],
    },
    {
      key: 'kraina',
      links: [{ label: 'przedszkolesportowakraina.pl', href: 'https://przedszkolesportowakraina.pl/' }],
    },
    {
      key: 'dbl',
      links: [{ label: 'dbl59-700.pl', href: 'https://www.dbl59-700.pl/' }],
    },
  ],
};
