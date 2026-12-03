import { expect, test } from '@playwright/test';
import { labelProblems, plotStates, scrollThrough } from './helpers';

const pages = [
  { path: '/', lang: 'en' },
  { path: '/pl/', lang: 'pl' },
  { path: '/nl/', lang: 'nl' },
];

// stay on the language that is asked for, whatever the browser prefers
test.use({ locale: 'en-GB' });

for (const p of pages) {
  test.describe(`${p.lang} page`, () => {
    test('loads without errors', async ({ page }) => {
      const errors: string[] = [];
      const failed: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      page.on('requestfailed', (r) => failed.push(`${r.url()} ${r.failure()?.errorText}`));
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', p.lang);
      await expect(page.locator('h1')).toContainText('Slawomir');
      await page.waitForLoadState('networkidle');
      expect(errors).toEqual([]);
      expect(failed).toEqual([]);
    });

    test('fits the screen without sideways scrolling', async ({ page }) => {
      await page.goto(p.path);
      await scrollThrough(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('plots every drawing', async ({ page }) => {
      await page.goto(p.path);
      await scrollThrough(page);
      await expect.poll(async () => (await plotStates(page)).filter((s) => s !== 'done'), { timeout: 30_000 }).toEqual([]);
    });

    test('keeps the graph labels clear', async ({ page }) => {
      await page.goto(p.path);
      await page.locator('.hero-figure .plot:visible').scrollIntoViewIfNeeded();
      // the portrait plots in about six seconds; the margin covers a busy machine
      await expect.poll(async () => (await plotStates(page))[0], { timeout: 30_000 }).toBe('done');
      expect(await labelProblems(page)).toEqual([]);
    });

    test('describes itself to search engines', async ({ page }) => {
      await page.goto(p.path);
      const head = page.locator('head');
      await expect(page).toHaveTitle(/Slawomir Meczynski/);
      await expect(head.locator('meta[name="description"]')).toHaveAttribute('content', /.{60,}/);
      await expect(head.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`https://slawek.page${p.path}$`));
      await expect(head.locator('link[rel="alternate"][hreflang]')).toHaveCount(4);
      await expect(head.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://slawek.page/og.jpg');
      await expect(head.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
      await expect(head.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
      const data = await head.locator('script[type="application/ld+json"]').allTextContents();
      expect(data.length).toBeGreaterThan(0);
      for (const d of data) expect(() => JSON.parse(d)).not.toThrow();
      const profile = JSON.parse(data[0]);
      expect(profile['@type']).toBe('ProfilePage');
      expect(profile.mainEntity['@type']).toBe('Person');
      expect(profile.mainEntity.sameAs).toContain('https://github.com/slawmecz');
    });

    test('has accessible images and safe outside links', async ({ page }) => {
      await page.goto(p.path);
      for (const alt of await page.locator('img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt')))) {
        expect(alt?.trim().length).toBeGreaterThan(0);
      }
      for (const label of await page.locator('svg[role="img"]').evaluateAll((s) => s.map((x) => x.getAttribute('aria-label')))) {
        expect(label?.trim().length).toBeGreaterThan(0);
      }
      const outside = await page.locator('a[href^="http"]').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel') })));
      expect(outside.length).toBeGreaterThan(10);
      for (const a of outside) {
        expect(a.target, a.href ?? '').toBe('_blank');
        expect(a.rel ?? '', a.href ?? '').toContain('noopener');
      }
      await expect(page.locator('h1')).toHaveCount(1);
    });
  });
}

test('menu links reach their sections', async ({ page }) => {
  await page.goto('/');
  await page.locator('.top-inner a[href="#contact"]').click();
  await expect(page.locator('#contact')).toBeInViewport();
});

test('the menu of sections takes you anywhere', async ({ page }) => {
  await page.goto('/');
  await page.locator('#works').scrollIntoViewIfNeeded();
  const btn = page.locator('.burger');
  await expect(btn).toBeVisible();
  for (const id of ['skills', 'teaching', 'brief', 'works']) {
    await btn.click();
    await expect(page.locator('#sections')).toBeVisible();
    await page.locator(`#sections a[href="#${id}"]`).click();
    await expect(page.locator('#sections')).toBeHidden();
    await expect(page.locator(`#${id}`)).toBeInViewport();
    const fold = page.locator(`#${id} details.fold-band`);
    if (await fold.count()) await expect(fold).toHaveAttribute('open', '');
  }
  await btn.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#sections')).toBeHidden();
});

test('switches language', async ({ page }) => {
  await page.goto('/');
  await page.locator('.lang a[lang="pl"]:visible').first().click();
  await expect(page).toHaveURL(/\/pl\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await page.locator('.lang a[lang="nl"]:visible').first().click();
  await expect(page).toHaveURL(/\/nl\/$/);
  // a chosen language is remembered over the browser's preference
  await page.goto('/');
  await expect(page).toHaveURL(/\/nl\/$/);
});

test('opens the folded texts', async ({ page }) => {
  await page.goto('/');
  for (const name of ['More awards and results', 'Volunteering']) {
    const fold = page.locator('details.more', { has: page.locator('summary', { hasText: name }) });
    await expect(fold).not.toHaveAttribute('open', '');
    await fold.locator('summary').click();
    await expect(fold).toHaveAttribute('open', '');
    await expect(fold.locator('li').first()).toBeVisible();
  }
  const abstract = page.locator('.work details.abstract').first();
  await abstract.locator('summary').click();
  await expect(abstract.locator('.abstract-body')).toBeVisible();
});

test('the page not found offers a way back', async ({ page }) => {
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('a[href="/"]').first()).toBeVisible();
});

test.describe('a visitor whose browser prefers Polish', () => {
  test.use({ locale: 'pl-PL' });
  test('lands on the Polish page', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/pl\/$/);
  });
});

test.describe('a visitor whose browser prefers Dutch', () => {
  test.use({ locale: 'nl-NL' });
  test('lands on the Dutch page', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/nl\/$/);
  });
});

test.describe('a visitor who prefers less motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('sees every drawing at once and no running dog', async ({ page }) => {
    await page.goto('/');
    await page.locator('.hero-figure .plot:visible').scrollIntoViewIfNeeded();
    await expect.poll(async () => (await plotStates(page))[0], { timeout: 2_000 }).toBe('done');
    await expect(page.locator('.track')).toBeHidden();
  });
});

test.describe('the e-mail address in the menu', () => {
  test('shows on hover, waits a moment and copies', async ({ page, context, browserName }, info) => {
    test.skip(!!info.project.use.isMobile || !!info.project.use.hasTouch, 'hover only exists with a mouse');
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');
    const pop = page.locator('.mail-pop');
    const shown = () => pop.evaluate((el) => getComputedStyle(el).visibility === 'visible' && getComputedStyle(el).opacity === '1');
    expect(await shown()).toBe(false);
    await page.locator('.mail > a').hover();
    await expect.poll(shown).toBe(true);
    // leave the link: it stays long enough to be reached
    await page.mouse.move(10, 400);
    await page.waitForTimeout(600);
    expect(await shown()).toBe(true);
    await page.locator('.mail > a').hover();
    await page.locator('.mail-copy').click();
    // copied to the clipboard, or selected for copying where the clipboard is not allowed
    await expect
      .poll(async () => {
        const text = (await page.locator('.mail-copy').textContent())?.trim();
        const selected = await page.evaluate(() => String(window.getSelection()));
        return text === 'Copied' || selected === 'slaw.mecz@gmail.com';
      })
      .toBe(true);
  });
});

test.describe('the e-mail address on a touch screen', () => {
  test('a tap on e-mail shows the address with copy and write', async ({ page }, info) => {
    test.skip(!info.project.use.hasTouch, 'touch screens only');
    await page.goto('/');
    await page.locator('.mail > a').tap();
    const pop = page.locator('.mail-pop');
    await expect.poll(() => pop.evaluate((el) => getComputedStyle(el).visibility)).toBe('visible');
    await expect(pop.locator('.mail-address')).toHaveText('slaw.mecz@gmail.com');
    await expect(pop.locator('.mail-copy')).toBeVisible();
    await expect(pop.locator('.mail-write')).toHaveAttribute('href', 'mailto:slaw.mecz@gmail.com');
    const box = await pop.boundingBox();
    const width = page.viewportSize()!.width;
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
  });
});

test('the dark sections open one at a time', async ({ page }) => {
  await page.goto('/');
  const folds = page.locator('details.fold-band');
  await expect(folds).toHaveCount(4);
  for (const i of [0, 1, 2, 3]) await expect(folds.nth(i)).not.toHaveAttribute('open', '');
  await folds.nth(0).locator('summary').click();
  await expect(folds.nth(0)).toHaveAttribute('open', '');
  await expect(folds.nth(0).locator('.listing-name').first()).toBeVisible();
  await folds.nth(2).locator('summary').click();
  await expect(folds.nth(2)).toHaveAttribute('open', '');
  await expect.poll(() => folds.nth(0).evaluate((d) => (d as HTMLDetailsElement).open)).toBe(false);
  // the title that was clicked is still on screen
  await expect(folds.nth(2).locator('summary')).toBeInViewport();
  await folds.nth(2).locator('summary').click();
  await expect.poll(() => folds.nth(2).evaluate((d) => (d as HTMLDetailsElement).open)).toBe(false);
});
