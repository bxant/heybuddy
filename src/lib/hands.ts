import { cardOrder } from '@/lib/shuffle';

/**
 * Studying a big deck a hand at a time. Pure logic: cards are known by their stable ids, so a saved round still works
 * after cards are added, removed or reordered.
 *
 * Shuffle on: hands are dealt at random, and no card comes up again until the whole deck has been dealt (a round).
 * Shuffle off: the deck is cut into groups in its normal order.
 */

/** The smallest hand, and the one a deck starts with. A deck this size or smaller is never split. */
export const MIN_HAND = 25;
const SIZES = [MIN_HAND, 50, 100, 200];

export type HandSize = number | 'all';

/** What is remembered for a deck. Every part may be missing. */
export type HandState = {
  /** Cards in a hand (missing = MIN_HAND). */
  size?: HandSize;
  /** Shuffle on: the hand being studied. */
  hand?: string[];
  /** Shuffle on: the cards dealt earlier in this round. With size "all" the hand holds these too. */
  dealt?: string[];
  /** Shuffle off: the first card of the group being studied. */
  from?: string;
};

type Rand = () => number;

/** The sizes this deck can fill, smallest first. Empty when the deck is too small to split. */
export function handSizes(count: number): HandSize[] {
  return count > MIN_HAND ? [...SIZES.filter((n) => n < count), 'all'] : [];
}

/** The saved size, or the nearest thing this deck can fill. */
export function handSize(state: HandState, count: number): HandSize {
  const size = state.size ?? MIN_HAND;
  return size !== 'all' && size >= count ? 'all' : size;
}

const sizeIn = (state: HandState, count: number): number => {
  const size = handSize(state, count);
  return size === 'all' ? count : size;
};

const mix = (ids: string[], rand: Rand) => cardOrder(ids.length, true, rand).map((i) => ids[i]);

/**
 * Makes a shuffled hand the right size. The cards up to `index` have been seen, so they stay out of the rest of the
 * round; cards that don't fit and were not seen go back to be dealt later. The card at `index` stays in the hand.
 */
function fitHand(state: HandState, ids: string[], index: number, rand: Rand): { state: HandState; index: number } {
  const inDeck = new Set(ids);
  const order = [...new Set(state.hand)].filter((id) => inDeck.has(id));
  const before = new Set((state.dealt ?? []).filter((id) => inDeck.has(id)));
  const size = sizeIn(state, ids.length);
  const start = Math.max(0, index + 1 - size);
  const whole = size === ids.length;
  const hand = order.slice(start, start + size).filter((id, i) => whole || start + i <= index || !before.has(id));
  const dealt = [...new Set([...before, ...order.slice(0, start)])];
  const used = new Set([...dealt, ...hand]);
  hand.push(...mix(ids.filter((id) => !used.has(id)), rand).slice(0, size - hand.length));
  // The whole deck: what was already dealt this round comes last.
  if (whole) hand.push(...mix(dealt.filter((id) => !hand.includes(id)), rand));
  const kept = new Set(hand);
  return { state: { ...state, hand, dealt: whole ? dealt : dealt.filter((id) => !kept.has(id)) }, index: index - start };
}

/** The next shuffled hand. A new round starts with the cards that were not in the last hand, as far as they go. */
function dealHand(state: HandState, ids: string[], rand: Rand): HandState {
  const last = new Set(state.hand);
  const dealt = [...new Set([...(state.dealt ?? []), ...last])];
  const used = new Set(dealt);
  const size = sizeIn(state, ids.length);
  const left = ids.filter((id) => !used.has(id));
  if (left.length > 0) return { ...state, hand: mix(left, rand).slice(0, size), dealt };
  const fresh = mix(ids.filter((id) => !last.has(id)), rand);
  const repeats = mix(ids.filter((id) => last.has(id)), rand);
  return { ...state, hand: [...fresh, ...repeats].slice(0, size), dealt: [] };
}

/**
 * The shuffled hand to study when the deck opens: the saved one, mixed again, brought up to date with the deck. Deals
 * one when there is none.
 */
export function openHand(saved: HandState, ids: string[], rand: Rand = Math.random): HandState {
  const { state } = fitHand(saved, ids, -1, rand);
  return state.hand?.length ? { ...state, hand: mix(state.hand, rand) } : dealHand(state, ids, rand);
}

/** Where the current group starts. Groups always start at a multiple of the size. */
function groupStart(state: HandState, ids: string[]): number {
  const size = sizeIn(state, ids.length);
  const from = state.from === undefined ? 0 : Math.max(0, ids.indexOf(state.from));
  return size > 0 ? Math.floor(from / size) * size : 0;
}

/** The cards to study now, as positions in the deck. */
export function handOrder(state: HandState, ids: string[], shuffled: boolean): number[] {
  if (shuffled) {
    const at = new Map(ids.map((id, i) => [id, i]));
    return (state.hand ?? []).flatMap((id) => at.get(id) ?? []);
  }
  const start = groupStart(state, ids);
  return cardOrder(ids.length, false).slice(start, start + sizeIn(state, ids.length));
}

/** Shuffle off: the position of the next group's first card. After the last group it is 0. */
export function nextGroup(state: HandState, ids: string[]): number {
  const next = groupStart(state, ids) + sizeIn(state, ids.length);
  return next < ids.length ? next : 0;
}

/** Other cards: the next shuffled hand, or the next group. */
export function nextHand(state: HandState, ids: string[], shuffled: boolean, rand: Rand = Math.random): HandState {
  return shuffled ? dealHand(state, ids, rand) : { ...state, from: ids[nextGroup(state, ids)] };
}

/** Changes the size while the card at `index` is showing. That card stays, at the returned index. */
export function resizeHand(
  state: HandState,
  ids: string[],
  shuffled: boolean,
  size: HandSize,
  index: number,
  rand: Rand = Math.random,
): { state: HandState; index: number } {
  if (shuffled) return fitHand({ ...state, size }, ids, index, rand);
  const position = groupStart(state, ids) + index;
  const next = { ...state, size, from: ids[position] };
  return { state: next, index: position - groupStart(next, ids) };
}

/** Defensive parse of the saved hands, by deck id. */
export function sanitizeHands(raw: unknown): Record<string, HandState> {
  const hands: Record<string, HandState> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return hands;
  const idList = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((id): id is string => typeof id === 'string'))] : []);
  for (const [deckId, value] of Object.entries(raw)) {
    if (!value || typeof value !== 'object') continue;
    const { size, hand, dealt, from } = value as Record<string, unknown>;
    const state: HandState = {
      ...(size === 'all' || SIZES.includes(size as number) ? { size: size as HandSize } : {}),
      ...(idList(hand).length > 0 ? { hand: idList(hand) } : {}),
      ...(idList(dealt).length > 0 ? { dealt: idList(dealt) } : {}),
      ...(typeof from === 'string' ? { from } : {}),
    };
    if (Object.keys(state).length > 0) hands[deckId] = state;
  }
  return hands;
}
