import type { Page } from '@playwright/test';

// Scroll the whole page in steps so that every drawing comes into view once.
export async function scrollThrough(page: Page): Promise<void> {
  const { height, step } = await page.evaluate(() => ({
    height: document.documentElement.scrollHeight,
    step: Math.round(window.innerHeight * 0.6),
  }));
  for (let y = 0; y < height; y += step) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

// Plotting state of the drawings that are shown at this screen size.
export async function plotStates(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-plot]'))
      .filter((el) => el.getBoundingClientRect().width > 0)
      .map((el) => el.dataset.state ?? 'idle'),
  );
}

// Labels of the portrait graph must not touch each other, must not be crossed by
// any line (dashes included) and must stay on the sheet. Tested in the real
// rectangle of each label, rotated tags included.
export async function labelProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const plot = Array.from(document.querySelectorAll<HTMLElement>('.plot[data-plot="hero"]')).find(
      (p) => p.getBoundingClientRect().width > 0,
    );
    if (!plot) return ['no portrait graph on the page'];
    const svg = plot.querySelector('svg')!;
    const vb = svg.viewBox.baseVal;
    const pad = 1.5;
    const texts = Array.from(svg.querySelectorAll<SVGTextElement>('text')).map((t) => {
      const bb = t.getBBox();
      const m = t.getScreenCTM()!;
      const inv = m.inverse();
      const inside = (sx: number, sy: number) => {
        const p = new DOMPoint(sx, sy).matrixTransform(inv);
        return p.x > bb.x - pad && p.x < bb.x + bb.width + pad && p.y > bb.y - pad && p.y < bb.y + bb.height + pad;
      };
      const outline: [number, number][] = [];
      for (let i = 0; i <= 10; i++) {
        const x = bb.x + (bb.width * i) / 10;
        for (const y of [bb.y, bb.y + bb.height / 2, bb.y + bb.height]) {
          const p = new DOMPoint(x, y).matrixTransform(m);
          outline.push([p.x, p.y]);
        }
      }
      return { text: t.textContent ?? '', inside, outline };
    });
    const problems: string[] = [];
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i];
        const b = texts[j];
        if (a.outline.some(([x, y]) => b.inside(x, y)) || b.outline.some(([x, y]) => a.inside(x, y))) {
          problems.push(`"${a.text}" overlaps "${b.text}"`);
        }
      }
    }
    const toUser = svg.getScreenCTM()!.inverse();
    for (const t of texts) {
      const out = t.outline.some(([x, y]) => {
        const u = new DOMPoint(x, y).matrixTransform(toUser);
        return u.x < 2 || u.y < 2 || u.x > vb.width - 2 || u.y > vb.height - 2;
      });
      if (out) problems.push(`"${t.text}" leaves the sheet`);
    }
    // every stroke counts; only the crop marks in the corners are skipped
    const corner = (pt: DOMPoint) =>
      [
        [0, 0],
        [vb.width, 0],
        [0, vb.height],
        [vb.width, vb.height],
      ].some(([cx, cy]) => Math.hypot(pt.x - cx, pt.y - cy) < 24);
    const paths = Array.from(svg.querySelectorAll<SVGPathElement>('g.strokes path')).filter((p) => {
      const len = p.getTotalLength();
      return !(corner(p.getPointAtLength(0)) && corner(p.getPointAtLength(len)));
    });
    for (const t of texts) {
      let crossed = 0;
      for (const p of paths) {
        const len = p.getTotalLength();
        const pm = p.getScreenCTM()!;
        let inside = 0;
        for (let d = 0; d <= len; d += 2) {
          const pt = p.getPointAtLength(d).matrixTransform(pm);
          if (t.inside(pt.x, pt.y)) inside++;
        }
        if (inside >= 2 || (len < 12 && inside >= 1)) crossed++;
      }
      if (crossed) problems.push(`"${t.text}" is crossed by ${crossed} line(s)`);
    }
    return problems;
  });
}
