/**
 * The media slot of a picture card (picture board and ASL decks).
 *
 * Every card's media comes from its deck's manifest, `assets/cards/<deck id>/manifest.ts`: one entry per
 * card id. Swapping a picture is a file drop plus a manifest edit (see docs/REPLACING-IMAGES.md).
 */

import type { FileCredit } from '@/data/credit-sources';

/**
 * A bundled file: the value Metro's `require('./file.png')` returns. It is null when the current edition may
 * not ship the file (see edition.js); `mediaFor` hides those, so components never see them.
 */
export type MediaAsset = number;

/**
 * Every entry that names a file says where the file came from (`credit`, shown on the Credits screen) and whether
 * it may be used in a commercial product (`commercial`). The bundler reads that flag from the manifest (edition.js),
 * so write it as a plain `true` or `false`, and write the credit without `{}` or web addresses.
 */
type Provenance = { credit: FileCredit; commercial: boolean };

export type CardMedia =
  /** One still picture (PNG, JPG or SVG). */
  | ({ type: 'image'; src: MediaAsset } & Provenance)
  /** 2-3 stills in order (e.g. where a sign starts and where it ends), shown left to right with arrows. */
  | ({ type: 'sequence'; frames: MediaAsset[] } & Provenance)
  /** A bundled emoji picture (Twemoji), by its emoji character. */
  | { type: 'emoji'; emoji: string }
  /**
   * A short looping clip (H.264 mp4, 4:3), played silently by `ClipView`. The poster is a still of the sign,
   * shown instead of the clip when the system asks for reduced motion.
   */
  | ({ type: 'video'; src: MediaAsset; poster: MediaAsset } & Provenance)
  /** No acceptable licensed picture yet: the card says "Photo coming soon". */
  | { type: 'placeholder' };

export type MediaType = CardMedia['type'];

/** Card id -> media. */
export type MediaManifest = Record<string, CardMedia>;

export const PLACEHOLDER: CardMedia = { type: 'placeholder' };

function files(media: CardMedia): MediaAsset[] {
  switch (media.type) {
    case 'image':
      return [media.src];
    case 'sequence':
      return media.frames;
    case 'video':
      return [media.src, media.poster];
    default:
      return [];
  }
}

/** The card's media, or the placeholder when it has no entry or this edition leaves its picture out. */
export function mediaFor(manifest: MediaManifest, id: string): CardMedia {
  const media = manifest[id] ?? PLACEHOLDER;
  return files(media).some((f) => f === null) ? PLACEHOLDER : media;
}

export function isPlaceholder(media: CardMedia): boolean {
  return media.type === 'placeholder';
}
