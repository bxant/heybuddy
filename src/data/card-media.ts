// Which media manifest each picture deck reads. The manifests live next to their files in assets/cards/.
import asl from '@/assets/cards/asl/manifest';
import aslAlphabet from '@/assets/cards/asl-alphabet/manifest';
import pictureBoard from '@/assets/cards/picture-board/manifest';
import type { MediaManifest } from '@/lib/card-media';
import type { PictureDeckId } from '@/lib/picture-decks';

export const DECK_MEDIA: Record<PictureDeckId, MediaManifest> = {
  'picture-board': pictureBoard,
  asl,
  'asl-alphabet': aslAlphabet,
};
