/** Card order for a deck: 0..count-1, or a random permutation of it when shuffled. */
export function cardOrder(count: number, shuffled: boolean, rand: () => number = Math.random): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  if (!shuffled) return order;
  // Fisher-Yates.
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
