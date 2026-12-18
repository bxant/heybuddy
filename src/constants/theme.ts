import { Platform } from 'react-native';

/** Calm, high-contrast chalkboard palette. */
export const UI = {
  board: '#1F3A2E',
  boardDeep: '#16291F',
  /** Fill for quiet buttons: a lighter board green, so a button reads on the page and inside board panels. */
  raised: '#2B4B3C',
  chalk: '#F7F4EA',
  chalkDim: '#C9D3CC',
  paper: '#FFF8E7',
  ink: '#1B1B1B',
  inkSoft: '#4A4A4A',
  accent: '#FFD54F',
  calm: '#81D4FA',
  gentle: '#A5D6A7',
  danger: '#B85C38',
} as const;

/**
 * Behavior card colors. Informational, not alarming: okay cards are green, not-okay cards are navy (never
 * red). `card` fills the card front; `chalk` is the readable tint for text and borders on the chalkboard.
 */
export const BEHAVIOR = {
  okay: { card: '#2E7D32', chalk: '#A5D6A7', ink: '#1B5E20' },
  notOkay: { card: '#1C2C5B', chalk: '#9FB8F0', ink: '#1C2C5B' },
} as const;

/** Bright chalk colors, one per letter (cycled). All pass WCAG AA on UI.board. */
export const LETTER_COLORS = [
  '#FF8A80', // coral
  '#FFD54F', // yellow
  '#80DEEA', // cyan
  '#A5D6A7', // green
  '#FFAB91', // peach
  '#CE93D8', // lavender
  '#90CAF9', // sky
  '#F48FB1', // pink
  '#E6EE9C', // lime
  '#FFCC80', // orange
];

export function letterColor(index: number): string {
  return LETTER_COLORS[index % LETTER_COLORS.length];
}

/**
 * One look for every surface: no outlines or rims. Cards and home tiles are board-colored slabs with a
 * soft shadow (SURFACE); every button is a borderless rounded fill (CONTROL_RADIUS).
 */
export const SURFACE_RADIUS = 24;
export const CONTROL_RADIUS = 18;
export const SURFACE = {
  borderRadius: SURFACE_RADIUS,
  backgroundColor: UI.board,
  shadowColor: '#000',
  shadowOpacity: 0.35,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 6 },
  elevation: 8,
} as const;

/** Minimum touch target size (px / dp). */
export const TAP = 64;

export const CHALK_FONT = 'CabinSketch';

export const SYSTEM_FONT = Platform.select({
  web: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});
