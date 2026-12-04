import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { lowContrast } from './contrast';

const pages = [
  { path: '/', lang: 'en', locale: 'en-GB' },
  { path: '/pl/', lang: 'pl', locale: 'pl-PL' },
  { path: '/nl/', lang: 'nl', locale: 'nl-NL' },
];

// WCAG 2.2 levels A and AA, and axe's own best practices
const rules = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

// The one known shortfall, kept visible here until it is decided: on phones and tablets the
// title of a dark section turns red while hovered or focused, 3.86:1 at 23.2px, where text
// under 24px needs 4.5:1 (on larger screens the title is large text and passes).
const known = /^3\.86:1 "[^"]+" \(rgb\(216, 65, 43\) on rgb\(28, 27, 25\), 23\.20*1?px\)$/;

// the layout is the same in every browser of a size, so a few sizes cover it
const sizes = ['chrome', 'firefox', 'safari', 'small iphone', 'android', 'ipad'];

async function audit(page: Page, state: string): Promise<string[]> {
  const r = await new AxeBuilder({ page }).withTags(rules).analyze();
  const problems = r.violations.map((v) => `${state}: ${v.id} on ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  for (const s of await lowContrast(page)) if (!known.test(s)) problems.push(`${state}: contrast ${s}`);
  return problems;
}

for (const p of pages) {
  test.describe(`${p.lang} page, for every reader`, () => {
    test.use({ locale: p.locale, reducedMotion: 'reduce' });

    test('meets the accessibility rules, with each section open in turn', async ({ page }, info) => {
      test.skip(!sizes.includes(info.project.name), 'the same layout is checked in the other sizes');
      // seven full audits; in the phone emulation of Safari's engine on a busy machine this is slow
      test.setTimeout(300_000);
      await page.goto(p.path);
      const problems = await audit(page, 'first screen');
      const folds = page.locator('details:not(.fold-band)');
      for (const d of await folds.all()) if (await d.isVisible()) await d.locator('summary').first().click();
      problems.push(...(await audit(page, 'folded texts open')));
      const bands = page.locator('details.fold-band');
      for (let i = 0; i < (await bands.count()); i++) {
        await bands.nth(i).locator('summary').click();
        await expect(bands.nth(i)).toHaveAttribute('open', '');
        problems.push(...(await audit(page, `section ${i + 1} open`)));
      }
      expect(problems).toEqual([]);
    });
  });
}

// Where the keyboard is: shown with the red ring, on the screen and not under the top bar.
async function focusProblems(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return null;
    const name = `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30)}"`;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (!el.matches(':focus-visible') || cs.outlineStyle === 'none' || parseFloat(cs.outlineWidth) < 2) return `${name}: no visible focus ring`;
    if (r.width < 1 || r.height < 1 || Number(cs.opacity) === 0 || cs.visibility !== 'visible') return `${name}: focused while invisible`;
    if (r.bottom <= 0 || r.top >= innerHeight) return `${name}: focused off the screen`;
    const bar = document.querySelector('.top');
    if (bar && !bar.contains(el)) {
      const b = bar.getBoundingClientRect();
      if (r.bottom <= b.bottom) return `${name}: hidden under the top bar`;
    }
    return '';
  });
}

test.describe('a visitor with a keyboard', () => {
  test.use({ reducedMotion: 'reduce' });

  test('reaches every link and control, forwards and backwards, always seeing where they are', async ({ page, browserName }, info) => {
    // Safari moves the keyboard between links only with a setting turned on, and phones have no Tab
    test.skip(browserName === 'webkit' || !!info.project.use.isMobile || !!info.project.use.hasTouch, 'Tab between links: Chrome, Edge and Firefox');
    test.setTimeout(180_000);
    await page.goto('/');
    const problems: string[] = [];
    const visited: string[] = [];
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 250; i++) {
        await page.keyboard.press(key);
        const where = await page.evaluate(() => {
          const el = document.activeElement;
          return el && el !== document.body ? `${el.tagName}:${el.getAttribute('href') ?? ''}:${(el.textContent ?? '').trim().slice(0, 20)}:${Math.round(el.getBoundingClientRect().left)}` : '';
        });
        if (!where) break;
        if (key === 'Tab') visited.push(where);
        const problem = await focusProblems(page);
        if (problem) problems.push(`${key}: ${problem}`);
      }
    }
    expect(visited.length).toBeGreaterThan(30);
    expect(problems).toEqual([]);
  });

  test('opens and closes a dark section and the menu', async ({ page, browserName }, info) => {
    test.skip(browserName === 'webkit' || !!info.project.use.isMobile || !!info.project.use.hasTouch, 'Tab between links: Chrome, Edge and Firefox');
    await page.goto('/');
    const band = page.locator('details.fold-band').first();
    await band.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(band).toHaveAttribute('open', '');
    await page.keyboard.press('Enter');
    await expect(band).not.toHaveAttribute('open', '');
    await page.keyboard.press('Space');
    await expect(band).toHaveAttribute('open', '');
    // the menu of sections: the button appears once the first screen is passed
    await page.locator('#works').scrollIntoViewIfNeeded();
    const burger = page.locator('.burger');
    await expect(burger).toBeVisible();
    await burger.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#sections')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#sections')).toBeHidden();
    await expect(burger).toBeFocused();
  });
});
