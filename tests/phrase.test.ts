/// <reference types="node" />
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import Module from 'node:module';
import { test, type TestContext } from 'node:test';

import { createElement } from 'react';

import { signbank } from '@/data/credit-sources';
import { ASL_SIGNS, SIGN_TOPICS } from '@/data/asl';
import { isPlaceholder, type MediaManifest } from '@/lib/card-media';
import { addSign, boardSigns, cutHeight, MAX_SIGNS, PHRASE_START, phraseText, playFrom, scrollToShow, signEnded, type Playback } from '@/lib/phrase';
import type { Sign } from '@/lib/word-sets';

const clips = (src: number): MediaManifest =>
  Object.fromEntries(ASL_SIGNS.map((s) => [s.id, { type: 'video', src, poster: src, credit: signbank(1, 'TEST'), commercial: false }]));
const board = (manifest: MediaManifest) => SIGN_TOPICS.flatMap((t) => boardSigns(manifest, t.id));
const signs = board(clips(1));
const sign = (id: string) => signs.find((s) => s.id === id)!;
const build = (...ids: string[]) => ids.reduce<Sign[]>((p, id) => addSign(p, sign(id)), []);

test('the talk board opens with the signs for asking', () => {
  const asking = boardSigns(clips(1), 'asking').map((s) => s.word);
  assert.equal(SIGN_TOPICS[0].id, 'asking');
  assert.deepEqual(asking.slice(0, 6), ['Me', 'Want', 'More', 'Water', 'Eat', 'Drink']);
  assert.equal(new Set(asking).size, asking.length, 'no sign twice in a topic');
});

test('every ASL word sign is on the talk board, in its own topic', () => {
  assert.deepEqual([...new Set(signs.map((s) => s.id))].sort(), ASL_SIGNS.map((s) => s.id).sort());
  for (const { id } of SIGN_TOPICS) {
    const own = ASL_SIGNS.filter((s) => s.topic === id).map((s) => s.id);
    const shown = boardSigns(clips(1), id).map((s) => s.id);
    assert.ok(own.length > 0 && own.every((s) => shown.includes(s)), id);
    if (id !== 'asking') assert.deepEqual(shown, own);
  }
  assert.ok(signs.every((s) => s.media.type === 'video'));
});

test('a sign without a clip stays on the board, with the coming-soon placeholder', () => {
  const none = board(clips(null as unknown as number));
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

/** The signs that play from here until the phrase ends. */
function playOut(from: Playback, count: number): number[] {
  const steps: number[] = [];
  for (let at = from; at.step < count; at = signEnded(at, at, count)) steps.push(at.step);
  return steps;
}

test('a phrase plays each sign once, in order, and then has ended', () => {
  assert.deepEqual(playOut(PHRASE_START, 4), [0, 1, 2, 3]);
});

test('a tapped word plays from its start, and the phrase goes on from there', () => {
  const third = { step: 2, play: 0 };
  assert.deepEqual(playOut(playFrom(third, 0), 4), [0, 1, 2, 3], 'an earlier word');
  assert.deepEqual(playOut(playFrom(third, 3), 4), [3], 'a later word');
  assert.deepEqual(playOut(playFrom({ step: 4, play: 0 }, 1), 4), [1, 2, 3], 'after the phrase has ended');
  const again = playFrom(third, 2);
  assert.equal(again.step, 2);
  assert.notEqual(again.play, third.play, 'the word that plays now starts again');
});

test('a sign moves the phrase on only once, and only while it plays', () => {
  const next = signEnded(PHRASE_START, PHRASE_START, 3);
  assert.equal(next.step, 1);
  assert.equal(signEnded(next, PHRASE_START, 3), next, 'a second end of the same clip');
  const jumped = playFrom(playFrom(PHRASE_START, 0), 0);
  assert.equal(signEnded(jumped, PHRASE_START, 3), jumped, 'the end of a clip that was left, at the same place');
  const ended = { step: 3, play: 0 };
  assert.equal(signEnded(ended, ended, 3), ended, 'nothing after the end');
});

const lines = [0, 0, 70, 70, 140].map((y) => ({ y, height: 64 }));

test('the words scroll only when their lines do not fit, and then a line is cut', () => {
  assert.equal(cutHeight(lines, 204), null, 'just enough room');
  assert.equal(cutHeight(lines, 203), 172, 'halfway through the third line');
  assert.equal(cutHeight(lines, 140), 102, 'not between two lines');
  assert.equal(cutHeight(lines, 95), 95, 'less than half of the second line fits');
});

test('the words scroll only when the current one is not whole in view', () => {
  assert.equal(scrollToShow(lines[0], 102, 0), 0, 'already in view');
  assert.equal(scrollToShow(lines[2], 102, 60), 60, 'in view after a scroll by hand');
  assert.equal(scrollToShow(lines[2], 102, 0), 51, 'below: in the middle, between two cut lines');
  assert.equal(scrollToShow(lines[0], 102, 51), 0, 'above, at the top');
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

type ModuleInternals = {
  _resolveFilename: (request: string, ...rest: unknown[]) => string;
  _extensions: Record<string, (m: NodeModule, file: string) => void>;
};

/** The player's clip box as HTML, from the modules the web bundle uses: react-native-web, and .web files first. */
function clipBoxOnWeb(t: TestContext): string {
  const internals = Module as unknown as ModuleInternals;
  const resolve = internals._resolveFilename;
  t.mock.method(internals, '_resolveFilename', function (this: unknown, request: string, ...rest: unknown[]) {
    const file = resolve.call(this, request === 'react-native' ? 'react-native-web' : request, ...rest);
    const web = file.replace(/\.(js|tsx?)$/, '.web.$1');
    return web !== file && existsSync(web) ? web : file;
  });
  Object.assign(globalThis, { __DEV__: false });
  process.env.EXPO_OS = 'web';
  for (const ext of ['.png', '.svg']) internals._extensions[ext] = (m, file) => (m.exports = file);
  const { ClipOnce } = require('@/components/phrase-player') as typeof import('@/components/phrase-player');
  const { renderToStaticMarkup } = require('react-dom/server');
  return renderToStaticMarkup(
    createElement(ClipOnce, { src: 1, poster: 1, width: 400, height: 300, onEnd: () => {} }),
  );
}

/** The layer an element's inline style gives it. */
function layerOf(tag: string): Layer {
  const style = /style="([^"]*)"/.exec(tag)?.[1] ?? '';
  const css = Object.fromEntries(style.split(';').map((rule) => rule.split(':')));
  return { ...(css.position && { position: css.position }), ...(css['z-index'] && { zIndex: Number(css['z-index']) }) };
}

test('the phrase player draws each clip in front of its poster, on web too', (t) => {
  const html = clipBoxOnWeb(t);
  const poster = /<div data-expoimage[^>]*>/.exec(html);
  const video = /<video[^>]*>/.exec(html);
  assert.ok(poster && video, html);
  assert.ok(video.index > poster.index, 'the clip comes after its poster');
  // expo-image draws in a react-native-web View, which is positioned by its class even with no position of its own.
  assert.ok(inFrontOnWeb(layerOf(video[0]), { position: 'relative', ...layerOf(poster[0]) }), html);
});
