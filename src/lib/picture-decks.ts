import { ASL_SIGNS } from '@/data/asl';
import { ASL_LETTERS } from '@/data/asl-alphabet';
import { BOARD_WORDS } from '@/data/picture-board';

/** Built-in cards whose pictures come from a media manifest: the picture board and the ASL decks. */
export const PICTURE_DECK_IDS = ['picture-board', 'asl', 'asl-alphabet'] as const;
export type PictureDeckId = (typeof PICTURE_DECK_IDS)[number];

export type PictureDeckKind = 'board' | 'asl' | 'asl-letter';

export type PictureCard = {
  id: string;
  /** Shown on the back. */
  label: string;
  /** Optional small emoji picture under the label on the back. */
  emoji?: string;
};

export type PictureDeck = {
  id: PictureDeckId;
  title: string;
  kind: PictureDeckKind;
  cards: PictureCard[];
};

export const PICTURE_DECKS: Record<PictureDeckId, PictureDeck> = {
  'picture-board': {
    id: 'picture-board',
    title: 'Picture board',
    kind: 'board',
    cards: BOARD_WORDS,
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

/** The decks that open as flashcards, a sign on the front and its word on the back. The picture board has its own screen. */
export function isFlashcardDeckId(id: string): id is PictureDeckId {
  return id !== 'picture-board' && (PICTURE_DECK_IDS as readonly string[]).includes(id);
}
