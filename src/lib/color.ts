const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** The #rrggbb color `amount` (0 to 1) of the way from `a` to `b`. */
export function mix(a: string, b: string, amount: number): string {
  const to = channels(b);
  return `#${channels(a).map((c, i) => Math.round(c + (to[i] - c) * amount).toString(16).padStart(2, '0')).join('')}`;
}
