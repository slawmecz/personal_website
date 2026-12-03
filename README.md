# personal_website

My personal page, published at https://slawek.page

Built with Astro. The drawings are generated in the browser from a seed, so they come out a little different on every visit. The page exists in English, Polish (`/pl/`) and Dutch (`/nl/`); the texts live in `src/i18n`.

```
npm install
npm run dev
```

Checks:

```
npm run check      # types
npm test           # unit tests: drawings, graph layout, the three languages
npm run test:e2e   # browsers and devices, after npx playwright install
```

Pushing to `main` builds and deploys the site through GitHub Actions.
