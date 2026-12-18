// Media manifest for the "Not-okay behaviors" deck: one entry per card id (see src/data/behavior.ts).
// To swap a picture: drop the file in this folder, point the entry at it, set `credit` and `commercial`, and update CREDITS.md.
// Never use a picture that shows self-injury, blood or an injury. See docs/REPLACING-IMAGES.md.
// commercial: false = left out of the open-art edition: ARASAAC pictograms are licensed for non-commercial use only.
import { arasaac } from '@/data/credit-sources';
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  hitting: { type: 'image', src: require('./hitting.png'), credit: arasaac(24254, 'fight'), commercial: false },
  kicking: { type: 'image', src: require('./kicking.png'), credit: arasaac(15463, 'hit / kick'), commercial: false },
  pushing: { type: 'image', src: require('./pushing.png'), credit: arasaac(15375, 'push'), commercial: false },
  throwing: { type: 'image', src: require('./throwing.png'), credit: arasaac(6542, 'throw'), commercial: false },
  yelling: { type: 'image', src: require('./yelling.png'), credit: arasaac(31125, 'shout'), commercial: false },
  grabbing: { type: 'image', src: require('./grabbing.png'), credit: arasaac(15469, 'take from / snatch'), commercial: false },
  // The open pictograms for biting either look like biting oneself or show a mark on the skin.
  biting: { type: 'placeholder' },
  spitting: { type: 'image', src: require('./spitting.png'), credit: arasaac(15447, 'spit'), commercial: false },
  'running-away': { type: 'image', src: require('./running-away.png'), credit: arasaac(31015, 'flee'), commercial: false },
  'breaking-things': { type: 'image', src: require('./breaking-things.png'), credit: arasaac(4735, 'break'), commercial: false },
};

export default manifest;
