/**
 * Where everything sits on the home strip (src/components/home-strip.tsx). The strip scrolls sideways and comes to rest one
 * window at a time, so it is laid out in screens as wide as the window. A screen holds as many whole items as fit, spread
 * evenly: at rest nothing is cut off. Every part starts on a new screen, with its title.
 */

/** How big an item is next to the others: the main one of its part, an ordinary one, or a quiet one for adults. */
export type ItemSize = 'main' | 'normal' | 'quiet';

export type StripPart = { id: string; items: { key: string; label: string; size: ItemSize }[] };

/** How a label is drawn: its font size, the lines it may take and the height kept for it below the button. */
export type Label = { font: number; lines: number; height: number };

export type Place = {
  key: string;
  title: boolean;
  /** Left edge (from the left of its screen), top edge and width, with room for the label. */
  x: number;
  y: number;
  width: number;
  /** Diameter of the round button. For a title, its height. */
  size: number;
  /** Not for a title. */
  label?: Label;
};

export type StripScreen = { partId: string; places: Place[] };

export type Strip = {
  screens: StripScreen[];
  /** Width of one screen. */
  screenWidth: number;
  height: number;
  titleFont: number;
};

const SCALE: Record<ItemSize, number> = { main: 1, normal: 0.88, quiet: 0.74 };
/** Picture width as a part of the round button. */
export const PICTURE = 0.7;
/** The round button as a part of the space it has. The rest is room around it. */
const BUTTON = 5 / 6;
/** The space of the smallest quiet button that is still a 64 px target. */
const MIN_SPACE = 104;
const MAX_SPACE = 440;
/** How far a button stands out, as a part of its size. Its label starts below that. */
export const DEPTH = 0.045;
export const LABEL_GAP = 4;
/** Font size of a label as a part of the space of a button, and the height kept for it in lines (two smaller ones fit). */
const LABEL = 0.125;
const LABEL_LINES = 1.75;
export const LINE_HEIGHT = 1.15;
/** Smallest label as drawn, and the most lines of it. */
const MIN_LABEL = 15;
const MAX_LINES = 4;
/** Average width of a letter of a wide bold system font. */
const LETTER = 0.68;
/** The same for a word by itself, which can have mostly wide letters (Numbers, Math). */
const WORD_LETTER = 0.74;
/** Letters that are clearly wider or narrower than the average, in DejaVu Sans Bold, the widest usual system font. */
const LETTER_WIDTHS = new Map(
  ([
    [1.11, 'W%'],
    [1.05, 'Mm@'],
    [0.93, 'w'],
    [0.875, '&'],
    [0.85, 'DGHNOQU#+<=>~'],
    [0.78, 'ABCKPRVXYZ'],
    [0.72, 'STbdghnopqu'],
    [0.6, 'csz?'],
    [0.5, 'frt()[]-*:;!"'],
    [0.38, " .,'/IJijl"],
  ] as const).flatMap(([width, letters]) => [...letters].map((letter) => [letter, width] as const)),
);
const MIN_TARGET = 64;
/** Width of a label as a part of its button, in a wide and in a tall window. */
const LABEL_WIDTH = { wide: 1.12, tall: 1.25 };
/** Least room between things, and to the edges. */
const GAP = 12;

/** From this width on, the bar under the strip is one row. Below it, the arrows have a row of their own. */
export const WIDE_BAR = 600;
export const ARROW_ROW = 76;

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/**
 * Lay the strip out for a view of `viewW` x `viewH`. `textScale` is how much larger than normal the device draws text;
 * the buttons shrink to make room for it. Only when even the smallest buttons don't fit is `height` more than `viewH`.
 */
export function layoutStrip(parts: StripPart[], viewW: number, viewH: number, textScale = 1): Strip {
  // A tall window has the title above the items, a wide one has it beside them.
  const tall = viewW < viewH * 0.95 || viewW < 340;
  const labelled = 1 + DEPTH + LABEL * LABEL_LINES * textScale;
  // The arrows' own row takes height, not size: a screen holds fewer items instead.
  const fullH = viewH + (viewW < WIDE_BAR ? ARROW_ROW : 0);
  const pad = clamp(fullH * 0.045, GAP, 44);
  const fits = tall
    ? Math.min(viewW * 0.55, (fullH - pad * 3) / 2 / labelled - LABEL_GAP, (viewH - GAP * 4) / (labelled + 0.72))
    : Math.min(Math.max(132, viewW * 0.235), ((viewH - pad * 2) * 0.95) / labelled - LABEL_GAP);
  const space = clamp(fits, MIN_SPACE, MAX_SPACE);
  const button = space * BUTTON;
  const labelFont = clamp(space * LABEL, 20, 36);
  const underButton = button * DEPTH + LABEL_GAP;
  const labelHeight = Math.ceil(labelFont * LABEL_LINES * textScale + underButton);
  const block = button + labelHeight;
  const titleFont = space * (tall ? 0.235 : 0.262);
  /** The first title has the name of the app above it. */
  const titleSize = (first: boolean) => ({ width: titleFont * (first ? 5.1 : 4.1), height: titleFont * (first ? 3.8 : 2.4) });
  const needed = block + GAP * 2 + (tall ? titleSize(true).height + GAP : 0);
  const height = needed > viewH + 1 ? Math.ceil(needed) : viewH;

  type Box = Omit<Place, 'x' | 'y'>;
  /** An item with its whole label. A long name takes more lines and width, and its button gives up the height for them. */
  const boxOf = (item: StripPart['items'][number], maxWidth: number): Box => {
    const size = Math.round(button * SCALE[item.size]);
    const width = size * (tall ? LABEL_WIDTH.tall : LABEL_WIDTH.wide);
    const fit = fitLabel(item.label, { width, maxWidth: Math.max(width, maxWidth), base: labelFont, height: labelHeight - underButton, extra: Math.max(0, size - MIN_TARGET), textScale });
    const extra = Math.max(0, Math.ceil(fit.height + underButton - labelHeight));
    return {
      key: item.key, title: false, size: size - extra, width: fit.width,
      label: { font: fit.font, lines: fit.lines, height: labelHeight + extra },
    };
  };

  /** One screen with these items, or null when they don't all fit whole. */
  const arrange = (boxes: Box[], title?: { key: string; first: boolean }): Place[] | null => {
    const head = title && titleSize(title.first);
    const row: Box[] = !tall && head ? [{ key: title.key, title: true, size: head.height, width: head.width }, ...boxes] : boxes;

    // Side by side with equal room between. When that is too narrow, a high and a low item can share the width.
    const free = (viewW - row.reduce((sum, b) => sum + b.width, 0)) / (row.length + 1);
    const beside = free >= GAP;
    if (!beside && (row.length !== 2 || !tall)) return null;
    let x = beside ? free : GAP;

    const headH = tall && head ? head.height : 0;
    const bands = headH ? 3 : 2;
    const spare = height - headH - block;
    // How much lower the low ones are.
    let drop = 0;
    const stacked = (spare - block) / (bands + 1);
    if (tall && row.length === 2 && (!beside || stacked >= GAP)) drop = stacked + block;
    else if (row.length > 1) drop = Math.max(0, Math.min(space * 0.6, spare - bands * GAP));
    const gap = (spare - drop) / bands;
    if (gap < GAP - 1) return null;
    const top = headH ? headH + gap * 2 : gap;

    const places = row.map((box, i): Place => {
      const left = beside ? x : i === 0 ? GAP : viewW - GAP - box.width;
      x += box.width + free;
      const y = box.title ? Math.max(GAP, top + (space - box.size) / 2) : top + (i % 2 ? drop : 0) + block - box.size - box.label!.height;
      return { ...box, x: left, y };
    });
    if (headH) places.unshift({ key: title!.key, title: true, x: Math.max(GAP, viewW * 0.05), y: gap, width: head!.width, size: headH });
    return places;
  };

  const screens = parts.flatMap((part, i): StripScreen[] => {
    const title = { key: `${part.id}/title`, first: i === 0 };
    // Any item can be next to the title, so none is wider than the room there.
    const room = tall ? viewW - GAP * 2 : viewW - titleSize(title.first).width - GAP * 3 - 1;
    const boxes = part.items.map((item) => boxOf(item, room));
    /** As many as fit on each screen, after `start` of them next to the title. */
    const split = (start: number) => {
      const screens = [arrange(boxes.slice(0, start), title)];
      for (let at = start; at < boxes.length && screens.at(-1); ) {
        let n = 1;
        while (at + n < boxes.length && arrange(boxes.slice(at, at + n + 1))) n++;
        screens.push(arrange(boxes.slice(at, at + n)));
        at += n;
      }
      return screens;
    };
    // The fewest screens, and of those the most even ones, so no screen is left with a single item without need.
    const cost = (screens: Place[][]) => screens.length * 1000 + screens.reduce((sum, s) => sum + s.length ** 2, 0);
    const best = boxes
      .map((_, n) => split(n + 1))
      .filter((screens): screens is Place[][] => screens.every((s) => s !== null))
      .sort((a, b) => cost(a) - cost(b))[0];
    return best.map((places) => ({ partId: part.id, places }));
  });

  return { screens, screenWidth: viewW, height, titleFont };
}

/** The screen showing, or the nearest one while the strip moves. */
export function screenAt(strip: Strip, offset: number): number {
  return clamp(Math.round(offset / strip.screenWidth), 0, strip.screens.length - 1);
}

/** The screen a title or item is on, or -1. */
export function screenOf(strip: Strip, key: string): number {
  return strip.screens.findIndex((s) => s.places.some((p) => p.key === key));
}

/** Width of a letter at font size 1. An accent adds nothing; letters of other scripts can be as wide as they are high. */
const letterWidth = (letter: string) => LETTER_WIDTHS.get(letter.normalize('NFD')[0]) ?? (letter > '\u024f' ? 1 : LETTER);
/** Width of a text on one line at font size 1, in the widest usual bold system font. */
export const textWidth = (text: string) => [...text].reduce((sum, letter) => sum + letterWidth(letter), 0);

/**
 * How many lines a text takes with `room` for each, as a multiple of its font size. Letters count as the average width,
 * or as their own when a line has many wide ones (MOMMY). A word longer than a line is broken.
 */
export function countLines(text: string, room: number): number {
  const fits = (count: number, width: number) => Math.max(count * LETTER, width) <= room;
  const space = letterWidth(' ');
  let lines = 1;
  // On the line so far.
  let count = 0;
  let width = 0;
  for (const word of text.trim().split(/\s+/)) {
    const wordWidth = textWidth(word);
    if (count && fits(count + 1 + word.length, width + space + wordWidth)) {
      count += 1 + word.length;
      width += space + wordWidth;
      continue;
    }
    if (count) lines++;
    count = width = 0;
    for (const letter of word) {
      if (count && !fits(count + letter.length, width + letterWidth(letter))) {
        lines++;
        count = width = 0;
      }
      count += letter.length;
      width += letterWidth(letter);
    }
  }
  return lines;
}

type LabelRoom = {
  width: number;
  /** A long name may be this wide, and `extra` higher than `height`. */
  maxWidth: number;
  height: number;
  extra: number;
  /** Font size of a short name. */
  base: number;
  textScale?: number;
};

/**
 * The largest font at which a name fits `width` and `height`. A name that is too long for that at the smallest font takes
 * extra height, then extra width. Only when all of it is not enough does `lines` cut the name off.
 */
export function fitLabel(text: string, { width, maxWidth, height, extra, base, textScale = 1 }: LabelRoom) {
  const longest = Math.max(...text.split(/\s+/).map((w) => Math.max(w.length * WORD_LETTER, textWidth(w))));
  // Sizes as drawn: the device enlarges `font` by `textScale`.
  const at = (drawn: number, width: number, lines: number) => ({ font: drawn / textScale, lines, width, height: lines * drawn * LINE_HEIGHT });
  const linesIn = (drawn: number, width: number) => {
    if (longest * drawn > width) return Infinity;
    return countLines(text, width / drawn);
  };
  for (let drawn = base * textScale; drawn >= MIN_LABEL; drawn -= 0.25) {
    const lines = linesIn(drawn, width);
    if (lines <= MAX_LINES && lines * drawn * LINE_HEIGHT <= height) return at(drawn, width, lines);
  }
  const most = Math.max(1, Math.min(MAX_LINES, Math.floor((height + extra) / (MIN_LABEL * LINE_HEIGHT))));
  const twice = Math.min(maxWidth, width * 2);
  for (let wide = width; wide < twice; wide += 4) {
    const lines = linesIn(MIN_LABEL, wide);
    if (lines <= most) return at(MIN_LABEL, wide, lines);
  }
  const broken = (wide: number) => countLines(text, wide / MIN_LABEL);
  for (let wide = twice; wide < maxWidth; wide += 4) {
    if (broken(wide) <= most) return at(MIN_LABEL, wide, broken(wide));
  }
  return at(MIN_LABEL, maxWidth, Math.min(most, broken(maxWidth)));
}
