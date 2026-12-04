import { createHash } from 'node:crypto';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { inlineScripts } from './src/data/inline.mjs';

const sha256 = (text) => `sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}`;

export default defineConfig({
  site: 'https://slawek.page',
  output: 'static',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'pl', 'nl'],
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', pl: 'pl', nl: 'nl' },
      },
      serialize(item) {
        item.lastmod = new Date().toISOString();
        return item;
      },
    }),
  ],
  build: {
    inlineStylesheets: 'always',
  },
  // A content security policy in every page: only this site's own scripts, styles, fonts and
  // images may load or run (the inline ones by their hash). GitHub Pages cannot send headers.
  security: {
    csp: {
      // the two small scripts at the top of the body (language, plotter flag), by their exact hash
      scriptDirective: { hashes: inlineScripts.map(sha256) },
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
      ],
    },
  },
  vite: {
    build: {
      // older phones and computers still read the script: written down to 2019 syntax
      target: ['chrome70', 'edge79', 'firefox68', 'safari12'],
    },
  },
});
