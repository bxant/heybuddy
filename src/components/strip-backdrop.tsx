import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { UI } from '@/constants/theme';
import type { HomePart } from '@/lib/home-parts';
import type { Strip } from '@/lib/strip';

/**
 * The board behind the whole strip, one color flowing into the next, with a single chalk line that underlines each title and
 * runs behind every button: what comes next is always at the end of the line.
 */
export function StripBackdrop({ parts, strip }: { parts: HomePart[]; strip: Strip }) {
  const id = `board-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { screens, screenWidth, height, titleFont } = strip;
  const width = screens.length * screenWidth;
  const stops = parts.flatMap((part) => {
    const from = screens.findIndex((s) => s.partId === part.id) * screenWidth;
    const length = screens.filter((s) => s.partId === part.id).length * screenWidth;
    return [0.3, 0.72].map((at) => <Stop key={`${part.id}${at}`} offset={(from + length * at) / width} stopColor={part.board} />);
  });

  let line = '';
  let x = 0;
  let y = 0;
  const to = (nextX: number, nextY: number) => {
    const bend = (nextX - x) * 0.55;
    const middle = (y + nextY) / 2;
    if (!line) line = `M${nextX},${nextY}`;
    // Right below the title: hang from its underline.
    else if (nextX < x) line += ` M${nextX},${y} L${nextX},${nextY}`;
    // Between a high and a low button the line drops beside the upper one, clear of the label below it.
    else if (Math.abs(nextY - y) > nextX - x) {
      line += nextY > y ? ` C${nextX},${y} ${nextX},${middle} ${nextX},${nextY}` : ` C${x},${middle} ${x},${nextY} ${nextX},${nextY}`;
    } else line += ` C${x + bend},${y} ${nextX - bend},${nextY} ${nextX},${nextY}`;
    x = nextX;
    y = nextY;
  };
  for (const [i, screen] of screens.entries()) {
    for (const p of screen.places) {
      const left = i * screenWidth + p.x;
      if (p.title) {
        const under = p.y + p.size - titleFont * 0.1;
        if (!line) to(0, under);
        to(left, under);
        to(left + p.width * 0.8, under);
      } else to(left + p.width / 2, p.y + p.size / 2);
    }
  }

  return (
    <Svg width={width} height={height} style={styles.backdrop} aria-hidden>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          {stops}
        </LinearGradient>
        <LinearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${id})`} />
      <Rect width={width} height={height} fill={`url(#${id}-shade)`} />
      {/* Two strokes slightly apart give the hand-drawn chalk edge, as on the letter cards. */}
      <Path d={line} fill="none" stroke={UI.chalk} strokeOpacity={0.34} strokeWidth={5} strokeLinecap="round" />
      <Path d={line} fill="none" stroke={UI.chalk} strokeOpacity={0.3} strokeWidth={2} transform="translate(1 3)" />
    </Svg>
  );
}

const styles = StyleSheet.create({ backdrop: { position: 'absolute', left: 0, top: 0 } });
