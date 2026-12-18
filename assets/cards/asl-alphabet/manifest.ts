// Media manifest for the "ASL ABC" deck: one entry per letter (see src/data/asl-alphabet.ts).
// Drawings: Wikimedia Commons / WPClipart, public domain (see CREDITS.md).
// To swap a picture: drop the file in this folder, point the entry at it, set `credit` and `commercial`, and update CREDITS.md.
// See docs/REPLACING-IMAGES.md.
import { commonsLetter } from '@/data/credit-sources';
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  a: { type: 'image', src: require('./a.svg'), credit: commonsLetter('A'), commercial: true },
  b: { type: 'image', src: require('./b.svg'), credit: commonsLetter('B'), commercial: true },
  c: { type: 'image', src: require('./c.svg'), credit: commonsLetter('C'), commercial: true },
  d: { type: 'image', src: require('./d.svg'), credit: commonsLetter('D'), commercial: true },
  e: { type: 'image', src: require('./e.svg'), credit: commonsLetter('E'), commercial: true },
  f: { type: 'image', src: require('./f.svg'), credit: commonsLetter('F'), commercial: true },
  g: { type: 'image', src: require('./g.svg'), credit: commonsLetter('G'), commercial: true },
  h: { type: 'image', src: require('./h.svg'), credit: commonsLetter('H'), commercial: true },
  i: { type: 'image', src: require('./i.svg'), credit: commonsLetter('I'), commercial: true },
  j: { type: 'image', src: require('./j.svg'), credit: commonsLetter('J'), commercial: true },
  k: { type: 'image', src: require('./k.svg'), credit: commonsLetter('K'), commercial: true },
  l: { type: 'image', src: require('./l.svg'), credit: commonsLetter('L'), commercial: true },
  m: { type: 'image', src: require('./m.svg'), credit: commonsLetter('M'), commercial: true },
  n: { type: 'image', src: require('./n.svg'), credit: commonsLetter('N'), commercial: true },
  o: { type: 'image', src: require('./o.svg'), credit: commonsLetter('O'), commercial: true },
  p: { type: 'image', src: require('./p.svg'), credit: commonsLetter('P'), commercial: true },
  q: { type: 'image', src: require('./q.svg'), credit: commonsLetter('Q'), commercial: true },
  r: { type: 'image', src: require('./r.svg'), credit: commonsLetter('R'), commercial: true },
  s: { type: 'image', src: require('./s.svg'), credit: commonsLetter('S'), commercial: true },
  t: { type: 'image', src: require('./t.svg'), credit: commonsLetter('T'), commercial: true },
  u: { type: 'image', src: require('./u.svg'), credit: commonsLetter('U'), commercial: true },
  v: { type: 'image', src: require('./v.svg'), credit: commonsLetter('V'), commercial: true },
  w: { type: 'image', src: require('./w.svg'), credit: commonsLetter('W'), commercial: true },
  x: { type: 'image', src: require('./x.svg'), credit: commonsLetter('X'), commercial: true },
  y: { type: 'image', src: require('./y.svg'), credit: commonsLetter('Y'), commercial: true },
  z: { type: 'image', src: require('./z.svg'), credit: commonsLetter('Z'), commercial: true },
};

export default manifest;
