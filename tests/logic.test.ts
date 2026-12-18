/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ANIMALS, COLOR_OBJECTS, FOOD, THEMES } from '@/data/themes';
import { countPhrase, numberBackText, numberCards } from '@/lib/numbers';
import {
  DECK_SIZE,
  EASY_ADD_MAX,
  EASY_SUB_MAX,
  equationText,
  problemText,
  makeDeck,
  makeProblem,
  MATH_OBJECTS,
  MAX_RESULT,
} from '@/lib/math';
import { deckKeyAction, isEditableTarget } from '@/lib/deck-keys';
import { cardOrder } from '@/lib/shuffle';
import { addPicture, builtInSets, cardsFromTheme, createCustomSet, LETTERS, sanitizeSets } from '@/lib/sets';
import { MAX_PICTURES } from '@/lib/types';

test('built-in alphabet themes cover A-Z with 1-3 pictures each', () => {
  for (const theme of [ANIMALS, FOOD]) {
    for (const letter of LETTERS) {
      const entries = theme.entries[letter];
      assert.ok(entries && entries.length >= 1 && entries.length <= MAX_PICTURES, `${theme.id} ${letter}`);
    }
  }
  const colorCards = cardsFromTheme(COLOR_OBJECTS);
  assert.equal(colorCards.length, 11);
  assert.equal(colorCards[0].word, 'Red');
  assert.equal(builtInSets().length, THEMES.length);
});

test('a card never holds more than three pictures', () => {
  let card = createCustomSet('Test', 'animals').cards[0];
  for (let i = 0; i < 5; i++) card = addPicture(card, { emoji: '⭐', label: 'Star' });
  assert.equal(card.pictures.length, MAX_PICTURES);
});

test('sanitizeSets drops junk and trims oversize cards', () => {
  const set = createCustomSet('Keep', 'food');
  const big = { ...set, cards: [{ ...set.cards[0], pictures: new Array(6).fill(set.cards[1].pictures[0]) }] };
  const out = sanitizeSets([null, { id: 1 }, big]);
  assert.equal(out.length, 1);
  assert.equal(out[0].cards[0].pictures.length, MAX_PICTURES);
});

test('math cards stay within 0-10 and the numbers match the pictures', () => {
  for (const mode of ['add', 'subtract', 'mixed'] as const) {
    for (let i = 0; i < 500; i++) {
      const p = makeProblem(mode, 'hard');
      assert.equal(p.answer, p.op === 'add' ? p.a + p.b : p.a - p.b);
      assert.ok(p.answer >= 0 && p.answer <= MAX_RESULT);
      assert.ok(p.a >= 1 && p.b >= 1 && p.a <= MAX_RESULT && p.b <= MAX_RESULT);
      if (mode !== 'mixed') assert.equal(p.op, mode);
    }
  }
  const deck = makeDeck('mixed', 'hard');
  assert.equal(deck.length, DECK_SIZE);
  assert.equal(new Set(deck.map((p) => `${p.op}:${p.a}:${p.b}`)).size, DECK_SIZE);
  const apple = MATH_OBJECTS[0];
  assert.equal(equationText({ op: 'add', a: 2, b: 1, answer: 3, object: apple }), '( 2 + 1 = 3 )');
  assert.equal(equationText({ op: 'subtract', a: 3, b: 1, answer: 2, object: apple }), '( 3 − 1 = 2 )');
  assert.equal(problemText({ op: 'add', a: 2, b: 1, answer: 3, object: apple }), '2 apples plus 1 apple.');
});

test('numbers deck counts 1-10 with a different object on each card', () => {
  const cards = numberCards();
  assert.deepEqual(cards.map((c) => c.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(new Set(cards.map((c) => c.object.emoji)).size, cards.length);
  assert.equal(countPhrase(cards[0]), 'one apple');
  assert.equal(countPhrase(cards[2]), 'three cherries');
  assert.equal(numberBackText(cards[2]), '3. three cherries.');
});

test('easy math: adding 1-4 and 1-4, taking away from 5 or less, smallest first', () => {
  for (let i = 0; i < 300; i++) {
    const add = makeProblem('add', 'easy');
    assert.ok(add.a >= 1 && add.a <= EASY_ADD_MAX && add.b >= 1 && add.b <= EASY_ADD_MAX);
    const sub = makeProblem('subtract', 'easy');
    assert.ok(sub.a <= EASY_SUB_MAX && sub.b <= sub.a && sub.answer >= 0);
  }
  for (const mode of ['add', 'subtract', 'mixed'] as const) {
    const deck = makeDeck(mode, 'easy');
    assert.equal(deck.length, DECK_SIZE);
    const sizes = deck.map((p) => (p.op === 'add' ? p.answer : p.a));
    assert.deepEqual(sizes, [...sizes].sort((x, y) => x - y), `${mode} deck runs small to big`);
  }
});

test('shuffle keeps every card once; off means the normal order', () => {
  assert.deepEqual(cardOrder(5, false), [0, 1, 2, 3, 4]);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const mixed = cardOrder(26, true, rand);
  assert.deepEqual([...mixed].sort((x, y) => x - y), Array.from({ length: 26 }, (_, i) => i));
  assert.notDeepEqual(mixed, cardOrder(26, false));
});

test('food theme: B has a burrito (no bread), H has a hamburger', () => {
  const labels = (k: string) => FOOD.entries[k].map((x) => x.label);
  assert.ok(labels('B').includes('Burrito'));
  assert.ok(!labels('B').includes('Bread'));
  assert.ok(labels('H').includes('Hamburger'));
  for (const k of ['B', 'H']) assert.ok(FOOD.entries[k].length <= MAX_PICTURES);
});

test('deck keyboard shortcuts follow the arrow buttons\' limits', () => {
  const c = { typing: false, modifier: false, index: 0, count: 5, finished: false };
  assert.equal(deckKeyAction('ArrowLeft', c), null); // first card: previous is disabled
  assert.equal(deckKeyAction('ArrowLeft', { ...c, index: 2 }), 'previous');
  assert.equal(deckKeyAction('ArrowRight', c), 'next');
  assert.equal(deckKeyAction('ArrowRight', { ...c, index: 4 }), 'next'); // last card: goes to "All done"
  assert.equal(deckKeyAction(' ', c), 'flip');
  assert.equal(deckKeyAction(' ', { ...c, typing: true }), null);
  assert.equal(deckKeyAction('ArrowRight', { ...c, typing: true }), null);
  assert.equal(deckKeyAction('ArrowRight', { ...c, modifier: true }), null);
  assert.equal(deckKeyAction('ArrowRight', { ...c, finished: true }), null);
  assert.equal(deckKeyAction('a', c), null);
  assert.ok(isEditableTarget({ tagName: 'input' }));
  assert.ok(isEditableTarget({ tagName: 'DIV', isContentEditable: true }));
  assert.ok(!isEditableTarget({ tagName: 'DIV' }));
  assert.ok(!isEditableTarget(null));
});
