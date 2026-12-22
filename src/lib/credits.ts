import { CREDIT_SOURCE_IDS, CREDIT_SOURCES, type CreditSource, type CreditSourceId } from '@/data/credit-sources';
import { mediaFor, type MediaManifest } from '@/lib/card-media';
import { PICTURE_DECK_IDS, PICTURE_DECKS, type PictureDeckId } from '@/lib/picture-decks';

/** One bundled picture or clip: the card it is on, its name at the source, and its page there. */
export type CreditItem = { key: string; card: string; title: string; url: string };

export type CreditSection = CreditSource & { id: CreditSourceId; items: CreditItem[] };

/** Not card pictures: these are in every edition. */
const ALWAYS: CreditSourceId[] = ['twemoji', 'font'];

/**
 * The Credits screen's sections, read from the same manifests the cards use. A picture this edition leaves out has no
 * media here, so it gets no credit, and neither does a source with nothing left.
 */
export function creditSections(manifests: Record<PictureDeckId, MediaManifest>): CreditSection[] {
  const items = new Map<CreditSourceId, CreditItem[]>();
  for (const deck of PICTURE_DECK_IDS) {
    const { cards, notInDeck = [] } = PICTURE_DECKS[deck];
    for (const { id, label } of [...notInDeck, ...cards]) {
      const media = mediaFor(manifests[deck], id);
      if (!('credit' in media)) continue;
      const { source, title, url } = media.credit;
      items.set(source, [...(items.get(source) ?? []), { key: `${deck}/${id}`, card: label, title, url }]);
    }
  }
  return CREDIT_SOURCE_IDS.filter((id) => ALWAYS.includes(id) || items.has(id)).map((id) => ({
    ...CREDIT_SOURCES[id],
    id,
    items: items.get(id) ?? [],
  }));
}
