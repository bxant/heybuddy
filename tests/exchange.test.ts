/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { REQUEST_CARDS } from '@/data/picture-cards';
import { CATALOG, catalogCard } from '@/lib/catalog';
import { ASK_STEPS, canGive, canTap, CARD_RATIO, exchangeCards, fitCards, give, labelSize, NOTHING_ASKED, stripText, SENTENCE_CARDS, tapCard, undo, type Ask } from '@/lib/exchange';
import { PICTURE_DECKS } from '@/lib/picture-decks';
import { sanitizeSettings } from '@/lib/storage';
import { loadManifests } from './manifests';

const manifest = loadManifests('personal')['picture-cards'];
const cards = exchangeCards('sentence', manifest);
const card = (id: string) => cards.find((c) => c.id === id)!;
const build = (...ids: string[]) => ids.reduce<Ask>((a, id) => tapCard('sentence', a, card(id)), NOTHING_ASKED);

test('every step asks with the pictures of the flashcard deck; only sentences have "I want", first', () => {
  assert.deepEqual(ASK_STEPS, ['one', 'choose', 'sentence']);
  const deck = REQUEST_CARDS.map((c) => c.id);
  for (const step of ['one', 'choose'] as const) assert.deepEqual(exchangeCards(step, manifest).map((c) => c.id), deck);
  assert.deepEqual(cards.map((c) => c.id), ['i-want', ...deck]);
  for (const c of cards) assert.ok(c.media.type === 'image' || c.media.type === 'emoji', c.id);
});

test('"I want" is not a flashcard and can\'t be put in a set', () => {
  assert.ok(!PICTURE_DECKS['picture-cards'].cards.some((c) => c.id === 'i-want'));
  assert.ok(!CATALOG.some((d) => d.cards.some((c) => c.id === 'i-want')));
  assert.equal(catalogCard('picture-cards', 'i-want'), undefined);
});

test('one card and choose: a tap gives that picture at once', () => {
  for (const step of ['one', 'choose'] as const) {
    const ask = tapCard(step, NOTHING_ASKED, card('water'));
    assert.ok(ask.given);
    assert.equal(stripText(ask.strip), 'Water');
  }
});

test('sentence: "I want" then a picture makes the strip, and nothing is shown until it is given', () => {
  const ask = build('i-want', 'water');
  assert.ok(!ask.given);
  assert.equal(stripText(ask.strip), 'I want, Water');
  assert.deepEqual(give(ask), { strip: ask.strip, given: true });
});

test('sentence: "I want" goes first and exactly one picture follows', () => {
  const start = build('i-want');
  for (const c of cards) {
    const isStart = c.id === 'i-want';
    assert.equal(canTap('sentence', NOTHING_ASKED, c), isStart, c.id);
    assert.equal(canTap('sentence', start, c), !isStart, c.id);
    assert.equal(canTap('sentence', build('i-want', 'water'), c), false, c.id);
  }
  assert.deepEqual(build('water'), NOTHING_ASKED);
  assert.equal(stripText(build('water', 'i-want', 'i-want', 'more', 'help').strip), 'I want, More');
});

test('sentence: it can be given only when complete, and undo lets another picture be chosen', () => {
  for (const ask of [NOTHING_ASKED, build('i-want')]) {
    assert.ok(!canGive(ask));
    assert.equal(give(ask).given, false);
  }
  const full = build('i-want', 'more');
  assert.ok(canGive(full));
  assert.equal(stripText(tapCard('sentence', undo(full), card('water')).strip), 'I want, Water');
  assert.deepEqual(undo(NOTHING_ASKED), NOTHING_ASKED);
});

test('the step is saved with the other settings; anything unknown means the first step', () => {
  for (const askStep of ASK_STEPS) assert.deepEqual(sanitizeSettings({ shuffle: { asl: true }, askStep }), { shuffle: { asl: true }, askStep });
  for (const askStep of [undefined, null, 'four', 3]) assert.deepEqual(sanitizeSettings({ shuffle: {}, askStep }), { shuffle: {} });
  assert.deepEqual(sanitizeSettings(null), { shuffle: {} });
});

test('what is given fills the space without overflowing it, on phones, tablets and wide screens', () => {
  assert.equal(fitCards(2, 1000, 700, 12).cols, 2, 'side by side on a wide screen');
  assert.equal(fitCards(2, 330, 700, 12).cols, 1, 'one above the other on a phone');
  for (const [w, h] of [[288, 440], [330, 700], [736, 900], [1000, 650], [640, 230]]) {
    for (let n = 1; n <= SENTENCE_CARDS; n++) {
      const { cols, card: size } = fitCards(n, w, h, 12);
      const rows = Math.ceil(n / cols);
      assert.ok(size >= 100, `${n} cards in ${w}x${h}: ${size}`);
      assert.ok(cols * size + 12 * (cols - 1) <= w && rows * size * CARD_RATIO + 12 * (rows - 1) <= h, `${n} cards in ${w}x${h}`);
    }
  }
  assert.equal(fitCards(2, 0, 0, 12).card, 0, 'nothing is drawn before the space is known');
});

test('every word stays readable on the smallest board card (about 90 px wide on a small phone)', () => {
  for (const c of cards) assert.ok(labelSize(c.label, 90) >= 11, `${c.label}: ${labelSize(c.label, 90)}`);
});
