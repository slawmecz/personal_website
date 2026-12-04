import type { Sketch } from './pad';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const f = (n: number) => (Math.round(n * 10) / 10).toString();

export const penWidth = { 1: 1.3, 2: 1.9 } as const;

// Inner markup of a plot. The engine swaps this in when it redraws with a new seed.
export function sketchMarkup(s: Sketch): string {
  let out = '<g class="strokes">';
  s.strokes.forEach((st, i) => {
    const w = st.w ?? penWidth[st.pen];
    out += `<path class="p${st.pen}" d="${st.d}" stroke-width="${f(w)}" data-i="${i}"/>`;
  });
  out += '</g><g class="labels">';
  for (const l of s.labels) {
    const tr = l.rotate ? ` transform="rotate(${f(l.rotate)} ${f(l.x)} ${f(l.y)})"` : '';
    const lines = l.text.split('\n');
    const body =
      lines.length === 1
        ? esc(l.text)
        : lines.map((line, k) => `<tspan x="${f(l.x)}" dy="${k ? '1.05em' : '0'}">${esc(line)}</tspan>`).join('');
    out += `<text class="${l.kind} p${l.pen}" x="${f(l.x)}" y="${f(l.y)}" text-anchor="${l.anchor}" data-after="${l.after}"${tr}>${body}</text>`;
  }
  out += '</g>';
  // hidden by the stylesheet until the drawing is plotted (no inline style, so the page can run a strict security policy)
  out += `<g class="pen-head"><circle r="3.2"/><path d="M-5 0H5M0 -5V5"/></g>`;
  return out;
}

export function sketchSvg(s: Sketch, attrs = ''): string {
  return `<svg viewBox="0 0 ${s.width} ${s.height}" xmlns="http://www.w3.org/2000/svg" ${attrs}>${sketchMarkup(s)}</svg>`;
}
