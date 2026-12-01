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

function park(p: Plot, head: SVGGElement): void {
  const w = p.svg.viewBox.baseVal.width;
  const h = p.svg.viewBox.baseVal.height;
  head.setAttribute('class', 'pen-head parked');
  head.style.transform = `translate(${w - 18}px, ${h - 18}px)`;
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
  const cap = p.name === 'hero' ? 4.2 : 3.4;
  const duration = Math.min(cap, Math.max(1.4, total / 780)) * 1000;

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

// The pen runs over a finished drawing once more, without redrawing it.
function trace(p: Plot): void {
  if (p.state !== 'done' || p.cancel || reduceMotion) return;
  const paths = Array.from(p.svg.querySelectorAll<SVGPathElement>('g.strokes path'));
  const head = p.svg.querySelector<SVGGElement>('g.pen-head');
  if (!head || !paths.length) return;
  const lens = paths.map((x) => x.getTotalLength());
  const starts: number[] = [];
  let total = 0;
  for (const l of lens) {
    starts.push(total);
    total += l;
  }
  const duration = Math.min(1600, Math.max(700, total / 2.2));
  const t0 = performance.now();
  let cursor = 0;
  let raf = 0;
  head.setAttribute('class', 'pen-head tracing');
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / duration);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const at = total * eased;
    while (cursor < paths.length - 1 && starts[cursor] + lens[cursor] < at) cursor++;
    const x = paths[cursor];
    const pt = x.getPointAtLength(Math.max(0, Math.min(lens[cursor], at - starts[cursor])));
    head.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
    head.setAttribute('class', `pen-head tracing ${x.getAttribute('class') ?? ''}`);
    if (t < 1) raf = requestAnimationFrame(step);
    else {
      p.cancel = undefined;
      park(p, head);
    }
  };
  raf = requestAnimationFrame(step);
  p.cancel = () => {
    cancelAnimationFrame(raf);
    p.cancel = undefined;
  };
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

  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const p = plots.find((x) => x.el === en.target);
        if (!p || p.state !== 'idle') continue;
        plot(p);
        io.unobserve(en.target);
      }
    },
    { threshold: 0.3 },
  );
  for (const p of plots) io.observe(p.el);

  for (const p of plots) {
    if (!p.el.hasAttribute('data-replot')) continue;
    const again = () => {
      if (p.state === 'idle') return;
      replot(p, Math.floor(Math.random() * 1e6));
    };
    p.el.addEventListener('click', again);
    if (finePointer) {
      p.el.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') trace(p);
      });
    }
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
  if (!sections.length) return;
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

export function boot(): void {
  setSeed(session);
  setupPlots();
  setupReplotAll();
  setupReadout();
  setupNav();
}
