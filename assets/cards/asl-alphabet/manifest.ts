// Media manifest for the "ASL ABC" deck: one entry per letter (see src/data/asl-alphabet.ts).
// Drawings: Wikimedia Commons / WPClipart, public domain (see CREDITS.md).
// To swap a picture: drop the file in this folder, point the entry at it, set `commercial`, and update CREDITS.md.
// See docs/REPLACING-IMAGES.md.
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  a: { type: 'image', src: require('./a.svg'), commercial: true },
  b: { type: 'image', src: require('./b.svg'), commercial: true },
  c: { type: 'image', src: require('./c.svg'), commercial: true },
  d: { type: 'image', src: require('./d.svg'), commercial: true },
  e: { type: 'image', src: require('./e.svg'), commercial: true },
  f: { type: 'image', src: require('./f.svg'), commercial: true },
  g: { type: 'image', src: require('./g.svg'), commercial: true },
  h: { type: 'image', src: require('./h.svg'), commercial: true },
  i: { type: 'image', src: require('./i.svg'), commercial: true },
  j: { type: 'image', src: require('./j.svg'), commercial: true },
  k: { type: 'image', src: require('./k.svg'), commercial: true },
  l: { type: 'image', src: require('./l.svg'), commercial: true },
  m: { type: 'image', src: require('./m.svg'), commercial: true },
  n: { type: 'image', src: require('./n.svg'), commercial: true },
  o: { type: 'image', src: require('./o.svg'), commercial: true },
  p: { type: 'image', src: require('./p.svg'), commercial: true },
  q: { type: 'image', src: require('./q.svg'), commercial: true },
  r: { type: 'image', src: require('./r.svg'), commercial: true },
  s: { type: 'image', src: require('./s.svg'), commercial: true },
  t: { type: 'image', src: require('./t.svg'), commercial: true },
  u: { type: 'image', src: require('./u.svg'), commercial: true },
  v: { type: 'image', src: require('./v.svg'), commercial: true },
  w: { type: 'image', src: require('./w.svg'), commercial: true },
  x: { type: 'image', src: require('./x.svg'), commercial: true },
  y: { type: 'image', src: require('./y.svg'), commercial: true },
  z: { type: 'image', src: require('./z.svg'), commercial: true },
};

export default manifest;
