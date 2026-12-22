// Media manifest for the "Picture cards" deck and the Ask screen: one entry per card id (see src/data/picture-cards.ts).
// To swap a picture: drop the file in this folder, point the entry at it, set `credit` and `commercial`, and update CREDITS.md.
// Never use a picture that shows self-injury, blood or an injury. See docs/REPLACING-IMAGES.md.
// commercial: false = left out of the open-art edition: ARASAAC pictograms are licensed for non-commercial use only.
import { arasaac } from '@/data/credit-sources';
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  // Only on the Ask screen, not in the deck.
  'i-want': { type: 'image', src: require('./i-want.png'), credit: arasaac(36518, 'want'), commercial: false },
  bathroom: { type: 'image', src: require('./bathroom.png'), credit: arasaac(2430, 'toilet'), commercial: false },
  help: { type: 'image', src: require('./help.png'), credit: arasaac(7171, 'I need help'), commercial: false },
  eat: { type: 'image', src: require('./eat.png'), credit: arasaac(6456, 'eat'), commercial: false },
  drink: { type: 'image', src: require('./drink.png'), credit: arasaac(6061, 'drink'), commercial: false },
  water: { type: 'image', src: require('./water.png'), credit: arasaac(2248, 'water'), commercial: false },
  'ask-break': { type: 'image', src: require('./ask-break.png'), credit: arasaac(24503, 'rest'), commercial: false },
  stop: { type: 'emoji', emoji: '🛑' },
  'all-done': { type: 'image', src: require('./all-done.png'), credit: arasaac(28429, 'finish'), commercial: false },
  more: { type: 'image', src: require('./more.png'), credit: arasaac(32753, 'I want more'), commercial: false },
  toy: { type: 'emoji', emoji: '🧸' },
  'squeeze-pillow': { type: 'image', src: require('./squeeze-pillow.png'), credit: arasaac(3264, 'cushion'), commercial: false },
  'deep-breaths': { type: 'image', src: require('./deep-breaths.png'), credit: arasaac(34377, 'breathe'), commercial: false },
  'press-hands': { type: 'emoji', emoji: '🙏' },
};

export default manifest;
