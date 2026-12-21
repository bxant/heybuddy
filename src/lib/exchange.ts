/**
 * Picture exchange (the Ask screen): the learner gives another person a picture to ask for something. It has three steps,
 * from giving one picture to making a sentence on a strip.
 */
import { I_WANT, REQUEST_CARDS } from '@/data/picture-cards';
import { mediaFor, type CardMedia, type MediaManifest } from '@/lib/card-media';
import { fitFontSize } from '@/lib/word-sets';

export const ASK_STEPS = ['one', 'choose', 'sentence'] as const;
export type AskStep = (typeof ASK_STEPS)[number];

/** Most cards on one strip. */
export const MAX_CARDS = 4;
/** A card's height for a width of 1: the picture with its word under it. */
export const CARD_RATIO = 1.3;

export type ExchangeCard = { id: string; label: string; media: CardMedia };

/** What has been asked so far: the cards in order, and whether they are being shown to the other person. */
export type Ask = { strip: ExchangeCard[]; given: boolean };
export const NOTHING_ASKED: Ask = { strip: [], given: false };

/** The cards to ask with: those of the Picture cards deck. "I want" comes first, only where sentences are made. */
export function exchangeCards(step: AskStep, manifest: MediaManifest): ExchangeCard[] {
  const cards = step === 'sentence' ? [I_WANT, ...REQUEST_CARDS] : REQUEST_CARDS;
  return cards.map(({ id, label }) => ({ id, label, media: mediaFor(manifest, id) }));
}

/** There is one of each card, as with real ones: once it is on the strip it can't be added again. */
export function canAdd(strip: ExchangeCard[], card: ExchangeCard): boolean {
  return strip.length < MAX_CARDS && !strip.some((c) => c.id === card.id);
}

/** Tapping a card gives it at once, or puts it at the end of the strip where sentences are made. */
export function tapCard(step: AskStep, ask: Ask, card: ExchangeCard): Ask {
  if (step !== 'sentence') return { strip: [card], given: true };
  return canAdd(ask.strip, card) ? { ...ask, strip: [...ask.strip, card] } : ask;
}

export function undo(ask: Ask): Ask {
  return { ...ask, strip: ask.strip.slice(0, -1) };
}

/** Shows the strip to the other person. An empty strip says nothing, so it can't be given. */
export function give(ask: Ask): Ask {
  return ask.strip.length > 0 ? { ...ask, given: true } : ask;
}

export function stripText(strip: ExchangeCard[]): string {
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

/** The word's font size on a card of this width: at most two lines, in the same place at every card size. */
export function labelSize(label: string, width: number): number {
  return (fitFontSize(label, 900, 380, 200) * width) / 1000;
}
