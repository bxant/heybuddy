import { useId } from 'react';
import { Text, View, type TextStyle } from 'react-native';
import Svg, { ClipPath, Defs, G, Line, Path } from 'react-native-svg';

import { CHALK_FONT } from '@/constants/theme';

/*
 * Capital letters drawn by hand where the Cabin Sketch glyph reads poorly at card size:
 * its J is a thin stroke with a tiny hook, and its I is a bare bar that looks like l or 1.
 * Paths are in a 0-56 x 0-66 box (about one font-size unit = 100), sized to match the font's
 * cap height and stroke weight, and drawn the same way: an outline plus diagonal chalk hatching.
 */
const CUSTOM: Record<string, { path: string; width: number }> = {
  // Top bar, thick stem, and a strong round hook at the bottom-left.
  J: {
    width: 52,
    path: 'M12,2 L50,2 L50,14 L42,14 L42,44 C42,58 33,65 22,65 C11,65 3,58 1.5,47 L14,44.5 C15,50 18,53 22,53 C27,53 29.5,50 29.5,44 L29.5,14 L12,14 Z',
  },
  // A capital I with top and bottom bars so it cannot be mistaken for l or 1.
  I: {
    width: 44,
    path: 'M4,2 L40,2 L40,14 L28,14 L28,53 L40,53 L40,65 L4,65 L4,53 L16,53 L16,14 L4,14 Z',
  },
  // Math signs: the font's + and − are small and thin, so draw them big in the same chalk style.
  '+': {
    width: 60,
    path: 'M24,6 L36,6 L36,27.5 L57,27.5 L57,39.5 L36,39.5 L36,61 L24,61 L24,39.5 L3,39.5 L3,27.5 L24,27.5 Z',
  },
  '−': {
    width: 60,
    path: 'M3,27.5 L57,27.5 L57,39.5 L3,39.5 Z',
  },
};

const BOX_H = 66;
/** Cap height of Cabin Sketch Bold as a fraction of its font size. */
const CAP = 0.66;
/** Vertical nudge (fraction of font size) so the drawn caps line up with the font's caps. */
const DROP = -0.027;

type Hatch = { x1: number; y1: number; x2: number; y2: number; w: number };

/** Small deterministic wobble so every render looks the same. */
function wobble(i: number, k: number): number {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v) - 0.5;
}

/** Shallow, slightly uneven scribble strokes like the font's chalk fill. */
function hatches(width: number): Hatch[] {
  const out: Hatch[] = [];
  const slope = 0.45;
  for (let i = 0, y = 0; y < BOX_H + width * slope + 4; i++, y += 3.1) {
    out.push({
      x1: -2,
      y1: y + wobble(i, 1) * 1.2,
      x2: width + 2,
      y2: y - (width + 4) * slope + wobble(i, 2) * 1.2,
      w: 1.1 + (wobble(i, 3) + 0.5) * 0.5,
    });
  }
  return out;
}

type Props = { letter: string; fontSize: number; lineHeight?: number; color: string; style?: TextStyle };

/** A capital letter in the chalk font, with hand-drawn replacements for glyphs that read poorly. */
export function ChalkLetter({ letter, fontSize, lineHeight, color, style }: Props) {
  const clipId = `chalk-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const custom = CUSTOM[letter];
  if (!custom) {
    return (
      <Text
        style={[{ fontFamily: CHALK_FONT, fontSize, lineHeight, color, textAlign: 'center' }, style]}
        importantForAccessibility="no">
        {letter}
      </Text>
    );
  }
  const scale = (fontSize * CAP) / BOX_H;
  const w = custom.width * scale;
  const h = BOX_H * scale;
  const boxH = lineHeight ?? fontSize * 1.2;
  return (
    <View
      style={[{ height: boxH, width: w + fontSize * 0.1, alignItems: 'center', justifyContent: 'center' }, style]}
      importantForAccessibility="no-hide-descendants">
      <Svg width={w} height={h} viewBox={`0 0 ${custom.width} ${BOX_H}`} style={{ transform: [{ translateY: fontSize * DROP }] }}>
        <Defs>
          <ClipPath id={clipId}>
            <Path d={custom.path} />
          </ClipPath>
        </Defs>
        <G clipPath={`url(#${clipId})`}>
          {hatches(custom.width).map((h, i) => (
            <Line
              key={i}
              x1={h.x1}
              y1={h.y1}
              x2={h.x2}
              y2={h.y2}
              stroke={color}
              strokeWidth={h.w}
              strokeLinecap="round"
            />
          ))}
        </G>
        {/* Two slightly offset outlines give the hand-drawn chalk edge. */}
        <Path d={custom.path} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
        <Path
          d={custom.path}
          fill="none"
          stroke={color}
          strokeWidth={1}
          strokeLinejoin="round"
          opacity={0.7}
          transform="translate(0.6 -0.5)"
        />
      </Svg>
    </View>
  );
}
