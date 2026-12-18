/** Most pictures a single card back may hold. */
export const MAX_PICTURES = 3;

export type DeckKind = 'alphabet' | 'colors' | 'words';
/** Kinds of set that start from a built-in theme. A words set starts empty. */
export type ThemeKind = Exclude<DeckKind, 'words'>;

/** One picture on the back of a card: a bundled emoji illustration or a picked photo. */
export type Picture = {
  id: string;
  label: string;
  emoji?: string;
  /** Picked photo, stored as a data: URI (web) or file URI (native). */
  uri?: string;
};

/** Built-in theme entry before it becomes a Picture. */
export type ThemeEntry = { emoji: string; label: string };

/** A theme maps each card key (a letter, or a color id) to up to 3 pictures. */
export type Theme = {
  id: string;
  name: string;
  kind: ThemeKind;
  entries: Record<string, ThemeEntry[]>;
};

export type Card = {
  /** Letter "A".."Z" for alphabet decks, color id ("red") for color decks, a generated id for word decks. */
  key: string;
  /** Word shown on the back. Word decks show it on the front; it may be a short phrase. */
  word: string;
  pictures: Picture[];
  /** Word decks: id of the ASL sign on the back (src/data/asl.ts). A reference only, never a copy of the clip. */
  signId?: string;
};

export type CardSet = {
  id: string;
  name: string;
  kind: DeckKind;
  /** Empty for word sets. */
  themeId: string;
  cards: Card[];
  builtIn: boolean;
  updatedAt: number;
};

/**
 * One card of a set made in "Make & edit sets". A set can mix any of these.
 * - own: the caregiver's word or phrase, with pictures and an optional ASL sign.
 * - letter / color: a letter or color card from a set made before sets could be mixed, kept as it was.
 * - deck: a card from one of the app's built-in decks, stored as a reference (see src/lib/catalog.ts).
 */
export type OwnCard = { key: string; type: 'own'; word: string; pictures: Picture[]; signId?: string };

export type SetCard =
  | OwnCard
  | { key: string; type: 'letter'; card: Card }
  | { key: string; type: 'color'; card: Card }
  | { key: string; type: 'deck'; deck: string; id: string };

export type MySet = {
  id: string;
  name: string;
  cards: SetCard[];
  updatedAt: number;
};
