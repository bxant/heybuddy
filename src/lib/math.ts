/** Picture-first addition and subtraction flashcards with results 0-10. */

export type MathMode = 'add' | 'subtract' | 'mixed';
export type Op = 'add' | 'subtract';
/** Easy: adding two numbers 1-4, or taking away from 5 or less, ordered small to big. Hard: results up to 10. */
export type MathLevel = 'easy' | 'hard';

export type MathObject = { emoji: string; one: string; many: string };

export const MATH_OBJECTS: MathObject[] = [
  { emoji: '🍎', one: 'apple', many: 'apples' },
  { emoji: '🍌', one: 'banana', many: 'bananas' },
  { emoji: '🍓', one: 'strawberry', many: 'strawberries' },
  { emoji: '🍊', one: 'orange', many: 'oranges' },
  { emoji: '⭐', one: 'star', many: 'stars' },
  { emoji: '🚗', one: 'car', many: 'cars' },
  { emoji: '🐟', one: 'fish', many: 'fish' },
  { emoji: '🎈', one: 'balloon', many: 'balloons' },
];

export const MAX_RESULT = 10;
/** Easy addition uses numbers 1..EASY_ADD_MAX on both sides. */
export const EASY_ADD_MAX = 4;
/** Easy subtraction starts from EASY_SUB_MAX or less. */
export const EASY_SUB_MAX = 5;
export const DECK_SIZE = 10;

export type MathProblem = {
  op: Op;
  a: number;
  b: number;
  answer: number;
  object: MathObject;
};

type Rand = () => number;

function int(rand: Rand, min: number, max: number): number {
  return min + Math.floor(rand() * (max - min + 1));
}

export function noun(object: MathObject, n: number): string {
  return n === 1 ? object.one : object.many;
}

export function makeProblem(mode: MathMode, level: MathLevel = 'hard', rand: Rand = Math.random): MathProblem {
  const op: Op = mode === 'mixed' ? (rand() < 0.5 ? 'add' : 'subtract') : mode;
  let a: number;
  let b: number;
  if (op === 'add' && level === 'easy') {
    a = int(rand, 1, EASY_ADD_MAX);
    b = int(rand, 1, EASY_ADD_MAX);
  } else if (op === 'add') {
    a = int(rand, 1, MAX_RESULT - 1);
    b = int(rand, 1, MAX_RESULT - a);
  } else {
    a = int(rand, 1, level === 'easy' ? EASY_SUB_MAX : MAX_RESULT);
    b = int(rand, 1, a);
  }
  const answer = op === 'add' ? a + b : a - b;
  const object = MATH_OBJECTS[int(rand, 0, MATH_OBJECTS.length - 1)];
  return { op, a, b, answer, object };
}

/** How "big" a card feels: the total for adding, the starting number for taking away. */
function magnitude(p: MathProblem): number {
  return p.op === 'add' ? p.answer : p.a;
}

/**
 * A deck of distinct problems (no two cards with the same numbers and sign).
 * Easy decks run from the smallest numbers up; hard decks are in random order.
 */
export function makeDeck(
  mode: MathMode,
  level: MathLevel = 'hard',
  size: number = DECK_SIZE,
  rand: Rand = Math.random,
): MathProblem[] {
  const seen = new Set<string>();
  const deck: MathProblem[] = [];
  for (let attempt = 0; deck.length < size && attempt < size * 50; attempt++) {
    const p = makeProblem(mode, level, rand);
    const k = `${p.op}:${p.a}:${p.b}`;
    if (seen.has(k)) continue;
    seen.add(k);
    deck.push(p);
  }
  if (level === 'easy') deck.sort((x, y) => magnitude(x) - magnitude(y) || x.answer - y.answer || x.a - y.a);
  return deck;
}

export function signOf(p: MathProblem): string {
  return p.op === 'add' ? '+' : '−';
}

/** Back-of-card numbers, e.g. "( 2 + 1 = 3 )". */
export function equationText(p: MathProblem): string {
  return `( ${p.a} ${signOf(p)} ${p.b} = ${p.answer} )`;
}

/** The front (the problem as pictures) in words, for screen readers. */
export function problemText(p: MathProblem): string {
  return `${p.a} ${noun(p.object, p.a)} ${p.op === 'add' ? 'plus' : 'take away'} ${p.b} ${noun(p.object, p.b)}.`;
}

/** The back (the total) in words, for screen readers. */
export function answerText(p: MathProblem): string {
  const total = p.answer === 0 ? `No ${p.object.many}` : `${p.answer} ${noun(p.object, p.answer)}`;
  return `${p.a} ${p.op === 'add' ? 'plus' : 'take away'} ${p.b} equals ${p.answer}. ${total}.`;
}
