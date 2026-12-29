import type { Page } from '@playwright/test';

// Scroll the whole page in steps so that every drawing comes into view once.
// Each step is an instant jump (the page scrolls smoothly otherwise, and a slow machine
// can skip a drawing between two frames), followed by two painted frames, so the
// browser has looked at what is on screen before the next step.
export async function scrollThrough(page: Page): Promise<void> {
  const { height, step } = await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    return { height: document.documentElement.scrollHeight, step: Math.round(window.innerHeight * 0.6) };
  });
  for (let y = 0; y < height; y += step) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = '';
  });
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
// The same text comes out a few percent wider on some systems (Linux draws it wider
// than Windows), so each label is also tested as if `grow` wider, in the direction
// it grows: away from its anchor.
export async function labelProblems(page: Page, grow = 0.06): Promise<string[]> {
  return page.evaluate((grow) => {
    const plot = Array.from(document.querySelectorAll<HTMLElement>('.plot[data-plot="hero"]')).find(
      (p) => p.getBoundingClientRect().width > 0,
    );
    if (!plot) return ['no portrait graph on the page'];
    const svg = plot.querySelector('svg')!;
    const vb = svg.viewBox.baseVal;
    const pad = 1.5;
    const texts = Array.from(svg.querySelectorAll<SVGTextElement>('text')).map((t) => {
      const b0 = t.getBBox();
      const anchor = getComputedStyle(t).textAnchor;
      const extra = b0.width * grow;
      const left = anchor === 'end' ? extra : anchor === 'middle' ? extra / 2 : 0;
      const bb = { x: b0.x - left, y: b0.y, width: b0.width + extra, height: b0.height };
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
    // every line sampled once, every 2 units, in screen coordinates
    const lines = Array.from(svg.querySelectorAll<SVGPathElement>('g.strokes path'))
      .filter((p) => {
        const len = p.getTotalLength();
        return !(corner(p.getPointAtLength(0)) && corner(p.getPointAtLength(len)));
      })
      .map((p) => {
        const len = p.getTotalLength();
        const pm = p.getScreenCTM()!;
        const pts: [number, number][] = [];
        for (let d = 0; d <= len; d += 2) {
          const pt = p.getPointAtLength(d).matrixTransform(pm);
          pts.push([pt.x, pt.y]);
        }
        return { len, pts };
      });
    for (const t of texts) {
      let crossed = 0;
      for (const l of lines) {
        const inside = l.pts.filter(([x, y]) => t.inside(x, y)).length;
        if (inside >= 2 || (l.len < 12 && inside >= 1)) crossed++;
      }
      if (crossed) problems.push(`"${t.text}" is crossed by ${crossed} line(s)`);
    }
    return problems;
  }, grow);
}

// Words that run together for a reader without the style sheet, which is how a search engine
// may read a page. There only the elements that are blocks by themselves (a paragraph, a
// heading, a list item) keep their text apart: any other two neighbours with no space between
// them become one word, "SlawomirMeczynski". The page is read as the server sends it, before
// any script. Drawings are left out: each of their labels is placed by itself.
export async function runTogether(page: Page, path: string): Promise<string[]> {
  const html = await (await page.request.get(path)).text();
  return page.evaluate((html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const blocks = new Set(
      'ADDRESS ARTICLE ASIDE BLOCKQUOTE BODY BR DD DETAILS DIV DL DT FIGCAPTION FIGURE FOOTER H1 H2 H3 H4 H5 H6 HEADER HR LI MAIN NAV OL P SECTION SUMMARY UL'.split(' '),
    );
    const found: string[] = [];
    // the text read last, and what began or ended since: a block, or an element of another kind
    let before = '';
    let apart = true;
    let crossed = false;
    const read = (node: Node) => {
      if (node.nodeType === 3) {
        const text = node.textContent ?? '';
        if (text === '') return;
        if (before !== '' && !apart && crossed && !/\s$/.test(before) && !/^\s/.test(text)) {
          found.push(`${before.slice(-24)} + ${text.slice(0, 24)}`);
        }
        before = text;
        apart = false;
        crossed = false;
        return;
      }
      if (node.nodeType !== 1 || ['svg', 'script', 'style'].includes(node.nodeName.toLowerCase())) return;
      const block = blocks.has(node.nodeName);
      if (block) apart = true;
      else crossed = true;
      node.childNodes.forEach(read);
      if (block) apart = true;
      else crossed = true;
    };
    read(doc.body);
    return found;
  }, html);
}
