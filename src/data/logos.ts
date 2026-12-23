// The schools' logos, redrawn in the site's ink so they sit on the paper like the drawings.
// Where each one comes from:
//   ETH Zurich: the logo in the header of ethz.ch
//   Computer Vision and Geometry Group, ETH Zurich: the black logo of cvg.ethz.ch
//   University of Amsterdam: the logo set of uva.nl, in English and in Dutch
//   Computer Vision Lab, University of Amsterdam: the logo on ivi.fnwi.uva.nl/cv, its colours
//     turned into tones of ink by their lightness
//   Seoul National University: the emblem with the English name beside it, laid out as in the
//     header of en.snu.ac.kr (the emblem from a vector copy checked against the image on SNU's
//     own logo page, the words from SNU's logotype)
//   Vrije Universiteit Amsterdam: the logo of vu.nl
//   Fruitport High School: the Trojan head from the school's page on the district's site
//   ZSE Boleslawiec (Technical School no. 4): the official logo from zse.boleslawiec.pl
//   State Music School Boleslawiec: its logo on gov.pl
import type { Lang } from '../i18n/types';
import { site } from './site';
import eth from '../assets/logos/eth.svg';
import cvg from '../assets/logos/cvg.svg';
import uvaEn from '../assets/logos/uva-en.svg';
import uvaNl from '../assets/logos/uva-nl.svg';
import cvlab from '../assets/logos/cvlab.png';
import snu from '../assets/logos/snu.svg';
import vu from '../assets/logos/vu.svg';
import fruitport from '../assets/logos/fruitport.png';
import zse from '../assets/logos/zse.png';
import psm from '../assets/logos/psm.png';

export interface Logo {
  src: string;
  width: number;
  height: number;
}

const files: Record<string, Logo> = { eth, cvg, uva: uvaEn, cvlab, snu, vu, fruitport, zse, psm };

export const logoKeys = Object.keys(files);

// the University of Amsterdam writes its name in Dutch on the Dutch page
export const logoFor = (key: string, lang: Lang): Logo => (key === 'uva' && lang === 'nl' ? uvaNl : files[key]);

// the website a logo opens: the school's Dutch site on the Dutch page, where it has one
export const schoolSite = (key: string, lang: Lang): string => (lang === 'nl' && site.schoolSitesDutch[key]) || site.schoolSites[key];
