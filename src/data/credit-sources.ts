/**
 * Where the bundled art comes from: the facts behind the Credits screen (src/app/credits.tsx).
 *
 * Each picture or clip names its source in its deck's manifest (assets/cards/<deck id>/manifest.ts) with one of the
 * helpers below, for example `credit: signbank(488, 'DESIRE')`. The texts repeat CREDITS.md word for word;
 * tests/credits.test.ts fails when the two differ or when a bundled file has no credit.
 */

/** In the order the Credits screen shows them. */
export const CREDIT_SOURCE_IDS = [
  'twemoji',
  'arasaac',
  'signbank',
  'popsign',
  'alphabet',
  'contributed',
  'font',
  'icons',
] as const;
export type CreditSourceId = (typeof CREDIT_SOURCE_IDS)[number];

/** The credit of one bundled picture or clip. */
export type FileCredit = { source: CreditSourceId; title: string; url?: string };

export type CreditLink = { label: string; url: string };

export type CreditSource = {
  title: string;
  /** What the app uses it for. */
  use: string;
  license?: { name: string; url?: string };
  /** The credit itself, word for word. */
  attribution?: string;
  notes: { label: string; text: string }[];
  links: CreditLink[];
  /** What the entries in the list are called. */
  noun?: { one: string; many: string };
};

/** An ARASAAC pictogram, by its number and name on arasaac.org. */
export function arasaac(id: number, name: string): FileCredit {
  return { source: 'arasaac', title: `${id} ${name}`, url: `https://arasaac.org/pictograms/en/${id}` };
}

/** An ASL Signbank clip, by the number and gloss of its dictionary entry. */
export function signbank(entry: number, gloss: string): FileCredit {
  return { source: 'signbank', title: gloss, url: `https://aslsignbank.com/dictionary/gloss/${entry}.html` };
}

const POPSIGN_URL = 'https://signdata.cc.gatech.edu/view/datasets/popsign_v1_0/index.html';

/** A PopSign ASL v1.0 clip, by the participant number of its signer. */
export function popsign(participant: string): FileCredit {
  return { source: 'popsign', title: `participant ${participant}`, url: POPSIGN_URL };
}

/** A handshape drawing from Wikimedia Commons' "Sign language A.svg" to "Sign language Z.svg". */
export function commonsLetter(letter: string): FileCredit {
  return {
    source: 'alphabet',
    title: `Sign language ${letter}.svg`,
    url: `https://commons.wikimedia.org/wiki/File:Sign_language_${letter}.svg`,
  };
}

/** A picture or clip made for this app: who made it and its license, for example 'Photo by Alex Example, CC BY 4.0'. */
export function contributed(credit: string): FileCredit {
  return { source: 'contributed', title: credit };
}

const CC_BY = {
  name: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
  url: 'https://creativecommons.org/licenses/by/4.0/',
};
const CC_BY_NC_SA = {
  name: 'Creative Commons Attribution-NonCommercial-ShareAlike 4.0 (CC BY-NC-SA 4.0)',
  url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
};

/** The app's own code. */
export const APP_CREDIT = {
  text: 'heyBuddy! was created by Bryant Flores. Its code is under the MIT license.',
  copyright: 'Copyright (c) 2026 Bryant Flores',
  url: 'https://github.com/bxant/heybuddy',
};

export const CREDIT_SOURCES: Record<CreditSourceId, CreditSource> = {
  twemoji: {
    title: 'Twemoji',
    use: 'The small pictures on cards, tiles and buttons.',
    license: CC_BY,
    attribution: 'Copyright Twitter, Inc and other contributors',
    notes: [],
    links: [{ label: 'Twemoji', url: 'https://github.com/jdecked/twemoji' }],
  },
  arasaac: {
    title: 'ARASAAC pictograms',
    use: 'Pictures on the behavior cards. For non-commercial use only.',
    license: CC_BY_NC_SA,
    attribution:
      'The pictographic symbols used are the property of the Government of Aragón and have been created by Sergio Palao for ARASAAC (https://arasaac.org), that distributes them under Creative Commons License BY-NC-SA.',
    notes: [{ label: 'Changes', text: 'The files are unchanged copies' }],
    links: [{ label: 'ARASAAC', url: 'https://arasaac.org' }],
    noun: { one: 'pictogram', many: 'pictograms' },
  },
  signbank: {
    title: 'ASL Signbank',
    use: 'Sign language clips. For non-commercial use only.',
    license: CC_BY_NC_SA,
    attribution:
      'Hochgesang, J. A., Crasborn, O., & Lillo-Martin, D. (2017-2026). ASL Signbank. https://aslsignbank.com. https://doi.org/10.6084/m9.figshare.9741788',
    notes: [
      {
        label: 'Signers',
        text: 'Felicia Williams, Nayo Franck, Paige Hawkins, Renca Dunn, Mari Klassen, Franklin Jones Jr, April Jackson-Woodard, Conrad Baer, Norma Moran, Yvans Cator Jr, Raychelle Harris, Gabriel Arellano, Andrew Morrill, Debbie Colbert, Leticia Arellano, Debbie Peterson, Carmelina Kennedy, Jonathan McMillan, Brenda Perrodin, Lourdes Valenzuela, Miranda Medugno, Lettie Nazloo, Kurt Gagne, Cody Pederson, Arlene B. Kelly, LeeAnn Tang, Nageena Ahmadzai, Giovanni Maucere, Ashley Clark, Wink, Julie A. Hochgesang.',
      },
      {
        label: 'Changes',
        text: 'trimmed to the sign, cropped to 4:3, re-encoded at 30 frames per second or less, audio and metadata removed, and one frame saved as the poster. The changed clips and posters keep the same license (CC BY-NC-SA 4.0).',
      },
    ],
    links: [
      { label: 'ASL Signbank', url: 'https://aslsignbank.com' },
      { label: 'Conditions of use', url: 'https://aslsignbank.com/about/conditions/' },
    ],
    noun: { one: 'clip', many: 'clips' },
  },
  popsign: {
    title: 'PopSign ASL v1.0',
    use: 'Sign language clip.',
    license: CC_BY,
    attribution: 'PopSign ASL v1.0, Georgia Institute of Technology and the Deaf Professional Arts Network.',
    notes: [
      {
        label: 'Changes',
        text: 'trimmed, cropped, scaled down, re-encoded, audio and metadata removed, poster saved.',
      },
    ],
    links: [{ label: 'PopSign ASL v1.0', url: POPSIGN_URL }],
    noun: { one: 'clip', many: 'clips' },
  },
  alphabet: {
    title: 'ASL alphabet drawings',
    use: 'The handshapes on the ASL ABC cards.',
    license: { name: 'Public domain' },
    attribution:
      'WPClipart, American ABCs, via Wikimedia Commons, Category:ASL letters. Uploaded to Commons by Mx. Granger.',
    notes: [{ label: 'Changes', text: 'none, apart from the file names.' }],
    links: [
      { label: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/Category:ASL_letters' },
      { label: 'WPClipart', url: 'http://www.wpclipart.com/sign_language/American_ABCs/index.html' },
    ],
    noun: { one: 'drawing', many: 'drawings' },
  },
  contributed: {
    title: 'Made for heyBuddy!',
    use: 'Pictures and clips made for this app. Each one names its maker and license.',
    notes: [],
    links: [],
    noun: { one: 'file', many: 'files' },
  },
  font: {
    title: 'Cabin Sketch font',
    use: 'The chalk letters and headings.',
    license: { name: 'SIL Open Font License 1.1', url: 'http://scripts.sil.org/OFL' },
    attribution: 'Copyright 2011 The Cabin Project Authors (impallari@gmail.com)',
    notes: [],
    links: [],
  },
  icons: {
    title: 'App icon',
    use: 'A placeholder from the Expo app template.',
    license: { name: 'MIT (Expo)' },
    notes: [],
    links: [],
  },
};
