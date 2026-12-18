import { COLOR_BY_ID, COLORS } from '@/data/colors';
import { THEME_BY_ID, THEMES } from '@/data/themes';
import { MAX_PICTURES, type Card, type CardSet, type DeckKind, type Picture, type Theme, type ThemeKind } from '@/lib/types';

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

let idCounter = 0;
export function newId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

export function keysFor(kind: ThemeKind): string[] {
  return kind === 'alphabet' ? LETTERS : COLORS.map((c) => c.id);
}

/** Build the cards of a deck from a theme (pictures capped at MAX_PICTURES). */
export function cardsFromTheme(theme: Theme): Card[] {
  return keysFor(theme.kind).map((key) => {
    const entries = (theme.entries[key] ?? []).slice(0, MAX_PICTURES);
    return {
      key,
      // Color cards name the color; letter cards name the first picture.
      word: theme.kind === 'colors' ? (COLOR_BY_ID[key]?.name ?? key) : (entries[0]?.label ?? key),
      pictures: entries.map((entry, i) => ({
        id: `${theme.id}-${key}-${i}`,
        label: entry.label,
        emoji: entry.emoji,
      })),
    };
  });
}

export function builtInSetId(themeId: string): string {
  return `builtin-${themeId}`;
}

export function builtInSets(): CardSet[] {
  return THEMES.map((theme) => ({
    id: builtInSetId(theme.id),
    name: theme.kind === 'alphabet' ? `ABC · ${theme.name}` : 'Colors',
    kind: theme.kind,
    themeId: theme.id,
    cards: cardsFromTheme(theme),
    builtIn: true,
    updatedAt: 0,
  }));
}

/** A set in the older one-kind format (kept for tests of loading older saved sets). */
export function createCustomSet(name: string, themeId: string): CardSet {
  const theme = THEME_BY_ID[themeId];
  if (!theme) throw new Error(`Unknown theme ${themeId}`);
  return {
    id: newId('set'),
    name: name.trim() || 'My set',
    kind: theme.kind,
    themeId,
    cards: cardsFromTheme(theme).map((card) => ({
      ...card,
      pictures: card.pictures.map((p) => ({ ...p, id: newId('pic') })),
    })),
    builtIn: false,
    updatedAt: Date.now(),
  };
}

export function canAddPicture(card: Card): boolean {
  return card.pictures.length < MAX_PICTURES;
}

/** Returns the card with the picture appended, or the same card when it is already full. */
export function addPicture(card: Card, picture: Omit<Picture, 'id'>): Card {
  if (!canAddPicture(card)) return card;
  return { ...card, pictures: [...card.pictures, { ...picture, id: newId('pic') }] };
}

export function removePicture(card: Card, pictureId: string): Card {
  return { ...card, pictures: card.pictures.filter((p) => p.id !== pictureId) };
}

/** Defensive parse of sets saved before sets could be mixed (src/lib/my-sets.ts converts them): drops malformed entries and enforces the picture cap. */
export function sanitizeSets(raw: unknown): CardSet[] {
  if (!Array.isArray(raw)) return [];
  const out: CardSet[] = [];
  for (const s of raw) {
    if (!s || typeof s !== 'object') continue;
    const set = s as Partial<CardSet>;
    if (typeof set.id !== 'string' || typeof set.name !== 'string') continue;
    if (set.kind !== 'alphabet' && set.kind !== 'colors' && set.kind !== 'words') continue;
    if (!Array.isArray(set.cards)) continue;
    const words = set.kind === 'words';
    out.push({
      id: set.id,
      name: set.name,
      kind: set.kind,
      themeId: typeof set.themeId === 'string' ? set.themeId : '',
      builtIn: false,
      updatedAt: typeof set.updatedAt === 'number' ? set.updatedAt : 0,
      cards: set.cards
        .filter((c): c is Card => !!c && typeof c.key === 'string')
        .map((c) => ({
          key: c.key,
          word: typeof c.word === 'string' ? c.word : words ? '' : c.key,
          pictures: (Array.isArray(c.pictures) ? c.pictures : []).slice(0, MAX_PICTURES),
          // Kept even when this app has no such sign: the card then shows without one (see findSign).
          ...(words && typeof c.signId === 'string' ? { signId: c.signId } : {}),
        })),
    });
  }
  return out;
}
