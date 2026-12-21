/**
 * The picture board's cards, the most needed first.
 *
 * Words and order live here; each card's picture comes from the media manifest (assets/cards/picture-board/manifest.ts).
 * Every card is something to ask for, not an instruction. Cards never show or name self-injury, blood or an injury.
 *
 * Keep the ids `ask-break`, `squeeze-pillow`, `deep-breaths` and `press-hands`: sets saved before the picture board
 * existed point to them (see `catalogCard` in src/lib/catalog.ts).
 */
export type BoardWord = {
  /** Stable id, also the key in the media manifest. */
  id: string;
  /** Shown under the picture. One or two short words, so it stays readable on a phone. */
  label: string;
};

export const BOARD_WORDS: BoardWord[] = [
  { id: 'i-want', label: 'I want' },
  { id: 'bathroom', label: 'Bathroom' },
  { id: 'help', label: 'Help' },
  { id: 'eat', label: 'Eat' },
  { id: 'drink', label: 'Drink' },
  { id: 'water', label: 'Water' },
  { id: 'ask-break', label: 'Break' },
  { id: 'stop', label: 'Stop' },
  { id: 'all-done', label: 'All done' },
  { id: 'more', label: 'More' },
  { id: 'toy', label: 'Toy' },
  { id: 'squeeze-pillow', label: 'Squeeze pillow' },
  { id: 'deep-breaths', label: 'Deep breaths' },
  { id: 'press-hands', label: 'Press hands' },
];
