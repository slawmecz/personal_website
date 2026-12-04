import tls from 'node:tls';
import { expect, test } from '@playwright/test';
import { plotStates, scrollThrough } from '../e2e/helpers';

const site = new URL(process.env.SITE_URL ?? 'https://slawek.page');
const day = 86_400_000;

const pages = [
  { path: '/', lang: 'en', locale: 'en-GB' },
  { path: '/pl/', lang: 'pl', locale: 'pl-PL' },
  { path: '/nl/', lang: 'nl', locale: 'nl-NL' },
];

for (const p of pages) {
  test.describe(`${p.lang} page`, () => {
    // a browser in the page's own language, so it is not sent to another version
    test.use({ locale: p.locale });

    test('opens, plots every drawing and reports nothing in the console', async ({ page }) => {
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(`error: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()}`);
      });
      page.on('requestfailed', (r) => problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
      page.on('response', (r) => {
        if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`);
      });
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      expect(page.url()).toBe(new URL(p.path, site).href);
      await expect(page.locator('html')).toHaveAttribute('lang', p.lang);
      await expect(page.locator('h1')).toContainText('Slawomir');
      await expect(page.locator('meta[http-equiv="content-security-policy"]')).toHaveCount(1);
      await scrollThrough(page);
      await expect.poll(async () => (await plotStates(page)).filter((s) => s !== 'done'), { timeout: 45_000 }).toEqual([]);
      expect(problems).toEqual([]);
    });
  });
}

test.describe('the address', () => {
  // these do not depend on the browser, so they run once
  test.skip(({ browserName }) => browserName !== 'chromium', 'checked once, in Chrome');

  test('http and www lead to the site over https', async ({ request }) => {
    for (const from of [`http://${site.host}/`, `https://www.${site.host}/`, `http://www.${site.host}/`]) {
      const res = await request.get(from);
      expect(res.status(), from).toBe(200);
      expect(res.url(), from).toBe(`${site.origin}/`);
    }
  });

  test('search engines find the robots file and the sitemap', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain(`Sitemap: ${site.origin}/sitemap-index.xml`);
    const index = await request.get('/sitemap-index.xml');
    expect(index.status()).toBe(200);
    const sitemap = await request.get('/sitemap-0.xml');
    expect(sitemap.status()).toBe(200);
    const listed = await sitemap.text();
    for (const p of pages) expect(listed).toContain(`<loc>${new URL(p.path, site).href}</loc>`);
  });

  test('the certificate is valid for at least two more weeks', async () => {
    // tls.connect also checks the whole chain and the name, and fails if either is wrong
    const validTo = await new Promise<Date>((resolve, reject) => {
      const socket = tls.connect({ host: site.hostname, port: 443, servername: site.hostname }, () => {
        const cert = socket.getPeerCertificate();
        socket.end();
        resolve(new Date(cert.valid_to));
      });
      socket.on('error', reject);
    });
    const days = (validTo.getTime() - Date.now()) / day;
    expect(days, `the certificate runs out on ${validTo.toISOString().slice(0, 10)}`).toBeGreaterThan(14);
  });

  test('the domain is paid for at least a month ahead', async ({ request }) => {
    // the registry of the domain ending is looked up in the public list kept by IANA
    const tld = site.hostname.split('.').pop() ?? '';
    const bootstrap = (await (await request.get('https://data.iana.org/rdap/dns.json')).json()) as { services: [string[], string[]][] };
    const service = bootstrap.services.find(([endings]) => endings.includes(tld));
    expect(service, `no registry listed for .${tld}`).toBeTruthy();
    const base = service![1][0].replace(/\/?$/, '/');
    const record = (await (await request.get(`${base}domain/${site.hostname}`)).json()) as { events?: { eventAction: string; eventDate: string }[] };
    const expiry = record.events?.find((e) => e.eventAction === 'expiration')?.eventDate;
    expect(expiry, 'the registry gave no expiry date').toBeTruthy();
    const days = (new Date(expiry!).getTime() - Date.now()) / day;
    expect(days, `${site.hostname} is paid until ${expiry!.slice(0, 10)}: renew it, or check that it renews by itself`).toBeGreaterThan(30);
  });
});
