/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BOARD_WORDS } from '@/data/picture-board';
import { CATALOG, catalogCard, catalogDeck, searchCatalog } from '@/lib/catalog';
import { addFromDecks, createMySet, playableCards, sanitizeMySets } from '@/lib/my-sets';
import { addCard, boardCards, canAdd, CARD_RATIO, fitCards, MAX_CARDS, stripText, type BoardCard } from '@/lib/picture-board';
import { isFlashcardDeckId } from '@/lib/picture-decks';
import { clearMark, practiceGroups, practiceSet, sanitizeMarks } from '@/lib/practice';
import { setIcon } from '@/lib/set-icon';
import type { MySet } from '@/lib/types';
import { loadManifests } from './manifests';

const cards = boardCards(loadManifests('personal')['picture-board']);
const card = (id: string) => cards.find((c) => c.id === id)!;
const build = (...ids: string[]) => ids.reduce<BoardCard[]>((s, id) => addCard(s, card(id)), []);

test('the board starts with "I want" and the most needed requests, and every card has a picture', () => {
  assert.deepEqual(cards.slice(0, 6).map((c) => c.label), ['I want', 'Bathroom', 'Help', 'Eat', 'Drink', 'Water']);
  for (const id of ['ask-break', 'stop', 'all-done', 'more', 'toy', 'squeeze-pillow', 'deep-breaths', 'press-hands']) assert.ok(card(id), id);
  for (const c of cards) assert.ok(c.media.type === 'image' || c.media.type === 'emoji', c.id);
});

test('labels are at most two short words, which a small card has room for', () => {
  for (const { label } of BOARD_WORDS) {
    const words = label.split(' ');
    assert.ok(words.length <= 2 && words.every((w) => w.length <= 8), label);
  }
});

test('no card is about self-injury, blood or injury', () => {
  const banned = /self|head.?bang|bang.*head|blood|injur|wound|cut|scratch|hurt/i;
  for (const c of BOARD_WORDS) assert.ok(!banned.test(c.label) && !banned.test(c.id), c.label);
});

test('the strip keeps the order the cards were tapped in', () => {
  assert.equal(stripText(build('i-want', 'water')), 'I want, Water');
  assert.equal(stripText(build('water', 'i-want')), 'Water, I want', 'the message is not rearranged');
  assert.equal(stripText(build('help')), 'Help', 'one card is a message too');
  assert.equal(stripText([]), '');
});

test('there is one of each card, and a strip stays short', () => {
  const two = build('i-want', 'more');
  assert.ok(!canAdd(two, card('more')));
  assert.equal(addCard(two, card('more')), two);
  assert.ok(canAdd(two.slice(0, -1), card('more')), 'a card taken off can be used again');
  const full = build('i-want', 'more', 'water', 'help');
  assert.equal(full.length, MAX_CARDS);
  assert.ok(!canAdd(full, card('eat')));
  assert.equal(addCard(full, card('eat')), full);
});

test('a given strip fills the space without overflowing it, on phones, tablets and wide screens', () => {
  assert.deepEqual(fitCards(2, 1000, 700, 12).cols, 2, 'side by side on a wide screen');
  assert.deepEqual(fitCards(2, 330, 700, 12).cols, 1, 'one above the other on a phone');
  for (const [w, h] of [[288, 440], [330, 700], [736, 900], [1000, 650], [640, 230]]) {
    for (let n = 1; n <= MAX_CARDS; n++) {
      const { cols, card: size } = fitCards(n, w, h, 12);
      const rows = Math.ceil(n / cols);
      assert.ok(size >= 100, `${n} cards in ${w}x${h}: ${size}`);
      assert.ok(cols * size + 12 * (cols - 1) <= w && rows * size * CARD_RATIO + 12 * (rows - 1) <= h, `${n} cards in ${w}x${h}`);
    }
  }
  assert.equal(fitCards(2, 0, 0, 12).card, 0, 'nothing is drawn before the space is known');
});

test('the old behavior decks are gone, and the picture board is not a deck of flashcards', () => {
  for (const id of ['okay-behaviors', 'not-okay-behaviors', 'picture-board']) {
    assert.ok(!CATALOG.some((d) => d.id === id), id);
    assert.ok(!isFlashcardDeckId(id), id);
  }
  assert.ok(isFlashcardDeckId('asl') && isFlashcardDeckId('asl-alphabet'));
  assert.deepEqual(searchCatalog('pillow'), []);
});

const KEPT = ['squeeze-pillow', 'press-hands', 'ask-break', 'deep-breaths'];
const REMOVED = ['gentle-hands', 'quiet-voice', 'wait-turn', 'sit-down', 'share', 'feet-on-floor', 'walking-feet', 'listen'];
const NOT_OKAY = ['hitting', 'kicking', 'pushing', 'throwing', 'yelling', 'grabbing', 'biting', 'spitting', 'running-away', 'breaking-things'];
const OLD_REFS = [
  ...[...REMOVED, ...KEPT].map((id) => ({ deck: 'okay-behaviors', id })),
  ...NOT_OKAY.map((id) => ({ deck: 'not-okay-behaviors', id })),
];

test('sets saved with cards of the old behavior decks load unchanged; the kept cards play and the others are skipped', () => {
  const saved: MySet = {
    ...addFromDecks(createMySet('Old'), [catalogCard('asl', 'water')!]),
    cards: [
      ...OLD_REFS.map((ref) => ({ key: `${ref.deck}/${ref.id}`, type: 'deck' as const, ...ref })),
      { key: 'w', type: 'deck', deck: 'asl', id: 'water' },
    ],
  };
  const before = JSON.parse(JSON.stringify([saved]));
  assert.deepEqual(sanitizeMySets(before), [saved], 'nothing is dropped or rewritten');
  assert.deepEqual(playableCards(saved.cards, {}).map((c) => c.key), [...KEPT.map((id) => `okay-behaviors/${id}`), 'w']);
  for (const id of KEPT) {
    const found = catalogCard('okay-behaviors', id)!;
    assert.equal(found.id, id);
    assert.equal(catalogDeck(found.deck)!.title, 'Picture board');
  }
  assert.equal(setIcon({ ...saved, cards: saved.cards.filter((c) => c.key.startsWith('not-okay')) }), '⭐');
  assert.equal(setIcon({ ...saved, cards: saved.cards.filter((c) => c.key === 'okay-behaviors/ask-break') }), '🙏');
});

test('needs-practice notes on old behavior cards are kept; the kept cards are listed and can be practiced', () => {
  const raw = OLD_REFS.map((ref, i) => ({ ...ref, times: [i + 1] }));
  const marks = sanitizeMarks(JSON.parse(JSON.stringify(raw)));
  assert.deepEqual(marks, raw);
  const groups = practiceGroups(marks, []);
  assert.deepEqual(groups.map((g) => g.title), ['Picture board']);
  assert.deepEqual(groups[0].cards.map((c) => c.ref.id).sort(), [...KEPT].sort());
  assert.equal(playableCards(practiceSet(groups).cards, {}).length, KEPT.length);
  assert.equal(clearMark(marks, groups[0].cards[0].ref).length, marks.length - 1, 'a listed note can be cleared');
});
