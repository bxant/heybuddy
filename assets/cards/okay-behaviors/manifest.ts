// Media manifest for the "Okay behaviors" deck: one entry per card id (see src/data/behavior.ts).
// To swap a picture: drop the file in this folder, point the entry at it, set `credit` and `commercial`, and update CREDITS.md.
// See docs/REPLACING-IMAGES.md.
// commercial: false = left out of the open-art edition: ARASAAC pictograms are licensed for non-commercial use only.
import { arasaac } from '@/data/credit-sources';
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  'squeeze-pillow': { type: 'image', src: require('./squeeze-pillow.png'), credit: arasaac(3264, 'cushion'), commercial: false },
  'press-hands': { type: 'emoji', emoji: '🙏' },
  'ask-break': { type: 'emoji', emoji: '🙋' },
  'deep-breaths': { type: 'emoji', emoji: '😮‍💨' },
  'gentle-hands': { type: 'emoji', emoji: '🫶' },
  'quiet-voice': { type: 'emoji', emoji: '🤫' },
  'wait-turn': { type: 'image', src: require('./wait-turn.png'), credit: arasaac(8109, 'wait'), commercial: false },
  'sit-down': { type: 'image', src: require('./sit-down.png'), credit: arasaac(25082, 'sit down'), commercial: false },
  share: { type: 'image', src: require('./share.png'), credit: arasaac(15361, 'share'), commercial: false },
  'feet-on-floor': { type: 'image', src: require('./feet-on-floor.png'), credit: arasaac(37227, 'feet'), commercial: false },
  'walking-feet': { type: 'image', src: require('./walking-feet.png'), credit: arasaac(3251, 'walk'), commercial: false },
  listen: { type: 'emoji', emoji: '👂' },
};

export default manifest;
