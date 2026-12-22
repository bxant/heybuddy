import { ASL_SIGNS } from '@/data/asl';
import { ASL_LETTERS } from '@/data/asl-alphabet';
import { I_WANT, REQUEST_CARDS } from '@/data/picture-cards';

/** Built-in picture decks: a picture (or sign) on the front, its word on the back. */
export const PICTURE_DECK_IDS = ['picture-cards', 'asl', 'asl-alphabet'] as const;
export type PictureDeckId = (typeof PICTURE_DECK_IDS)[number];

export type PictureDeckKind = 'request' | 'asl' | 'asl-letter';

export type PictureCard = {
  id: string;
  /** Shown on the back. */
  label: string;
  /** Optional small emoji picture under the label on the back. */
  emoji?: string;
  /** Optional short sentence under the word on the back. */
  sentence?: string;
};

export type PictureDeck = {
  id: PictureDeckId;
  title: string;
  kind: PictureDeckKind;
  cards: PictureCard[];
  /** Cards whose pictures are in the deck's manifest but that are not in the deck. */
  notInDeck?: PictureCard[];
};

export const PICTURE_DECKS: Record<PictureDeckId, PictureDeck> = {
  'picture-cards': {
    id: 'picture-cards',
    title: 'Picture cards',
    kind: 'request',
    cards: REQUEST_CARDS,
    notInDeck: [I_WANT],
  },
  asl: {
    id: 'asl',
    title: 'ASL',
    kind: 'asl',
    cards: ASL_SIGNS.map((c) => ({ id: c.id, label: c.word, emoji: c.emoji })),
  },
  'asl-alphabet': {
    id: 'asl-alphabet',
    title: 'ASL ABC',
    kind: 'asl-letter',
    cards: ASL_LETTERS.map((c) => ({ id: c.id, label: c.letter })),
  },
};

export function isPictureDeckId(id: string): id is PictureDeckId {
  return (PICTURE_DECK_IDS as readonly string[]).includes(id);
}

/** What the back says, for screen readers: the word, and the sentence that explains it when the card has one. */
export function pictureBackText(card: PictureCard): string {
  return card.sentence ? `${card.label}. ${card.sentence}` : `${card.label}.`;
}
