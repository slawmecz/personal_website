import { createHash } from 'node:crypto';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { inlineScripts } from './src/data/inline.mjs';
import { counterOrigin } from './src/data/counter.mjs';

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
  // images may load or run (the inline ones by their hash). The one thing that leaves the site is
  // the visit count (src/data/counter.mjs). GitHub Pages cannot send headers.
  security: {
    csp: {
      // the small inline scripts, by their exact hash (src/data/inline.mjs). The language script
      // runs above the policy, at the very top of the head, so the policy does not cover it; its
      // hash is listed anyway, so nothing breaks if it ever moves below.
      scriptDirective: { hashes: inlineScripts.map(sha256) },
      directives: [
        "default-src 'self'",
        // the count goes to the counter with sendBeacon (connect-src), or as a 1 pixel image
        // where the browser refuses the beacon (img-src)
        `img-src 'self' data: ${counterOrigin}`,
        "font-src 'self'",
        `connect-src 'self' ${counterOrigin}`,
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
      ],
    },
  },
  // the site has no code blocks; without this, Astro warns that its highlighter writes inline
  // styles, which the content security policy would refuse
  markdown: {
    syntaxHighlight: false,
  },
  vite: {
    build: {
      // older phones and computers still read the script: written down to 2019 syntax
      target: ['chrome70', 'edge79', 'firefox68', 'safari12'],
      // fonts stay files: small ones would otherwise be put into the CSS as data: addresses,
      // which the policy (font-src 'self') refuses
      assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
    },
  },
});
