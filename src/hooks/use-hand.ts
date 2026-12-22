import { useEffect, useState } from 'react';

import { handOrder, handSizes, nextHand, openHand, resizeHand, type HandSize } from '@/lib/hands';
import { useAppState } from '@/state/app-state';

/**
 * The hand of cards being studied, remembered for each deck and learner. Null for a deck that is not split: one that
 * gives no `ids`, or is too small.
 */
export function useHand(deckId: string, ids: string[] | undefined, shuffled: boolean) {
  const { getHand, setHand } = useAppState();
  const split = ids !== undefined && handSizes(ids.length).length > 0;
  const [state, setState] = useState(() => (split && shuffled ? openHand(getHand(deckId), ids) : getHand(deckId)));

  // The hand dealt above is part of the round from the moment it shows.
  useEffect(() => {
    if (split && shuffled) setHand(deckId, state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!split) return null;
  const update = (next: typeof state) => {
    setState(next);
    setHand(deckId, next);
  };
  return {
    state,
    /** The cards to study, as positions in the deck. */
    order: handOrder(state, ids, shuffled),
    /** Mix the same hand again. Also makes the hand ready when shuffle is turned on. */
    remix: () => update(openHand(state, ids)),
    /** Go to other cards. */
    next: () => update(nextHand(state, ids, shuffled)),
    /** Change the size while the card at `index` is showing. Returns that card's new index and the new hand's length. */
    resize: (size: HandSize, index: number) => {
      const resized = resizeHand(state, ids, shuffled, size, index);
      update(resized.state);
      return { index: resized.index, count: handOrder(resized.state, ids, shuffled).length };
    },
  };
}
