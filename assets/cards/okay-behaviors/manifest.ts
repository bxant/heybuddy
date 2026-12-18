// Media manifest for the "Okay behaviors" deck: one entry per card id (see src/data/behavior.ts).
// To swap a picture: drop the file in this folder, point the entry at it, set `commercial`, and update CREDITS.md.
// See docs/REPLACING-IMAGES.md.
// commercial: false = left out of the open-art edition: ARASAAC pictograms are licensed for non-commercial use only.
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  'squeeze-pillow': { type: 'image', src: require('./squeeze-pillow.png'), commercial: false },
  'press-hands': { type: 'emoji', emoji: '🙏' },
  'ask-break': { type: 'emoji', emoji: '🙋' },
  'deep-breaths': { type: 'emoji', emoji: '😮‍💨' },
  'gentle-hands': { type: 'emoji', emoji: '🫶' },
  'quiet-voice': { type: 'emoji', emoji: '🤫' },
  'wait-turn': { type: 'image', src: require('./wait-turn.png'), commercial: false },
  'sit-down': { type: 'image', src: require('./sit-down.png'), commercial: false },
  share: { type: 'image', src: require('./share.png'), commercial: false },
  'feet-on-floor': { type: 'image', src: require('./feet-on-floor.png'), commercial: false },
  'walking-feet': { type: 'image', src: require('./walking-feet.png'), commercial: false },
  listen: { type: 'emoji', emoji: '👂' },
};

export default manifest;
