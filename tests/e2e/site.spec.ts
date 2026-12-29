import { expect, test, type Page } from '@playwright/test';
import { labelProblems, plotStates, runTogether, scrollThrough } from './helpers';

const pages = [
  { path: '/', lang: 'en' },
  { path: '/pl/', lang: 'pl' },
  { path: '/nl/', lang: 'nl' },
];

// stay on the language that is asked for, whatever the browser prefers
test.use({ locale: 'en-GB' });

for (const p of pages) {
  test.describe(`${p.lang} page`, () => {
    // each version is read by a browser in its own language, so it is not sent to another one
    test.use({ locale: { en: 'en-GB', pl: 'pl-PL', nl: 'nl-NL' }[p.lang] });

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
      // long enough to say something, short enough to be shown whole in a result
      await expect(head.locator('meta[name="description"]')).toHaveAttribute('content', /^Slawomir Meczynski .{90,141}$/);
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
      // every work it lists has its place on the page
      expect(profile.hasPart.length).toBeGreaterThan(5);
      for (const part of profile.hasPart) {
        expect(part.url.startsWith(`https://slawek.page${p.path}#`), part.url).toBe(true);
        await expect(page.locator(`[id="${new URL(part.url).hash.slice(1)}"]`)).toHaveCount(1);
      }
      // the second block names the site, for the name above a search result
      const website = JSON.parse(data[1]);
      expect(website['@type']).toBe('WebSite');
      expect(website.name).toBe('Slawomir Meczynski');
      expect(website.url).toBe('https://slawek.page/');
      // read without the style sheet, the name is two words and no two elements run together
      expect(await page.locator('h1').evaluate((h) => h.textContent)).toMatch(/^\s*Slawomir\s+Meczynski\s*$/);
      expect(await runTogether(page, p.path)).toEqual([]);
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

test('every school logo opens its website in a new tab, and the universities side by side stand on one line at their sizes', async ({ page }) => {
  await page.goto('/');
  // seven in In brief and the labs under ETH and UvA there, and the four universities in both of their places
  const links = await page.locator('a.logo-link').evaluateAll((as) =>
    as.map((a) => ({ href: a.getAttribute('href') ?? '', target: a.getAttribute('target'), name: a.querySelector('img')?.getAttribute('alt') ?? '' })),
  );
  expect(links).toHaveLength(17);
  for (const l of links) {
    expect(l.href, l.name).toMatch(/^https:\/\//);
    expect(l.target, l.name).toBe('_blank');
    expect(l.name.trim().length).toBeGreaterThan(0);
  }
  const row = page.locator('.unis-row');
  // on phones the universities stand in a column beside the photo instead
  if (await row.isVisible()) {
    await row.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll('.unis-row img')].every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0));
    // one bottom line (a logo that hangs below it by --drop of its height counted back onto it);
    // each logo as tall as the others once its size in the row (--f, else 1) is taken out
    const logos = await row.locator('img').evaluateAll((imgs) =>
      imgs.map((i) => {
        const box = i.getBoundingClientRect();
        const style = getComputedStyle(i);
        return { bottom: box.bottom, height: box.height, f: Number(style.getPropertyValue('--f')) || 1, drop: parseFloat(style.getPropertyValue('--drop')) || 0 };
      }),
    );
    expect(logos).toHaveLength(4);
    const bottoms = logos.map((l) => l.bottom - (l.drop / 100) * l.height);
    expect(Math.max(...bottoms) - Math.min(...bottoms), bottoms.join(', ')).toBeLessThan(1);
    const unit = logos[0].height / logos[0].f;
    for (const l of logos) expect(Math.abs(l.height / (unit * l.f) - 1), `${l.height} against ${unit.toFixed(2)} times ${l.f}`).toBeLessThan(0.02);
    // VU and Seoul larger, ETH a little smaller
    expect(logos.filter((l) => l.f > 1)).toHaveLength(2);
    expect(logos[0].f).toBeLessThan(1);
  }
});

test('on a laptop the graph with the universities stands in the middle of the first screen, and on a phone the universities beside the photo stand towards the right edge', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => [...document.querySelectorAll('.unis img')].filter((i) => (i as HTMLImageElement).getClientRects().length).every((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0));
  if (await page.evaluate(() => matchMedia('(min-width: 1100px)').matches)) {
    const m = await page.evaluate(() => {
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const readout = document.querySelector('.readout')!;
      const corner = getComputedStyle(readout).display === 'none' ? null : readout.getBoundingClientRect();
      const logos = [...document.querySelectorAll('.unis-row img')].map((i) => i.getBoundingClientRect());
      return {
        top: box('.top').bottom,
        figure: box('.hero-figure').top,
        row: box('.unis-row').bottom,
        pad: parseFloat(getComputedStyle(document.querySelector('.hero')!).paddingTop),
        height: innerHeight,
        covered: corner ? logos.filter((b) => b.right > corner.left && b.bottom > corner.top).length : 0,
      };
    });
    const above = m.figure - m.top;
    const below = m.height - m.row;
    // the graph, its caption and the row fit on the first screen: as much space above as below;
    // on a window too short for them they start at the top
    if (m.row - m.figure <= m.height - m.top - 2 * m.pad) expect(Math.abs(above - below), `${above} above, ${below} below`).toBeLessThanOrEqual(2);
    else expect(Math.abs(above - m.pad), `${above} above`).toBeLessThanOrEqual(2);
    expect(m.covered, 'logos under the corner readout').toBe(0);
  }
  if (await page.locator('.unis-beside').isVisible()) {
    const m = await page.evaluate(() => {
      const portrait = document.querySelector('.portrait')!;
      const frame = Math.max(portrait.getBoundingClientRect().right, ...[...portrait.querySelectorAll('*')].map((e) => e.getBoundingClientRect().right));
      const logos = [...document.querySelectorAll('.unis-beside img')].map((i) => i.getBoundingClientRect());
      const inset = parseFloat(getComputedStyle(document.querySelector('.unis-beside')!).marginRight);
      return { frame, left: Math.min(...logos.map((b) => b.left)), right: Math.max(...logos.map((b) => b.right)), edge: document.querySelector('.hero-text')!.getBoundingClientRect().right, inset };
    });
    expect(m.left - m.frame, 'air between the photo and the logos').toBeGreaterThanOrEqual(12);
    expect(Math.abs(m.edge - m.inset - m.right), `the logos end ${m.inset}px in from the right edge of the text`).toBeLessThanOrEqual(1);
  }
});

test('In brief on a laptop: the awards across both columns with their lines in two, volunteering folded under the note on how I got here; elsewhere one column in the order of the text', async ({ page }) => {
  await page.goto('/');
  const m = await page.evaluate(() => {
    const box = (s: string | Element) => {
      const b = (typeof s === 'string' ? document.querySelector(s)! : s).getBoundingClientRect();
      return { l: b.left, r: b.right, t: b.top + scrollY, b: b.bottom + scrollY };
    };
    return {
      laptop: matchMedia('(min-width: 1100px)').matches,
      main: box('#brief .brief-main'),
      wide: box('#brief .brief-wide'),
      side: box('#brief .brief-side'),
      contact: box('#brief .contact'),
      aside: box('#brief .aside'),
      groups: [...document.querySelectorAll('#brief .brief-group')].map(box),
      lines: [...document.querySelectorAll('#brief .brief-wide > .brief-list > li')].map(box),
    };
  });
  if (m.laptop) {
    // from the left of the first column to the right of the second
    expect(Math.abs(m.wide.l - m.main.l)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.wide.r - m.contact.r)).toBeLessThanOrEqual(1);
    // the lines in two columns, lined up with the columns above, the first row level
    expect(Math.abs(m.lines[1].l - m.contact.l)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.lines[1].t - m.lines[0].t)).toBeLessThanOrEqual(1);
    // volunteering in the second column, right under the note and above the awards
    expect(Math.abs(m.side.l - m.contact.l)).toBeLessThanOrEqual(1);
    expect(m.side.t).toBeGreaterThan(m.aside.b);
    expect(m.side.t - m.aside.b).toBeLessThan(60);
    expect(m.wide.t).toBeGreaterThanOrEqual(Math.max(m.main.b, m.side.b));
  } else {
    for (let i = 1; i < m.groups.length; i++) expect(m.groups[i].t, `group ${i + 1}`).toBeGreaterThan(m.groups[i - 1].b - 1);
    expect(m.contact.t).toBeGreaterThan(m.groups[m.groups.length - 1].b);
  }
});

test('menu links reach their sections', async ({ page }) => {
  await page.goto('/');
  // Contact is only in the menu of sections; the top row has no link to it
  await expect(page.locator('.top-inner a[href="#contact"]')).toHaveCount(0);
  const top = page.locator('.top-inner a[href="#brief"]');
  if (await top.isVisible()) {
    await top.click();
    await expect(page.locator('#brief')).toBeInViewport();
  } else {
    // phones keep only the menu button and Email in the top row
    await page.locator('.burger').click();
    await page.locator('#sections a[href="#contact"]').click();
    await expect(page.locator('#contact')).toBeInViewport();
  }
});

// wait until the page has stopped scrolling: the same position three times in a row, 150 ms apart
// (a busy machine can pause a smooth scroll for one of those intervals)
const settled = async (page: Page) => {
  await expect
    .poll(async () => {
      const seen: number[] = [];
      for (let i = 0; i < 3; i++) {
        seen.push(await page.evaluate(() => window.scrollY));
        await page.waitForTimeout(150);
      }
      seen.push(await page.evaluate(() => window.scrollY));
      return seen.every((y) => y === seen[0]);
    })
    .toBe(true);
};

test('the menu of sections takes you anywhere', async ({ page }) => {
  // six full jumps, each waited out until the page stands still: on a loaded machine this is slow
  test.setTimeout(180_000);
  await page.goto('/');
  await page.locator('#works').scrollIntoViewIfNeeded();
  const btn = page.locator('.burger');
  await expect(btn).toBeVisible();
  // up and down the page, so that an open section above or below has to close on the way
  for (const id of ['skills', 'research', 'teaching', 'industry', 'brief', 'works']) {
    await btn.click();
    await expect(page.locator('#sections')).toBeVisible();
    await page.locator(`#sections a[href="#${id}"]`).click();
    await expect(page.locator('#sections')).toBeHidden();
    await expect(page.locator(`#${id}`)).toBeInViewport();
    const fold = page.locator(`#${id} details.fold-band`);
    const isFold = (await fold.count()) > 0;
    if (isFold) {
      await expect(fold).toHaveAttribute('open', '');
      // the others closed on the way
      await expect(page.locator('details.fold-band[open]')).toHaveCount(1);
    }
    // the section lands below the top bar, not under it; a dark section right below it
    await settled(page);
    const [top, bar] = await page.evaluate(
      (sel) => [document.querySelector(sel)!.getBoundingClientRect().top, document.querySelector('.top')!.getBoundingClientRect().bottom],
      `#${id}`,
    );
    expect(top, id).toBeGreaterThanOrEqual(bar - 1);
    if (isFold) expect(top, id).toBeLessThan(bar + 40);
  }
  await btn.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#sections')).toBeHidden();
});

test('the menu entry for contact shows its title below the top bar and frames the lines for a moment', async ({ page }) => {
  await page.goto('/');
  await page.locator('#works').scrollIntoViewIfNeeded();
  // the moment the red frame starts is noted as it happens, with where the page stood then: on a
  // loaded machine the frame can come and go before the page is found still
  await page.evaluate(() => {
    const card = document.querySelector('.contact-card')!;
    const w = window as unknown as { framed?: { y: number; animation: string } };
    new MutationObserver(() => {
      if (!w.framed && card.classList.contains('arrived')) w.framed = { y: window.scrollY, animation: getComputedStyle(card).animationName };
    }).observe(card, { attributes: true, attributeFilter: ['class'] });
  });
  await page.locator('.burger').click();
  await page.locator('#sections a[href="#contact"]').click();
  await settled(page);
  const now = await page.evaluate(() => {
    const r = document.querySelector('#contact .mono')!.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, bar: document.querySelector('.top')!.getBoundingClientRect().bottom, screen: innerHeight, y: window.scrollY };
  });
  // the title "Where to find me" is on the screen, not under the top bar
  expect(now.top).toBeGreaterThan(now.bar);
  expect(now.bottom).toBeLessThan(now.screen);
  // the red frame comes once the page stands still (where it stands now), fades and goes
  const framed = () => page.evaluate(() => (window as unknown as { framed?: { y: number; animation: string } }).framed ?? null);
  await expect.poll(framed).not.toBeNull();
  const frame = (await framed())!;
  expect(frame.animation).toBe('arrived');
  expect(Math.abs(frame.y - now.y)).toBeLessThanOrEqual(1);
  await expect(page.locator('.contact-card')).not.toHaveClass(/arrived/, { timeout: 8000 });
});

test('on a laptop and wider each contact address stands on one line', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1100, 'the contact column has this width from laptops up');
  await page.goto('/');
  const lines = await page
    .locator('.contact-card a')
    .evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().height / parseFloat(getComputedStyle(a).lineHeight))));
  expect(lines).toEqual([1, 1, 1]);
});

test('a jump from the menu lands on its section even when the fonts arrive late', async ({ page }) => {
  // on a slow line the text above grows while the page is scrolling there
  await page.route(/\.woff2$/, async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#works').scrollIntoViewIfNeeded();
  await page.locator('.burger').click();
  await page.locator('#sections a[href="#skills"]').click();
  await page.waitForFunction(() => document.fonts.status === 'loaded');
  await settled(page);
  await expect
    .poll(() =>
      page.evaluate(() => document.querySelector('#skills')!.getBoundingClientRect().top - document.querySelector('.top')!.getBoundingClientRect().bottom),
    )
    .toBeGreaterThanOrEqual(-1);
  const gap = await page.evaluate(() => document.querySelector('#skills')!.getBoundingClientRect().top - document.querySelector('.top')!.getBoundingClientRect().bottom);
  expect(gap).toBeLessThan(40);
});

test('switches language', async ({ page }) => {
  // on phones the switch is inside the menu of sections, so open it first
  const pick = async (l: string) => {
    if (!(await page.locator(`.lang a[lang="${l}"]:visible`).count())) await page.locator('.burger').click();
    await page.locator(`.lang a[lang="${l}"]:visible`).first().click();
  };
  await page.goto('/');
  await pick('pl');
  await expect(page).toHaveURL(/\/pl\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await pick('nl');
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

test('an abstract of an earlier work opens wide under its row, one at a time', async ({ page }) => {
  await page.goto('/');
  const folds = page.locator('.earlier details.abstract');
  const panel = page.locator('#earlier-abstract');
  await expect(panel).toBeHidden();
  await folds.nth(1).locator('summary').click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('.abstract-title')).toBeVisible();
  const box = await page.evaluate(() => {
    const card = document.querySelectorAll('.earlier')[1].getBoundingClientRect();
    const band = document.querySelector('#earlier-abstract')!.getBoundingClientRect();
    const row = Array.from(document.querySelectorAll('.earlier'))
      .map((c) => c.getBoundingClientRect())
      .filter((r) => r.top === card.top);
    return { band: band.width, card: card.width, top: band.top, rowBottom: Math.max(...row.map((r) => r.bottom)) };
  });
  // much wider than its card, and under the whole row
  expect(box.band).toBeGreaterThan(box.card * 1.5);
  expect(box.top).toBeGreaterThanOrEqual(box.rowBottom - 1);
  // another abstract takes its place
  await folds.nth(0).locator('summary').click();
  await expect(folds.nth(1)).not.toHaveAttribute('open', '');
  await expect(folds.nth(0)).toHaveAttribute('open', '');
  await expect(panel).toBeVisible();
  // closed, the band goes away and the text is back in its card
  await folds.nth(0).locator('summary').click();
  await expect(panel).toBeHidden();
  await expect(folds.nth(0).locator('.abstract-body')).toHaveCount(1);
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

test.describe('a reader with an English browser opening a Polish link', () => {
  test.use({ locale: 'en-GB' });
  test('gets the English page at the same place', async ({ page }) => {
    await page.goto('/pl/#works');
    await expect(page).toHaveURL(/^http:\/\/[^/]+\/#works$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test.describe('a reader with a Dutch browser opening a Polish link', () => {
  test.use({ locale: 'nl-NL' });
  test('gets the Dutch page', async ({ page }) => {
    await page.goto('/pl/');
    await expect(page).toHaveURL(/\/nl\/$/);
  });
});

test.describe('a reader whose browser has none of the three languages', () => {
  test.use({ locale: 'de-DE' });
  test('stays on the page that was opened', async ({ page }) => {
    await page.goto('/pl/');
    await page.waitForLoadState('load');
    await expect(page).toHaveURL(/\/pl\/$/);
    await page.goto('/');
    await page.waitForLoadState('load');
    await expect(page).toHaveURL(/^http:\/\/[^/]+\/$/);
  });
});

test.describe('a search engine', () => {
  test.use({ locale: 'en-US', userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' });
  test('is never sent to another version', async ({ page }) => {
    for (const path of ['/pl/', '/nl/']) {
      await page.goto(path);
      await page.waitForLoadState('load');
      await expect(page).toHaveURL(new RegExp(`${path}$`));
    }
  });
});

test.describe('a reader who picked a language in the switch', () => {
  test.use({ locale: 'en-GB' });
  test('keeps it on every version, over the browser language', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('lang', 'pl'));
    await page.goto('/nl/');
    await expect(page).toHaveURL(/\/pl\/$/);
    await page.goto('/');
    await expect(page).toHaveURL(/\/pl\/$/);
  });
});

// what a reader sees when the drawings cannot be animated: every line is there, finished
// (the pen head is only shown while a drawing is being plotted, so it is left out)
const drawingsShown = (page: Page) =>
  page.evaluate(() => {
    const paths = Array.from(document.querySelectorAll('.plot g.strokes path'));
    const texts = Array.from(document.querySelectorAll('.plot text'));
    return (
      paths.length > 50 &&
      paths.every((p) => getComputedStyle(p).visibility === 'visible') &&
      texts.every((t) => getComputedStyle(t).opacity === '1')
    );
  });

test.describe('a browser with JavaScript switched off', () => {
  test.use({ javaScriptEnabled: false });
  test('still shows every drawing, opens the sections and has no broken controls', async ({ page }) => {
    await page.goto('/');
    expect(await drawingsShown(page)).toBe(true);
    await expect(page.locator('.burger')).toBeHidden();
    const fold = page.locator('details.fold-band').first();
    await fold.locator('summary').click();
    await expect(fold).toHaveAttribute('open', '');
    await expect(fold.locator('.listing-name').first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test('an old browser that cannot run the page script still sees every drawing', async ({ page }) => {
  // the script is blocked, as in a browser too old to read it
  await page.route(/\/_astro\/.*\.js$/, (route) => route.abort());
  await page.goto('/', { waitUntil: 'load' });
  await expect(page.locator('html')).not.toHaveClass(/\bjs\b/);
  // the labels fade in over 0.6 s
  await expect.poll(() => drawingsShown(page)).toBe(true);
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
    // leave the link: it stays long enough to be reached. The page itself times it, from leaving
    // the link to the start of the fade, so a busy test machine cannot blur the measurement.
    await page.evaluate(() => {
      const w = window as unknown as { leftAt?: number; fadeAt?: number };
      document.querySelector('.mail')!.addEventListener('mouseleave', () => (w.leftAt = performance.now()), { once: true });
      document.querySelector('.mail-pop')!.addEventListener('transitionstart', (e) => {
        if ((e as TransitionEvent).propertyName === 'opacity' && w.fadeAt === undefined) w.fadeAt = performance.now();
      });
    });
    await page.mouse.move(10, 400);
    const stayed = () => page.evaluate(() => {
      const w = window as unknown as { leftAt?: number; fadeAt?: number };
      return w.leftAt !== undefined && w.fadeAt !== undefined ? w.fadeAt - w.leftAt : null;
    });
    await expect.poll(stayed, { timeout: 15_000 }).not.toBeNull();
    expect(await stayed()).toBeGreaterThanOrEqual(1000);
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

test('the dark sections open one at a time and move the page only as much as they must', async ({ page }) => {
  await page.goto('/');
  const folds = page.locator('details.fold-band');
  await expect(folds).toHaveCount(5);
  for (let i = 0; i < 5; i++) await expect(folds.nth(i)).not.toHaveAttribute('open', '');
  const title = (i: number) => folds.nth(i).locator('summary');
  const isOpen = (i: number) => folds.nth(i).evaluate((d) => (d as HTMLDetailsElement).open);

  // put a title at a given height on the screen, without smooth scrolling
  const place = (i: number, at: number) =>
    title(i).evaluate((s, share) => {
      const root = document.documentElement;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, s.getBoundingClientRect().top + window.scrollY - share * window.innerHeight);
      root.style.scrollBehavior = '';
    }, at);
  // click a title and follow it, and the scroll position, through every painted frame: from the
  // click for at least 1.5 s, then until both have stood still for 20 frames (at most 8 s). The
  // clock starts at the click itself, which on a loaded machine can come late.
  const clickAndFollow = async (i: number) => {
    await title(i).evaluate((s) => {
      const w = window as unknown as { track: number[][]; followed: boolean };
      w.track = [[window.scrollY, s.getBoundingClientRect().top]];
      w.followed = false;
      let t0 = 0;
      let still = 0;
      s.addEventListener('click', () => (t0 = performance.now()), { capture: true, once: true });
      const frame = () => {
        setTimeout(() => {
          const last = w.track[w.track.length - 1];
          const next = [window.scrollY, s.getBoundingClientRect().top];
          still = next[0] === last[0] && next[1] === last[1] ? still + 1 : 0;
          w.track.push(next);
          const t = t0 ? performance.now() - t0 : 0;
          if (t0 && ((t > 1500 && still >= 20) || t > 8000)) w.followed = true;
          else requestAnimationFrame(frame);
        }, 0);
      };
      requestAnimationFrame(frame);
    });
    await title(i).click();
    await page.waitForFunction(() => (window as unknown as { followed: boolean }).followed, null, { timeout: 15_000 });
    const track = await page.evaluate(() => (window as unknown as { track: number[][] }).track);
    const [y0, top0] = track[0];
    const [y1, top1] = track[track.length - 1];
    return { scrolled: y1 - y0, top0, top1, highest: Math.min(...track.map((t) => t[1])), lowest: Math.max(...track.map((t) => t[1])) };
  };
  const line = await page.evaluate(() => document.querySelector('.top')!.getBoundingClientRect().bottom + parseFloat(getComputedStyle(document.documentElement).fontSize));

  // with nothing else open, opening a section moves nothing
  await place(1, 0.4);
  const first = await clickAndFollow(1);
  expect(await isOpen(1)).toBe(true);
  expect(Math.abs(first.scrolled)).toBeLessThanOrEqual(1);
  expect(first.highest).toBeGreaterThanOrEqual(first.top0 - 1);
  expect(first.lowest).toBeLessThanOrEqual(first.top0 + 1);

  // the open section above closes while the next one opens: the clicked title rises with the page,
  // never under the top bar, and the page scrolls only as far as needed to keep it there
  await place(2, 0.4);
  const above = await folds.nth(1).locator('.band-body').evaluate((b) => (b as HTMLElement).offsetHeight);
  const second = await clickAndFollow(2);
  expect(await isOpen(2)).toBe(true);
  expect(await isOpen(1)).toBe(false);
  const floor = Math.min(second.top0, line);
  expect(second.highest).toBeGreaterThanOrEqual(floor - 2);
  expect(Math.abs(second.top1 - Math.max(floor, second.top0 - above))).toBeLessThanOrEqual(2);
  expect(Math.abs(second.scrolled + Math.max(0, above - (second.top0 - floor)))).toBeLessThanOrEqual(2);

  // closing it again leaves its title where it is
  const third = await clickAndFollow(2);
  expect(await isOpen(2)).toBe(false);
  expect(Math.abs(third.scrolled)).toBeLessThanOrEqual(1);
  expect(Math.abs(third.top1 - third.top0)).toBeLessThanOrEqual(1);
});
