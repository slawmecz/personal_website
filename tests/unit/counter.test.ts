// The visit counter: the language script tells it about a move to another language, so a visit is
// counted once, on the page the reader stays on, with the address they came from.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { counterEndpoint, counterOrigin } from '../../src/data/counter.mjs';
import { languageScript } from '../../src/data/inline.mjs';

type Visit = { languages: string[]; referrer?: string; search?: string; session?: Record<string, string>; agent?: string };

// runs the language script of one page in a small stand-in for a browser
function open(page: 'en' | 'pl' | 'nl', { languages, referrer = '', search = '', session = {}, agent = 'Mozilla/5.0' }: Visit) {
  const store = new Map(Object.entries(session));
  const moves: string[] = [];
  const window: { goatcounter?: Record<string, unknown> } = {};
  runInNewContext(languageScript(page), {
    window,
    navigator: { userAgent: agent, languages },
    localStorage: { getItem: () => null },
    sessionStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k) : null),
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
    },
    document: { referrer },
    location: { search, hash: '', replace: (to: string) => void moves.push(to) },
  });
  return { counter: window.goatcounter, moves, store };
}

describe('the language script and the visit counter', () => {
  it('moves a Polish reader on, keeps the source in the address and does not count the page left', () => {
    const left = open('en', { languages: ['pl-PL', 'en'], referrer: 'https://www.linkedin.com/', search: '?ref=linkedin' });
    expect(left.moves).toEqual(['/pl/?ref=linkedin']);
    expect(left.counter?.no_onload).toBe(true);
    expect(left.store.get('referrer')).toBe('https://www.linkedin.com/');
  });

  it('gives the page reached the address the reader came from, once', () => {
    const reached = open('pl', {
      languages: ['pl-PL', 'en'],
      referrer: 'https://slawek.page/?ref=linkedin',
      session: { referrer: 'https://www.linkedin.com/' },
    });
    expect(reached.moves).toEqual([]);
    expect(reached.counter?.referrer).toBe('https://www.linkedin.com/');
    expect(reached.counter?.no_onload).toBeUndefined();
    expect(reached.store.has('referrer')).toBe(false);
  });

  it('passes on an empty address when the reader came from no page, as from a PDF', () => {
    const left = open('en', { languages: ['nl-NL'] });
    expect(left.moves).toEqual(['/nl/']);
    const reached = open('nl', { languages: ['nl-NL'], referrer: 'https://slawek.page/', session: Object.fromEntries(left.store) });
    expect(reached.counter?.referrer).toBe('');
  });

  it('leaves the counter alone for a reader who stays', () => {
    const stays = open('en', { languages: ['en-GB'], referrer: 'https://www.google.com/' });
    expect(stays.moves).toEqual([]);
    expect(stays.counter).toEqual({});
  });

  it('never moves a search engine, nor a tool that tests the page for one', () => {
    // as they name themselves; the two tools of Google name no "bot"
    const readers = [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)',
      'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; GoogleOther)',
      'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)',
      'DuckDuckBot/1.1; (+http://duckduckgo.com/duckduckbot.html)',
    ];
    for (const agent of readers) {
      // a reader whose first language is English, on the Polish and the Dutch page, and the reverse
      expect(open('pl', { languages: ['en-US'], agent }).moves, agent).toEqual([]);
      expect(open('nl', { languages: ['en-US'], agent }).moves, agent).toEqual([]);
      expect(open('en', { languages: ['pl-PL'], agent }).moves, agent).toEqual([]);
    }
    // a person with the same languages is moved
    expect(open('pl', { languages: ['en-US'] }).moves).toEqual(['/']);
  });
});

describe('the visit counter', () => {
  it("is GoatCounter's own script, with its licence", () => {
    const script = readFileSync('public/goatcounter.js', 'utf8');
    expect(script).toContain('released under the ISC license');
    expect(script).toContain("querySelector('script[data-goatcounter]')");
  });

  it('counts at a real GoatCounter address, not a placeholder', () => {
    expect(counterOrigin).toMatch(/^https:\/\/[a-z0-9-]+\.goatcounter\.com$/);
    expect(counterEndpoint).toBe(`${counterOrigin}/count`);
  });
});
