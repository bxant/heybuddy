/** Picture board: picture cards put on a sentence strip make a message, which is then shown large to another person. */
import { BOARD_WORDS, type BoardWord } from '@/data/picture-board';
import { mediaFor, type CardMedia, type MediaManifest } from '@/lib/card-media';

/** Most cards on one strip. */
export const MAX_CARDS = 4;
/** A picture card's height for a width of 1: the picture with its word under it. */
export const CARD_RATIO = 1.3;

export type BoardCard = BoardWord & { media: CardMedia };

export function boardCards(manifest: MediaManifest): BoardCard[] {
  return BOARD_WORDS.map((w) => ({ ...w, media: mediaFor(manifest, w.id) }));
}

/** There is one of each card, as on a real board: once it is on the strip it can't be added again. */
export function canAdd(strip: BoardCard[], card: BoardCard): boolean {
  return strip.length < MAX_CARDS && !strip.some((c) => c.id === card.id);
}

/** Puts a card at the end of the strip. A strip that can't take it is returned unchanged. */
export function addCard(strip: BoardCard[], card: BoardCard): BoardCard[] {
  return canAdd(strip, card) ? [...strip, card] : strip;
}

export function stripText(strip: BoardCard[]): string {
  return strip.map((c) => c.label).join(', ');
}

/** The columns and card width that show the cards as large as the space allows, in rows read from left to right. */
export function fitCards(count: number, width: number, height: number, gap: number): { cols: number; card: number } {
  let best = { cols: 1, card: 0 };
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const card = Math.floor(Math.min((width - gap * (cols - 1)) / cols, (height - gap * (rows - 1)) / rows / CARD_RATIO));
    if (card > best.card) best = { cols, card };
  }
  return best;
}
