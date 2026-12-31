import { catalogCard } from '@/lib/catalog';
import type { MySet } from '@/lib/types';

const DECK_ICONS: Record<string, string> = {
  colors: '🎨',
  numbers: '🍒',
  math: '🍎',
  'picture-cards': '🙋',
  asl: '🤟',
  'asl-alphabet': '🔤',
};

/** The picture of a set on its home button: the first emoji picture among its cards, or a picture of its first deck. */
export function setIcon(set: MySet): string {
  for (const c of set.cards) {
    if (c.type === 'own') {
      const emoji = c.pictures.find((p) => p.emoji)?.emoji;
      if (emoji) return emoji;
    } else if (c.type === 'letter' || c.type === 'color') {
      if (c.type === 'color') return '🎨';
      const emoji = c.card.pictures.find((p) => p.emoji)?.emoji;
      if (emoji) return emoji;
    } else {
      const found = catalogCard(c.deck, c.id);
      if (found?.item.kind === 'theme' && found.item.theme.kind === 'alphabet') {
        const emoji = found.item.card.pictures[0]?.emoji;
        if (emoji) return emoji;
      }
      const icon = DECK_ICONS[found?.deck ?? c.deck];
      if (icon) return icon;
    }
  }
  return '⭐';
}
