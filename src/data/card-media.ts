// Which media manifest each picture deck reads. The manifests live next to their files in assets/cards/.
import asl from '@/assets/cards/asl/manifest';
import aslAlphabet from '@/assets/cards/asl-alphabet/manifest';
import notOkayBehaviors from '@/assets/cards/not-okay-behaviors/manifest';
import okayBehaviors from '@/assets/cards/okay-behaviors/manifest';
import type { MediaManifest } from '@/lib/card-media';
import type { PictureDeckId } from '@/lib/picture-decks';

export const DECK_MEDIA: Record<PictureDeckId, MediaManifest> = {
  'okay-behaviors': okayBehaviors,
  'not-okay-behaviors': notOkayBehaviors,
  asl,
  'asl-alphabet': aslAlphabet,
};
