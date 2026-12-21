/**
 * Picture cards: things a learner may want to ask for. The front is the picture; the back is the word, and a sentence
 * that explains it. The Ask screen (src/app/ask.tsx) uses the same cards to ask with.
 *
 * Words, sentences and order live here; each card's picture comes from the media manifest
 * (assets/cards/picture-cards/manifest.ts). Cards never show or name self-injury, blood or an injury.
 *
 * Keep the ids `ask-break`, `squeeze-pillow`, `deep-breaths` and `press-hands`: sets saved with the earlier Okay deck
 * point to them (see `currentDeck` in src/lib/catalog.ts).
 */
export type RequestCard = {
  /** Stable id, also the key in the media manifest. */
  id: string;
  /** The word, large on the back. */
  label: string;
  /** One short, plain sentence under the word (about 3 to 8 words), as the learner would say it. */
  sentence: string;
};

/** Starts a sentence on the Ask screen. It is not a flashcard: on its own it asks for nothing. */
export const I_WANT = { id: 'i-want', label: 'I want' };

/** The most needed first. */
export const REQUEST_CARDS: RequestCard[] = [
  { id: 'bathroom', label: 'Bathroom', sentence: 'I need to use the toilet.' },
  { id: 'help', label: 'Help', sentence: 'I need someone to help me.' },
  { id: 'eat', label: 'Eat', sentence: 'I want something to eat.' },
  { id: 'drink', label: 'Drink', sentence: 'I want something to drink.' },
  { id: 'water', label: 'Water', sentence: 'I want some water.' },
  { id: 'ask-break', label: 'Break', sentence: 'I need to stop and rest.' },
  { id: 'stop', label: 'Stop', sentence: 'I want this to stop.' },
  { id: 'all-done', label: 'All done', sentence: 'I am finished.' },
  { id: 'more', label: 'More', sentence: 'I want some more.' },
  { id: 'toy', label: 'Toy', sentence: 'I want to play with a toy.' },
  { id: 'squeeze-pillow', label: 'Squeeze a pillow', sentence: 'I want a pillow to squeeze.' },
  { id: 'deep-breaths', label: 'Take deep breaths', sentence: 'I breathe in and out slowly.' },
  { id: 'press-hands', label: 'Press hands together', sentence: 'I push my hands together and hold.' },
];
