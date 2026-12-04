import { defineConfig, devices } from '@playwright/test';

// Checks the published site the way a visitor meets it. Runs once a week on GitHub
// (.github/workflows/live.yml); locally: npx playwright test --config tests/live/playwright.config.ts
export default defineConfig({
  testDir: '.',
  // its own folder, so it never clears the results of the main tests
  outputDir: '../../test-results-live',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  // the network between GitHub and the site can hiccup; a real fault fails every try
  retries: 2,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.SITE_URL ?? 'https://slawek.page',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'iphone', use: { ...devices['iPhone 13'] } },
  ],
});
