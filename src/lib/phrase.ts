/** Make your own (on the talk board): ASL signs tapped one after another make a short phrase, which plays sign by sign. */
import { ASL_SIGNS, type SignTopicId } from '@/data/asl';
import { mediaFor, type MediaManifest } from '@/lib/card-media';
import type { Sign } from '@/lib/word-sets';

/**
 * The player's clip box: the clip in front of its still, which shows while the clip loads.
 * Both layers are positioned and the clip has the higher zIndex. On web a positioned layer is drawn over one that
 * is not, whatever their order, so a poster with absoluteFill over an unpositioned <video> hid every clip.
 */
export const POSTER_LAYER = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 } as const;
export const CLIP_LAYER = { position: 'absolute', top: 0, left: 0, zIndex: 1 } as const;

/** Most signs in one phrase. */
export const MAX_SIGNS = 5;

/** The signs most useful for asking, first on the board whatever their topic. */
const FIRST = [
  'me', 'want', 'more',
  'water', 'eat', 'drink',
  'help', 'restroom', 'play',
  'stop', 'all-done', 'please',
  'yes', 'no', 'go',
];

/**
 * One topic's signs, in the ASL deck's order, each with its clip or drawings, or the "coming soon" placeholder
 * where this edition has neither. The Asking topic, which the board opens with, starts with the signs above.
 */
export function boardSigns(manifest: MediaManifest, topic: SignTopicId): Sign[] {
  const first = topic === 'asking' ? FIRST.flatMap((id) => ASL_SIGNS.filter((s) => s.id === id)) : [];
  const rest = ASL_SIGNS.filter((s) => s.topic === topic && !first.includes(s));
  return [...first, ...rest].map((s) => ({ ...s, media: mediaFor(manifest, s.id) }));
}

/** Adds a sign to the end. The same sign may be used twice. A full phrase is returned unchanged. */
export function addSign(phrase: Sign[], sign: Sign): Sign[] {
  return phrase.length >= MAX_SIGNS ? phrase : [...phrase, sign];
}

export function phraseText(phrase: Sign[]): string {
  return phrase.map((s) => s.word).join(', ');
}

/**
 * Where a phrase is while it plays. `step` is the place of the sign that plays; one past the last sign means that the
 * phrase has ended. `play` goes up with every start or jump, so the same sign can play again from its start and a clip
 * that was left can no longer move the phrase on.
 */
export type Playback = { step: number; play: number };

export const PHRASE_START: Playback = { step: 0, play: 0 };

/** Plays the sign at this place from its start. The phrase then goes on from there. */
export function playFrom(at: Playback, step: number): Playback {
  return { step, play: at.play + 1 };
}

/** The sign that played at `ended` is over. Only the sign that plays now moves the phrase on, and only once. */
export function signEnded(at: Playback, ended: Playback, count: number): Playback {
  if (at.step !== ended.step || at.play !== ended.play || at.step >= count) return at;
  return { ...at, step: at.step + 1 };
}

/** Where a word's box is in the wrapped words, from their top. */
export type WordBox = { y: number; height: number };

/**
 * The height for the words when their lines need more than `room`, or null when they all fit. It ends halfway through
 * a line where it can, so it is clear that there is more.
 */
export function cutHeight(boxes: WordBox[], room: number): number | null {
  if (boxes.every((b) => b.y + b.height <= room)) return null;
  const cuts = boxes.filter((b) => b.y > boxes[0].y).map((b) => b.y + b.height / 2);
  const fitting = cuts.filter((cut) => cut <= room);
  return fitting.length > 0 ? Math.max(...fitting) : room;
}

/**
 * The scroll position that shows a whole box. A box in view does not move, so a second tap does not land on its
 * neighbor. Another one goes to the middle, with a part of the lines above and below it.
 */
export function scrollToShow(box: WordBox, viewHeight: number, scrolled: number): number {
  if (box.y >= scrolled && box.y + box.height <= scrolled + viewHeight) return scrolled;
  return Math.max(0, box.y + box.height / 2 - viewHeight / 2);
}
