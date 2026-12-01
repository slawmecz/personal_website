import { en } from './en';
import { pl } from './pl';
import { nl } from './nl';
import type { Content, Lang } from './types';

export const content: Record<Lang, Content> = { en, pl, nl };
export const langs: Lang[] = ['en', 'pl', 'nl'];

// Path of each language version, relative to the site base.
export function langPath(lang: Lang): string {
  return lang === 'en' ? '/' : `/${lang}/`;
}
