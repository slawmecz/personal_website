// Loading on a slow mobile connection: slow 3G (about 400 kbit/s, 400 ms latency)
// and a phone CPU four times slower than this machine.
import { expect, test } from '@playwright/test';

test.use({ locale: 'en-GB' });

test('opens quickly on a slow phone connection', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium' || info.project.name !== 'android', 'measured once, on an Android phone profile');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 400,
    downloadThroughput: (400 * 1024) / 8,
    uploadThroughput: (400 * 1024) / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.goto('/', { waitUntil: 'load', timeout: 60_000 });
  const m = await page.evaluate(
    () =>
      new Promise<{ fcp: number; lcp: number; lcpElement: string; bytes: number; requests: number; files: string[] }>((resolve) => {
        let lcp = 0;
        let lcpElement = '';
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as (PerformanceEntry & { element?: Element })[]) {
            lcp = Math.max(lcp, e.startTime);
            lcpElement = e.element ? `${e.element.tagName.toLowerCase()}.${e.element.className}` : '';
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        setTimeout(() => {
          const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? -1;
          const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
          const res = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
          const bytes = nav.transferSize + res.reduce((s, r) => s + r.transferSize, 0);
          const files = res.map((r) => `${r.name.split('/').pop()} ${Math.round(r.transferSize / 1024)} KB`);
          resolve({ fcp, lcp, lcpElement, bytes, requests: res.length + 1, files });
        }, 500);
      }),
  );
  console.log(`slow 3G: first text ${Math.round(m.fcp)} ms, largest paint ${Math.round(m.lcp)} ms (${m.lcpElement}), ${Math.round(m.bytes / 1024)} KB in ${m.requests} requests`);
  console.log(m.files.join('\n'));
  // the name and the statement are readable within three seconds
  expect(m.fcp).toBeGreaterThan(0);
  expect(m.fcp).toBeLessThan(3_000);
  // and the first screen is complete within five
  expect(m.lcp).toBeLessThan(5_000);
  // what a phone downloads before scrolling
  expect(m.bytes).toBeLessThan(700 * 1024);
});
