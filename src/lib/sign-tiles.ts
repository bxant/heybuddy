/** How the signs of a topic sit on the Make your own board, so that every name shows whole on its tile. */
import { textWidth } from '@/lib/strip';

export const TILE_GAP = 10;
/** Room beside the still and beside the name. A name may use a little more of the tile's width. */
export const TILE_PAD = 6;
export const NAME_PAD = 2;
/** Widest still in a single column, so that the name stays in view with it on a small screen. */
const SINGLE_STILL = 120;
/** Smallest name as drawn at normal text. Larger text raises it, up to a size that is easy to read. */
const MIN_NAME = 13;
const MIN_LARGE_NAME = 18;

const longestWord = (name: string) => Math.max(...name.split(/\s+/).map(textWidth));

/**
 * The tiles for `names` on a board of this width. There are fewer columns when the longest word would be too small to
 * read in more. `textScale` is how much larger than normal the device draws text.
 */
export function signTiles(names: string[], boardW: number, textScale = 1) {
  const longest = Math.max(...names.map(longestWord));
  const least = Math.max(MIN_NAME, Math.min(MIN_LARGE_NAME, MIN_NAME * textScale));
  const widthOf = (cols: number) => Math.floor((boardW - TILE_GAP * (cols - 1)) / cols);
  let cols = Math.max(3, Math.floor(boardW / 150));
  while (cols > 1 && longest * least > widthOf(cols) - NAME_PAD * 2) cols--;
  const width = widthOf(cols);
  return {
    cols,
    width,
    still: Math.min(cols === 1 ? SINGLE_STILL : Infinity, width - TILE_PAD * 2),
    /** Font size of a name, before the device enlarges it. Its longest word fits on a line; the name wraps between words. */
    font: (name: string) => Math.min(22, width * 0.18, (width - NAME_PAD * 2) / longestWord(name) / textScale),
  };
}
