/**
 * Every built-in card a set can borrow, by deck. A set stores only { deck, id }, so a card always looks and
 * flips as it does in its own deck, and its media stays in the deck's manifest.
 */
import { COLOR_OBJECTS, THEMES } from '@/data/themes';
import { isPlaceholder, mediaFor, type CardMedia, type MediaManifest } from '@/lib/card-media';
import { MATH_OBJECTS, MAX_RESULT, type MathProblem } from '@/lib/math';
import { countPhrase, numberCards, type NumberCard } from '@/lib/numbers';
import { PICTURE_DECKS, type PictureCard, type PictureDeck, type PictureDeckId } from '@/lib/picture-decks';
import { cardsFromTheme } from '@/lib/sets';
import type { Card, Theme } from '@/lib/types';

/** What a built-in card is, enough to draw it. */
export type CatalogItem =
  | { kind: 'theme'; theme: Theme; card: Card }
  | { kind: 'number'; card: NumberCard }
  | { kind: 'math'; problem: MathProblem }
  | { kind: 'picture'; deck: PictureDeck; card: PictureCard };

export type CatalogCard = { deck: string; id: string; label: string; item: CatalogItem };

export type CatalogDeck = { id: string; title: string; cards: CatalogCard[] };

export const themeDeckId = (t: Theme) => (t.kind === 'colors' ? 'colors' : `abc-${t.id}`);

/** Every problem the math deck can deal: adding to 10 or less, and taking away from 10 or less. */
export function mathProblems(): MathProblem[] {
  const out: MathProblem[] = [];
  for (const op of ['add', 'subtract'] as const) {
    for (let a = 1; a <= MAX_RESULT; a++) {
      for (let b = 1; b <= (op === 'add' ? MAX_RESULT - a : a); b++) {
        out.push(mathProblem(op, a, b));
      }
    }
  }
  return out;
}

function mathProblem(op: 'add' | 'subtract', a: number, b: number): MathProblem {
  // A fixed object per problem, so the same card always looks the same.
  const object = MATH_OBJECTS[(a * 3 + b) % MATH_OBJECTS.length];
  return { op, a, b, answer: op === 'add' ? a + b : a - b, object };
}

export const mathId = (p: MathProblem) => `${p.a}${p.op === 'add' ? '+' : '-'}${p.b}`;
const mathLabel = (p: MathProblem) => `${p.a} ${p.op === 'add' ? '+' : '−'} ${p.b}`;

function build(): CatalogDeck[] {
  const themes = THEMES.filter((t) => t.kind === 'alphabet').concat(COLOR_OBJECTS);
  const picture = (id: PictureDeckId, title: string): CatalogDeck => {
    const deck = PICTURE_DECKS[id];
    return {
      id,
      title,
      cards: deck.cards.map((card) => ({
        deck: id,
        id: card.id,
        label: deck.kind === 'asl-letter' ? `Letter ${card.label}` : card.label,
        item: { kind: 'picture', deck, card },
      })),
    };
  };
  return [
    ...themes.map((theme) => ({
      id: themeDeckId(theme),
      title: theme.kind === 'colors' ? 'Colors' : `ABC · ${theme.name}`,
      cards: cardsFromTheme(theme).map((card) => ({
        deck: themeDeckId(theme),
        id: card.key,
        label: theme.kind === 'colors' ? card.word : `${card.key} · ${card.pictures.map((p) => p.label).join(', ')}`,
        item: { kind: 'theme' as const, theme, card },
      })),
    })),
    {
      id: 'numbers',
      title: 'Numbers',
      cards: numberCards().map((card) => ({ deck: 'numbers', id: String(card.n), label: `${card.n} · ${countPhrase(card)}`, item: { kind: 'number' as const, card } })),
    },
    {
      id: 'math',
      title: 'Math',
      cards: mathProblems().map((problem) => ({ deck: 'math', id: mathId(problem), label: mathLabel(problem), item: { kind: 'math' as const, problem } })),
    },
    picture('picture-cards', 'Picture cards'),
    picture('asl', 'ASL signs'),
    picture('asl-alphabet', 'ASL ABC'),
  ];
}

export const CATALOG: CatalogDeck[] = build();
const BY_KEY = new Map(CATALOG.flatMap((d) => d.cards.map((c) => [`${c.deck}/${c.id}`, c] as const)));

/**
 * Where a saved deck id is now. The coping cards of the old Okay deck moved to Picture cards with the same ids; sets and
 * notes that name the old deck keep that address.
 */
export function currentDeck(deck: string): string {
  return deck === 'okay-behaviors' ? 'picture-cards' : deck;
}

/** The built-in card a set points to, or undefined when the app no longer has it. */
export function catalogCard(deck: string, id: string): CatalogCard | undefined {
  return BY_KEY.get(`${currentDeck(deck)}/${id}`);
}

export function catalogDeck(id: string): CatalogDeck | undefined {
  return CATALOG.find((d) => d.id === id);
}

/** Cards whose words match the search, in one deck or in all of them. */
export function searchCatalog(query: string, deckId?: string): CatalogCard[] {
  const q = query.trim().toLowerCase();
  const decks = deckId ? CATALOG.filter((d) => d.id === deckId) : CATALOG;
  return decks.flatMap((d) => d.cards.filter((c) => !q || c.label.toLowerCase().includes(q) || plainMath(q, c)));
}

/** "2+1" finds the math card "2 + 1". */
function plainMath(q: string, c: CatalogCard): boolean {
  return c.deck === 'math' && c.id === q.replace(/\s+/g, '').replace('−', '-');
}

/** A picture card's media in this edition; other cards have none. */
export function catalogMedia(card: CatalogCard, manifests: Record<string, MediaManifest>): CardMedia | undefined {
  return card.item.kind === 'picture' ? mediaFor(manifests[card.deck] ?? {}, card.id) : undefined;
}

/** True when the card is a picture card whose picture this edition leaves out. */
export function missingPicture(card: CatalogCard, manifests: Record<string, MediaManifest>): boolean {
  const media = catalogMedia(card, manifests);
  return !!media && isPlaceholder(media);
}
