import { defineConfig, devices } from '@playwright/test';

const port = 4322;
// Edge is tested where it is installed (Windows and macOS machines, or when asked for)
const withEdge = process.platform !== 'linux' || process.env.WITH_EDGE === '1';

const desktop = { width: 1440, height: 900 };

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npm run build && node tests/e2e/serve.mjs dist ${port}`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'], viewport: desktop } },
    ...(withEdge ? [{ name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge', viewport: desktop } }] : []),
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: desktop } },
    { name: 'safari', use: { ...devices['Desktop Safari'], viewport: desktop } },
    { name: 'large screen', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } },
    { name: 'small laptop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } },
    { name: 'ipad', use: { ...devices['iPad (gen 7)'] } },
    { name: 'ipad landscape', use: { ...devices['iPad (gen 7) landscape'] } },
    { name: 'android tablet', use: { ...devices['Galaxy Tab S4'] } },
    { name: 'iphone', use: { ...devices['iPhone 13'] } },
    { name: 'small iphone', use: { ...devices['iPhone SE'] } },
    { name: 'android', use: { ...devices['Pixel 7'] } },
  ],
});
