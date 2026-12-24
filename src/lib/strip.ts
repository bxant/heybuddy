/**
 * Where everything sits on the home strip (src/components/home-strip.tsx). The strip scrolls sideways and comes to rest one
 * window at a time, so it is laid out in screens as wide as the window. A screen holds as many whole items as fit, spread
 * evenly: at rest nothing is cut off. Every part starts on a new screen, with its title.
 */

/** How big an item is next to the others: the main one of its part, an ordinary one, or a quiet one for adults. */
export type ItemSize = 'main' | 'normal' | 'quiet';

export type StripPart = { id: string; items: { key: string; size: ItemSize }[] };

export type Place = {
  key: string;
  title: boolean;
  /** Left edge (from the left of its screen), top edge and width, with room for the label. */
  x: number;
  y: number;
  width: number;
  /** Diameter of the round button. For a title, its height. */
  size: number;
};

export type StripScreen = { partId: string; places: Place[] };

export type Strip = {
  screens: StripScreen[];
  /** Width of one screen. */
  screenWidth: number;
  height: number;
  titleFont: number;
  labelFont: number;
  labelHeight: number;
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
  const labelHeight = Math.ceil(labelFont * LABEL_LINES * textScale + button * DEPTH + LABEL_GAP);
  const block = button + labelHeight;
  const titleFont = space * (tall ? 0.235 : 0.262);
  /** The first title has the name of the app above it. */
  const titleSize = (first: boolean) => ({ width: titleFont * (first ? 5.1 : 4.1), height: titleFont * (first ? 3.8 : 2.4) });
  const needed = block + GAP * 2 + (tall ? titleSize(true).height + GAP : 0);
  const height = needed > viewH + 1 ? Math.ceil(needed) : viewH;

  /** One screen with these items, or null when they don't all fit whole. */
  const arrange = (items: StripPart['items'], title?: { key: string; first: boolean }): Place[] | null => {
    const head = title && titleSize(title.first);
    const boxes = items.map((item) => {
      const size = Math.round(button * SCALE[item.size]);
      return { key: item.key, title: false, size, width: size * (tall ? LABEL_WIDTH.tall : LABEL_WIDTH.wide) };
    });
    const row = !tall && head ? [{ key: title.key, title: true, size: head.height, width: head.width }, ...boxes] : boxes;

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
      const y = box.title ? Math.max(GAP, top + (space - box.size) / 2) : top + (i % 2 ? drop : 0) + button - box.size;
      return { ...box, x: left, y };
    });
    if (headH) places.unshift({ key: title!.key, title: true, x: Math.max(GAP, viewW * 0.05), y: gap, width: head!.width, size: headH });
    return places;
  };

  const screens = parts.flatMap((part, i): StripScreen[] => {
    const title = { key: `${part.id}/title`, first: i === 0 };
    /** As many as fit on each screen, after `start` of them next to the title. */
    const split = (start: number) => {
      const screens = [arrange(part.items.slice(0, start), title)];
      for (let at = start; at < part.items.length && screens.at(-1); ) {
        let n = 1;
        while (at + n < part.items.length && arrange(part.items.slice(at, at + n + 1))) n++;
        screens.push(arrange(part.items.slice(at, at + n)));
        at += n;
      }
      return screens;
    };
    // The fewest screens, and of those the most even ones, so no screen is left with a single item without need.
    const cost = (screens: Place[][]) => screens.length * 1000 + screens.reduce((sum, s) => sum + s.length ** 2, 0);
    const best = part.items
      .map((_, n) => split(n + 1))
      .filter((screens): screens is Place[][] => screens.every((s) => s !== null))
      .sort((a, b) => cost(a) - cost(b))[0];
    return best.map((places) => ({ partId: part.id, places }));
  });

  return { screens, screenWidth: viewW, height, titleFont, labelFont, labelHeight };
}

/** The screen showing, or the nearest one while the strip moves. */
export function screenAt(strip: Strip, offset: number): number {
  return clamp(Math.round(offset / strip.screenWidth), 0, strip.screens.length - 1);
}

/** The screen a title or item is on, or -1. */
export function screenOf(strip: Strip, key: string): number {
  return strip.screens.findIndex((s) => s.places.some((p) => p.key === key));
}

/** The largest font size, up to `base`, at which a name fits `width` on two lines (one, at `base`). */
export function fitLabel(text: string, width: number, base: number, textScale = 1): number {
  const char = 0.68 * textScale; // width of a letter of a wide bold system font
  if (text.length * char * base <= width) return base;
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  const twoLines = base * 0.7;
  const oneLine = width / (text.length * char);
  const wrapped = Math.min(twoLines, width / (longest * char), (width * 1.7) / (text.length * char));
  return Math.max(11 / textScale, oneLine, wrapped);
}
