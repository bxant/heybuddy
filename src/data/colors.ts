export type ColorInfo = { id: string; name: string; hex: string };

/** Colors deck, in teaching order. */
export const COLORS: ColorInfo[] = [
  { id: 'red', name: 'Red', hex: '#E53935' },
  { id: 'orange', name: 'Orange', hex: '#FB8C00' },
  { id: 'yellow', name: 'Yellow', hex: '#FDD835' },
  { id: 'green', name: 'Green', hex: '#43A047' },
  { id: 'blue', name: 'Blue', hex: '#1E88E5' },
  { id: 'purple', name: 'Purple', hex: '#8E24AA' },
  { id: 'pink', name: 'Pink', hex: '#F48FB1' },
  { id: 'brown', name: 'Brown', hex: '#8D6E63' },
  { id: 'black', name: 'Black', hex: '#111111' },
  { id: 'white', name: 'White', hex: '#FFFFFF' },
  { id: 'gray', name: 'Gray', hex: '#9E9E9E' },
];

export const COLOR_BY_ID: Record<string, ColorInfo> = Object.fromEntries(
  COLORS.map((c) => [c.id, c]),
);

