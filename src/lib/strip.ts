/**
 * Where everything sits on the home strip: one row of places that scrolls sideways (src/components/home-strip.tsx).
 * Each part starts with its title, followed by its items. Places alternate between a high and a low lane.
 */

/** How big an item is next to the others: the main one of its part, an ordinary one, or a quiet one for adults. */
export type ItemSize = 'main' | 'normal' | 'quiet';

export type StripPart = { id: string; items: { key: string; size: ItemSize }[] };

export type Place = {
  key: string;
  partId: string;
  title: boolean;
  /** Left edge, top edge and width of the place. */
  x: number;
  y: number;
  width: number;
  /** Diameter of the round button. For a title, the height of its place. */
  size: number;
};

export type Strip = {
  places: Place[];
  /** Left edge of each part, in order. */
  starts: { id: string; x: number }[];
  width: number;
  height: number;
  titleFont: number;
  labelFont: number;
  labelHeight: number;
};

const SCALE: Record<ItemSize, number> = { main: 1, normal: 0.88, quiet: 0.74 };
/** Picture width as a part of the round button. */
export const PICTURE = 0.7;
const MIN_SPACE = 132;
const MAX_SPACE = 440;
/** The round button as a part of the space it has. The rest is room around it. */
const BUTTON = 5 / 6;
/** How far a button stands out, as a part of its size. Its label starts below that. */
export const DEPTH = 0.045;
export const LABEL_GAP = 4;
/** Font size of a label as a part of the space of a button, and the height kept for it in lines (two smaller ones fit). */
const LABEL = 0.125;
const LABEL_LINES = 1.75;

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

/**
 * Lay the strip out for a view of `viewW` x `viewH`. `textScale` is how much larger than normal the device draws text;
 * the buttons shrink to make room for it. When even the smallest buttons don't fit, `height` is more than `viewH`.
 */
export function layoutStrip(parts: StripPart[], viewW: number, viewH: number, textScale = 1): Strip {
  const pad = clamp(viewH * 0.045, 12, 44);
  const gap = clamp(viewW * 0.05, 16, 80);
  // Tall screens have room for two full lanes. Wide ones get a single row that rises and falls.
  const lanes = viewW < viewH * 0.95 ? 2 : 1;
  const byWidth = lanes === 2 ? viewW * 0.55 : viewW * 0.235;
  const room = (viewH - pad * 2 - (lanes - 1) * pad) / lanes;
  const byHeight = (lanes === 2 ? room : room * 0.95) / (1 + DEPTH + LABEL * LABEL_LINES * textScale) - LABEL_GAP;
  const space = clamp(Math.min(byWidth, byHeight), MIN_SPACE, MAX_SPACE);
  const button = space * BUTTON;

  const labelFont = clamp(space * LABEL, 20, 36);
  const labelHeight = Math.ceil(labelFont * LABEL_LINES * textScale + button * DEPTH + LABEL_GAP);
  const block = button + labelHeight;
  const needed = Math.floor(block * lanes + pad * (lanes + 1));
  const height = Math.max(viewH, needed);
  // Extra height is shared out around the lanes; a single row uses it to rise and fall.
  const free = height - block * lanes;
  const high = lanes === 2 ? free / 3 : Math.max(pad, (free - space * 0.6) / 2);
  const low = height - block - high;

  const places: Place[] = [];
  const starts: Strip['starts'] = [];
  let lane = 0;
  let last: Place | undefined;
  let lastLane = 0;
  const put = (place: Omit<Place, 'x' | 'y'>) => {
    // In two lanes, neighbours overlap sideways but never touch. In one lane they stand next to each other.
    const step = lanes === 2 && lane !== lastLane ? space * 0.62 : ((last?.width ?? 0) + place.width) / 2 + gap;
    const middle = last ? last.x + last.width / 2 + step : gap + place.width / 2;
    last = { ...place, x: middle - place.width / 2, y: (lane ? low : high) + (place.title ? 0 : button - place.size) };
    lastLane = lane;
    lane = 1 - lane;
    places.push(last);
  };
  for (const part of parts) {
    lane = 0; // every part starts with its title up high
    put({ key: `${part.id}/title`, partId: part.id, title: true, width: lanes === 2 ? space : space * 1.2, size: space });
    starts.push({ id: part.id, x: last!.x - gap });
    for (const item of part.items) {
      const size = Math.round(button * SCALE[item.size]);
      put({ key: item.key, partId: part.id, title: false, width: space * SCALE[item.size], size });
    }
  }
  const end = Math.max(0, ...places.map((p) => p.x + p.width)) + gap;
  return { places, starts, width: Math.max(viewW, Math.ceil(end)), height, titleFont: space * (lanes === 2 ? 0.235 : 0.28), labelFont, labelHeight };
}

/** The part being looked at when the strip is scrolled to `offset`. */
export function partAt(strip: Strip, offset: number, viewW: number): string {
  const seen = strip.starts.filter((s) => s.x <= offset + viewW * 0.35);
  return (seen.at(-1) ?? strip.starts[0]).id;
}

/** Where the next (1) or previous (-1) button goes: the next part, or a page along when that part is far away. */
export function pageOffset(strip: Strip, offset: number, viewW: number, direction: 1 | -1): number {
  const max = strip.width - viewW;
  const starts = strip.starts.map((s) => s.x);
  const part = direction === 1 ? (starts.find((x) => x > offset + 8) ?? max) : (starts.filter((x) => x < offset - 8).at(-1) ?? 0);
  const far = Math.abs(part - offset) > viewW * 1.2;
  return clamp(far ? offset + direction * viewW * 0.8 : part, 0, max);
}

/** A position on the strip that survives a change of its size: the place nearest the middle of the view. */
export type Anchor = { key: string; index: number; from: number };

const middleOf = (p: Place) => p.x + p.width / 2;

export function anchorAt(strip: Strip, offset: number, viewW: number): Anchor {
  const middle = offset + viewW / 2;
  const away = strip.places.map((p) => Math.abs(middleOf(p) - middle));
  const index = away.indexOf(Math.min(...away));
  const place = strip.places[index];
  return { key: place.key, index, from: (middle - middleOf(place)) / viewW };
}

export function offsetOf(strip: Strip, anchor: Anchor, viewW: number): number {
  const place = strip.places.find((p) => p.key === anchor.key) ?? strip.places[Math.min(anchor.index, strip.places.length - 1)];
  return clamp(middleOf(place) + anchor.from * viewW - viewW / 2, 0, strip.width - viewW);
}

/** The offset that puts a place in the middle of the view. */
export function centerOn(strip: Strip, key: string, viewW: number): number {
  return offsetOf(strip, { key, index: 0, from: 0 }, viewW);
}

/** The largest font size, up to `base`, at which a name fits `width` on two lines (one, at `base`). */
export function fitLabel(text: string, width: number, base: number, textScale = 1): number {
  const char = 0.68 * textScale; // width of a letter of a wide bold system font
  if (text.length * char * base <= width) return base;
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  const twoLines = base * 0.7;
  const oneLine = width / (text.length * char);
  const wrapped = Math.min(twoLines, width / (longest * char), (width * 1.7) / (text.length * char));
  return Math.max(15 / textScale, oneLine, wrapped);
}
