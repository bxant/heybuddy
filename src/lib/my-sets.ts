import { catalogCard } from '@/lib/catalog';
import type { MediaManifest } from '@/lib/card-media';
import { newId, sanitizeSets } from '@/lib/sets';
import { MAX_PICTURES, type CardSet, type MySet, type OwnCard, type Picture, type SetCard } from '@/lib/types';
import { findSign, MAX_WORD_LENGTH } from '@/lib/word-sets';

/** A new, empty set. */
export function createMySet(name: string): MySet {
  return { id: newId('set'), name: name.trim() || 'My set', cards: [], updatedAt: Date.now() };
}

export function newOwnCard(word = ''): OwnCard {
  return { key: newId('card'), type: 'own', word: word.trim().slice(0, MAX_WORD_LENGTH), pictures: [] };
}

/** Adds built-in cards by reference, in the order given. */
export function addFromDecks(set: MySet, refs: { deck: string; id: string }[]): MySet {
  const added: SetCard[] = refs.map((r) => ({ key: newId('card'), type: 'deck', deck: r.deck, id: r.id }));
  return { ...set, cards: [...set.cards, ...added] };
}

/** Moves a card one place earlier (-1) or later (1). Unchanged at either end. */
export function moveCard<T extends { key: string }>(cards: T[], key: string, delta: -1 | 1): T[] {
  const from = cards.findIndex((c) => c.key === key);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= cards.length) return cards;
  const next = [...cards];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/** An own card with nothing on it yet. */
export function isBlank(card: SetCard): boolean {
  return card.type === 'own' && !card.word.trim() && card.pictures.length === 0 && !card.signId;
}

/**
 * Cards that can be shown. Skipped: a built-in card the app no longer has, and an own card with no word,
 * picture or usable sign. (A built-in card whose picture this edition leaves out still plays: it says so itself.)
 */
export function playableCards(cards: SetCard[], asl: MediaManifest): SetCard[] {
  return cards.filter((c) => {
    if (c.type === 'deck') return !!catalogCard(c.deck, c.id);
    if (c.type === 'own') return !!(c.word.trim() || c.pictures.length > 0 || findSign(asl, c.signId));
    return true;
  });
}

/** Sets saved before sets could be mixed (one kind each), turned into the new form without losing any card. */
export function fromOldSets(old: CardSet[]): MySet[] {
  return old.map((set) => ({
    id: set.id,
    name: set.name,
    updatedAt: set.updatedAt,
    cards: set.cards.map((card): SetCard => {
      if (set.kind === 'words') {
        return { key: card.key, type: 'own', word: card.word, pictures: card.pictures, ...(card.signId ? { signId: card.signId } : {}) };
      }
      const key = `${set.id}-${card.key}`;
      return set.kind === 'alphabet' ? { key, type: 'letter', card } : { key, type: 'color', card };
    }),
  }));
}

function pictures(raw: unknown): Picture[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((p): p is Picture => !!p && typeof p === 'object' && typeof (p as Picture).id === 'string')
    .slice(0, MAX_PICTURES);
}

function sanitizeCard(raw: unknown): SetCard | null {
  if (!raw || typeof raw !== 'object') return null;
  const c = raw as Record<string, unknown>;
  if (typeof c.key !== 'string') return null;
  switch (c.type) {
    case 'own':
      return {
        key: c.key,
        type: 'own',
        word: typeof c.word === 'string' ? c.word : '',
        pictures: pictures(c.pictures),
        ...(typeof c.signId === 'string' ? { signId: c.signId } : {}),
      };
    case 'deck':
      return typeof c.deck === 'string' && typeof c.id === 'string' ? { key: c.key, type: 'deck', deck: c.deck, id: c.id } : null;
    case 'letter':
    case 'color': {
      const inner = c.card as Record<string, unknown> | undefined;
      if (!inner || typeof inner.key !== 'string') return null;
      const card = { key: inner.key, word: typeof inner.word === 'string' ? inner.word : inner.key, pictures: pictures(inner.pictures) };
      return c.type === 'letter' ? { key: c.key, type: 'letter', card } : { key: c.key, type: 'color', card };
    }
    default:
      return null;
  }
}

/** Defensive parse of saved sets: drops what is broken, keeps the rest. */
export function sanitizeMySets(raw: unknown): MySet[] {
  if (!Array.isArray(raw)) return [];
  const out: MySet[] = [];
  for (const s of raw) {
    if (!s || typeof s !== 'object') continue;
    const set = s as Record<string, unknown>;
    if (typeof set.id !== 'string' || typeof set.name !== 'string' || !Array.isArray(set.cards)) continue;
    out.push({
      id: set.id,
      name: set.name,
      updatedAt: typeof set.updatedAt === 'number' ? set.updatedAt : 0,
      cards: set.cards.map(sanitizeCard).filter((c): c is SetCard => c !== null),
    });
  }
  return out;
}

/** Saved sets from either storage format. */
export function loadMySets(current: unknown, older: unknown): MySet[] {
  return current !== undefined && current !== null ? sanitizeMySets(current) : fromOldSets(sanitizeSets(older));
}
