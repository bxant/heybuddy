/**
 * Picture exchange (the Ask screen): the learner gives another person a picture to ask for something. It has three steps,
 * from giving one picture to making a sentence on a strip.
 */
import { I_WANT, REQUEST_CARDS } from '@/data/picture-cards';
import { mediaFor, type CardMedia, type MediaManifest } from '@/lib/card-media';
import { fitFontSize } from '@/lib/word-sets';

export const ASK_STEPS = ['one', 'choose', 'sentence'] as const;
export type AskStep = (typeof ASK_STEPS)[number];

/** The cards in a sentence: "I want" and one picture. */
export const SENTENCE_CARDS = 2;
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

/** Any picture can be given. A sentence takes "I want" first, then one picture. */
export function canTap(step: AskStep, { strip }: Ask, card: ExchangeCard): boolean {
  if (step !== 'sentence') return true;
  return strip.length < SENTENCE_CARDS && (card.id === I_WANT.id) === (strip.length === 0);
}

/** Tapping a card gives it at once, or puts it at the end of the strip where sentences are made. */
export function tapCard(step: AskStep, ask: Ask, card: ExchangeCard): Ask {
  if (!canTap(step, ask, card)) return ask;
  return step === 'sentence' ? { ...ask, strip: [...ask.strip, card] } : { strip: [card], given: true };
}

export function undo(ask: Ask): Ask {
  return { ...ask, strip: ask.strip.slice(0, -1) };
}

/** A sentence can be given once it has "I want" and a picture. */
export function canGive({ strip }: Ask): boolean {
  return strip.length === SENTENCE_CARDS;
}

/** Shows the strip to the other person. */
export function give(ask: Ask): Ask {
  return canGive(ask) ? { ...ask, given: true } : ask;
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

/** Room for a line of the word, on a card 1000 wide. The card has 920: the rest is for wide fonts. */
const LABEL_WIDTH = 850;
/** Average letter width in the widest words ("More", "Bathroom") of a wide bold system font, such as DejaVu Sans or Verdana. */
const WIDE_LETTER = 0.72;

/** The word's font size on a card of this width: at most two lines and no word split, in the same place at every card size. */
export function labelSize(label: string, width: number): number {
  const longest = Math.max(...label.split(' ').map((w) => w.length));
  const size = Math.min(fitFontSize(label, LABEL_WIDTH, 380, 200), LABEL_WIDTH / (longest * WIDE_LETTER));
  return (size * width) / 1000;
}
