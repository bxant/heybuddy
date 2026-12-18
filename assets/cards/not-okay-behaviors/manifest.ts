// Media manifest for the "Not-okay behaviors" deck: one entry per card id (see src/data/behavior.ts).
// To swap a picture: drop the file in this folder, point the entry at it, set `commercial`, and update CREDITS.md.
// Never use a picture that shows self-injury, blood or an injury. See docs/REPLACING-IMAGES.md.
// commercial: false = left out of the open-art edition: ARASAAC pictograms are licensed for non-commercial use only.
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  hitting: { type: 'image', src: require('./hitting.png'), commercial: false },
  kicking: { type: 'image', src: require('./kicking.png'), commercial: false },
  pushing: { type: 'image', src: require('./pushing.png'), commercial: false },
  throwing: { type: 'image', src: require('./throwing.png'), commercial: false },
  yelling: { type: 'image', src: require('./yelling.png'), commercial: false },
  grabbing: { type: 'image', src: require('./grabbing.png'), commercial: false },
  // The open pictograms for biting either look like biting oneself or show a mark on the skin.
  biting: { type: 'placeholder' },
  spitting: { type: 'image', src: require('./spitting.png'), commercial: false },
  'running-away': { type: 'image', src: require('./running-away.png'), commercial: false },
  'breaking-things': { type: 'image', src: require('./breaking-things.png'), commercial: false },
};

export default manifest;
