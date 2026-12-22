/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { mix } from '@/lib/color';
import { homeParts } from '@/lib/home-parts';
import { builtInSets } from '@/lib/sets';
import { anchorAt, centerOn, fitLabel, layoutStrip, offsetOf, pageOffset, partAt, PICTURE, type Strip } from '@/lib/strip';
import type { MySet } from '@/lib/types';

// Read as text: the theme itself needs React Native.
const theme = readFileSync('src/constants/theme.ts', 'utf8');
const themeColor = (name: string) => new RegExp(`${name}: '(#\\w{6})'`).exec(theme)![1];

const home = (sets = 0) =>
  homeParts({
    builtIn: builtInSets(),
    customSets: Array.from({ length: sets }, (_, i): MySet => ({ id: `s${i}`, name: `Set ${i}`, cards: [], updatedAt: 0 })),
    profile: { id: 'p', name: 'Learner 1', avatar: '🌟' },
  });
/** The strip's view at each screen size: the screen without the bar. */
const VIEWS = { phone: [390, 772], small: [320, 496], side: [844, 318], tablet: [768, 952], desktop: [1440, 812], wide: [2560, 1352] };
const views = Object.entries(VIEWS).map(([name, [w, h]]) => ({ name, w, h, strip: layoutStrip(home(), w, h) }));

const luminance = (hex: string) =>
  [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return sum + k * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);
const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

/** Every place, its label included, is on the strip, and no two buttons touch. */
function assertFits(strip: Strip, name: string) {
  const buttons = strip.places.filter((p) => !p.title);
  for (const p of strip.places) {
    assert.ok(p.x >= 0 && p.x + p.width <= strip.width, `${name}: ${p.key} sideways`);
    assert.ok(p.y >= 0 && p.y + p.size + (p.title ? 0 : strip.labelHeight) <= strip.height, `${name}: ${p.key} up and down`);
  }
  for (const [i, a] of buttons.entries()) {
    for (const b of buttons.slice(i + 1)) {
      const apart = Math.hypot(a.x + a.width / 2 - b.x - b.width / 2, a.y + a.size / 2 - b.y - b.size / 2);
      assert.ok(apart > (a.size + b.size) / 2 + 6, `${name}: ${a.key} and ${b.key} touch`);
    }
  }
}

test('the strip fills every screen without scrolling up and down', () => {
  for (const { name, w, h, strip } of views) {
    assert.equal(strip.height, h, name);
    assert.ok(strip.width > w, name);
    assertFits(strip, name);
  }
});

test('pictures are about twice the old 60 px on phones, and larger on a computer', () => {
  const picture = (name: string) => PICTURE * Math.max(...views.find((v) => v.name === name)!.strip.places.filter((p) => !p.title).map((p) => p.size));
  assert.ok(picture('small') >= 95 && picture('phone') >= 120 && picture('phone') <= 135);
  assert.ok(picture('desktop') > 180 && picture('desktop') < 812 / 4);
});

test('only a few items are in view at once', () => {
  for (const { name, w, strip } of views) {
    for (let x = 0; x <= strip.width - w; x += 20) {
      const whole = strip.places.filter((p) => !p.title && p.x >= x && p.x + p.width <= x + w).length;
      assert.ok(whole <= 4, `${name}: ${whole} at ${x}`);
    }
  }
});

test('large text makes the buttons smaller, and the strip taller only when that is not enough', () => {
  const large = layoutStrip(home(), 320, 496, 2);
  assert.ok(large.labelHeight > views[1].strip.labelHeight * 1.4);
  assert.ok(large.places[1].size < views[1].strip.places[1].size);
  assert.equal(large.height, 496);
  assertFits(large, 'large text');
  const short = layoutStrip(home(), 320, 420, 2);
  assert.ok(short.height > 420);
  assertFits(short, 'large text on a short screen');
  assert.equal(layoutStrip(home(), 390, 772, 2).height, 772);
});

test('the bar can reach every part, and lights it up', () => {
  for (const { name, w, strip } of views) {
    for (const { id, x } of strip.starts) assert.equal(partAt(strip, Math.min(x, strip.width - w), w), id, `${name}: ${id}`);
    assert.equal(partAt(strip, 0, w), 'letters');
  }
});

test('next and previous reach both ends, and skip nothing', () => {
  for (const { name, w, strip } of [...views, { name: 'many sets', w: 1440, strip: layoutStrip(home(20), 1440, 812) }]) {
    for (const [from, end, direction] of [[0, strip.width - w, 1], [strip.width - w, 0, -1]] as const) {
      let x: number = from;
      for (let n = 0; x !== end; n++) {
        const next = pageOffset(strip, x, w, direction);
        assert.ok(n < 60 && (next - x) * direction > 0 && Math.abs(next - x) <= w * 1.2, name);
        x = next;
      }
    }
  }
});

test('a place on the strip survives turning the phone and adding a set', () => {
  const [phone, , side] = views;
  for (const p of phone.strip.places) {
    const x = centerOn(phone.strip, p.key, phone.w);
    const anchor = anchorAt(phone.strip, x, phone.w);
    assert.equal(offsetOf(phone.strip, anchor, phone.w), x);
    const turned = offsetOf(side.strip, anchor, side.w);
    const there = side.strip.places.find((q) => q.key === anchor.key)!;
    assert.ok(there.x + there.width > turned && there.x < turned + side.w, p.key);
  }
  // The place can be gone, such as a deleted set.
  const gone = anchorAt(layoutStrip(home(3), 390, 772), 2200, 390);
  const x = offsetOf(phone.strip, { ...gone, key: 'deleted' }, 390);
  assert.ok(x >= 0 && x <= phone.strip.width - 390);
});

test('names shrink to fit instead of being cut off', () => {
  assert.equal(fitLabel('Math', 180, 30), 30);
  assert.ok(fitLabel('Things for the morning', 180, 30) < 30);
  assert.ok(fitLabel('Math', 180, 30, 2) * 2 >= 30);
});

test('home always has the same parts, and an empty My sets offers to make one', () => {
  const ids = ['letters', 'numbers', 'cards', 'signs', 'sets', 'profile'];
  assert.deepEqual(home().map((p) => p.id), ids);
  assert.deepEqual(home(2).map((p) => p.id), ids);
  assert.deepEqual(home()[4].items.map((i) => i.href), ['/caregiver']);
  assert.deepEqual(home(2)[4].items.map((i) => i.label), ['Set 0', 'Set 1']);
  const keys = home(2).flatMap((p) => p.items.map((i) => i.key));
  assert.equal(new Set(keys).size, keys.length);
});

test('text is readable (WCAG AA) on every board color and where two of them meet', () => {
  const parts = home();
  for (const [i, part] of parts.entries()) {
    assert.ok(contrast(part.tint, part.board) >= 4.5, `${part.id} title`);
    assert.ok(contrast(themeColor('ink'), part.tint) >= 4.5, `${part.id} in the bar`);
    for (const amount of [0, 0.25, 0.5, 0.75]) {
      const board = mix(part.board, parts[i + 1]?.board ?? part.board, amount);
      assert.ok(contrast(themeColor('chalk'), board) >= 4.5, `label on ${board}`);
      assert.ok(contrast(themeColor('accent'), board) >= 3, `focus ring on ${board}`);
    }
  }
});
