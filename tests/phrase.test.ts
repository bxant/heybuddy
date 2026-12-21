/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { signbank } from '@/data/credit-sources';
import { ASL_SIGNS } from '@/data/asl';
import { isPlaceholder, type MediaManifest } from '@/lib/card-media';
import { addSign, boardSigns, CLIP_LAYER, hasClip, MAX_SIGNS, nextStep, phraseText, POSTER_LAYER } from '@/lib/phrase';
import type { Sign } from '@/lib/word-sets';

const clips = (src: number): MediaManifest =>
  Object.fromEntries(ASL_SIGNS.map((s) => [s.id, { type: 'video', src, poster: src, credit: signbank(1, 'TEST'), commercial: false }]));
const signs = boardSigns(clips(1));
const sign = (id: string) => signs.find((s) => s.id === id)!;
const build = (...ids: string[]) => ids.reduce<Sign[]>((p, id) => addSign(p, sign(id)), []);

test('the talk board has every ASL word sign once, the signs for asking first', () => {
  assert.deepEqual(signs.map((s) => s.id).sort(), ASL_SIGNS.map((s) => s.id).sort());
  assert.deepEqual(signs.slice(0, 4).map((s) => s.word), ['Me', 'Want', 'More', 'Water']);
  assert.ok(signs.every((s) => s.media.type === 'video'));
});

test('a sign without a clip stays on the board, with the coming-soon placeholder', () => {
  const none = boardSigns(clips(null as unknown as number));
  assert.equal(none.length, signs.length);
  assert.ok(none.every((s) => isPlaceholder(s.media)));
});

test('a phrase keeps the order the signs were tapped in, and may repeat one', () => {
  assert.equal(phraseText(build('me', 'want', 'water')), 'Me, Want, Water');
  assert.equal(phraseText(build('more', 'more')), 'More, More');
});

test('a phrase stays short', () => {
  const full = build('me', 'want', 'more', 'water', 'please');
  assert.equal(full.length, MAX_SIGNS);
  assert.equal(addSign(full, sign('help')), full);
});

/** Walks a phrase the way the player does: each sign once, in order, until it rests on the last. */
function played(phrase: Sign[]): string[] {
  const seen: string[] = [];
  for (let step = 0; ; step = nextStep(step, phrase.length)) {
    seen.push(`${phrase[step].id}:${hasClip(phrase[step]) ? 'clip' : 'still'}`);
    if (nextStep(step, phrase.length) === step) return seen;
  }
}

test('a phrase plays each sign once, in order: its clip, or the coming-soon card for a sign without one', () => {
  const manifest = clips(1);
  delete manifest.want;
  const board = boardSigns(manifest);
  const phrase = ['me', 'want', 'more', 'more'].reduce<Sign[]>((p, id) => addSign(p, board.find((s) => s.id === id)!), []);
  assert.deepEqual(played(phrase), ['me:clip', 'want:still', 'more:clip', 'more:clip']);
  assert.deepEqual(played(phrase.slice(0, 1)), ['me:clip']);
});

type Layer = { position?: string; zIndex?: number };
/**
 * Whether a layer drawn after another in the same box shows in front of it on web (CSS painting order): a positioned
 * layer is drawn over one that is not, whatever their order; between positioned layers zIndex, then order, decides.
 */
function inFrontOnWeb(later: Layer, earlier: Layer): boolean {
  const positioned = (l: Layer) => l.position !== undefined && l.position !== 'static';
  if (positioned(later) !== positioned(earlier)) return positioned(later);
  return (later.zIndex ?? 0) >= (earlier.zIndex ?? 0);
}

test('the phrase player draws each clip in front of its poster, on web too', () => {
  // The bug: the poster (absoluteFill) covered the clip's <video>, which had only a size, so no clip was seen on web.
  assert.equal(inFrontOnWeb({}, { position: 'absolute' }), false);
  assert.ok(inFrontOnWeb(CLIP_LAYER, POSTER_LAYER));
  // Native draws later children in front; zIndex keeps the clip in front there as well.
  assert.ok(CLIP_LAYER.zIndex > POSTER_LAYER.zIndex);
});
