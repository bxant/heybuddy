import { LETTERS } from '@/lib/sets';

/** The ASL manual alphabet, A to Z. Handshape pictures: assets/cards/asl-alphabet/manifest.ts. */
export const ASL_LETTERS = LETTERS.map((letter) => ({ id: letter.toLowerCase(), letter }));
