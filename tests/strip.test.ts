/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { mix } from '@/lib/color';
import { homeParts, isPhone, moreItems } from '@/lib/home-parts';
import { builtInSets } from '@/lib/sets';
import { ARROW_ROW, layoutStrip, LINE_HEIGHT, PICTURE, screenAt, screenOf, WIDE_BAR, type Strip } from '@/lib/strip';
import type { MySet } from '@/lib/types';

// Read as text: the theme itself needs React Native.
const theme = readFileSync('src/constants/theme.ts', 'utf8');
const themeColor = (name: string) => new RegExp(`${name}: '(#\\w{6})'`).exec(theme)![1];

const PROFILE = { id: 'p', name: 'Learner 1', avatar: '🌟' };
const home = (sets = 0, name = (i: number) => `Set ${i}`, phone = false) =>
  homeParts({
    builtIn: builtInSets(),
    customSets: Array.from({ length: sets }, (_, i): MySet => ({ id: `s${i}`, name: name(i), cards: [], updatedAt: 0 })),
    profile: PROFILE,
    phone,
  });
/** Window sizes, among them phones on their side, Safari with its bars, and some in between. */
const WINDOWS = [
  [390, 844], [390, 664], [320, 568], [844, 390], [768, 1024], [1280, 640], [1366, 768], [1440, 900], [1536, 730], [1920, 1080],
  [2560, 1440], [360, 640], [412, 915], [430, 740], [540, 720], [599, 800], [601, 800], [667, 375], [700, 700], [568, 320], [900, 600], [1024, 768], [1100, 1300],
];
/** The strip in a window: what the bar leaves of it. */
const stripIn = (w: number, h: number, { sets = 0, text = 1, name = undefined as ((i: number) => string) | undefined } = {}) =>
  layoutStrip(home(sets, name, isPhone(w, h)), w, h - (w < WIDE_BAR ? 72 + ARROW_ROW : w < 900 ? 80 : 88), text);
const everyStrip = WINDOWS.flatMap(([w, h]) =>
  [0, 1, 2, 3, 7, 20].flatMap((sets) => [1, 1.3, 2].map((text) => ({ name: `${w}x${h}, ${sets} sets, text x${text}`, w, h, text, strip: stripIn(w, h, { sets, text }) }))),
);

const luminance = (hex: string) =>
  [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return sum + k * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);
const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

/** The most a place covers: a button with its label, or a title. */
const boxOf = (p: Strip['screens'][number]['places'][number]) => ({
  left: p.x, right: p.x + p.width, top: p.y, bottom: p.y + p.size + (p.label?.height ?? 0),
});

/** Names of 60 characters, as short and long words, and one without any space. */
const LONG_NAMES = [
  'Things we need to pack in the bag for the morning at school!',
  'Grandmother, grandfather, neighbours, babysitters, therapist',
  'Communication Transportation Congratulations Responsibility!',
  'a'.repeat(60),
];
const longStrips = WINDOWS.flatMap(([w, h]) =>
  [1, 4].flatMap((sets) => [1, 1.3, 2].map((text) => ({
    name: `${w}x${h}, ${sets} long sets, text x${text}`, w, h, text,
    strip: stripIn(w, h, { sets, text, name: (i) => LONG_NAMES[i] }),
  }))),
);

test('at rest nothing is cut off and nothing overlaps, in any window, with large text, long names and many sets', () => {
  for (const { name, w, strip } of [...everyStrip, ...longStrips]) {
    for (const [i, { places }] of strip.screens.entries()) {
      const boxes = places.map((p) => boxOf(p));
      for (const [n, a] of boxes.entries()) {
        const what = `${name}: ${places[n].key} on screen ${i + 1}`;
        assert.ok(a.left >= 8 && a.right <= w - 8, `${what} sideways`);
        assert.ok(a.top >= 8 && a.bottom <= strip.height - 8, `${what} up and down`);
        for (const b of boxes.slice(n + 1)) {
          assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, `${what} overlaps`);
        }
      }
    }
  }
});

test('the strip never needs to scroll up and down', () => {
  for (const [w, h] of WINDOWS) {
    const bar = w < WIDE_BAR ? 72 + ARROW_ROW : w < 900 ? 80 : 88;
    assert.equal(stripIn(w, h).height, h - bar, `${w}x${h}`);
  }
  // A window too small for one item with large text: that is the only time.
  assert.ok(layoutStrip(home(), 320, 200, 2).height > 200);
});

test('every item is on the strip once and in order, and every part starts on a new screen with its title', () => {
  for (const { name, w, h, strip } of everyStrip) {
    const parts = home(Number(/, (\d+) sets/.exec(name)![1]), undefined, isPhone(w, h));
    const keys = strip.screens.flatMap((s) => s.places.map((p) => p.key));
    assert.deepEqual(keys, parts.flatMap((p) => [`${p.id}/title`, ...p.items.map((i) => i.key)]), name);
    for (const { id } of parts) assert.ok(strip.screens.some((s) => s.partId === id && s.places[0].key === `${id}/title`), name);
  }
});

test('room is shared evenly across a wide screen', () => {
  for (const [w, h] of [[844, 390], [1280, 640], [1440, 900], [1920, 1080]]) {
    for (const { places } of stripIn(w, h).screens) {
      const edges = [0, ...places.flatMap((p) => [p.x, p.x + p.width]), w];
      const gaps = edges.filter((_, i) => i % 2).map((x, i) => x - edges[i * 2]);
      assert.ok(Math.max(...gaps) - Math.min(...gaps) < 1, `${w}x${h}: ${gaps}`);
    }
  }
});

test('pictures keep their size, and every button is a 64 px target', () => {
  const main = (w: number, h: number) => PICTURE * stripIn(w, h).screens[0].places[1].size;
  for (const [w, h, size] of [[390, 844, 125], [320, 568, 97], [844, 390, 115], [768, 1024, 188], [1440, 900, 197], [2560, 1440, 257]]) {
    assert.ok(main(w, h) <= size + 1.5, `${w}x${h}: ${main(w, h)} is larger than ${size}`);
    assert.ok(main(w, h) >= size * 0.98, `${w}x${h}: ${main(w, h)} is smaller than ${size}`);
  }
  for (const { name, strip } of [...everyStrip, ...longStrips]) for (const s of strip.screens) for (const p of s.places) assert.ok(p.title || p.size >= 64, name);
});

test('no screen is left with a single item when its part could be shared out more evenly', () => {
  const counts = (sets: number) => stripIn(390, 844, { sets }).screens.filter((s) => s.partId === 'sets').map((s) => s.places.length);
  assert.deepEqual(counts(3), [2, 2]);
  assert.deepEqual(counts(2), [3]);
  assert.ok(counts(7).every((n) => n >= 2));
});

test('a place on the strip is found again in another window, and a moving strip is on the nearest screen', () => {
  for (const { name, w, strip } of everyStrip) {
    for (const [i, s] of strip.screens.entries()) {
      for (const p of s.places) assert.equal(screenOf(strip, p.key), i, name);
      assert.equal(screenAt(strip, i * w), i);
      assert.equal(screenAt(strip, i * w + w * 0.4), i);
    }
    assert.equal(screenAt(strip, -50), 0);
    assert.equal(screenAt(strip, 1e6), strip.screens.length - 1);
  }
  assert.equal(screenOf(stripIn(390, 844), 'deleted'), -1);
});

/** Lines a name takes in a wide bold font (0.68 of the font size per letter), a word longer than a line being broken. */
const linesOf = (text: string, letters: number) => {
  const lines = [''];
  for (let word of text.split(' ')) {
    if (lines.at(-1) && lines.at(-1)!.length + 1 + word.length <= letters) lines.push(`${lines.pop()} ${word}`);
    else {
      if (lines.at(-1)) lines.push('');
      for (; word.length > letters; word = word.slice(letters)) lines.splice(-1, 1, word.slice(0, letters), '');
      lines.splice(-1, 1, word);
    }
  }
  return lines.length;
};

test('a name of 60 characters is whole, at 15 px or more and on four lines at most, also with large text', () => {
  const required = longStrips.filter(({ w, h }) => (w === 320 && h === 568) || (w === 844 && h === 390) || (w === 390 && h === 844) || (w === 568 && h === 320));
  assert.equal(required.length, 24);
  for (const { name, text, strip } of required) {
    for (const p of strip.screens.flatMap((s) => s.places)) {
      const at = /^s(\d)$/.exec(p.key);
      if (!at) continue;
      const { font, lines, height } = p.label!;
      const drawn = font * text;
      const what = `${name}: ${LONG_NAMES[Number(at[1])]}`;
      assert.ok(drawn >= 15 - 1e-6 && lines <= 4, what);
      assert.ok(linesOf(LONG_NAMES[Number(at[1])], Math.floor(p.width / (drawn * 0.68) + 1e-6)) <= lines, what);
      assert.ok(lines * drawn * LINE_HEIGHT <= height, what);
    }
  }
});

test('the widest short names are whole on their line, in any window and with large text', () => {
  // Width at font size 1 in DejaVu Sans Bold, the widest usual system font, as measured in Chrome.
  const widths: Record<string, number> = { numbers: 5.073, math: 2.86 };
  for (const { name, text, strip } of everyStrip) {
    for (const p of strip.screens.flatMap((s) => s.places)) {
      if (p.key in widths) assert.ok(widths[p.key] * p.label!.font * text <= p.width, `${name}: ${p.key}`);
    }
  }
});

test('names in capitals and with many wide letters are whole, in any window and with large text', () => {
  // Widths at font size 1 in DejaVu Sans Bold, as measured in Chrome.
  const widths: Record<string, number> = {
    ' ': 0.348, A: 0.774, C: 0.734, D: 0.83, E: 0.683, G: 0.821, H: 0.837, I: 0.372, M: 0.995, N: 0.837, O: 0.85, P: 0.733, R: 0.77,
    S: 0.72, T: 0.682, U: 0.812, W: 1.103, Y: 0.724, a: 0.675, d: 0.716, e: 0.678, m: 1.042, n: 0.712, o: 0.687, y: 0.652,
  };
  const widthOf = (s: string) => [...s].reduce((sum, letter) => sum + widths[letter], 0);
  const names = ['MOMMY AND ME', 'mommy and me', 'GOOD MORNING WORDS', 'MORNING ROUTINE', 'SUMMER CAMP WITH GRANDMA AND SAM'];
  for (const [w, h] of WINDOWS) for (const text of [1, 1.3, 2]) {
    const strip = stripIn(w, h, { sets: names.length, text, name: (i) => names[i] });
    for (const [i, name] of names.entries()) {
      const { width, label } = strip.screens.flatMap((s) => s.places).find((p) => p.key === `s${i}`)!;
      const room = width / (label!.font * text) + 1e-6;
      const what = `${w}x${h}, text x${text}: ${name}`;
      const lines = [''];
      for (const word of name.split(' ')) {
        assert.ok(widthOf(word) <= room, `${what}, ${word} is broken`);
        const longer = `${lines.at(-1)} ${word}`.trim();
        if (widthOf(longer) <= room) lines.splice(-1, 1, longer);
        else lines.push(word);
      }
      assert.ok(lines.length <= label!.lines, what);
    }
  }
});

test('a long name shrinks only its own picture, and short names keep theirs', () => {
  const sizes = (name: (i: number) => string) =>
    stripIn(320, 568, { sets: 3, name }).screens.flatMap((s) => s.places).filter((p) => /^s\d$/.test(p.key)).map((p) => p.size);
  const short = sizes((i) => `Set ${i}`);
  const mixed = sizes((i) => (i === 1 ? LONG_NAMES[0] : `Set ${i}`));
  assert.ok(mixed[1] < short[1]);
  assert.deepEqual([mixed[0], mixed[2]], [short[0], short[2]]);
});

test('an extremely long name still leaves everything else whole', () => {
  for (const [w, h] of WINDOWS) {
    const strip = stripIn(w, h, { sets: 1, name: () => 'word '.repeat(200) });
    const place = strip.screens.flatMap((s) => s.places).find((p) => p.key === 's0')!;
    assert.ok(place.size >= 64 && place.label!.lines <= 4 && place.x >= 8 && place.x + place.width <= w - 8, `${w}x${h}`);
  }
});

test('home keeps the order of its parts, and leaves out My sets when there are none', () => {
  assert.deepEqual(home().map((p) => p.id), ['letters', 'numbers', 'cards', 'signs', 'profile']);
  assert.deepEqual(home(2).map((p) => p.id), ['letters', 'numbers', 'cards', 'signs', 'sets', 'profile']);
  assert.deepEqual(home(2)[4].items.map((i) => i.label), ['Set 0', 'Set 1']);
  const keys = home(2).flatMap((p) => p.items.map((i) => i.key));
  assert.equal(new Set(keys).size, keys.length);
});

test('on a phone, upright or on its side, the strip holds only learning activities and the menu the rest', () => {
  for (const [w, h] of [[320, 568], [390, 844], [411, 1006], [480, 1040], [844, 390], [932, 430], [1040, 480]]) assert.ok(isPhone(w, h), `${w}x${h}`);
  for (const [w, h] of [[768, 1024], [1024, 768], [1280, 800], [1093, 510], [1280, 580]]) assert.ok(!isPhone(w, h), `${w}x${h}`);
  assert.deepEqual(home(2, undefined, true), home(2).slice(0, -1));
  const menu = moreItems(PROFILE);
  assert.deepEqual(home().at(-1)!.items, menu);
  assert.deepEqual(menu.map((i) => [i.menuTitle ?? i.label, i.href]), [['Profile', '/profiles'], ['Edit sets', '/caregiver'], ['Credits', '/credits']]);
  assert.deepEqual([menu[0].label, menu[0].icon], [PROFILE.name, PROFILE.avatar]);
});

test('text is readable (WCAG AA) on every board color and where two of them meet', () => {
  for (const parts of [home(), home(1)]) for (const [i, part] of parts.entries()) {
    assert.ok(contrast(part.tint, part.board) >= 4.5, `${part.id} title`);
    assert.ok(contrast(themeColor('ink'), part.tint) >= 4.5, `${part.id} in the bar`);
    for (const amount of [0, 0.25, 0.5, 0.75]) {
      const board = mix(part.board, parts[i + 1]?.board ?? part.board, amount);
      assert.ok(contrast(themeColor('chalk'), board) >= 4.5, `label on ${board}`);
      assert.ok(contrast(themeColor('accent'), board) >= 3, `focus ring on ${board}`);
    }
  }
});
