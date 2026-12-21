// Media manifest for the picture board: one entry per card id (see src/data/picture-board.ts).
// To swap a picture: drop the file in this folder, point the entry at it, set `credit` and `commercial`, and update CREDITS.md.
// Never use a picture that shows self-injury, blood or an injury. See docs/REPLACING-IMAGES.md.
// commercial: false = left out of the open-art edition: ARASAAC pictograms are licensed for non-commercial use only.
import { arasaac } from '@/data/credit-sources';
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  'i-want': { type: 'image', src: require('./i-want.png'), credit: arasaac(36518, 'want'), commercial: false },
  bathroom: { type: 'emoji', emoji: '🚻' },
  help: { type: 'image', src: require('./help.png'), credit: arasaac(7171, 'I need help'), commercial: false },
  eat: { type: 'emoji', emoji: '🍽️' },
  drink: { type: 'emoji', emoji: '🥤' },
  water: { type: 'emoji', emoji: '💧' },
  'ask-break': { type: 'emoji', emoji: '🙋' },
  stop: { type: 'emoji', emoji: '🛑' },
  'all-done': { type: 'image', src: require('./all-done.png'), credit: arasaac(28429, 'finish'), commercial: false },
  more: { type: 'emoji', emoji: '➕' },
  toy: { type: 'emoji', emoji: '🧸' },
  'squeeze-pillow': { type: 'image', src: require('./squeeze-pillow.png'), credit: arasaac(3264, 'cushion'), commercial: false },
  'deep-breaths': { type: 'emoji', emoji: '😮‍💨' },
  'press-hands': { type: 'emoji', emoji: '🙏' },
};

export default manifest;
