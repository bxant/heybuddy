import { ASL_SIGNS, type SignCard, type SignTopicId } from '@/data/asl';
import { isPlaceholder, mediaFor, type CardMedia, type MediaManifest } from '@/lib/card-media';

/** Longest word or phrase a card takes. */
export const MAX_WORD_LENGTH = 60;

export type Sign = SignCard & { media: CardMedia };

/** The signs this edition can show, filtered by a search. */
export function searchSigns(manifest: MediaManifest, query = ''): Sign[] {
  const q = plain(query);
  return ASL_SIGNS.map((s) => ({ ...s, media: mediaFor(manifest, s.id) })).filter(
    (s) => !isPlaceholder(s.media) && plain(s.word).includes(q),
  );
}

/** Whether this edition can show fewer than half of the signs. */
export function leavesOutMostSigns(manifest: MediaManifest): boolean {
  return searchSigns(manifest).length < ASL_SIGNS.length / 2;
}

/** Whether the text searches for anything: spaces and punctuation alone do not. */
export function isSearching(query: string): boolean {
  return plain(query) !== '';
}

/** What the sign picker lists: one topic's signs, or every match while there is a search. */
export function pickerSigns(manifest: MediaManifest, query: string, topic: SignTopicId): Sign[] {
  return isSearching(query) ? searchSigns(manifest, query) : searchSigns(manifest).filter((s) => s.topic === topic);
}

/** A card's sign, or undefined when none is chosen, it no longer exists, or this edition leaves it out. */
export function findSign(manifest: MediaManifest, id: string | undefined): Sign | undefined {
  return id ? searchSigns(manifest).find((s) => s.id === id) : undefined;
}

/** The sign's meaning when it is not simply the card's word, for the label under the sign. */
export function signMeaning(word: string, sign: SignCard): string | undefined {
  return plain(word) === plain(sign.word) ? undefined : sign.word;
}

/** For comparing and searching: ignores case, punctuation (straight or curly apostrophes) and extra spaces. */
function plain(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Biggest font size (up to max) at which the text, wrapped between words, fits the box. */
export function fitFontSize(text: string, width: number, height: number, max: number): number {
  const words = text.split(/\s+/).filter(Boolean);
  for (let size = Math.floor(max); size > 14; size -= 2) {
    const perLine = Math.floor(width / (size * 0.62)); // average letter width of the chalk font, with room to spare
    let lines = 1;
    let used = 0;
    for (const w of words) {
      if (used > 0 && used + 1 + w.length > perLine) {
        lines += 1;
        used = w.length;
      } else used += (used > 0 ? 1 : 0) + w.length;
    }
    if (words.every((w) => w.length <= perLine) && lines * size * 1.2 <= height) return size;
  }
  return 14;
}
