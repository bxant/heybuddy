/// <reference types="node" />
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import Module from 'node:module';
import { test, type TestContext } from 'node:test';

import { createElement } from 'react';

import { signbank } from '@/data/credit-sources';
import { ASL_SIGNS } from '@/data/asl';
import { isPlaceholder, type MediaManifest } from '@/lib/card-media';
import { addSign, boardSigns, MAX_SIGNS, phraseText } from '@/lib/phrase';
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
