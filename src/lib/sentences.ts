import { ASL_SIGNS } from '@/data/asl';
import { SENTENCE_TOPICS, SENTENCES } from '@/data/sentences';
import { mediaFor, type MediaManifest } from '@/lib/card-media';
import type { Sign } from '@/lib/word-sets';

export type PlayableSentence = { id: string; english: string; phrase: Sign[] };

/** These sentences with their signs, without any that has a sign with no clip in this edition. */
export function playable(manifest: MediaManifest, ids: string[]): PlayableSentence[] {
  return ids
    .map((id) => {
      const { english, signs } = SENTENCES[id];
      const phrase = signs.flatMap((sign) => ASL_SIGNS.filter((s) => s.id === sign).map((s) => ({ ...s, media: mediaFor(manifest, s.id) })));
      return { id, english, phrase };
    })
    .filter(({ id, phrase }) => phrase.filter((s) => s.media.type === 'video').length === SENTENCES[id].signs.length);
}

/** The topics that have a sentence to play in this edition. */
export function playableTopics(manifest: MediaManifest) {
  return SENTENCE_TOPICS.map((t) => ({ ...t, sentences: playable(manifest, t.sentences) })).filter((t) => t.sentences.length > 0);
}

export function repliesTo(manifest: MediaManifest, id: string): PlayableSentence[] {
  return playable(manifest, SENTENCES[id].replies ?? []);
}
