// Media manifest for the "ASL" deck: one entry per card id (see src/data/asl.ts).
// Each sign is a short silent clip plus a poster still, or a placeholder ("Photo coming soon") until there is a
// clip of a signer who agreed to it. Sources and licenses: CREDITS.md.
// To swap a sign: drop the clip and its poster in this folder, point the entry at them, set `commercial`,
// and update CREDITS.md. See docs/REPLACING-IMAGES.md.
// commercial: false = left out of the open-art edition: most clips are licensed for non-commercial use only,
// and no signer's release for this app is on file.
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  // The first five signs.
  hungry: { type: 'video', src: require('./hungry.mp4'), poster: require('./hungry.jpg'), commercial: false },
  sleepy: { type: 'video', src: require('./sleepy.mp4'), poster: require('./sleepy.jpg'), commercial: false },
  shower: { type: 'video', src: require('./shower.mp4'), poster: require('./shower.jpg'), commercial: false },
  restroom: { type: 'video', src: require('./restroom.mp4'), poster: require('./restroom.jpg'), commercial: false },
  water: { type: 'video', src: require('./water.mp4'), poster: require('./water.jpg'), commercial: false },
  // Everyday signs.
  hello: { type: 'video', src: require('./hello.mp4'), poster: require('./hello.jpg'), commercial: false },
  goodbye: { type: 'video', src: require('./goodbye.mp4'), poster: require('./goodbye.jpg'), commercial: false },
  'i-love-you': { type: 'video', src: require('./i-love-you.mp4'), poster: require('./i-love-you.jpg'), commercial: false },
  name: { type: 'video', src: require('./name.mp4'), poster: require('./name.jpg'), commercial: false },
  nice: { type: 'video', src: require('./nice.mp4'), poster: require('./nice.jpg'), commercial: false },
  sorry: { type: 'video', src: require('./sorry.mp4'), poster: require('./sorry.jpg'), commercial: false },
  more: { type: 'video', src: require('./more.mp4'), poster: require('./more.jpg'), commercial: false },
  help: { type: 'video', src: require('./help.mp4'), poster: require('./help.jpg'), commercial: false },
  stop: { type: 'video', src: require('./stop.mp4'), poster: require('./stop.jpg'), commercial: false },
  please: { type: 'video', src: require('./please.mp4'), poster: require('./please.jpg'), commercial: false },
  'thank-you': { type: 'video', src: require('./thank-you.mp4'), poster: require('./thank-you.jpg'), commercial: false },
  'all-done': { type: 'video', src: require('./all-done.mp4'), poster: require('./all-done.jpg'), commercial: false },
  yes: { type: 'video', src: require('./yes.mp4'), poster: require('./yes.jpg'), commercial: false },
  no: { type: 'video', src: require('./no.mp4'), poster: require('./no.jpg'), commercial: false },
  want: { type: 'video', src: require('./want.mp4'), poster: require('./want.jpg'), commercial: false },
  eat: { type: 'video', src: require('./eat.mp4'), poster: require('./eat.jpg'), commercial: false },
  drink: { type: 'video', src: require('./drink.mp4'), poster: require('./drink.jpg'), commercial: false },
  food: { type: 'video', src: require('./food.mp4'), poster: require('./food.jpg'), commercial: false },
  milk: { type: 'video', src: require('./milk.mp4'), poster: require('./milk.jpg'), commercial: false },
  play: { type: 'video', src: require('./play.mp4'), poster: require('./play.jpg'), commercial: false },
  wait: { type: 'video', src: require('./wait.mp4'), poster: require('./wait.jpg'), commercial: false },
  go: { type: 'video', src: require('./go.mp4'), poster: require('./go.jpg'), commercial: false },
  sit: { type: 'video', src: require('./sit.mp4'), poster: require('./sit.jpg'), commercial: false },
  stand: { type: 'video', src: require('./stand.mp4'), poster: require('./stand.jpg'), commercial: false },
  slow: { type: 'video', src: require('./slow.mp4'), poster: require('./slow.jpg'), commercial: false },
  happy: { type: 'video', src: require('./happy.mp4'), poster: require('./happy.jpg'), commercial: false },
  sad: { type: 'video', src: require('./sad.mp4'), poster: require('./sad.jpg'), commercial: false },
  angry: { type: 'video', src: require('./angry.mp4'), poster: require('./angry.jpg'), commercial: false },
  tired: { type: 'video', src: require('./tired.mp4'), poster: require('./tired.jpg'), commercial: false },
  scared: { type: 'video', src: require('./scared.mp4'), poster: require('./scared.jpg'), commercial: false },
  good: { type: 'video', src: require('./good.mp4'), poster: require('./good.jpg'), commercial: false },
  bad: { type: 'video', src: require('./bad.mp4'), poster: require('./bad.jpg'), commercial: false },
  like: { type: 'video', src: require('./like.mp4'), poster: require('./like.jpg'), commercial: false },
  'dont-like': { type: 'video', src: require('./dont-like.mp4'), poster: require('./dont-like.jpg'), commercial: false },
  ok: { type: 'placeholder' }, // needs a clip of a consenting signer: docs/HELP-WANTED.md
  me: { type: 'video', src: require('./me.mp4'), poster: require('./me.jpg'), commercial: false },
  you: { type: 'video', src: require('./you.mp4'), poster: require('./you.jpg'), commercial: false },
  my: { type: 'video', src: require('./my.mp4'), poster: require('./my.jpg'), commercial: false },
  mom: { type: 'video', src: require('./mom.mp4'), poster: require('./mom.jpg'), commercial: false },
  dad: { type: 'video', src: require('./dad.mp4'), poster: require('./dad.jpg'), commercial: false },
  friend: { type: 'video', src: require('./friend.mp4'), poster: require('./friend.jpg'), commercial: false },
  what: { type: 'video', src: require('./what.mp4'), poster: require('./what.jpg'), commercial: false },
  where: { type: 'video', src: require('./where.mp4'), poster: require('./where.jpg'), commercial: false },
  who: { type: 'video', src: require('./who.mp4'), poster: require('./who.jpg'), commercial: false },
  why: { type: 'video', src: require('./why.mp4'), poster: require('./why.jpg'), commercial: false },
  how: { type: 'video', src: require('./how.mp4'), poster: require('./how.jpg'), commercial: false },
  understand: { type: 'video', src: require('./understand.mp4'), poster: require('./understand.jpg'), commercial: false },
  'dont-understand': { type: 'placeholder' }, // needs a clip of a consenting signer: docs/HELP-WANTED.md
  'dont-know': { type: 'video', src: require('./dont-know.mp4'), poster: require('./dont-know.jpg'), commercial: false },
  red: { type: 'video', src: require('./red.mp4'), poster: require('./red.jpg'), commercial: false },
  yellow: { type: 'video', src: require('./yellow.mp4'), poster: require('./yellow.jpg'), commercial: false },
};

export default manifest;
