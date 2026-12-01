export type Lang = 'en' | 'pl' | 'nl';

export interface WorkText {
  title: string;
  text: string;
  short: string;
  catalogue: string;
  caption: string;
}

export interface Content {
  lang: Lang;
  langName: string;
  title: string;
  description: string;
  jobTitle: string;
  role: string;
  statement: string[];
  now: string[];
  brief: { label: string; items: string[] }[];
  contactNote: string;
  aside: { label: string; text: string };
  heroCaption: string;
  portraitAlt: string;
  commercialNote: string;
  commercial: Record<
    string,
    { name: string; tag: string; note: string; linkLabels?: Record<string, string>; sites?: Record<string, string> }
  >;
  ui: {
    works: string;
    worksNote: string;
    earlier: string;
    inBrief: string;
    contact: string;
    email: string;
    commercial: string;
    now: string;
    abstract: string;
    plotted: string;
    seed: string;
    replot: string;
    language: string;
    linkLabels: Record<string, string>;
  };
  works: Record<string, WorkText>;
}
