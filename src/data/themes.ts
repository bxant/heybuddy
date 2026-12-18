import type { Theme, ThemeEntry } from '@/lib/types';

/*
 * Built-in themes. Pictures are Unicode emoji rendered by the device's own
 * emoji font, so the app works fully offline with no bundled image files.
 * See CREDITS.md.
 */

const e = (emoji: string, label: string): ThemeEntry => ({ emoji, label });

export const ANIMALS: Theme = {
  id: 'animals',
  name: 'Animals',
  kind: 'alphabet',
  entries: {
    A: [e('🐜', 'Ant'), e('🐊', 'Alligator')],
    B: [e('🐻', 'Bear'), e('🐝', 'Bee'), e('🦋', 'Butterfly')],
    C: [e('🐱', 'Cat'), e('🐄', 'Cow'), e('🦀', 'Crab')],
    D: [e('🐶', 'Dog'), e('🦆', 'Duck'), e('🐬', 'Dolphin')],
    E: [e('🐘', 'Elephant')],
    F: [e('🐸', 'Frog'), e('🐟', 'Fish'), e('🦊', 'Fox')],
    G: [e('🦒', 'Giraffe'), e('🐐', 'Goat'), e('🦍', 'Gorilla')],
    H: [e('🐴', 'Horse'), e('🦛', 'Hippo'), e('🦔', 'Hedgehog')],
    I: [e('🦎', 'Iguana')],
    J: [e('🐆', 'Jaguar')],
    K: [e('🦘', 'Kangaroo'), e('🐨', 'Koala')],
    L: [e('🦁', 'Lion'), e('🐞', 'Ladybug'), e('🦙', 'Llama')],
    M: [e('🐒', 'Monkey'), e('🐭', 'Mouse')],
    N: [e('🪺', 'Nest')],
    O: [e('🐙', 'Octopus'), e('🦉', 'Owl'), e('🦦', 'Otter')],
    P: [e('🐧', 'Penguin'), e('🐷', 'Pig'), e('🐼', 'Panda')],
    Q: [e('🐝', 'Queen bee')],
    R: [e('🐰', 'Rabbit'), e('🦏', 'Rhino')],
    S: [e('🐍', 'Snake'), e('🐌', 'Snail'), e('🦈', 'Shark')],
    T: [e('🐯', 'Tiger'), e('🐢', 'Turtle'), e('🦃', 'Turkey')],
    U: [e('🦄', 'Unicorn')],
    V: [e('🦅', 'Vulture')],
    W: [e('🐋', 'Whale'), e('🐺', 'Wolf'), e('🪱', 'Worm')],
    X: [e('🐠', 'X-ray fish')],
    Y: [e('🐃', 'Yak')],
    Z: [e('🦓', 'Zebra')],
  },
};

export const FOOD: Theme = {
  id: 'food',
  name: 'Food',
  kind: 'alphabet',
  entries: {
    A: [e('🍎', 'Apple'), e('🥑', 'Avocado')],
    B: [e('🍌', 'Banana'), e('🌯', 'Burrito'), e('🫐', 'Blueberries')],
    C: [e('🥕', 'Carrot'), e('🧀', 'Cheese'), e('🍪', 'Cookie')],
    D: [e('🍩', 'Donut')],
    E: [e('🥚', 'Egg'), e('🍆', 'Eggplant')],
    F: [e('🍟', 'Fries')],
    G: [e('🍇', 'Grapes')],
    H: [e('🍔', 'Hamburger'), e('🍯', 'Honey'), e('🌭', 'Hot dog')],
    I: [e('🍦', 'Ice cream')],
    J: [e('🧃', 'Juice')],
    K: [e('🥝', 'Kiwi')],
    L: [e('🍋', 'Lemon'), e('🥬', 'Lettuce')],
    M: [e('🥛', 'Milk'), e('🍈', 'Melon'), e('🍄', 'Mushroom')],
    N: [e('🥜', 'Nuts')],
    O: [e('🍊', 'Orange'), e('🧅', 'Onion'), e('🫒', 'Olive')],
    P: [e('🍕', 'Pizza'), e('🍐', 'Pear'), e('🥞', 'Pancakes')],
    Q: [e('🥧', 'Quiche')],
    R: [e('🍚', 'Rice')],
    S: [e('🍓', 'Strawberry'), e('🥪', 'Sandwich'), e('🍝', 'Spaghetti')],
    T: [e('🍅', 'Tomato'), e('🌮', 'Taco')],
    U: [e('🍜', 'Udon noodles')],
    V: [e('🥗', 'Vegetables')],
    W: [e('🍉', 'Watermelon'), e('🧇', 'Waffle')],
    X: [e('🍪', 'Xmas cookie')],
    Y: [e('🍠', 'Yam')],
    Z: [e('🥒', 'Zucchini')],
  },
};

export const COLOR_OBJECTS: Theme = {
  id: 'color-objects',
  name: 'Things',
  kind: 'colors',
  entries: {
    red: [e('🍎', 'Apple'), e('🚒', 'Fire truck'), e('🍓', 'Strawberry')],
    orange: [e('🍊', 'Orange'), e('🥕', 'Carrot'), e('🎃', 'Pumpkin')],
    yellow: [e('🍌', 'Banana'), e('🌻', 'Sunflower'), e('🐤', 'Chick')],
    green: [e('🐸', 'Frog'), e('🥦', 'Broccoli'), e('🍀', 'Clover')],
    blue: [e('🫐', 'Blueberries'), e('🐳', 'Whale'), e('🧢', 'Cap')],
    purple: [e('🍇', 'Grapes'), e('🍆', 'Eggplant'), e('💜', 'Heart')],
    pink: [e('🐷', 'Pig'), e('🌸', 'Blossom'), e('🦩', 'Flamingo')],
    brown: [e('🐻', 'Bear'), e('🍫', 'Chocolate'), e('🌰', 'Chestnut')],
    black: [e('🎱', 'Ball'), e('🕷️', 'Spider'), e('🎩', 'Hat')],
    white: [e('☁️', 'Cloud'), e('⛄', 'Snowman'), e('🥛', 'Milk')],
    gray: [e('🐘', 'Elephant'), e('🪨', 'Rock'), e('🐺', 'Wolf')],
  },
};

export const THEMES: Theme[] = [ANIMALS, FOOD, COLOR_OBJECTS];

export const THEME_BY_ID: Record<string, Theme> = Object.fromEntries(THEMES.map((t) => [t.id, t]));

/** Every built-in picture, de-duplicated, for the caregiver picture gallery. */
export function galleryEntries(): ThemeEntry[] {
  const seen = new Set<string>();
  const out: ThemeEntry[] = [];
  for (const theme of THEMES) {
    for (const list of Object.values(theme.entries)) {
      for (const entry of list) {
        const k = entry.emoji + entry.label;
        if (!seen.has(k)) {
          seen.add(k);
          out.push(entry);
        }
      }
    }
  }
  return out;
}
