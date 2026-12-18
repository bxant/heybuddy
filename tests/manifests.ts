/// <reference types="node" />
import Module from 'node:module';
import path from 'node:path';

import type { MediaManifest } from '@/lib/card-media';
import { PICTURE_DECK_IDS, type PictureDeckId } from '@/lib/picture-decks';
import { CARDS_DIR, isPictureAllowed } from '../edition';

/** The real manifests as an edition's bundle sees them: a file is its path, or null when it is left out. */
export function loadManifests(edition: string): Record<PictureDeckId, MediaManifest> {
  const extensions = (Module as unknown as { _extensions: Record<string, (m: NodeModule, file: string) => void> })._extensions;
  for (const ext of ['.png', '.jpg', '.svg', '.mp4']) {
    extensions[ext] = (m, file) => {
      m.exports = isPictureAllowed(file, edition) ? file : null;
    };
  }
  for (const key of Object.keys(require.cache)) if (key.startsWith(CARDS_DIR)) delete require.cache[key];
  return Object.fromEntries(
    PICTURE_DECK_IDS.map((id) => [id, require(path.join(CARDS_DIR, id, 'manifest.ts')).default]),
  ) as Record<PictureDeckId, MediaManifest>;
}
