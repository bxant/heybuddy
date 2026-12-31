import type { Href } from 'expo-router';

import { resolveSet } from '@/lib/practice';
import type { Profile } from '@/lib/profiles';
import { setIcon } from '@/lib/set-icon';
import type { ItemSize } from '@/lib/strip';
import type { CardSet, MySet } from '@/lib/types';

export type HomeItem = {
  key: string;
  icon: string;
  /** One short label under the picture. */
  label: string;
  /** Spoken by screen readers. */
  a11y: string;
  /** A line above the label in the menu, where the label alone doesn't say what it opens. */
  menuTitle?: string;
  href: Href;
  size: ItemSize;
};

export type HomePart = {
  id: string;
  /** Name in the bar at the bottom. */
  name: string;
  /** Its picture in the bar. */
  icon: string;
  /** Title on the strip, one string for each line. */
  title: string[];
  /** Board color, flowing into the next part's. UI.chalk and `tint` must be readable on it (tests/strip.test.ts). */
  board: string;
  /** Color of the part's title and round buttons. */
  tint: string;
  items: HomeItem[];
};

const THEME_ICONS: Record<string, string> = { animals: '🐶', food: '🍎' };

const item = (key: string, icon: string, label: string, a11y: string, href: Href, size: ItemSize = 'normal'): HomeItem => ({
  key, icon, label, a11y, href, size,
});

/** A phone: upright, narrower than `side` at any height; on its side, lower than `side` and narrower than `length`. */
const PHONE = { side: 600, length: 1050 };
export const isPhone = (width: number, height: number) =>
  width < PHONE.side || (height < PHONE.side && width < PHONE.length);

/** What is not a learning activity: the last part of the strip, or on a phone the menu (src/components/home-menu.tsx). */
export function moreItems(profile: Profile): HomeItem[] {
  return [
    { ...item('profile', profile.avatar, profile.name, `Profile: ${profile.name}. Change learner`, '/profiles'), menuTitle: 'Profile' },
    item('edit-sets', '✏️', 'Edit sets', 'Make and edit card sets', '/caregiver', 'quiet'),
    item('credits', '❤️', 'Credits', 'Credits: who made the pictures, clips and app', '/credits', 'quiet'),
  ];
}

type Home = { builtIn: CardSet[]; customSets: MySet[]; profile: Profile; phone: boolean };

/** Everything on the home strip, in order. To add something to home, add an item (or a part) here. */
export function homeParts({ builtIn, customSets, profile, phone }: Home): HomePart[] {
  const letters = builtIn.map((s, i) => {
    const theme = s.name.replace('ABC · ', '');
    return s.kind === 'colors'
      ? item(s.id, '🎨', 'Colors', 'Color cards', `/deck/${s.id}`)
      : item(s.id, THEME_ICONS[s.themeId] ?? '🔤', `ABC ${theme.toLowerCase()}`, `Alphabet cards, ${theme} pictures`, `/deck/${s.id}`, i ? 'normal' : 'main');
  });
  const sets = customSets
    .map((set) => resolveSet(set, customSets))
    .map((s, i) =>
      item(s.id, setIcon(s), s.name, `My set ${s.name}, ${s.cards.length} ${s.cards.length === 1 ? 'card' : 'cards'}`, `/deck/${s.id}`, i ? 'normal' : 'main'),
    );
  return [
    { id: 'letters', name: 'Letters', icon: '🔤', title: ['Letters', '& colors'], board: '#17566B', tint: '#FFE08A', items: letters },
    {
      id: 'numbers', name: 'Numbers', icon: '🍒', title: ['Numbers', '& math'], board: '#1F6A4A', tint: '#D8F3C2',
      items: [
        item('numbers', '🍒', 'Numbers', 'Numbers: counting cards from 1 to 10', '/numbers', 'main'),
        item('math', '🍎', 'Math', 'Math: adding and taking away with pictures', '/math'),
      ],
    },
    {
      id: 'cards', name: 'Cards', icon: '🙋', title: ['Picture', 'cards'], board: '#6B5B12', tint: '#CDEBFA',
      items: [
        item('picture-cards', '🙋', 'Pictures', 'Picture cards: flashcards of things to ask for', '/cards/picture-cards', 'main'),
        item('ask', '🤲', 'Ask', 'Ask: give a picture to ask for something', '/ask'),
      ],
    },
    {
      id: 'signs', name: 'Signs', icon: '🤟', title: ['Signs', '& Talk'], board: '#93421F', tint: '#FFE3C2',
      items: [
        item('signs', '🤟', 'Signs', 'A S L: sign language cards', '/cards/asl', 'main'),
        item('sign-abc', '🔤', 'Sign ABC', 'A S L alphabet: sign language letters A to Z', '/cards/asl-alphabet'),
        item('talk', '🗣️', 'Talk', 'Talk board: sentences in A S L', '/talk'),
      ],
    },
    ...(sets.length ? [{ id: 'sets', name: 'My sets', icon: '⭐', title: ['My', 'sets'], board: '#7E2C48', tint: '#FFE0E6', items: sets }] : []),
    ...(phone ? [] : [{ id: 'profile', name: 'Profile', icon: profile.avatar, title: ['Profile', '& more'], board: '#2C3F52', tint: '#F7F4EA', items: moreItems(profile) }]),
  ];
}
