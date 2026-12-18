import { ASL_SIGNS } from '@/data/asl';
import { ASL_LETTERS } from '@/data/asl-alphabet';
import { NOT_OKAY_BEHAVIORS, OKAY_BEHAVIORS, okayBehavior } from '@/data/behavior';

/** Built-in picture decks: a picture (or sign) on the front, its word on the back. */
export const PICTURE_DECK_IDS = ['okay-behaviors', 'not-okay-behaviors', 'asl', 'asl-alphabet'] as const;
export type PictureDeckId = (typeof PICTURE_DECK_IDS)[number];

export type PictureDeckKind = 'okay' | 'not-okay' | 'asl' | 'asl-letter';

export type PictureCard = {
  id: string;
  /** Shown on the back. */
  label: string;
  /** Optional small emoji picture under the label on the back. */
  emoji?: string;
  /** Not-okay behaviors: the okay behavior to do instead, shown on the (green) back. */
  instead?: { id: string; label: string };
};

export type PictureDeck = {
  id: PictureDeckId;
  title: string;
  kind: PictureDeckKind;
  cards: PictureCard[];
};

export const PICTURE_DECKS: Record<PictureDeckId, PictureDeck> = {
  'okay-behaviors': {
    id: 'okay-behaviors',
    title: 'Okay behaviors',
    kind: 'okay',
    cards: OKAY_BEHAVIORS.map((c) => ({ id: c.id, label: c.label })),
  },
  'not-okay-behaviors': {
    id: 'not-okay-behaviors',
    title: 'Not-okay behaviors',
    kind: 'not-okay',
    cards: NOT_OKAY_BEHAVIORS.map((c) => {
      const instead = okayBehavior(c.insteadId);
      return { id: c.id, label: c.label, instead: { id: instead.id, label: instead.label } };
    }),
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

/**
 * What the back says, for screen readers: the label. A not-okay card flips to its okay replacement, so its back names both:
 * "Instead of hitting: gentle hands."
 */
export function pictureBackText(card: PictureCard): string {
  return card.instead ? `Instead of ${card.label.toLowerCase()}: ${card.instead.label.toLowerCase()}.` : card.label;
}
