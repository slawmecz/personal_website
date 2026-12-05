import { mulberry32 } from './random';
import { sketches } from './sketches';
import { sketchMarkup } from './render';
import { wordsFor } from './words';

const words = wordsFor(document.documentElement.lang);

interface Plot {
  el: HTMLElement;
  svg: SVGSVGElement;
  name: string;
  variant: string;
  index: number;
  state: 'idle' | 'plotting' | 'done';
  cancel?: () => void;
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let session = 10000 + Math.floor(Math.random() * 90000);
const plots: Plot[] = [];

function draw(p: Plot, seed: number): void {
  const fn = sketches[p.name];
  if (!fn) return;
  p.svg.innerHTML = sketchMarkup(fn(mulberry32(seed), p.variant, words));
}

function parkPoint(p: Plot): { x: number; y: number } {
  const vb = p.svg.viewBox.baseVal;
  return { x: vb.width - 18, y: vb.height - 18 };
}

function park(p: Plot, head: SVGGElement): void {
  const at = parkPoint(p);
  head.setAttribute('class', 'pen-head parked');
  head.style.transform = `translate(${at.x}px, ${at.y}px)`;
}

function plot(p: Plot): void {
  p.cancel?.();
  const paths = Array.from(p.svg.querySelectorAll<SVGPathElement>('g.strokes path'));
  const labels = Array.from(p.svg.querySelectorAll<SVGTextElement>('g.labels text'));
  const head = p.svg.querySelector<SVGGElement>('g.pen-head');
  if (!head) return;
  p.state = 'plotting';
  p.el.dataset.state = 'plotting';

  const finish = () => {
    for (const x of paths) {
      x.style.visibility = '';
      x.style.strokeDasharray = '';
      x.style.strokeDashoffset = '';
    }
    for (const l of labels) l.style.opacity = '';
    head.style.visibility = reduceMotion ? 'hidden' : '';
    park(p, head);
    p.state = 'done';
    p.el.dataset.state = 'done';
    p.cancel = undefined;
  };

  if (reduceMotion) {
    finish();
    return;
  }

  const lens = paths.map((x) => x.getTotalLength());
  const starts: number[] = [];
  let total = 0;
  for (const l of lens) {
    starts.push(total);
    total += l;
  }
  // the portrait graph keeps its pace; the project drawings take their time
  const hero = p.name === 'hero';
  const duration = (hero ? Math.min(6, Math.max(2, total / 520)) : Math.min(6.5, Math.max(2.6, total / 400))) * 1000;

  for (const x of paths) x.style.visibility = 'hidden';
  for (const l of labels) l.style.opacity = '0';
  head.style.transform = '';
  head.style.visibility = '';

  let cursor = 0;
  let labelCursor = 0;
  let raf = 0;
  const t0 = performance.now();

  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / duration);
    const drawn = total * t;
    while (cursor < paths.length && starts[cursor] + lens[cursor] <= drawn) {
      const x = paths[cursor];
      x.style.visibility = '';
      x.style.strokeDasharray = '';
      x.style.strokeDashoffset = '';
      cursor++;
    }
    if (cursor < paths.length) {
      const x = paths[cursor];
      const part = drawn - starts[cursor];
      x.style.visibility = '';
      x.style.strokeDasharray = `${lens[cursor]}`;
      x.style.strokeDashoffset = `${lens[cursor] - part}`;
      const pt = x.getPointAtLength(part);
      head.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
      head.setAttribute('class', `pen-head ${x.getAttribute('class') ?? ''}`);
    }
    while (labelCursor < labels.length && Number(labels[labelCursor].dataset.after) < cursor) {
      labels[labelCursor].style.opacity = '';
      labelCursor++;
    }
    if (t < 1) raf = requestAnimationFrame(step);
    else finish();
  };
  raf = requestAnimationFrame(step);
  p.cancel = () => cancelAnimationFrame(raf);
}

// While the pointer rests on a finished drawing, the sheet and the pen drift slowly after it.
function follow(p: Plot): void {
  const vb = p.svg.viewBox.baseVal;
  const home = parkPoint(p);
  const sheet = { x: 0, y: 0, tx: 0, ty: 0 };
  const pen = { x: home.x, y: home.y, tx: home.x, ty: home.y };
  let active = false;
  let raf = 0;

  const groups = () => ({
    strokes: p.svg.querySelector<SVGGElement>('g.strokes'),
    labels: p.svg.querySelector<SVGGElement>('g.labels'),
    head: p.svg.querySelector<SVGGElement>('g.pen-head'),
  });

  const tick = () => {
    const g = groups();
    if (!g.strokes || !g.labels || !g.head || p.state !== 'done') {
      raf = 0;
      return;
    }
    sheet.x += (sheet.tx - sheet.x) * 0.045;
    sheet.y += (sheet.ty - sheet.y) * 0.045;
    pen.x += (pen.tx - pen.x) * 0.035;
    pen.y += (pen.ty - pen.y) * 0.035;
    g.strokes.style.transform = `translate(${sheet.x}px, ${sheet.y}px)`;
    g.labels.style.transform = `translate(${sheet.x * 1.7}px, ${sheet.y * 1.7}px)`;
    g.head.style.transform = `translate(${pen.x}px, ${pen.y}px)`;
    const rest =
      !active &&
      Math.abs(sheet.tx - sheet.x) < 0.05 &&
      Math.abs(sheet.ty - sheet.y) < 0.05 &&
      Math.abs(pen.tx - pen.x) < 0.3 &&
      Math.abs(pen.ty - pen.y) < 0.3;
    if (rest) {
      g.strokes.style.transform = '';
      g.labels.style.transform = '';
      park(p, g.head);
      pen.x = home.x;
      pen.y = home.y;
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(tick);
  };

  const run = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  p.el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || p.state !== 'done' || p.cancel) return;
    const r = p.svg.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const ux = ((e.clientX - r.left) / r.width) * vb.width;
    const uy = ((e.clientY - r.top) / r.height) * vb.height;
    sheet.tx = (ux / vb.width - 0.5) * 12;
    sheet.ty = (uy / vb.height - 0.5) * 12;
    pen.tx = ux;
    pen.ty = uy;
    const head = groups().head;
    if (head) head.setAttribute('class', 'pen-head following');
    active = true;
    run();
  });

  p.el.addEventListener('pointerleave', () => {
    active = false;
    sheet.tx = 0;
    sheet.ty = 0;
    pen.tx = home.x;
    pen.ty = home.y;
    run();
  });
}

function replot(p: Plot, seed: number): void {
  draw(p, seed);
  plot(p);
}

function setSeed(seed: number): void {
  session = seed;
  for (const el of document.querySelectorAll('[data-seed]')) el.textContent = String(seed).padStart(5, '0');
}

function setupPlots(): void {
  const els = document.querySelectorAll<HTMLElement>('[data-plot]');
  els.forEach((el, i) => {
    const svg = el.querySelector('svg');
    if (!svg) return;
    const p: Plot = {
      el,
      svg,
      name: el.dataset.plot ?? '',
      variant: el.dataset.variant ?? '',
      index: i,
      state: 'idle',
    };
    plots.push(p);
    draw(p, session + i * 7919);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (!en.isIntersecting) continue;
          const p = plots.find((x) => x.el === en.target);
          if (!p || p.state !== 'idle') continue;
          plot(p);
        }
      },
      { threshold: 0.3 },
    );
    for (const p of plots) io.observe(p.el);
  } else {
    // an old browser that cannot tell what is on screen: everything plots at once
    for (const p of plots) plot(p);
  }

  for (const p of plots) {
    if (!p.el.hasAttribute('data-replot')) continue;
    p.el.addEventListener('click', () => {
      if (p.state === 'idle') return;
      replot(p, Math.floor(Math.random() * 1e6));
    });
    if (finePointer && !reduceMotion) follow(p);
  }
}

function setupReplotAll(): void {
  const btn = document.querySelector<HTMLButtonElement>('[data-replot-all]');
  if (!btn) return;
  btn.addEventListener('click', () => {
    setSeed(10000 + Math.floor(Math.random() * 90000));
    plots.forEach((p, i) => {
      draw(p, session + i * 7919);
      const r = p.el.getBoundingClientRect();
      const visible = r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
      if (visible) plot(p);
      else {
        p.state = 'idle';
        delete p.el.dataset.state;
      }
    });
  });
}

function setupReadout(): void {
  const out = document.querySelector<HTMLElement>('[data-readout]');
  if (!out || !finePointer) return;
  let x = 0;
  let y = 0;
  let queued = false;
  window.addEventListener('pointermove', (e) => {
    x = e.clientX;
    y = e.clientY;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      out.textContent = `X ${String(Math.round(x)).padStart(4, '0')}  Y ${String(Math.round(y)).padStart(4, '0')}`;
    });
  });
}

function setupNav(): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]'));
  const sections = links
    .map((a) => document.querySelector<HTMLElement>(a.getAttribute('href') ?? ''))
    .filter((s): s is HTMLElement => !!s);
  if (!sections.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        const id = `#${en.target.id}`;
        for (const a of links) {
          if (a.getAttribute('href') !== id) continue;
          if (en.isIntersecting) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  for (const s of sections) io.observe(s);
}

// A language picked by hand is remembered, so the automatic choice does not override it.
function setupLang(): void {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('.lang a[lang]')) {
    a.addEventListener('click', () => {
      try {
        localStorage.setItem('lang', a.getAttribute('lang') ?? 'en');
      } catch {
        // storage can be unavailable, the link still works
      }
    });
  }
}

// The portrait is pinned loosely: it can be dragged anywhere and drifts back on its own.
function setupPortrait(): void {
  const el = document.querySelector<HTMLElement>('.portrait');
  if (!el || reduceMotion) return;
  const pos = { x: 0, y: 0 };
  let grab: { id: number; x: number; y: number; ox: number; oy: number } | null = null;
  let raf = 0;

  const apply = () => {
    el.style.setProperty('--dx', `${pos.x}px`);
    el.style.setProperty('--dy', `${pos.y}px`);
    el.style.setProperty('--tilt', `${pos.x * 0.02}deg`);
  };

  const settle = () => {
    pos.x += (0 - pos.x) * 0.03;
    pos.y += (0 - pos.y) * 0.03;
    if (Math.abs(pos.x) < 0.2 && Math.abs(pos.y) < 0.2) {
      pos.x = 0;
      pos.y = 0;
      apply();
      raf = 0;
      return;
    }
    apply();
    raf = requestAnimationFrame(settle);
  };

  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(raf);
    raf = 0;
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y };
    el.setPointerCapture(e.pointerId);
    el.classList.add('held');
    e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    pos.x = grab.ox + (e.clientX - grab.x);
    pos.y = grab.oy + (e.clientY - grab.y);
    apply();
  });
  const release = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    el.classList.remove('held');
    if (!raf) raf = requestAnimationFrame(settle);
  };
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
}

// Anyone with a mouse can scribble on the paper with the red pen. The ink fades after a few seconds.
function setupInk(): void {
  if (!finePointer) return;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'ink');
  svg.setAttribute('aria-hidden', 'true');
  document.body.appendChild(svg);

  let path: SVGPathElement | null = null;
  let d = '';
  let last = { x: 0, y: 0 };

  const fade = (el: SVGPathElement) => {
    window.setTimeout(() => el.classList.add('fade'), 2600);
    window.setTimeout(() => el.remove(), 4600);
  };

  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || reduceMotion) return;
    const t = e.target as Element | null;
    // only on bare paper: text stays selectable, controls stay clickable
    if (
      t?.closest(
        'p, h1, h2, h3, h4, li, figcaption, span, em, strong, a, button, summary, details, input, textarea, select, label, nav, .portrait, .plot, .track',
      )
    )
      return;
    e.preventDefault();
    path = document.createElementNS(ns, 'path');
    last = { x: e.pageX, y: e.pageY };
    d = `M${last.x} ${last.y}`;
    path.setAttribute('d', `${d} l0.1 0`);
    svg.appendChild(path);
  });

  window.addEventListener('pointermove', (e) => {
    if (!path || e.pointerType !== 'mouse') return;
    const dx = e.pageX - last.x;
    const dy = e.pageY - last.y;
    if (dx * dx + dy * dy < 4) return;
    last = { x: e.pageX, y: e.pageY };
    d += ` L${last.x} ${last.y}`;
    path.setAttribute('d', d);
  });

  const stop = () => {
    if (!path) return;
    fade(path);
    path = null;
  };
  window.addEventListener('pointerup', stop);
  window.addEventListener('pointercancel', stop);
  window.addEventListener('blur', stop);
}

// The dark sections open one at a time. Opening takes 0.45 s, closing 0.35 s.
// When a section above the clicked one closes, the clicked title rises with the page as it
// would anyway; the page itself scrolls only to keep that title in sight below the top bar.
function setupBand(): void {
  const items = Array.from(document.querySelectorAll<HTMLDetailsElement>('details.fold-band'));
  if (!items.length) return;
  const ease = 'cubic-bezier(0.2, 0.7, 0.3, 1)';
  const body = (d: HTMLDetailsElement) => d.querySelector<HTMLElement>('.band-body')!;
  const closing = new Set<HTMLDetailsElement>();
  // older browsers without web animations open and close the sections at once
  const still = reduceMotion || typeof document.body.animate !== 'function';
  const stop = (b: HTMLElement) => {
    if (typeof b.getAnimations === 'function') for (const a of b.getAnimations()) a.cancel();
  };

  // halfway through one movement, the next one starts from where the text is
  const close = (d: HTMLDetailsElement, instant = false) => {
    const b = body(d);
    const from = b.offsetHeight;
    stop(b);
    if (instant || still) {
      closing.delete(d);
      b.style.overflow = '';
      d.open = false;
      return;
    }
    closing.add(d);
    b.style.overflow = 'hidden';
    const a = b.animate([{ height: `${from}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 350, easing: ease });
    a.onfinish = () => {
      closing.delete(d);
      d.open = false;
      b.style.overflow = '';
    };
  };

  const open = (d: HTMLDetailsElement) => {
    const b = body(d);
    const from = d.open ? b.offsetHeight : 0;
    stop(b);
    closing.delete(d);
    d.open = true;
    if (still) {
      b.style.overflow = '';
      return;
    }
    b.style.overflow = 'hidden';
    const a = b.animate([{ height: `${from}px`, opacity: from ? 1 : 0 }, { height: `${b.scrollHeight}px`, opacity: 1 }], { duration: 450, easing: ease });
    a.onfinish = () => (b.style.overflow = '');
  };

  // While the page above changes, keep a title from sliding under the top bar.
  // These scrolls are instant: smooth ones lag behind and the page drifts after the title.
  // Any move by the visitor ends this at once, so it never fights a jump or a scroll.
  const root = document.documentElement;
  const bar = document.querySelector<HTMLElement>('.top');
  let holding = 0;
  const release = () => {
    root.style.overflowAnchor = '';
    root.style.scrollBehavior = '';
  };
  const stopHold = () => {
    holding++;
    release();
  };
  for (const type of ['wheel', 'touchstart', 'keydown']) window.addEventListener(type, stopHold, { passive: true });
  const keepInSight = (el: HTMLElement, ms: number) => {
    const id = ++holding;
    const rem = parseFloat(getComputedStyle(root).fontSize) || 16;
    const line = Math.min(el.getBoundingClientRect().top, (bar ? bar.getBoundingClientRect().bottom : 0) + rem);
    root.style.overflowAnchor = 'none';
    root.style.scrollBehavior = 'auto';
    const t0 = performance.now();
    const step = (now: number) => {
      if (id !== holding) return;
      const top = el.getBoundingClientRect().top;
      if (top < line - 0.5) window.scrollBy(0, top - line);
      if (now - t0 < ms) requestAnimationFrame(step);
      else release();
    };
    requestAnimationFrame(step);
  };

  const show = (d: HTMLDetailsElement) => {
    const others = items.filter((x) => x !== d && x.open);
    if (others.length) keepInSight(d.querySelector('summary')!, 500);
    for (const x of others) if (!closing.has(x)) close(x);
    open(d);
  };

  for (const d of items) {
    d.querySelector('summary')!.addEventListener('click', (ev) => {
      ev.preventDefault();
      if (d.open && !closing.has(d)) close(d);
      else show(d);
    });
  }

  // A jump from the menu, or an address with #skills, opens that section. The others close
  // at once, before the browser works out where to scroll, so the jump lands on the title.
  const foldOf = (hash: string) => (hash.length > 1 ? (document.getElementById(hash.slice(1))?.querySelector<HTMLDetailsElement>('details.fold-band') ?? null) : null);
  // While the browser scrolls there, the section opens and the page grows. Scroll anchoring would
  // keep the old view in place and the jump would miss (seen in Safari on small phones), so it is
  // off until the page has stopped moving. If the page above changed during the jump (fonts
  // arriving late on a slow line), the section is not where the browser aimed: one short scroll
  // puts its title back under the top bar.
  const jump = (d: HTMLDetailsElement) => {
    stopHold();
    const id = ++holding;
    root.style.overflowAnchor = 'none';
    const section = d.closest('section') ?? d;
    const t0 = performance.now();
    let y = window.scrollY;
    let still = 0;
    let corrected = false;
    const watch = (now: number) => {
      if (id !== holding) return;
      still = window.scrollY === y ? still + 1 : 0;
      y = window.scrollY;
      if ((now - t0 > 600 && still > 10) || now - t0 > 4000) {
        // where the browser aims the jump: the section's scroll margin (room for the sticky top
        // line), plus the page's scroll padding if it ever gets one
        const aim = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(section).scrollMarginTop) || 0);
        const off = section.getBoundingClientRect().top - aim;
        if (!corrected && Math.abs(off) > 2 && now - t0 <= 4000) {
          corrected = true;
          still = 0;
          window.scrollBy(0, off);
        } else {
          release();
          return;
        }
      }
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
    for (const x of items) if (x !== d && x.open) close(x, true);
    if (!d.open || closing.has(d)) open(d);
  };
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
    a.addEventListener('click', () => {
      stopHold();
      const d = foldOf(a.getAttribute('href')!);
      if (d) jump(d);
    });
  }
  window.addEventListener('hashchange', () => {
    const d = foldOf(location.hash);
    if (d && (!d.open || closing.has(d))) jump(d);
  });
  const first = foldOf(location.hash);
  if (first) jump(first);
}

// The menu of sections: opens from the button, closes on a choice, on Escape or on a click elsewhere.
// On larger screens the button appears once the first screen has been scrolled past.
function setupSections(): void {
  const btn = document.querySelector<HTMLButtonElement>('.burger');
  const panel = document.querySelector<HTMLElement>('#sections');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!btn || !panel) return;
  const set = (open: boolean) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    set(panel.hidden !== false);
  });
  panel.addEventListener('click', (ev) => {
    if ((ev.target as Element).closest('a')) set(false);
  });
  document.addEventListener('click', (ev) => {
    if (!panel.hidden && !panel.contains(ev.target as Node)) set(false);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !panel.hidden) {
      set(false);
      btn.focus();
    }
  });
  if (hero && 'IntersectionObserver' in window) {
    // Folded away (on larger screens, on the first screen) the button cannot be seen, so the
    // keyboard skips it as well; on phones it is always there.
    const narrow = window.matchMedia('(max-width: 700px)');
    const reachable = () => {
      btn.tabIndex = narrow.matches || document.documentElement.classList.contains('past-hero') ? 0 : -1;
    };
    // set at once, not only when the watcher below first reports: a quick first Tab comes earlier
    reachable();
    // (Safari before 14 cannot listen here; there the next scroll past the first screen updates it)
    if (typeof narrow.addEventListener === 'function') narrow.addEventListener('change', reachable);
    new IntersectionObserver(
      ([entry]) => {
        document.documentElement.classList.toggle('past-hero', !entry.isIntersecting);
        reachable();
        if (entry.isIntersecting) set(false);
      },
      { rootMargin: '-40% 0px 0px 0px' },
    ).observe(hero);
  } else {
    // without a way to watch the first screen, the button simply stays visible
    document.documentElement.classList.add('past-hero');
  }
}

// Copy the e-mail address; if the clipboard is not available, select the text instead.
// Without a mouse, a tap on the e-mail link opens the panel with the address, copy and write.
function setupCopy(): void {
  const mail = document.querySelector<HTMLElement>('.mail');
  const link = mail?.querySelector<HTMLAnchorElement>(':scope > a');
  if (mail && link && !finePointer) {
    link.addEventListener('click', (ev) => {
      ev.preventDefault();
      mail.classList.toggle('open');
    });
    document.addEventListener('click', (ev) => {
      if (!mail.contains(ev.target as Node)) mail.classList.remove('open');
    });
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    const label = btn.textContent ?? '';
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const value = btn.dataset.copy ?? '';
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = btn.dataset.done ?? label;
        window.setTimeout(() => (btn.textContent = label), 1800);
      } catch {
        const target = btn.parentElement?.querySelector('.mail-address');
        if (target) {
          const range = document.createRange();
          range.selectNodeContents(target);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
      }
    });
  }
}

// A jump from the menu to "Where to find me" draws a red frame around the contact lines that
// fades (global.css). It starts once the page has stopped scrolling, so it is seen in full.
function setupArrival(): void {
  const card = document.querySelector<HTMLElement>('.contact-card');
  if (!card) return;
  const mark = () => {
    const t0 = performance.now();
    let y = window.scrollY;
    let still = 0;
    const wait = (now: number) => {
      still = window.scrollY === y ? still + 1 : 0;
      y = window.scrollY;
      if ((now - t0 > 400 && still > 8) || now - t0 > 3000) {
        card.classList.remove('arrived');
        // a second jump during the fade starts it again
        void card.offsetWidth;
        card.classList.add('arrived');
      } else requestAnimationFrame(wait);
    };
    requestAnimationFrame(wait);
  };
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href="#contact"]')) a.addEventListener('click', mark);
  card.addEventListener('animationend', () => card.classList.remove('arrived'));
  if (location.hash === '#contact') mark();
}

// The original abstract of an earlier work does not fit its narrow card, so it opens in a band
// under the row of cards, as wide as reading allows, one abstract at a time. Without the script
// it simply opens inside its card.
function setupEarlier(): void {
  const list = document.querySelector<HTMLElement>('.earlier-list');
  if (!list) return;
  const bodies = new Map<HTMLDetailsElement, HTMLElement>();
  for (const d of Array.from(list.querySelectorAll<HTMLDetailsElement>('.earlier details.abstract'))) {
    const body = d.querySelector<HTMLElement>('.abstract-body');
    if (body) bodies.set(d, body);
  }
  if (!bodies.size) return;
  const panel = document.createElement('div');
  panel.className = 'earlier-panel';
  panel.id = 'earlier-abstract';
  panel.setAttribute('role', 'region');
  panel.hidden = true;
  // in the page from the start, so the toggles' aria-controls always point to it
  list.appendChild(panel);
  list.classList.add('has-panel');
  for (const d of bodies.keys()) d.querySelector('summary')?.setAttribute('aria-controls', panel.id);
  let open: HTMLDetailsElement | null = null;
  // the band goes after the last card in the row of the open one
  const place = () => {
    if (!open) return;
    const card = open.closest<HTMLElement>('.earlier');
    if (!card) return;
    let last = card;
    for (const c of Array.from(list.querySelectorAll<HTMLElement>('.earlier'))) if (c.offsetTop === card.offsetTop) last = c;
    if (last.nextElementSibling !== panel) last.after(panel);
  };
  const shut = (d: HTMLDetailsElement) => {
    const body = bodies.get(d)!;
    if (body.parentElement === panel) d.appendChild(body);
    if (open === d) {
      open = null;
      panel.hidden = true;
    }
  };
  for (const [d, body] of bodies) {
    d.addEventListener('toggle', () => {
      if (!d.open) return shut(d);
      if (open && open !== d) {
        const before = open;
        before.open = false;
        shut(before);
      }
      open = d;
      panel.setAttribute('aria-label', (d.querySelector('summary')?.textContent ?? '').trim());
      panel.appendChild(body);
      panel.hidden = false;
      place();
    });
  }
  window.addEventListener('resize', place);
}

// Each part starts on its own: one that fails in an unusual browser must not take the others
// down. The error is not hidden, it still reaches the console. Once the drawings are set up,
// the page says so, otherwise a small script in the head shows them finished instead.
export function boot(): void {
  setSeed(session);
  const parts = [setupPlots, setupReplotAll, setupReadout, setupNav, setupLang, setupPortrait, setupInk, setupCopy, setupSections, setupBand, setupEarlier, setupArrival];
  for (const part of parts) {
    try {
      part();
      if (part === setupPlots) document.documentElement.setAttribute('data-plotter', 'on');
    } catch (error) {
      setTimeout(() => {
        throw error;
      });
    }
  }
}
