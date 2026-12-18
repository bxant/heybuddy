/** Talk board: ASL signs tapped one after another make a short phrase, which plays sign by sign. */
import { ASL_SIGNS } from '@/data/asl';
import { mediaFor, type MediaManifest } from '@/lib/card-media';
import type { Sign } from '@/lib/word-sets';

/** Most signs in one phrase. */
export const MAX_SIGNS = 5;

/** The signs most useful for asking come first on the board. Every other sign follows, in the ASL deck's order. */
const FIRST = [
  'me', 'want', 'more',
  'water', 'eat', 'drink',
  'help', 'restroom', 'play',
  'stop', 'all-done', 'please',
  'yes', 'no', 'go',
];

/** Every ASL word sign, with its clip, or the "coming soon" placeholder where this edition has none. */
export function boardSigns(manifest: MediaManifest): Sign[] {
  const first = FIRST.flatMap((id) => ASL_SIGNS.filter((s) => s.id === id));
  const rest = ASL_SIGNS.filter((s) => !FIRST.includes(s.id));
  return [...first, ...rest].map((s) => ({ ...s, media: mediaFor(manifest, s.id) }));
}

/** Adds a sign to the end. The same sign may be used twice. A full phrase is returned unchanged. */
export function addSign(phrase: Sign[], sign: Sign): Sign[] {
  return phrase.length >= MAX_SIGNS ? phrase : [...phrase, sign];
}

export function phraseText(phrase: Sign[]): string {
  return phrase.map((s) => s.word).join(', ');
}
