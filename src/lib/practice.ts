import { CATALOG, catalogCard, currentDeck } from '@/lib/catalog';
import type { MySet, SetCard } from '@/lib/types';

/**
 * "Needs practice" marks: an adult's quick note that the learner found a card hard. They belong to the learner's
 * profile. Nothing the learner sees changes because of them.
 */

/** A card, wherever it plays. A built-in card has its catalog address; a card that lives in a set is { deck: OWN, id: its key }. */
export type CardRef = { deck: string; id: string };

/** One entry per marked card, with the time (ms) of each mark, oldest first. The count is the number of times. */
export type PracticeMark = CardRef & { times: number[] };

const OWN = 'own';
/** The one set that "Start practice" fills. A fixed id, so practicing again updates it instead of adding another. */
export const PRACTICE_SET_ID = 'set-practice';
/** A second tap within this time takes the mark back. */
export const UNDO_MS = 5000;

export function refOf(card: SetCard): CardRef {
  return card.type === 'deck' ? { deck: card.deck, id: card.id } : { deck: OWN, id: card.key };
}

/** A card saved under its deck's earlier name is the same card. */
const same = (a: CardRef, b: CardRef) => currentDeck(a.deck) === currentDeck(b.deck) && a.id === b.id;
const last = (mark: PracticeMark) => mark.times[mark.times.length - 1];

/** How long the card's newest mark can still be taken back (0 = it can't, or there is none). */
export function undoLeft(marks: PracticeMark[], ref: CardRef, now: number): number {
  const mark = marks.find((m) => same(m, ref));
  const age = mark ? now - last(mark) : -1;
  return age >= 0 && age < UNDO_MS ? UNDO_MS - age : 0;
}

/** A tap on the flag: adds a mark, or takes back the one just made. */
export function tapMark(marks: PracticeMark[], { deck, id }: CardRef, now: number): PracticeMark[] {
  const mark = marks.find((m) => same(m, { deck, id }));
  if (!mark) return [...marks, { deck, id, times: [now] }];
  const times = undoLeft(marks, mark, now) > 0 ? mark.times.slice(0, -1) : [...mark.times, now];
  return marks.flatMap((m) => (m !== mark ? [m] : times.length > 0 ? [{ ...m, times }] : []));
}

/** Removes one card's marks. */
export function clearMark(marks: PracticeMark[], ref: CardRef): PracticeMark[] {
  return marks.filter((m) => !same(m, ref));
}

/** Defensive parse of saved marks. */
export function sanitizeMarks(raw: unknown): PracticeMark[] {
  if (!Array.isArray(raw)) return [];
  const out: PracticeMark[] = [];
  for (const m of raw) {
    if (typeof m?.deck !== 'string' || typeof m.id !== 'string' || !Array.isArray(m.times) || out.some((o) => same(o, m))) continue;
    const times = m.times.filter((t: unknown) => Number.isFinite(t));
    if (times.length > 0) out.push({ deck: m.deck, id: m.id, times });
  }
  return out;
}

export type PracticeCard = { ref: CardRef; card: SetCard; count: number; last: number };
export type PracticeGroup = { title: string; cards: PracticeCard[] };

/**
 * The marked cards by deck (or by set, for cards that live in one), the most marked first, then the most recent.
 * Cards that no longer exist are left out.
 */
export function practiceGroups(marks: PracticeMark[], sets: MySet[]): PracticeGroup[] {
  const inSets = new Map<string, { set: MySet; card: SetCard }>();
  for (const set of sets) {
    for (const card of set.cards) if (card.type !== 'deck' && !inSets.has(card.key)) inSets.set(card.key, { set, card });
  }
  const collect = (title: string, inGroup: (m: PracticeMark) => SetCard | undefined): PracticeGroup => ({
    title,
    cards: marks
      .flatMap((m) => {
        const card = inGroup(m);
        return card ? [{ ref: { deck: m.deck, id: m.id }, card, count: m.times.length, last: last(m) }] : [];
      })
      .sort((a, b) => b.count - a.count || b.last - a.last),
  });
  return [
    ...CATALOG.map((deck) =>
      collect(deck.title, (m) =>
        catalogCard(m.deck, m.id)?.deck === deck.id ? { key: `${m.deck}/${m.id}`, type: 'deck', deck: m.deck, id: m.id } : undefined,
      ),
    ),
    ...sets.map((set) =>
      collect(set.name, (m) => {
        const found = m.deck === OWN ? inSets.get(m.id) : undefined;
        return found?.set === set ? found.card : undefined;
      }),
    ),
  ].filter((g) => g.cards.length > 0);
}

/** The practice set with these cards. Every card is a reference, so the set never holds the only copy of one. */
export function practiceSet(groups: PracticeGroup[]): MySet {
  return {
    id: PRACTICE_SET_ID,
    name: 'Practice',
    cards: groups.flatMap((g) => g.cards).map(({ ref }) => ({ key: `${ref.deck}/${ref.id}`, type: 'deck', ...ref })),
    updatedAt: Date.now(),
  };
}

/** The set with each reference to a card of another set replaced by that card. Cards that no longer exist are left out. */
export function resolveSet(set: MySet, sets: MySet[]): MySet {
  const cards = set.cards.flatMap((c) => {
    if (c.type !== 'deck' || c.deck !== OWN) return [c];
    const original = sets.flatMap((s) => s.cards).find((o) => o.type !== 'deck' && o.key === c.id);
    return original ? [original] : [];
  });
  return { ...set, cards };
}
