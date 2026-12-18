/** Counting deck: cards 1-10, a different object on each card. */

export type CountObject = { emoji: string; one: string; many: string };

export const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** One object per card, in card order (card n uses COUNT_OBJECTS[n - 1]). */
export const COUNT_OBJECTS: CountObject[] = [
  { emoji: '🍎', one: 'apple', many: 'apples' },
  { emoji: '🍌', one: 'banana', many: 'bananas' },
  { emoji: '🍒', one: 'cherry', many: 'cherries' },
  { emoji: '🚚', one: 'truck', many: 'trucks' },
  { emoji: '⭐', one: 'star', many: 'stars' },
  { emoji: '🦆', one: 'duck', many: 'ducks' },
  { emoji: '🌼', one: 'flower', many: 'flowers' },
  { emoji: '🎈', one: 'balloon', many: 'balloons' },
  { emoji: '🐟', one: 'fish', many: 'fish' },
  { emoji: '🚗', one: 'car', many: 'cars' },
];

export type NumberCard = { n: number; word: string; object: CountObject };

export function numberCards(): NumberCard[] {
  return COUNT_OBJECTS.map((object, i) => ({ n: i + 1, word: NUMBER_WORDS[i + 1], object }));
}

/** The object phrase for a card, e.g. "three cherries" / "one apple". */
export function countPhrase(card: NumberCard): string {
  return `${card.word} ${card.n === 1 ? card.object.one : card.object.many}`;
}

/** The back in words, for screen readers. */
export function numberBackText(card: NumberCard): string {
  return `${card.n}. ${countPhrase(card)}.`;
}
